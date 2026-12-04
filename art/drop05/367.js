// Pearl Tea: from collections-replacements/lab/loot2/pieces/367.js (import-daily-issue.mjs), wrapped to get the runtime as Proto
;(function (Proto) {
if (!Proto) return;
// Pearl Tea: one tall cup of tea and its toppings, every pearl, jelly cube and ice cube a real body
// that sinks, floats or settles by its weight. Grab the straw and stir and they swirl round it; hold
// the top of the straw and the tea goes down while the pearls really go up it, one at a time (near
// the bottom one sometimes shoots right out). Tap the counter to give it a shake; tap the card for a
// refill. Three framings: on the counter by its menu card, close up on a ledge under its order
// slip, and further back at the stall with the sealing machine.
// ==== roll (pure: tables and roll; tools/build-rolls.cjs copies this block into rolls.js) ====
ProtoRolls.add(367, ((Math) => {
  const wp = (r, a) => { let t = 0; for (const e of a) t += e[1]; let x = r() * t; for (const e of a) if ((x -= e[1]) < 0) return e; return a[0]; };
  // ---------- the drink ----------
  const TEAS = [['Milk Tea', 24, '#c8a07a'], ['Taro', 10, '#a88ac8'], ['Green Tea', 9, '#a8c46a'], ['Jasmine Green', 6, '#c8d488'], ['Mango', 7, '#f4b030'], ['Strawberry Milk', 7, '#f0a0b0'], ['Brown Sugar Milk', 10, '#eadcc6'],
    ['Thai Tea', 7, '#e8883a'], ['Matcha Latte', 6, '#98c070'], ['Oolong Milk Tea', 6, '#c49064'], ['Honeydew', 5, '#b8e0a0'], ['Peach Oolong', 5, '#f0b080'], ['Lemon Black Tea', 5, '#d89040'], ['Rose Milk', 4, '#f0b8c8'],
    ['Coconut Milk', 4, '#f0ece0'], ['Chocolate Milk', 4, '#8a5a3a'], ['Coffee Milk Tea', 4, '#a07a58'], ['Winter Melon', 4, '#c8a070'], ['Black Sesame', 3, '#8a8684'], ['Butterfly Pea', 5, '#4a6ad8'], ['Gold Oolong', 1.5, '#e0a840']];
  const RANK = { Common: 0, Core: 1, Chase: 2, Legend: 3 };
  // the toppings, each its own shape in the cup: [shape, density (0 floats, 1 sinks), radius, how many, weight, tier, twists, [[name, colour, weight], ...]]
  // a colour 'rb' is a mixed bag (each piece its own colour); twists are how this one was made, and each shows (Extra is more of it)
  const TW = { pearl: [['', 44], ['Fresh-Made', 18], ['Extra', 11], ['Honey-Soaked', 14], ['Homemade', 13]], jelly: [['', 64], ['Extra', 14], ['Homemade', 22]], fruit: [['', 64], ['Frozen', 23], ['Extra', 13]], more: [['', 76], ['Extra', 24]], none: [['', 1]] };
  const TOPS = [
    ['pearl', 0.95, 2.8, 14, 12, 'Common', 'pearl', [['Tapioca Pearls', '#3a2418', 4], ['Brown Sugar Pearls', '#5a2e14', 1.5], ['Black Sugar Pearls', '#241612', 2], ['Caramel Pearls', '#7a4418', 2], ['Matcha Pearls', '#4a6a2a', 2], ['Taro Pearls', '#6a4a7a', 2], ['Strawberry Pearls', '#b8507a', 1]]],
    ['mini', 0.95, 1.7, 22, 7, 'Common', 'pearl', [['Mini Pearls', '#3a2418', 2], ['White Mini Pearls', '#eee8dc', 1], ['Pink Mini Pearls', '#f08ab0', 1], ['Rainbow Mini Pearls', 'rb', 1]]],
    ['pop', 0.8, 2.6, 9, 12, 'Common', 'none', [['Mango Popping Pearls', '#f4a020', 1], ['Strawberry Popping Pearls', '#f05a6a', 1], ['Passion Fruit Popping Pearls', '#f4c430', 1], ['Lychee Popping Pearls', '#f4dce0', 1], ['Blueberry Popping Pearls', '#5a5ac8', 1], ['Peach Popping Pearls', '#f8a078', 1], ['Green Apple Popping Pearls', '#9ad040', 1], ['Yoghurt Popping Pearls', '#f8f4ec', 1], ['Pomegranate Popping Pearls', '#c8203a', 1], ['Kiwi Popping Pearls', '#8ac040', 1], ['Lemon Popping Pearls', '#f4e040', 1], ['Cherry Popping Pearls', '#c81830', 1]]],
    ['cube', 0.7, 3, 7, 6, 'Common', 'jelly', [['Coconut Jelly', '#f4f0e0', 2], ['Green Coconut Jelly', '#c8f0a0', 1], ['Pink Coconut Jelly', '#f8c8d8', 1], ['Rainbow Coconut Jelly', 'rb', 1]]],
    ['cube', 0.85, 3.4, 5, 3.5, 'Common', 'jelly', [['Grass Jelly', '#2e2e26', 2], ['Herbal Jelly', '#3a2a1e', 1]]],
    ['cube', 0.8, 3, 6, 3.5, 'Common', 'jelly', [['Coffee Jelly', '#4a2e1e', 2], ['Espresso Jelly', '#2e1a12', 1]]],
    ['clear', 0.65, 2.8, 6, 7, 'Common', 'jelly', [['Lychee Jelly', '#f8e8f0', 2], ['Peach Jelly', '#f8d0b8', 1], ['Lemon Jelly', '#f4f0a0', 1], ['Jasmine Jelly', '#f0f4d8', 1], ['Rose Jelly', '#f4b8c8', 1]]],
    ['clear', 0.6, 2.6, 7, 3.5, 'Common', 'more', [['Aloe Vera', '#d8f0c8', 2], ['Honey Aloe', '#e8e0a0', 1]]],
    ['blob', 0.9, 4.6, 2, 6, 'Common', 'more', [['Egg Pudding', '#f4d060', 2], ['Taro Pudding', '#c8a8e0', 1], ['Mango Pudding', '#f8b030', 1], ['Chocolate Pudding', '#6a3a22', 1], ['Milk Pudding', '#f8f0e0', 1]]],
    ['bean', 0.97, 1.5, 16, 3.5, 'Common', 'more', [['Red Beans', '#7a1e1e', 2], ['Mung Beans', '#6a8a30', 1.5]]],
    ['ball', 0.9, 2.4, 8, 7, 'Common', 'jelly', [['Taro Balls', '#b898d8', 2], ['Sweet Potato Balls', '#f4a050', 2], ['Purple Yam Balls', '#8a4ab0', 1], ['Matcha Balls', '#8ab060', 1], ['Pumpkin Balls', '#f8c040', 1]]],
    ['sago', 0.9, 1.3, 24, 4, 'Common', 'more', [['Sago', '#eef4f0', 2], ['Pink Sago', '#f8c8d8', 1], ['Green Sago', '#c8e8b8', 1]]],
    ['seed', 0.5, 1.2, 20, 3, 'Common', 'more', [['Basil Seeds', '#2a2a2a', 2], ['Chia Seeds', '#4a4a50', 1]]],
    ['chunk', 0.75, 2.8, 6, 9, 'Common', 'fruit', [['Mango Chunks', '#f8a828', 3], ['Pineapple Chunks', '#f8dc50', 2], ['Watermelon Chunks', '#f05a5a', 1], ['Honeydew Chunks', '#c8e890', 1], ['Papaya Chunks', '#f88848', 1], ['Dragon Fruit Chunks', '#f04a9a', 1], ['Jackfruit', '#f4c048', 1]]],
    ['slice', 0.6, 3, 5, 2.5, 'Common', 'fruit', [['Strawberry Slices', '#e83040', 1]]],
    ['wheel', 0.2, 4, 2, 5.5, 'Common', 'none', [['Lemon Slice', '#f8e048', 3], ['Lime Slice', '#8ad040', 2], ['Orange Slice', '#f8a030', 2], ['Grapefruit Slice', '#f87a6a', 1], ['Blood Orange Slice', '#c8283a', 1]]],
    ['kiwi', 0.55, 3.4, 3, 3.5, 'Common', 'fruit', [['Kiwi Slices', '#8ac040', 2], ['Gold Kiwi Slices', '#e8c840', 1]]],
    ['lychee', 0.85, 2.8, 4, 5, 'Common', 'fruit', [['Lychees', '#f4f0e8', 2], ['Longans', '#f0e8d0', 1], ['Rambutans', '#f8f0f0', 1]]],
    ['grape', 0.85, 2.4, 6, 5, 'Common', 'fruit', [['Green Grapes', '#a8d060', 2], ['Red Grapes', '#a83a5a', 2], ['Muscat Grapes', '#c8e080', 1]]],
    ['berry', 0.8, 1.8, 10, 4, 'Common', 'fruit', [['Blueberries', '#3a4a9a', 2], ['Blackcurrants', '#2a1a3a', 1], ['Redcurrants', '#c82a3a', 1]]],
    ['cherry', 0.9, 2.2, 4, 3, 'Common', 'fruit', [['Cherries', '#b81830', 2], ['Black Cherries', '#5a1020', 1]]],
    ['wedge', 0.7, 3.4, 4, 5, 'Common', 'fruit', [['Peach Slices', '#f8a878', 3], ['Nectarine Slices', '#f88a58', 1], ['Apple Slices', '#f4f0c8', 1], ['Pear Slices', '#f0f0c0', 1]]],
    ['pulp', 0.6, 2.6, 5, 2.5, 'Common', 'fruit', [['Passion Fruit', '#f4c430', 1]]],
    ['sac', 0.7, 1.6, 12, 3, 'Common', 'more', [['Pomelo', '#f8c8b0', 2], ['Grapefruit Pulp', '#f88a7a', 1], ['Orange Pulp', '#f8b040', 1]]],
    ['petal', 0.15, 1.2, 14, 4, 'Common', 'more', [['Osmanthus', '#f4b030', 2], ['Rose Petals', '#e86a8a', 2], ['Jasmine Flowers', '#f8f8f0', 1], ['Chrysanthemum', '#f8e050', 1], ['Butterfly Pea Flowers', '#3a4ad8', 1]]],
    ['leaf', 0.1, 2.4, 3, 3, 'Common', 'more', [['Mint Leaves', '#4aa040', 3], ['Lemon Balm', '#7ab848', 1]]],
    ['rice', 0.95, 1.2, 18, 3, 'Common', 'more', [['Purple Rice', '#5a2a5a', 2], ['Black Rice', '#2a1a2a', 1]]],
    ['grain', 0.9, 1.3, 16, 3, 'Common', 'more', [['Pearl Barley', '#e8dcc0', 2], ['Oats', '#d8c8a0', 1], ["Job's Tears", '#e0d0b0', 1]]],
    ['crumb', 0.4, 1.5, 12, 4, 'Common', 'more', [['Biscuit Crumbs', '#c89050', 2], ['Chocolate Crumbs', '#3a2418', 2], ['Crushed Peanuts', '#d8a868', 2], ['Toasted Sesame', '#e8d0a0', 1], ['Black Sesame Seeds', '#2a2a2a', 1]]],
    ['strip', 0.7, 2.6, 6, 4, 'Common', 'jelly', [['Rainbow Jelly', 'rb', 3], ['Mango Jelly Strips', '#f8b030', 1], ['Grape Jelly Strips', '#8a4ab0', 1]]],
    ['diamond', 0.75, 2.8, 6, 2.5, 'Common', 'jelly', [['Almond Tofu', '#f8f4e8', 1]]],
    ['marsh', 0.1, 2, 6, 2, 'Common', 'more', [['Mini Marshmallows', '#f8f4f4', 2], ['Toasted Marshmallows', '#f8f0e8', 1]]],
    ['riceball', 0.9, 3.4, 3, 3, 'Common', 'none', [['Sesame Rice Balls', '#2a2a2a', 2], ['Peanut Rice Balls', '#c89868', 1], ['Red Bean Rice Balls', '#7a1e1e', 1]]],
    // Core: about one cup in ten has one
    ['crystal', 0.9, 2.6, 12, 0, 'Core', 'more', [['Crystal Pearls', '#f4f8f4', 2], ['Konjac Pearls', '#e8f0e0', 1], ['Jasmine Crystal Pearls', '#f4f4d8', 1]]],
    ['heart', 0.7, 2.8, 6, 0, 'Core', 'more', [['Heart Jellies', '#f06a8a', 2], ['Peach Hearts', '#f8b090', 1], ['Lychee Hearts', '#f8e8f0', 1]]],
    ['mochi', 0.8, 3, 5, 0, 'Core', 'none', [['Mochi', '#f8f4ee', 2], ['Matcha Mochi', '#a8c878', 1], ['Sakura Mochi', '#f8c0d0', 1], ['Black Sesame Mochi', '#6a6a6e', 1]]],
    ['bear', 0.75, 2.6, 6, 0, 'Core', 'none', [['Gummy Bears', 'rb', 2], ['Sour Gummy Bears', 'rb', 1]]],
    ['blossom', 0.65, 3.2, 4, 0, 'Core', 'none', [['Sakura Jelly', '#f8b8cc', 2], ['Plum Blossom Jelly', '#f0a0c0', 1]]],
    // Chase: about one cup in fifty (with the guest from Lungful, about one in twenty-two)
    ['pearl', 0.95, 2.8, 12, 0, 'Chase', 'none', [['Golden Pearls', '#e8b430', 1]]],
    ['star', 0.55, 3.2, 6, 0, 'Chase', 'none', [['Blue Star Jellies', '#7ad8f0', 1], ['Pink Star Jellies', '#f8a0c8', 1], ['Yellow Star Jellies', '#f8e070', 1]]],
    // Legend: about one cup in two hundred
    ['pearl', 0.95, 2.8, 12, 0, 'Legend', 'none', [['Gold-Leaf Pearls', '#2a1a12', 1]]],
    ['pearl', 0.95, 4.2, 6, 0, 'Legend', 'none', [['Pearls as Big as Marbles', '#3a2418', 1]]],
    ['pearl', 0.95, 2.8, 14, 0, 'Legend', 'none', [["Auntie's Hand-Rolled Pearls", '#4a2a18', 1]]],
    ['crescent', 0.6, 3.2, 5, 0, 'Legend', 'none', [['Moon Jellies', '#f8eca0', 1]]],
    ['rabbit', 0.7, 3.2, 4, 0, 'Legend', 'none', [['Snow Rabbit Jellies', '#f8f8f8', 1]]],
  ];
  // the rarer tiers' weights, set from the common ones so each tier keeps its odds (once, when the tables are made)
  { let cw = 0; for (const e of TOPS) if (e[5] === 'Common') cw += e[4]; const share = { Core: 0.034, Chase: 0.0072, Legend: 0.0017 }, nk = {}; for (const e of TOPS) if (e[5] !== 'Common') nk[e[5]] = (nk[e[5]] || 0) + 1; for (const e of TOPS) if (e[5] !== 'Common') e[4] = cw * share[e[5]] / nk[e[5]]; }
  // the colour tier (the re-tier, docs/RETIER-07.md): a topping's odds, ln of its kind's weight next to the likeliest kind's, plus half
  // the odds of its flavour within the kind and of its twist (next to no twist); three cuts give Core, Chase and Legend; the guest
  // stays Chase. t.tier stays the old tier: the Grade and the order in the cup follow it. No draws here.
  const KMX = Math.max(...TOPS.map(e => e[4])), CTN = ['Common', 'Core', 'Chase', 'Legend'];
  const ctOf = (e, v, twist) => { const sc = Math.log(KMX / e[4]) + 0.5 * Math.log(Math.max(...e[7].map(x => x[2])) / v[2]) + (twist ? 0.5 * Math.log(Math.max(...TW[e[6]].map(x => x[1])) / TW[e[6]].find(x => x[0] === twist)[1]) : 0); return CTN[sc >= 2.47 ? 3 : sc >= 1.917 ? 2 : sc >= 1.435 ? 1 : 0]; };
  const wv = (r, a) => { let t = 0; for (const e of a) t += e[2]; let x = r() * t; for (const e of a) if ((x -= e[2]) < 0) return e; return a[0]; };
  const MAX = 6;
  const SWEETS = [['No Sugar', 8], ['Quarter Sweet', 14], ['Half Sweet', 30], ['Less Sweet', 20], ['Full Sweet', 22], ['Extra Sweet', 6]];
  const ICES = [['No Ice', 40], ['Less Ice', 18], ['Regular Ice', 30], ['Extra Ice', 12]];
  // the vessel: ten of them, dealt round a collection (deal.card % 10), nearly even in the lab
  const CUPS = [['Clear Cup', 12], ['Dome-Lid Cup', 11], ['Frosted Cup', 10], ['Glass Jar', 10], ['Bulb Cup', 10], ['Tall Cup', 10], ['Squat Cup', 10], ['Drink Bag', 9], ['Glass Mug', 9], ['Milk Bottle', 9]];
  // the stall's name for the drink: forty, dealt with its own stride (a name on the menu, not a trait)
  const MENUS = ['Typhoon', 'Neon', 'Midnight', 'Harbour', 'Little Cloud', 'Tram Stop', 'Monsoon', 'Paper Moon', 'Rooftop', 'Ferry',
    'Lantern', 'Night Bus', 'Pocket', 'Pink Cloud', 'Moonbeam', 'Alleyway', 'Starlight', 'Bamboo', 'Koi Pond', 'Puddle',
    'Sunny Side', 'Big Wave', 'Cat Cafe', 'Thunder', 'Velvet', 'Pagoda', 'Lucky Cat', 'Arcade', 'Night Owl', 'Tea Garden',
    'Cloud Nine', 'Comet', 'Sugar Lane', 'Riverside', 'Kite', 'Willow', 'Meteor', 'Last Train', 'Snow Day', 'Corner'];
  const STALLS = [['Night Market', 34], ['Corner Shop', 30], ['Park Kiosk', 22], ['Rainy Window', 14]];
  const FRAMES = [['On the Counter', 42], ['Close Up', 30], ['At the Stall', 28]];
  const CREAM = 0.18, GUEST = 0.0145;
  // something else about this one: mostly nothing; sometimes a sparrow comes for the spills; very rarely the cup is bottomless (a pick of its own)
  const AND = { 'Nothing Else': 0.9, 'A Sparrow Comes': 0.078, 'It Is Bottomless': 0.022 };

  // natural(r, fix): how the cup decides everything a trait names, on the roll's stream r: the tea, how many toppings and
  // which (each kind once), their flavours and twists, the sea pearl from Lungful, the cream, the sweetness, the ice,
  // the cup, the stall and the framing; the Grade sums them up
  function natural(r, fix) {
    fix = fix || {};
    const TEA = wp(r, TEAS);
    const full = r() < 0.04, q1 = r(), q2 = r();
    const n = full ? MAX : Math.max(1, Math.min(MAX - 1, Math.round(MAX * (0.22 + 0.48 * (q1 + q2) / 2))));
    const pool = TOPS.slice(), tops = [];
    for (let i = 0; i < n; i++) {
      let t = 0; for (const e of pool) t += e[4];
      let x = r() * t, j = 0; for (; j < pool.length - 1; j++) if ((x -= pool[j][4]) < 0) break;
      const e = pool.splice(j, 1)[0], v = wv(r, e[7]);
      // a twist only on a short name (two words at most; a plain Extra or Frozen on three), so nothing stacks
      const nw = v[0].split(' ').length; let twist = nw <= 3 ? wp(r, TW[e[6]])[0] : '';
      if (nw === 3 && twist !== 'Extra' && twist !== 'Frozen') twist = '';
      if (twist === 'Extra' && tops.some(t => t.twist === 'Extra')) twist = ''; // one Extra a cup is plenty
      tops.push({ e: [v[0], e[0], v[1], e[1], e[2], e[3]], name: [twist, v[0]].filter(Boolean).join(' '), twist, rb: v[1] === 'rb', tier: e[5], ct: ctOf(e, v, twist) });
    }
    // the guest from Lungful: a sea pearl in its open oyster, lying on the bottom among the tapioca
    if (r() < GUEST) tops.push({ e: ['A Sea Pearl from Lungful', 'oyster', '#f4f0f8', 0.99, 7, 1], name: 'A Sea Pearl from Lungful', twist: '', rb: false, tier: 'Chase', ct: 'Chase', guest: true });
    tops.sort((a, b) => RANK[b.tier] - RANK[a.tier]);
    const cream = r() < CREAM;
    const SWEET = wp(r, SWEETS)[0];
    const ICE = wp(r, ICES)[0];
    const dealt = fix.deal && fix.deal.card != null;
    const CUP = dealt ? (r(), CUPS[fix.deal.card % CUPS.length][0]) : wp(r, CUPS)[0];
    const STALL = wp(r, STALLS)[0];
    const FRAME = wp(r, FRAMES)[0];
    const pts = tops.reduce((s, t) => s + 2 + [0, 2, 4, 7][RANK[t.tier]], 0) + (TEA[0] === 'Gold Oolong' ? 3 : 0) + (full ? 4 : 0) + (cream ? 2 : 0);
    const grade = pts >= 13 ? 'Signature' : pts >= 8 ? 'Loaded' : pts >= 5 ? 'Classic' : 'Plain';
    const and = fix.And || ProtoRolls.wpick(r, AND);
    const mu = r(), MENU = MENUS[dealt ? (fix.deal.card * 7 + 3) % MENUS.length : Math.floor(mu * MENUS.length)];
    const rows = [
      ['Grade', grade],
      ['Tea', TEA[0] + ', ' + SWEET],
      ['In the Cup', tops.map(t => t.name).join(', ')],
      ['Cup', CUP + (cream ? ' with a Cream Cap' : '') + (ICE !== 'No Ice' ? (cream ? ' and ' : ' with ') + ICE : '')],
      ['Stall', STALL + ', ' + FRAME],
      ['And', and],
    ];
    // each topping's colour tier (one row a name; the last one's if a name came twice, as the probe did)
    const tiers = new Map(); for (const t of tops) tiers.set('__tier|In the Cup|' + t.name, t.ct);
    return { rows: rows.concat([...tiers]), tea: TEA, tops, full, cream, SWEET, ICE, CUP, STALL, FRAME, MENU, odd: and === 'It Is Bottomless' ? 'bottomless' : and === 'A Sparrow Comes' ? 'sparrow' : '' };
  }
  // the Grade counts, and follows the toppings, the tea, a full cup and the cream: a joint table of one (tools/roll-measure.cjs, 1,000,000 calls of natural)
  const JOINT = {"Classic":437187,"Loaded":275489,"Plain":237690,"Signature":49634};
  const prod = (...T) => T.reduce((A, B) => { const o = {}; for (const a in A) for (const [b, wb] of B) o[a + b] = A[a] * wb; return o; }, { '': 1 });
  const iceOn = (cream, ice) => ice === 'No Ice' ? '' : (cream ? ' and ' : ' with ') + ice;
  const cupV = {}; for (const [cu, wc] of CUPS) for (const [cr, wr] of [[false, 1 - CREAM], [true, CREAM]]) for (const [ic, wi] of ICES) { const k = cu + (cr ? ' with a Cream Cap' : '') + iceOn(cr, ic); cupV[k] = (cupV[k] || 0) + wc * wr * wi; }
  const traits = {
    'Grade': { joint: 'g1', values: ProtoRolls.marginal(JOINT, 0) },
    'Tea': { list: true },
    'In the Cup': { list: true },
    'Cup': { look: true, values: cupV },
    'Stall': { values: prod(STALLS, FRAMES.map(([f, w]) => [', ' + f, w])) },
    'And': { values: AND },
  };
  // deal (the site's, at mint): the print's card rides in fix (and so in __pick); the lab deals nothing
  const fixOf = () => ({});
  return { traits, natural, RANK, keys: ['Grade'], roll: (hash, deal) => ProtoRolls.byCell(hash, { natural, direct: { And: AND }, joint: JOINT, keys: ['Grade'], fixOf: deal && deal.card != null ? () => ({ deal: { card: deal.card, of: deal.of } }) : fixOf }) };
})(Math));
// ==== end roll ====
Proto.add({
  num: 367,
  name: 'Pearl Tea', countTraits: ["Grade", "Stall", "And"],
  fam: 'Brews',
  grid: 125,
  recipe: 'One tall cup of tea per token: its tea (milk tea, taro, jasmine green, Thai tea, matcha, oolong, honeydew, rose milk, brown sugar with its stripes, butterfly pea and more, rarely a gold oolong) and one to six toppings out of nearly fifty kinds, each its own shape that sinks, floats or settles by its weight: tapioca, brown sugar and mini pearls, popping pearls in a dozen flavours, coconut, grass, coffee and lychee jelly, egg pudding, red beans, taro balls, sago, basil seeds, mango chunks, a slice of lemon or lime, kiwi, lychees, grapes, peach slices, osmanthus, mint, purple rice, almond tofu, sesame rice balls; some Fresh-Made, Homemade, Honey-Soaked or Frozen. Rarer cups hold crystal pearls, heart jellies, mochi, gummy bears or sakura jelly, then golden pearls or star jellies, and once in a long while gold-leaf pearls, pearls as big as marbles or snow rabbit jellies; the best one is named on the card in its tier colour. Now and then a sea pearl from Lungful lies in its open oyster at the bottom. The cup is chubby and squat, some with a printed band under the rim. A big round light stands behind it: a moon or a paper lantern over a night market, a round window in a corner shop, the sun over a park kiosk, a street lamp through a rainy window, or a lit doorway. On about half the prints a critter keeps it company, now and then two (a cat, a panda, a shiba, a red panda, a penguin, a frog, a capybara or a hamster): sitting and watching, napping, riding the lid, peeking from behind the cup, or sipping its own tiny tea, which it sips along with you while you drink. The sweetness, the ice, the cup and how close we are vary. Sometimes a sparrow comes for the spills; very rarely the cup is bottomless.',
  interactive: 'Point at (or tap) a topping to read its name. Drag in the cup to stir with the straw (stir hard and popping pearls burst). Hold the top of the straw to drink (keep sucking when it is empty and the cup pinches in): the tea goes down and the pearls go up the straw one by one, and near the bottom one may shoot out (tap it to drop it back). Tap outside the cup to shake it; tap the card, the board or the order slip for a refill; tap a critter and it hops.',
  music: true,
  seed: 1012,
  make(c) {
    const S = c.size, G = 125, ctx = c.ctx;
    // ---------- randomness: a xorshift built from two 32-bit lanes of the hash (the art's own stream; the roll decides every trait) ----------
    let sa = parseInt(c.hash.slice(2, 10), 16) | 1, sb = parseInt(c.hash.slice(10, 18), 16) ^ parseInt(c.hash.slice(50, 58), 16);
    const R = () => { let t = sa; const s = sb; sa = s; t ^= t << 23; t ^= t >>> 17; t ^= s ^ (s >>> 26); sb = t; return ((sb + sa) >>> 0) / 4294967296; };
    for (let i = 0; i < 20; i++) R();
    let lr = (sa ^ 0x51ed27) >>> 0 || 7; const L = () => { lr ^= lr << 13; lr >>>= 0; lr ^= lr >>> 17; lr ^= lr << 5; lr >>>= 0; return lr / 4294967296; };
    const ri = n => Math.floor(R() * n);
    const wp = a => { let t = 0; for (const e of a) t += e[1]; let x = R() * t; for (const e of a) if ((x -= e[1]) < 0) return e; return a[0]; };
    const SALT = sb >>> 0;
    // (pass 2) the cute choices (faces, moods, accessories, critters, charms) draw on a second art-only stream from the hash, so
    // the layout stream above never shifts
    let qa = (parseInt(c.hash.slice(26, 34), 16) ^ 0x6d2b79f5) | 0, qb = (parseInt(c.hash.slice(34, 42), 16) ^ 0x2545f491) | 1;
    const Q = () => { let t = qa; const s = qb; qa = s; t ^= t << 23; t ^= t >>> 17; t ^= s ^ (s >>> 26); qb = t; return ((qb + qa) >>> 0) / 4294967296; };
    for (let i = 0; i < 16; i++) Q();
    const qi = n => Math.floor(Q() * n), qp = a => a[qi(a.length)], qw = a => { let t = 0; for (const e of a) t += e[1]; let x = Q() * t; for (const e of a) if ((x -= e[1]) < 0) return e[0]; return a[0][0]; };
    const hs = (x, y, k) => { let q = Math.imul(x | 0, 0x45d9f3b) ^ Math.imul(y | 0, 0x119de1f3) ^ Math.imul(k | 0, 0x9e3779b1) ^ SALT; q = Math.imul(q ^ q >>> 16, 0x45d9f3b); return ((q ^ q >>> 16) >>> 0) / 4294967296; };
    const H = s => { const q = parseInt(s.slice(1), 16); return (0xff000000 | (q & 255) << 16 | (q & 0xff00) | q >>> 16) >>> 0; };
    const mix = (a, b, k) => (0xff000000 | Math.round((a >>> 16 & 255) * (1 - k) + (b >>> 16 & 255) * k) << 16 | Math.round((a >>> 8 & 255) * (1 - k) + (b >>> 8 & 255) * k) << 8 | Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
    const WHITE = H('#ffffff');
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v, len = Math.hypot;

    // ---------- the drink: this print's rolled tea, toppings, cup and stall (the roll block above); make draws them and never decides them ----------
    const S0 = ProtoRolls.state(c, 367);
    const TEA = S0.tea, full = S0.full, cream = S0.cream, SWEET = S0.SWEET, ICE = S0.ICE, CUP = S0.CUP, STALL = S0.STALL, FRAME = S0.FRAME, ODD = S0.odd;
    void full;
    // prints' tiers, lowest first: the name in its colour, the frame in its colour (or its dimmed ground when not pointed at)
    const TIER = { Common: ['#ffffff', '#8f8a9e'], Core: ['#4cc9f0', '#2a7898'], Chase: ['#ffd23f', '#a37f1a'], Legend: ['#ff6ad5', '#a33a8a'], Unique: ['#1afe49', '#1afe49'] };
    const RANK = { Common: 0, Core: 1, Chase: 2, Legend: 3 };
    const RB = ['#f05a6a', '#f4c430', '#8ad040', '#4aa0e8', '#b878e0', '#f8a040'].map(H);
    // each topping as rolled, with its colour (a mixed bag shows gold on the card; Honey-Soaked ones are warmer)
    const tops = S0.tops.map(t => { const base = t.rb ? H('#f4c430') : H(t.e[2]); return Object.assign(t, { col: t.twist === 'Honey-Soaked' ? mix(base, H('#e0a040'), 0.35) : base }); });
    const iceTop = { e: ['Ice', 'ice', '#e8f4fa', 0.0, 4.4, ICE === 'Less Ice' ? 3 : ICE === 'Extra Ice' ? 7 : 5], name: ICE === 'Extra Ice' ? 'Extra Ice' : 'Ice', twist: '', col: H('#e8f4fa'), rb: false, tier: 'Common', ct: 'Common', ice: true };
    ri(10); const MENU = S0.MENU || ['Typhoon', 'Neon', 'Midnight', 'Harbour', 'Little Cloud', 'Tram Stop', 'Monsoon', 'Paper Moon', 'Rooftop', 'Ferry'][ri(10)];
    const best = tops.reduce((b, t) => RANK[t.ct] > RANK[b.ct] ? t : b, tops[0]);   // the card names the best by colour tier (art only; the order in the cup is the old one)
    const DRINK = MENU + ' ' + TEA[0];
    for (const [k, v] of ProtoRolls.shown(c)) c.trait(k, v);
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
    const leg = legOf(c, 'Pearl Tea', ['Bioluminescent Reef', 'Lightcycle Pearl', 'Cosmic Nebula']);
    c.trait('Edition', leg ? 'Legendary \u00b7 ' + leg.name : 'Standard');
    const LT = {};
    if (leg) {
      if (leg.id === 0) {
        LT.glow = leg.R.pick(['Abyssal Cyan', 'Electric Violet', 'Seafoam Jade']);
        LT.flora = leg.R.pick(['Staghorn Coral', 'Kelp Forest', 'Moon Jellyfish']);
        LT.light = leg.R.pick(['Sunbeam Caustics', 'Plankton Bloom', 'Tidal Ripples']);
        c.trait('Reef Glow', LT.glow);
        c.trait('Reef Flora', LT.flora);
        c.trait('Water Light', LT.light);
      } else if (leg.id === 1) {
        LT.matrix = leg.R.pick(['Iso Cyan', 'Clu Amber', 'Dual Overdrive']);
        LT.horizon = leg.R.pick(['Recogniser Gate', 'Laser Spire', 'Identity Disc']);
        LT.ribbon = leg.R.pick(['Cycle Trails', 'Data Cascade', 'Pulse Wave']);
        c.trait('Grid Matrix', LT.matrix);
        c.trait('Arena Horizon', LT.horizon);
        c.trait('Light Ribbon', LT.ribbon);
      } else {
        LT.nebula = leg.R.pick(['Orion Magenta', 'Carina Gold', 'Helix Teal']);
        LT.body = leg.R.pick(['Ringed Planet', 'Total Eclipse', 'Constellation Chart']);
        LT.motion = leg.R.pick(['Meteor Shower', 'Aurora Curtain', 'Stardust Vortex']);
        c.trait('Nebula Cloud', LT.nebula);
        c.trait('Celestial Body', LT.body);
        c.trait('Cosmic Motion', LT.motion);
      }
    }

    // ---------- the pixel layer: everything is drawn on the 125 grid, one art pixel at a time, and only ever scaled up whole ----------
    const art = document.createElement('canvas'); art.width = art.height = G;
    const g = art.getContext('2d', { alpha: false });
    const img = g.createImageData(G, G), F = new Uint32Array(img.data.buffer), BG = new Uint32Array(G * G);
    const TOPM = leg ? new Uint8Array(G * G) : null, CRITM = leg ? new Uint8Array(G * G) : null, CARDM = leg ? new Uint8Array(G * G) : null, OBJM = leg ? new Uint8Array(G * G) : null;
    let markBuf = null, markVal = 0;
    const P = (buf, x, y, v) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < G && y < G) { const idx = y * G + x; buf[idx] = v; if (markBuf) { markBuf[idx] = markVal; OBJM[idx] = 1; if (markBuf === CRITM) CARDM[idx] = 0; } } };
    const GET = (buf, x, y) => buf[clamp(Math.round(y), 0, G - 1) * G + clamp(Math.round(x), 0, G - 1)];
    const tiny = c.type.face('tiny'), bys = c.type.face('bytesized');
    const txt = (buf, face, s, x, y, col, align) => {
      const lay = face.layout(s); const x0 = Math.round(align === 'center' ? x - lay.width / 2 : align === 'right' ? x - lay.width : x);
      for (const Lt of lay) { const b = face.bitmap(Lt.ch); for (let r = 0; r < b.h; r++) { const row = b.rows[r]; for (let i = 0; i < row.length; i++) if (row[i] === '1') P(buf, x0 + Lt.x + b.x + i, y - (b.top - r), col); } }
      return lay.width;
    };

    // ---------- colour: every material is a ramp in OKLCH (one shadow step, a base, one highlight), lit by this print's one light ----------
    const okc = (L, C, h) => {
      const a0 = Math.cos(h * Math.PI / 180), b0 = Math.sin(h * Math.PI / 180);
      const lin = c => { const a = c * a0, b = c * b0, l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.2914855480 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.7076147010 * s]; };
      const fits = v => v[0] >= -1e-4 && v[0] <= 1.0001 && v[1] >= -1e-4 && v[1] <= 1.0001 && v[2] >= -1e-4 && v[2] <= 1.0001;
      let v = lin(C);
      if (!fits(v)) { let lo = 0, hi = C; for (let i = 0; i < 14; i++) { const md = (lo + hi) / 2; if (fits(lin(md))) lo = md; else hi = md; } v = lin(lo); }
      const gm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)); };
      return (0xff000000 | gm(v[2]) << 16 | gm(v[1]) << 8 | gm(v[0])) >>> 0;
    };
    const toOk = u => { const f = c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4, r = f(u & 255), gg = f(u >>> 8 & 255), b = f(u >>> 16 & 255);
      const l = Math.cbrt(.4122214708 * r + .5363325363 * gg + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * gg + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * gg + .6299787005 * b);
      const A = 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .8086757660 * s;
      return [.2104542553 * l + .7936177850 * m - .0040720468 * s, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360]; };
    const hd = (a, b) => ((b - a + 540) % 360) - 180;
    // a material's ramp, dark to light: even steps, the hue turning toward the light as it brightens, chroma richest mid-ramp
    const mkR = (hue, light, o) => { const n = o.n || 4, sh = o.s == null ? 30 : o.s, tw = Math.sign(hd(hue, light)) || 1, out = []; for (let i = 0; i < n; i++) { const k = i / (n - 1); out.push(okc(o.d + (o.b - o.d) * k, o.c * (0.6 + 0.4 * Math.sin(Math.PI * Math.min(1, k * 1.1))), (hue + tw * sh * (k - 0.5) + 720) % 360)); } return out; };
    // a sky: from one colour to another in OKLCH, the hue going the given way round
    const grad = (L0, C0, h0, L1, C1, h1, n, way) => { let dh = hd(h0, h1); if (way && Math.sign(dh) !== way) dh += way * 360; const out = []; for (let i = 0; i < n; i++) { const k = i / (n - 1); out.push(okc(L0 + (L1 - L0) * k, C0 + (C1 - C0) * k, (h0 + dh * k + 720) % 360)); } return out; };
    // the same material a step lighter or darker: the shadow turns toward the ambient, the light toward the key
    const tone = (u, dl, cm, toH, k) => { const [l, cc, h] = toOk(u); return okc(clamp(l + dl, 0.04, 0.985), cc * (cm == null ? 1 : cm), toH == null ? h : (h + hd(h, toH) * (k == null ? 0.25 : k) + 360) % 360); };
    // candy: nothing near-black. A dark topping becomes a deep plum or brown-violet (a grey one slate-lilac), a dark tea a soft
    // caramel, cocoa or lilac; every trait still reads by its hue
    const candy = u => { const [l, cc, h] = toOk(u); if (l >= 0.55) return u; const grey = cc < 0.035; return okc(0.57 + (l - 0.2) * 0.2, grey ? 0.07 : clamp(cc * 1.2, 0.08, 0.11), grey ? 330 : (h + hd(h, 345) * 0.65 + 360) % 360); };
    const teaCandy = u => { const [l, cc, h] = toOk(u); if (cc < 0.035) return okc(Math.max(l, 0.68), 0.045, 315); return l >= 0.68 ? u : okc(0.68 + (l - 0.5) * 0.25, cc * 1.05, h); };
    for (const t of tops) if (!t.rb) t.col = candy(t.col);
    // gradients are flat bands of a ramp with a narrow ordered-dither seam between neighbouring steps (a 4x4 Bayer), never a smooth blend
    const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const dzb = (cols, t, x, y) => { const f = clamp(t, 0, 0.9999) * (cols.length - 1), i = Math.floor(f), fr = clamp((f - i - 0.5) * 3 + 0.5, 0, 1); return fr * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? cols[Math.min(i + 1, cols.length - 1)] : cols[i]; };
    const U = (a, b) => a + (b - a) * R(), pick = a => a[ri(a.length)];
    const rgbOf = (u, k) => [(u & 255) / 255 * k, (u >>> 8 & 255) / 255 * k, (u >>> 16 & 255) / 255 * k]; void rgbOf;
    // light is added (a flat band of it), never a grey wash
    const ADD = (buf, x, y, col, k) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= G || y >= G || k <= 0) return; const v = buf[y * G + x]; const r = Math.min(255, (v & 255) + (col & 255) * k), gg = Math.min(255, (v >>> 8 & 255) + (col >>> 8 & 255) * k), b = Math.min(255, (v >>> 16 & 255) + (col >>> 16 & 255) * k); buf[y * G + x] = (0xff000000 | b << 16 | gg << 8 | r) >>> 0; };
    // a round pixel disc of whole radius r about a pixel centre: smooth stepped edges, no lone pixels
    const inC = (i, j, r) => i * i + j * j <= r * r + r * 0.8;
    // an oval of whole width w and height h as one span a row (centred, so it keeps w's parity)
    const ovalRows = (w, h) => { const out = []; for (let j = 0; j < h; j++) { const yy = j + 0.5 - h / 2, half = w / 2 * Math.sqrt(Math.max(0, 1 - (yy / (h / 2)) ** 2)); out.push(Math.max(w & 1 ? 1 : 2, w - 2 * Math.round(w / 2 - half))); } if (w === 3 && h === 3) return [1, 3, 1]; return out; };

    // ---------- the framing: where the counter is and how big the cup (each framing drawn at its own size, one art pixel throughout) ----------
    const side = R() < 0.5 ? -1 : 1;
    const SZ = FRAME === 'Close Up' ? 2 : FRAME === 'At the Stall' ? 0 : 1;
    let CY, CX, TOP, HW, BW, label;
    // the cup is the hero: chubby, a little wider and shorter than a real one, with a soft round foot
    // (round 3: squatter; a regular cup about as tall as it is wide, a tall one about 1.3x, a squat one about 0.8x)
    // (the counter's height varies a little from print to print; the cup stands on it)
    if (SZ === 2) { CY = 111 + ri(5); CX = 62 + side * (8 + ri(6)); TOP = CY - 71 + ri(4); HW = 33; BW = 30; label = 'slip'; }
    else if (SZ === 0) { CY = 99 + ri(8); CX = 62 + side * (21 + ri(4)); TOP = CY - 53 + ri(3); HW = 25; BW = 22; label = 'board'; }
    else { CY = 102 + ri(7); CX = 62 + side * (18 + ri(3)); TOP = CY - 58 + ri(4); HW = 28; BW = 25; label = 'card'; }
    const rimRy = [2, 3, 4][SZ];
    // the vessel's own proportions
    const bulb = CUP === 'Bulb Cup', jar = CUP === 'Glass Jar', tall = CUP === 'Tall Cup', squat = CUP === 'Squat Cup', dome = CUP === 'Dome-Lid Cup', bag = CUP === 'Drink Bag', mug = CUP === 'Glass Mug', milk = CUP === 'Milk Bottle', glass = jar || mug || milk;
    if (tall) { TOP -= SZ === 2 ? 12 : 10; HW -= 3; BW -= 3; }
    if (squat) { TOP += SZ === 2 ? 11 : 8; HW += 3; BW = HW - 1; }
    if (bag) { TOP += SZ === 2 ? 6 : 4; HW += 1; BW = HW - 4; }
    if (bulb) TOP -= 3;
    const DH = dome ? [7, 9, 11][SZ] : 0; if (dome) TOP += DH - 3;
    if (milk) TOP -= 3;
    const BOT = CY - 1;
    const CORNER = [[3, 1, 1], [4, 2, 1, 1], [5, 3, 2, 1, 1]][SZ];   // the rounded foot, rows up from the bottom
    let crumple = 0, sqz = 0;
    // the cup's half width on row y: the body spans CX - w .. CX + w (cached in Int16Array when crumple<=0.05)
    const _hwRaw = y => {
      const k = clamp((y - TOP) / (BOT - TOP), 0, 1); let w;
      if (bulb) w = BW + (HW - BW) * 0.4 + Math.sin(k * Math.PI) * (HW - BW + 3) * 0.9 - (k < 0.12 ? (0.12 - k) * 40 : 0);
      else if (jar) w = HW - 1;
      else if (bag) w = HW - 1 - (y - TOP < 2 ? 2 - (y - TOP) : 0) + Math.round(Math.sin(clamp((k - 0.15) / 0.85, 0, 1) * Math.PI * 0.75) * 1.5);   // a squat pouch: soft shoulders, a little belly
      else if (mug) w = HW - 1 - (HW - BW) * 0.2 * k;
      else if (milk) w = k < 0.07 ? HW * 0.62 : k < 0.3 ? HW * 0.62 + HW * 0.38 * Math.sin((k - 0.07) / 0.23 * Math.PI / 2) : HW;
      else w = HW - (HW - BW) * k;
      if (crumple > 0.05 && !glass) w -= crumple * 3.2 * Math.sin(k * Math.PI) ** 2;
      w = Math.round(w) + sqz;
      const fb = BOT - y; if (fb >= 0 && fb < CORNER.length) w -= CORNER[fb];
      return w;
    };
    const _hwCache = new Int16Array(G);
    for (let y = 0; y < G; y++) _hwCache[y] = _hwRaw(y);
    const halfW = y => (crumple <= 0.05 && y >= 0 && y < G && (y | 0) === y) ? (_hwCache[y] + sqz) : _hwRaw(y);
    let cupMax = 0; for (let y = TOP; y <= BOT; y++) cupMax = Math.max(cupMax, halfW(y));
    // close up: the order slip hangs on the wall at the open side, and the cup stands clear of it at its own side (a little
    // narrower if the two would touch); the slip is as wide as what it says. Worked out for side > 0 and mirrored.
    let slip = null;
    // (round 3) every card is as narrow as its longest word: the tea, how sweet and the best topping each wrap a word to a line where they must
    const CW0 = Math.max(34, ...TEA[0].split(' ').concat(SWEET.split(' '), ['All', 'gone!']).map(s => tiny.width(s) + 9), ...best.name.split(' ').map(s => tiny.width(s) + 13));
    const cwCost = w => w + 6 * (tiny.wrap(TEA[0], w - 9).length + Math.max(tiny.wrap(SWEET, w - 9).length, tiny.wrap('All gone!', w - 9).length) + tiny.wrap(best.name, w - 11).length);
    let CW = CW0; for (let w = CW0 + 1; w <= CW0 + 8; w++) if (cwCost(w) < cwCost(CW)) CW = w;   // a few pixels wider where that saves a line
    const SWL = tiny.wrap(SWEET, CW - 9), GONEL = tiny.wrap('All gone!', CW - 9), SWN = Math.max(SWL.length, GONEL.length);
    // (round 3) the tent card stands clear of the cup with 4 px to spare, and both stay 4 px inside the frame: the cup moves out
    // from the middle as far as it must (a pixel or two narrower when even that is not enough)
    if (label === 'card' || label === 'board') {
      const extO = bag ? 5 : 1, extE = mug ? [6, 8, 10][SZ] + 2 : bag ? 5 : 2, d0 = Math.abs(CX - 62);
      const lim = () => { cupMax = 0; for (let y = TOP; y <= BOT; y++) cupMax = Math.max(cupMax, halfW(y)); return [CW + cupMax + extO - 53, 58 - cupMax - extE]; };
      let [dmin, dmax] = lim(); while (dmin > dmax && HW > 20) { HW--; BW--; [dmin, dmax] = lim(); }
      CX = 62 + side * clamp(d0, dmin, dmax);
    }
    if (label === 'slip') {
      const jit = Math.abs(CX - 62) - 8, w = CW, lines = tiny.wrap(TEA[0], w - 9);
      const sh = tiny.wrap(best.name, w - 11).length * 7 + 3, h = (lines.length + SWN - 1) * 7 + 27 + sh;
      const extE = mug ? 10 : bag ? 5 : 2, extO = bag ? 5 : 1, x0r = 4, avail = G - 5 - (x0r + w + 4);   // what sticks out past the widest: the mug's handle (its side), the bag's loop
      const fitW = () => { cupMax = 0; for (let y = TOP; y <= BOT; y++) cupMax = Math.max(cupMax, halfW(y)); return extO + 2 * cupMax + 1 + extE + 1; };
      while (fitW() > avail && HW > 14) { HW--; BW = Math.max(9, BW - 1); }
      const slack = Math.max(0, avail - fitW()), CXr = x0r + w + 4 + extO + cupMax + Math.floor(slack * clamp(jit, 0, 5) / 5);
      CX = side > 0 ? CXr : G - 1 - CXr;
      const y0 = STALL === 'Night Market' ? 18 : STALL === 'Park Kiosk' ? 13 : 6 + (jit & 1);
      slip = { x0: side > 0 ? x0r : G - x0r - w, y0, w, h, lines, no: String(SALT % 1000).padStart(3, '0'), cords: STALL === 'Night Market' ? 0 : STALL === 'Park Kiosk' ? 9 : -1 };
    }
    const inCup = (x, y) => y > TOP && y < BOT && Math.abs(x - CX) < halfW(y);
    const teaC = teaCandy(H(TEA[2]));
    // (pass 3) the cup has no face: it is cute by its shape (chubby, squat, a soft round foot), its candy colours, its shine and a
    // gentle whole-pixel squish; toppings, tea and straw fill it freely. Some paper and plastic cups carry a printed band under the
    // rim (no printed logo: a star, heart, leaf or drop on the front would read as a topping in the tea).
    const BAND = !glass && !bag && Q() < 0.35;

    // ---------- light first: one big round light behind or beside the cup (backlit); everything else is the stall's soft ambient ----------
    const anim = [], sunSide = -side;
    const [tL0, tC0] = toOk(teaC), paleTea = tL0 > 0.8, greyTea = tC0 < 0.06 && tL0 > 0.5;
    let keyH = 70, ambH = 265, MOOD = '', wallH = -1, NIGHT = false, skyTop = 0;
    const CB = CY - 7, CF = G - 9;   // the counter's back edge (behind the cup's foot) and its front edge
    let wallThing = null;   // the shop's one thing on the wall, placed once the light is known
    if (STALL === 'Night Market') {
      // light line: a blue hour over the market (violet or teal), warm lit hatches in the stalls, and one big moon or paper lantern
      NIGHT = true;
      const skyH = R() < 0.22 ? U(196, 222) : U(262, 318), dusk = R() < 0.45;
      keyH = U(58, 86); ambH = skyH; MOOD = dusk ? 'dusk' : 'night';
      const SKY = dusk ? grad(0.46, 0.075, skyH, 0.8, 0.09, U(25, 70), 6, 1) : grad(0.38, 0.07, skyH, 0.58, 0.085, (skyH + 22) % 360, 5);
      const hz = CB - 10 - ri(10); skyTop = SKY[0];
      for (let y = 0; y < CB; y++) for (let x = 0; x < G; x++) BG[y * G + x] = dzb(SKY, y / hz, x, y);
      // a few stars, and one or two that twinkle bigger
      const ST = okc(0.9, 0.06, (keyH + 20) % 360);
      for (let k = 0, n = 2 + ri(2); k < n; k++) { const x = 6 + ri(G - 12), y = 4 + ri(Math.round(hz * 0.4)); P(BG, x, y, WHITE); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P(BG, x + i, y + j, ST); }
      // the far roofs of the town, a couple of windows still lit
      if (R() < 0.6) { let x = -ri(6); const RF = tone(SKY[2], -0.05, 0.9), WN = okc(0.88, 0.09, keyH); while (x < G) { const w = 10 + ri(14), h = 12 + ri(20), y0 = CB - 18 - h; for (let yy = y0; yy < CB; yy++) for (let xx = x; xx < x + w; xx++) if (xx >= 0 && xx < G) BG[yy * G + xx] = RF; if (R() < 0.6) { const wx = x + 2 + ri(Math.max(1, w - 5)), wy = y0 + 3 + ri(6); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) P(BG, wx + i, wy + j, WN); } x += w + 1 + ri(4); } }
      // the stalls behind: candy-striped scalloped awnings over warm lit hatches
      const AW = [[352, 0.1], [158, 0.08], [86, 0.09], [230, 0.08], [310, 0.09]].map(([h, cc]) => [okc(0.8, cc, h), okc(0.92, 0.035, (h + 10) % 360), okc(0.72, cc, (h + 10) % 360)]);
      const HATCH = okc(0.92, 0.09, keyH), HATCH2 = okc(0.84, 0.11, keyH - 8), LEDGE = okc(0.6, 0.07, 55), SWL = tone(SKY[3], -0.06, 0.8);
      let x = -6 + ri(8);
      while (x < G) {
        const w = 26 + ri(16), hgt = 26 + ri(16), top = CB - hgt, cc = pick(AW);
        for (let yy = top; yy < CB; yy++) for (let xx = x; xx < x + w; xx++) {
          if (xx < 0 || xx >= G) continue;
          const u = (xx - x) % 8, st = Math.floor((xx - x) / 8) % 2; let v = SWL;
          if (yy < top + 6) v = st ? cc[1] : cc[0];
          else if (yy === top + 6 && u > 0 && u < 7) v = st ? cc[1] : cc[0];
          else if (yy === top + 7 && u > 1 && u < 6) v = st ? cc[1] : cc[0];
          if (yy === top + 5 && !st) v = cc[2];
          if (yy > top + 10 && yy < top + 19 && xx > x + 3 && xx < x + w - 4 && !((yy === top + 11 || yy === top + 18) && (xx === x + 4 || xx === x + w - 5))) v = yy > top + 16 ? HATCH2 : HATCH;
          if (yy === top + 19 && xx > x + 2 && xx < x + w - 3) v = LEDGE;
          BG[yy * G + xx] = v;
        }
        x += w + 2 + ri(6);
      }
      // a string of round paper lanterns across the top, some nights
      if (R() < 0.55) { const y0 = 3 + ri(5), sag = 4 + ri(6), sp = 14 + ri(5), off = ri(sp), lh = pick([12, 352, 40, (skyH + 160) % 360]), LB = mkR(lh, keyH, { n: 3, c: 0.14, d: 0.64, b: 0.88, s: 26 }), CD = tone(SKY[0], -0.08, 0.8), CAP = okc(0.5, 0.07, 60);
        const wy = x => Math.round(y0 + sag * (1 - (2 * x / G - 1) ** 2));
        for (let x = 0; x < G; x++) { P(BG, x, wy(x), CD); P(BG, x, wy(x) + 1, tone(CD, 0.08)); }
        for (let x = off; x < G - 2; x += sp) { const yy = wy(x) + 2; for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) if (inC(i, j, 6) && !inC(i, j, 4)) ADD(BG, x + i, yy + 4 + j, LB[1], 0.12);
          for (let i = -1; i <= 1; i++) P(BG, x + i, yy, CAP);
          ovalRows(7, 6).forEach((rw, j) => { for (let i = 0; i < rw; i++) { const xx = i - (rw >> 1); P(BG, x + xx, yy + 1 + j, j === 5 ? LB[0] : Math.abs(xx) <= 1 && j > 0 && j < 4 ? LB[2] : LB[1]); } }); } }
    } else if (STALL === 'Corner Shop') {
      // light line: the sun slanting in through the shop window (pale and high in the morning, low and gold late), or after dark one
      // pendant lamp over the counter; the walls are this shop's own pastel paint, cool where the sun isn't
      const evening = R() < 0.15, hr0 = R();
      keyH = evening ? U(58, 76) : 100 - hr0 * 50; const paintH = U(0, 360), deep = evening || paleTea || (greyTea && R() < 0.6) || R() < 0.18;
      ambH = (paintH + 180) % 360; wallH = paintH; MOOD = evening ? 'evening' : hr0 < 0.35 ? 'morning' : hr0 < 0.7 ? 'afternoon' : 'late';
      const WALL = mkR(paintH, keyH, deep ? { n: 4, c: U(0.06, 0.1), d: evening ? 0.44 : 0.52, b: evening ? 0.62 : 0.72, s: 24 } : { n: 4, c: U(0.04, 0.085), d: 0.68, b: 0.9, s: 24 });
      const tileH = R() < 0.35 ? paintH : (paintH + U(-50, 50) + 360) % 360, TL = mkR(tileH, keyH, deep ? { n: 4, c: U(0.03, 0.07), d: 0.56, b: 0.8, s: 26 } : { n: 4, c: U(0.03, 0.07), d: 0.66, b: 0.92, s: 26 });
      const wh = 22 + ri(16), wain = ri(3);
      for (let y = 0; y < CB; y++) for (let x = 0; x < G; x++) {
        let v = WALL[2]; const yy = y - (CB - wh);
        if (yy === -1) v = WALL[1];
        else if (yy === 0) v = TL[1];
        else if (yy === 1) v = TL[3];
        else if (yy > 1) {
          if (wain === 0) { const gx = (x + 3) % 9 === 0 || (yy - 2) % 7 === 6; v = gx ? tone(TL[2], -0.04) : TL[2]; }
          else if (wain === 1) v = x % 6 === 0 ? tone(TL[2], -0.04) : TL[2];
          else v = TL[2];
        }
        BG[y * G + x] = v;
      }
      wallThing = { kind: slip ? 'none' : pick(['board', 'board', 'shelf', 'clock', 'plant', 'poster']), WALL, TL, paintH, tileH, evening, hr: hr0 };
    } else if (STALL === 'Park Kiosk') {
      // light line: the sun low or high off to one side (morning, noon, gold, sunset, or a soft grey day); the trees are this season's
      const hour = wp([['morning', 2], ['noon', 3], ['golden', 3], ['sunset', 2], ['overcast', 1.4]])[0], season = wp([['summer', 3], ['spring', 2], ['autumn', 2.2], ['winter', 1]])[0];
      MOOD = hour + ' ' + season;
      keyH = { morning: 100, noon: 92, golden: 70, sunset: 42, overcast: 230 }[hour]; ambH = { morning: 240, noon: 240, golden: 275, sunset: 300, overcast: 235 }[hour];
      const SKY = hour === 'morning' ? grad(0.78, 0.07, 245, 0.94, 0.045, 195, 5) : hour === 'noon' ? grad(0.7, 0.11, 248, 0.9, 0.06, 222, 5) : hour === 'golden' ? grad(0.72, 0.08, 262, 0.92, 0.09, 80, 5, 1) : hour === 'sunset' ? grad(0.56, 0.1, 295, 0.86, 0.12, 50, 5, 1) : grad(0.78, 0.02, 240, 0.91, 0.015, 220, 4);
      skyTop = SKY[0];
      const gy0 = CB - 16 - ri(8);
      for (let y = 0; y < CB; y++) for (let x = 0; x < G; x++) BG[y * G + x] = dzb(SKY, y / gy0, x, y);
      const dimT = hour === 'sunset' ? 0.9 : 1;
      // round far hills in the haze
      if (R() < 0.75) { for (let layer = 0; layer < 2; layer++) { const HL = okc((layer ? 0.74 : 0.82) * dimT, 0.06, layer ? 150 : (ambH + 260) / 2 % 360), base = gy0 - (layer ? 4 : 12) - ri(6), f = 0.04 + R() * 0.04, ph = R() * 6; for (let x = 0; x < G; x++) { const top = base - Math.round((0.5 + 0.5 * Math.sin(x * f + ph)) * (layer ? 7 : 10)); for (let y = top; y < gy0; y++) BG[y * G + x] = HL; } } }
      // the grass and a cream path
      const GR = season === 'winter' ? [okc(0.84, 0.02, 240), okc(0.92, 0.015, 230), okc(0.97, 0.01, 220)] : mkR(season === 'autumn' ? U(95, 115) : U(128, 145), keyH, { n: 3, c: 0.12, d: 0.68 * dimT, b: 0.84 * dimT, s: 20 });
      const PATH = okc(0.9 * dimT, 0.04, 80);
      for (let y = gy0; y < CB; y++) for (let x = 0; x < G; x++) BG[y * G + x] = y === gy0 ? GR[2] : GR[1];
      const pY = gy0 + 6 + ri(4), pf = 0.035 + R() * 0.02, pp = R() * 6; for (let x = 0; x < G; x++) { const c0 = pY + Math.round(Math.sin(x * pf + pp) * 2); for (let y = c0 - 2; y <= c0 + 1; y++) if (y > gy0 && y < CB) BG[y * G + x] = PATH; }
      // lollipop trees, lit from the sun's side; spring may bring blossom, autumn turns them, winter caps them with snow
      const folH = season === 'spring' ? U(128, 146) : U(132, 150), trees = 2 + ri(3);
      for (let k = 0; k < trees; k++) {
        const tx = 6 + ri(G - 12), tr = 6 + ri(5), ty = gy0 - tr - 3 - ri(6);
        const th = season === 'autumn' ? pick([28, 48, 70, 85]) : season === 'spring' && R() < 0.45 ? U(350, 365) % 360 : season === 'winter' ? 175 : folH;
        const TR = mkR(th, keyH, { n: 3, c: season === 'winter' ? 0.04 : 0.12, d: (season === 'winter' ? 0.62 : 0.6) * dimT, b: (season === 'winter' ? 0.8 : 0.84) * dimT, s: 26 }), TK = okc(0.5, 0.06, 50), TK2 = okc(0.62, 0.06, 60), SN = okc(0.98, 0.01, 230);
        for (let y = ty + tr - 1; y < gy0 + 2; y++) { P(BG, tx, y, TK2); P(BG, tx + 1, y, TK); }
        for (let j = -tr; j <= tr; j++) for (let i = -tr; i <= tr; i++) { if (!inC(i, j, tr)) continue; let v = TR[1]; if (inC(i - sunSide * 2, j + 2, tr - 2) === false && i * sunSide + -j > tr * 0.4) v = TR[2]; else if (j > tr * 0.45) v = TR[0]; if (season === 'winter' && j < -tr * 0.35) v = SN; P(BG, tx + i, ty + j, v); }
      }
      // the kiosk's striped, scalloped awning along the top
      const ah = U(0, 360), AW1 = okc(0.8, 0.1, ah), AW2 = okc(0.95, 0.03, ah), off = ri(8);
      for (let x = 0; x < G; x++) { const u = (x + off) % 8, st = Math.floor((x + off) / 8) % 2; for (let y = 0; y < 9; y++) { if (y === 7 && (u === 0 || u === 7)) continue; if (y === 8 && (u < 2 || u > 5)) continue; P(BG, x, y, st ? AW2 : AW1); } }
      const CL = hour === 'sunset' ? [okc(0.9, 0.06, 20), okc(0.8, 0.07, 330)] : hour === 'golden' ? [okc(0.98, 0.04, 85), okc(0.9, 0.04, 300)] : hour === 'overcast' ? [okc(0.97, 0.01, 240), okc(0.88, 0.015, 240)] : [okc(0.99, 0.01, 230), okc(0.9, 0.03, 240)];
      for (let k = 0, n = hour === 'overcast' ? 3 : 1 + ri(2); k < n; k++) anim.push({ kind: 'cloud', y: 15 + ri(18), w: 14 + ri(8), x0: ri(G), c: CL });
      MOOD = hour + ' ' + season;
    } else {
      // light line: the lit street behind wet glass at the blue hour (or sodium-amber), a big street lamp; the tea glows against it
      NIGHT = true;
      const rose = R() < 0.14, gH = rose ? U(340, 380) % 360 : U(200, 322), dusk = R() < 0.5;
      keyH = rose ? 60 : (gH + 40) % 360; ambH = gH; MOOD = dusk ? 'dusk' : 'night';
      const GLS = grad(dusk ? 0.5 : 0.42, 0.07, gH, dusk ? 0.76 : 0.64, 0.085, (gH + 30) % 360, 5); skyTop = GLS[0];
      for (let y = 0; y < CB; y++) for (let x = 0; x < G; x++) BG[y * G + x] = dzb(GLS, y / CB, x, y);
      // the street's buildings beyond, soft in the wet
      if (R() < 0.7) { let x = -ri(8); const BD = tone(GLS[1], -0.04, 0.8), WN = [okc(0.86, 0.09, 80), okc(0.84, 0.08, 340), okc(0.86, 0.07, 200)]; while (x < G) { const w = 12 + ri(14), y0 = 18 + ri(30); for (let yy = y0; yy < CB; yy++) for (let xx = x; xx < x + w; xx++) if (xx >= 0 && xx < G) BG[yy * G + xx] = BD; void WN; x += w + 2 + ri(4); } }
      // street lights through the wet glass: round soft bokeh, two flat steps each
      const bh = [70, 25, 345, 150, 285], nb = 2 + ri(2);
      for (let i = 0; i < nb; i++) { const x = 8 + ri(G - 16), y = 10 + ri(CB - 34), h = bh[ri(bh.length)], r = 5 + ri(4), bl = toOk(GET(BG, x, y))[0], C1 = okc(Math.min(0.9, bl + 0.08), 0.06, h), C2 = okc(Math.min(0.94, bl + 0.13), 0.055, h); for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) if (inC(k, j, r)) P(BG, x + k, y + j, inC(k + 1, j + 1, r - 2) ? C2 : C1); }
      // drops on the glass: a few chunky round beads, some of them sliding slowly down (drawn each frame)
      anim.push({ kind: 'drops', c: [tone(GLS[2], 0.14, 0.6), okc(0.95, 0.02, gH), tone(GLS[1], -0.04, 0.9)], d: Array.from({ length: 5 + ri(3) }, (_, k) => ({ x: 8 + ri(G - 16), y: 6 + ri(CB - 26), v: k < 2 ? 2 + ri(3) : 0 })) });
      // the window frame: its bars where this window has them
      const FR = [okc(0.42, 0.04, gH), okc(0.52, 0.045, gH), okc(0.64, 0.04, gH)], bars = [side < 0 ? 98 : 24].concat(R() < 0.35 ? [side < 0 ? 40 + ri(16) : 70 + ri(16)] : []), tr2 = R() < 0.4 ? 14 + ri(20) : -1;
      for (let y = 0; y < CB; y++) { for (let x = 0; x < 4; x++) { P(BG, x, y, x === 3 ? FR[0] : x === 2 ? FR[2] : FR[1]); P(BG, G - 1 - x, y, x === 3 ? FR[0] : x === 2 ? FR[2] : FR[1]); } for (const bx of bars) { P(BG, bx, y, FR[0]); P(BG, bx + 1, y, FR[2]); P(BG, bx + 2, y, FR[1]); P(BG, bx + 3, y, FR[0]); } }
      if (tr2 > 0) for (let x = 0; x < G; x++) { P(BG, x, tr2, FR[0]); P(BG, x, tr2 + 1, FR[2]); P(BG, x, tr2 + 2, FR[1]); P(BG, x, tr2 + 3, FR[0]); }
    }

    // ---------- the round light behind the drink (a moon or a paper lantern at the market, a round window in the shop, the low sun
    // at the park, a ring sign through the rain, or a lit doorway); it is always the brightest thing in the picture ----------
    const arch = FRAME !== 'Close Up' && STALL !== 'Rainy Window' && R() < (STALL === 'Park Kiosk' ? 0.2 : 0.38); let hmode = wp([['behind', 5], ['high', 2], ['crop', 1.6], ['part', 1.8]])[0];
    const hk = arch ? 'arch' : STALL === 'Night Market' ? (R() < 0.55 ? 'moon' : 'lantern') : STALL === 'Corner Shop' ? 'porthole' : STALL === 'Park Kiosk' ? 'sun' : 'ring';
    if (paleTea && hmode === 'behind' && hk !== 'porthole' && hk !== 'arch') hmode = R() < 0.6 ? 'high' : 'crop';
    if (hk === 'sun' && hmode === 'part' && !/^sunset/.test(MOOD)) hmode = 'behind';
    let hr = Math.round(clamp(cupMax * U(1.15, 1.55), 17, 34)), hx = Math.round(CX - side * hr * U(0, 0.4)), hy = Math.round(clamp(TOP + (BOT - TOP) * U(0.02, 0.28), hr * 0.55, CB - 6 - hr * 0.6));
    if (hk === 'porthole') { hr = Math.round(clamp(cupMax * U(0.8, 1.0), 14, 24)); hx = Math.round(clamp(CX + side * (cupMax * U(0.3, 0.6) + hr * U(0.5, 0.8)), -hr * 0.2, G + hr * 0.2)); hy = Math.round(clamp(TOP + U(-4, 8), hr + 3, CB - 6 - hr)); }
    else if (hk === 'arch') { hr = Math.round(clamp(cupMax * U(0.75, 1), 12, 21)); hx = Math.round(CX + side * (cupMax * U(0.2, 0.5) + hr * U(0.5, 0.9))); hy = CB; }
    else if (hmode === 'high') { hr = Math.round(hr * U(0.45, 0.62)); hx = Math.round(clamp(CX + side * (cupMax + hr * U(0, 0.8)), hr + 2, G - hr - 3)); hy = Math.round(clamp(TOP - hr * U(0, 0.9), hr + 3, 56)); }
    else if (hmode === 'crop') { hr = Math.round(hr * U(1.25, 1.55)); hx = side > 0 ? G - 1 - Math.round(hr * U(0.15, 0.5)) : Math.round(hr * U(0.15, 0.5)); hy = Math.round(clamp(TOP + U(-8, 14), 6, CB - 22)); }
    const cool = R() < 0.65, hH = hk === 'moon' ? (cool ? U(205, 250) : U(80, 100)) : hk === 'lantern' ? U(14, 46) : hk === 'porthole' ? keyH : hk === 'sun' ? (keyH === 230 ? 90 : keyH) : hk === 'arch' ? pick([62, 75, 85, 45, 200, 330]) : U(0, 360);
    const HR = hk === 'moon' ? mkR(hH, hH, { n: 4, c: cool ? 0.035 : 0.05, d: 0.8, b: 0.98, s: 10 })
      : hk === 'lantern' ? mkR(hH, 80, { n: 4, c: 0.15, d: 0.6, b: 0.93, s: 30 })
      : hk === 'sun' ? mkR(hH, 95, { n: 4, c: 0.1, d: 0.86, b: 0.995, s: 24 })
      : hk === 'ring' ? mkR(hH, hH, { n: 4, c: 0.085, d: 0.72, b: 0.95, s: 16 }) : mkR(hH, 85, { n: 4, c: 0.08, d: 0.8, b: 0.97, s: 20 });
    const HG = okc(0.5, hk === 'moon' ? 0.05 : 0.12, hH), DM = new Uint8Array(G * G);
    const crs = (R() < 0.5 ? 1 : -1);
    const POR = hk === 'porthole' ? (MOOD === 'evening' ? grad(0.6, 0.07, 262, 0.78, 0.09, 318, 4) : grad(0.84, 0.05, 245, 0.97, 0.05, keyH, 4, MOOD === 'late' ? 1 : 0)) : null;
    const PFR = [okc(0.42, 0.04, ambH), okc(0.6, 0.04, keyH), okc(0.78, 0.035, keyH)];
    // a soft halo first: two flat rings of added light round the source
    if (hk !== 'porthole' && hk !== 'arch') for (let j = -hr - 8; j <= hr + 8; j++) for (let i = -hr - 8; i <= hr + 8; i++) { const x = hx + i, y = hy + j; if (x < 0 || y < 0 || x >= G || y >= CB || inC(i, j, hr)) continue; if (inC(i, j, hr + 3)) ADD(BG, x, y, HG, 0.18); else if (inC(i, j, hr + 7)) ADD(BG, x, y, HG, 0.09); }
    if (hk === 'arch') {
      // a lit doorway: a round-topped arch of interior light with a two-pixel frame, glowing onto the wall round it
      const top = Math.round(clamp(TOP - DH - U(2, 12), 4, hy - hr * 2.2)), cy0 = top + hr, AF = [PFR[0], PFR[1]], inA = (x, y, r) => y >= cy0 ? Math.abs(x - hx) <= r : inC(x - hx, y - cy0, r);
      for (let y = Math.max(0, top - hr); y < hy; y++) for (let x = hx - hr * 2; x <= hx + hr * 2; x++) { if (x < 0 || x >= G) continue; const i = y * G + x;
        if (inA(x, y, hr)) { BG[i] = dzb(HR, 0.35 + 0.64 * (y - top) / (hy - top), x, y); DM[i] = 1; } else if (inA(x, y, hr + 2)) { BG[i] = AF[(x < hx) === (side > 0) ? 1 : 0]; DM[i] = 1; }
        else if (inA(x, y, hr + 6)) ADD(BG, x, y, HG, 0.16); }
    } else for (let j = -hr; j <= hr; j++) for (let i = -hr; i <= hr; i++) {
      const x = hx + i, y = hy + j; if (x < 0 || y < 0 || x >= G || y >= CB || !inC(i, j, hr)) continue;
      const edge = !inC(i, j, hr - 2); let v = HR[3];
      if (hk === 'moon') {
        if (hmode === 'part' && inC(i - crs * Math.round(hr * 0.45), j + Math.round(hr * 0.2), Math.round(hr * 0.92))) continue;
        v = edge && i * crs > 0 ? HR[2] : HR[3];
        // three round craters, flat, with a shadow lip
        for (const [ci, cj, cr] of [[-0.35, -0.3, 0.2], [0.3, 0.15, 0.14], [-0.1, 0.45, 0.11]]) { const r2 = Math.max(1, Math.round(hr * cr)), ox = Math.round(hr * ci), oy = Math.round(hr * cj); if (inC(i - ox, j - oy, r2)) v = inC(i - ox + 1, j - oy - 1, r2) ? HR[2] : HR[1]; }
      } else if (hk === 'lantern') {
        // a ribbed paper lantern: bright in the middle, five ribs that follow its round, dark caps
        const hwj = Math.sqrt(Math.max(0, hr * hr - j * j)), ribs = [-0.8, -0.4, 0, 0.4, 0.8].map(s => Math.round(s * hwj));
        v = Math.abs(i) < hwj * 0.42 ? HR[3] : Math.abs(i) < hwj * 0.8 ? HR[2] : HR[1];
        if (ribs.includes(i) && Math.abs(j) < hr - 2) v = Math.abs(i) < hwj * 0.42 ? HR[2] : HR[1];
        if (Math.abs(j) > hr - 3) v = okc(0.46, 0.07, 55);
      } else if (hk === 'porthole') {
        // a round window, a clean three-pixel frame, the street beyond brighter than the wall
        if (!inC(i, j, hr - 1)) v = PFR[0]; else if (!inC(i, j, hr - 3)) v = j < -i * 0.4 ? PFR[2] : PFR[1];
        else { v = dzb(POR, (j + hr) / (2 * hr), x, y); const sk = j > hr * 0.4 - Math.round(hs(Math.floor((i + hr) / 6), 0, 82) * hr * 0.3); if (sk) { v = MOOD === 'evening' ? okc(0.46, 0.04, 270) : okc(0.74, 0.04, 250); if (MOOD === 'evening' && (x >> 1) % 3 === 1 && (y >> 1) % 3 === 1 && hs(x >> 1, y >> 1, 83) < 0.3) v = okc(0.9, 0.1, 80); } }
      } else if (hk === 'sun') {
        if (hmode === 'part' && inC(i, j, hr - 3)) v = okc(0.42, 0.06, ambH);
        else { v = edge ? HR[2] : HR[3]; if (j > 0 && (j % 5 === 0 || (j % 5 === 1 && j > hr * 0.5))) continue; }
      } else {
        // (round 3, was a neon ring) the street lamp's frosted globe through the wet glass: one soft flat disc, a rim a step
        // darker on the side away from the room, a soft round shine high on the room's side
        v = edge && i * side < 0 ? HR[2] : HR[3];
        const sr = Math.max(2, Math.round(hr * 0.22)); if (inC(i + side * Math.round(hr * 0.4), j + Math.round(hr * 0.42), sr)) v = WHITE;
      }
      BG[y * G + x] = v; DM[y * G + x] = 1;
    }
    if (hk === 'lantern') { const CD = okc(0.4, 0.05, 40), TS = okc(0.7, 0.15, hH); for (let y = 0; y < hy - hr; y++) if (!DM[y * G + hx]) { P(BG, hx, y, CD); P(BG, hx + 1, y, tone(CD, 0.12)); } for (let y = hy + hr + 1; y < Math.min(CB - 1, hy + hr + 7); y++) { P(BG, hx, y, TS); P(BG, hx + 1, y, tone(TS, -0.08)); } }
    // the lamp's post and the little cap on its globe, behind the wet glass (no outline: it is background)
    if (hk === 'ring') { const PO = [okc(0.5, 0.04, ambH), okc(0.58, 0.04, ambH), okc(0.66, 0.035, hH)]; for (let y = hy + hr + 1; y < CB; y++) for (let q = -1; q <= 1; q++) if (!DM[y * G + hx + q]) P(BG, hx + q, y, PO[q + 1]);
      for (let j = 0; j < 3; j++) for (let q = -3 + (j === 0 ? 1 : 0); q <= 3 - (j === 0 ? 1 : 0); q++) P(BG, hx + q, hy - hr - 2 + j, j === 0 ? PO[2] : PO[1]); }
    const RIMC = hk === 'porthole' ? POR[3] : HR[3];

    // ---------- the shop's one thing on the wall (a menu board, a shelf of cups, a clock, a plant or a poster), clear of the window ----------
    if (wallThing && wallThing.kind !== 'none') {
      const { kind, WALL, paintH, tileH, evening } = wallThing, far = side > 0 ? 70 : 8, near = side > 0 ? 8 : 70;
      const clear = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (xx >= 0 && xx < G && yy >= 0 && yy < G && DM[yy * G + xx]) return false; return true; };
      const fits = (x, y, w, h) => clear(x - 2, y - 2, w + 4, h + 4) && (x + w < CX - cupMax - 3 || x > CX + cupMax + 3);
      const place = (w, h, y) => [near, far, side < 0 ? 40 : 38].map(x => Math.min(x, G - w - 3)).find(x => fits(x, y, w, h));
      if (kind === 'board') { const mw = 44, mh = 26, mx = place(mw, mh, 6); if (mx != null) { const my = 6, SLT = okc(0.56, 0.06, tileH), FRM = okc(0.62, 0.07, 60), FRL = okc(0.74, 0.06, 70), CHK = okc(0.92, 0.015, tileH), YEL = okc(0.9, 0.12, 90), PR = okc(0.84, 0.11, 30);
        for (let y = my; y < my + mh; y++) for (let x = mx; x < mx + mw; x++) { const e = x === mx || y === my || x === mx + mw - 1 || y === my + mh - 1, cn = (x === mx || x === mx + mw - 1) && (y === my || y === my + mh - 1); if (cn) continue; P(BG, x, y, e ? (y === my || x === mx ? FRL : FRM) : (x === mx + 1 || y === my + 1 || x === mx + mw - 2 || y === my + mh - 2) ? FRM : SLT); }
        for (let i = 0; i < 4; i++) { const y = my + 5 + i * 5, w = 14 + ri(12); for (let x = 0; x < w; x++) if ((x + i) % 6 !== 5) P(BG, mx + 4 + x, y, i === 1 ? YEL : CHK); P(BG, mx + mw - 9, y, PR); P(BG, mx + mw - 8, y, PR); P(BG, mx + mw - 6, y, PR); } } }
      else if (kind === 'shelf') { const sw = 36, sx = place(sw, 18, 30); if (sx != null) { const SH = [okc(0.72, 0.06, 60), okc(0.58, 0.06, 50)], CUc = [pick([okc(0.86, 0.08, 0), okc(0.88, 0.07, 160), okc(0.9, 0.07, 90), okc(0.86, 0.07, 240)]), okc(0.96, 0.02, keyH)]; for (let x = sx; x < sx + sw; x++) { P(BG, x, 46, SH[0]); P(BG, x, 47, SH[1]); } for (let k = 0; k < 3; k++) for (let j = 0; j < 9; j++) for (let x = 0; x < 8; x++) { if (j === 0 && (x === 0 || x === 7)) continue; P(BG, sx + 3 + k * 11 + x, 37 + j, j === 0 ? CUc[1] : x < 2 ? CUc[1] : k === 1 ? CUc[0] : tone(CUc[0], 0.04)); } } }
      else if (kind === 'clock') { const r = 8, cx0 = place(18, 18, 30); if (cx0 != null) { const ccx = cx0 + 9, ccy = 39, FC = okc(0.97, 0.015, keyH), RM = okc(0.66, 0.1, (paintH + 150) % 360), HN = okc(0.4, 0.04, paintH); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (inC(i, j, r)) P(BG, ccx + i, ccy + j, inC(i, j, r - 2) ? FC : RM); const hh = ri(4); for (let s = 0; s <= 3; s++) P(BG, ccx + [0, s, 0, -s][hh], ccy - [s, 0, -s, 0][hh], HN); for (let s = 0; s <= 5; s++) P(BG, ccx, ccy - s, HN); P(BG, ccx, ccy, RM); } }
      else if (kind === 'plant') { const px0 = place(18, 24, 24); if (px0 != null) { const px = px0 + 9, PT = okc(0.7, 0.12, 35), PT2 = okc(0.6, 0.12, 30), LF = mkR(U(125, 155), keyH, { n: 3, c: 0.11, d: 0.58, b: 0.8, s: 24 }); for (let y = 40; y < 48; y++) for (let x = -4; x <= 4; x++) { if (y === 47 && Math.abs(x) === 4) continue; P(BG, px + x, y, y === 40 ? tone(PT, 0.08) : x > 2 ? PT2 : PT); } for (const [ox, oy, r] of [[-4, 34, 4], [4, 33, 4], [0, 29, 5]]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (inC(i, j, r)) P(BG, px + ox + i, oy + j, j > r * 0.4 ? LF[0] : i < 0 && j < 0 ? LF[2] : LF[1]); } }
      else if (kind === 'poster') { const pw = 22, ph = 28, px = place(pw, ph, 6); if (px != null) { const pH = U(0, 360), PB2 = mkR(pH, keyH, { n: 3, c: 0.12, d: 0.62, b: 0.88, s: 20 }), IC = okc(0.98, 0.015, keyH), py = 6; for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { let v = y < ph * 0.66 ? PB2[2] : PB2[1]; const u = x - (pw >> 1), yy = y - 6; if (yy >= 0 && yy < 11 && Math.abs(u) <= 4 - (yy > 8 ? 1 : 0)) v = yy < 2 ? IC : PB2[0]; if (y >= ph - 6 && y < ph - 4 && x > 3 && x < pw - 4 && x % 4 !== 3) v = IC; P(BG, px + x, py + y, v); } } }
      void evening; void WALL;
    }
    const PEND = STALL === 'Corner Shop' && MOOD === 'evening';

    // ---------- the counter or ledge: wood, stone, laminate or steel; a flat top with a bright back edge and a rounded front ----------
    const mat = STALL === 'Night Market' ? wp([['wood', 3], ['steel', 1], ['laminate', 1]])[0] : STALL === 'Corner Shop' ? wp([['laminate', 2], ['stone', 2], ['wood', 1], ['steel', 1]])[0] : STALL === 'Park Kiosk' ? wp([['wood', 3], ['laminate', 1]])[0] : wp([['wood', 2], ['stone', 1], ['steel', 1]])[0];
    const dk = NIGHT ? 0.94 : 1;
    const CT = mat === 'wood' ? mkR(U(40, 66), keyH, { n: 4, c: U(0.06, 0.09), d: U(0.5, 0.58) * dk, b: U(0.8, 0.88) * dk, s: 16 })
      : mat === 'stone' ? mkR(keyH, keyH, { n: 4, c: 0.02, d: 0.68 * dk, b: 0.96 * dk, s: 10 })
      : mat === 'steel' ? mkR(230, keyH, { n: 4, c: 0.025, d: 0.6 * dk, b: 0.92 * dk, s: 20 })
      : mkR(((wallH >= 0 ? wallH : ambH) + U(-30, 30) + 360) % 360, keyH, { n: 4, c: U(0.04, 0.08), d: 0.62 * dk, b: 0.9 * dk, s: 24 });
    const CTS = tone(CT[1], -0.08, 1, ambH, 0.4);   // the counter's shadow, tinted toward the ambient
    for (let y = CB; y < G; y++) for (let x = 0; x < G; x++) {
      let v;
      if (y === CB) v = CT[3];
      else if (y < CF) { v = CT[2]; if (mat === 'wood' && (y - CB) % 5 === 3 && hs(x >> 4, y, 5) < 0.45) v = CT[1]; if (mat === 'steel' && y === CB + 3) v = CT[3]; }
      else if (y === CF) v = CT[3];
      else if (y < G - 2) v = CT[1];
      else v = CT[0];
      BG[y * G + x] = v;
    }
    // the light touches the counter: a flat pool under the round light, a step lighter
    { const px = clamp(hx, 0, G - 1), pw = Math.round(hr * (hk === 'porthole' || hk === 'arch' ? 1 : 1.3)), POOL = tone(CT[2], 0.05, 1.1, hH, 0.3); for (let y = CB + 1; y < CF; y++) for (let x = px - pw; x <= px + pw; x++) { if (x < 0 || x >= G) continue; const ex = (x - px) / pw, ey = (y - CB - 1) / (CF - CB); if (ex * ex + ey * ey * 1.6 <= 1 && BG[y * G + x] === CT[2]) BG[y * G + x] = POOL; } }
    if (PEND) { const bx = clamp(CX - side * (cupMax + 14), 8, G - 8), by = 14, SHd = [okc(0.62, 0.1, wallH), okc(0.5, 0.1, wallH)], BU = okc(0.98, 0.06, keyH); for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) if (inC(i, j, 9) && !inC(i, j, 3)) ADD(BG, bx + i, by + 4 + j, okc(0.5, 0.1, keyH), inC(i, j, 6) ? 0.2 : 0.1); for (let y = 0; y < by - 3; y++) { P(BG, bx, y, SHd[1]); } for (let j = 0; j < 4; j++) for (let i = -(2 + j); i <= 2 + j; i++) P(BG, bx + i, by - 3 + j, j === 0 ? SHd[0] : i < 0 ? SHd[0] : SHd[1]); for (let i = -1; i <= 1; i++) { P(BG, bx + i, by + 1, BU); P(BG, bx + i, by + 2, i ? BU : WHITE); } }
    // at the stall: what stands beside the cup (the sealing machine, the tea urn, or the toppings in their jars), outlined like the cup
    let machine = null;
    const OLof = u => { const [l, cc, h] = toOk(u); return okc(clamp(l * 0.42, 0.26, 0.34), Math.min(0.14, cc * 1.2 + 0.03), h); };
    if (FRAME === 'At the Stall') {
      const what = pick(['seal', 'urn', 'jars']), mh0 = pick([350, 160, 220, 80, 290]), MC = mkR(mh0, keyH, { n: 4, c: 0.08, d: 0.62, b: 0.92, s: 20 }), MOL = OLof(MC[1]), mx = CX - side * 40 - 14, my = CY - 36;
      machine = { x: mx, y: my, what };
      const box = (x0, y0, w, h, fill) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const cx2 = x === x0 || x === x0 + w - 1, cy2 = y === y0 || y === y0 + h - 1; if (cx2 && cy2) continue; P(BG, x, y, cx2 || cy2 ? MOL : fill(x - x0, y - y0)); } };
      if (what === 'seal') {
        box(mx, my, 28, CY - my, (i, j) => j === 1 ? MC[3] : i === 1 ? MC[3] : i === 26 ? MC[1] : j > 14 && j < 27 && i > 5 && i < 22 ? (j === 15 ? MOL : MC[0]) : MC[2]);
        const RED = okc(0.7, 0.16, 15); for (let x = mx + 6; x < mx + 22; x++) { P(BG, x, my + 12, RED); P(BG, x, my + 13, tone(RED, -0.1)); }
        txt(BG, bys, 'SEAL', mx + 14, my + 9, MOL, 'center');
      } else if (what === 'urn') {
        const ux = mx + 14, top = my + 4, uw = 10;
        for (let y = top; y < CY; y++) for (let x = -uw; x <= uw; x++) { const fy = y - top, w2 = fy < 2 ? uw - 2 + fy : uw; if (Math.abs(x) > w2) continue; const e = Math.abs(x) === w2 || y === top || y === CY - 1; P(BG, ux + x, y, e ? MOL : x < -uw + 3 ? MC[3] : x > uw - 3 ? MC[1] : MC[2]); }
        for (let x = -3; x <= 3; x++) P(BG, ux + x, top - 1, Math.abs(x) === 3 ? MOL : MC[3]); for (let x = -1; x <= 1; x++) P(BG, ux + x, top - 2, MOL);
        for (let y = top + 10; y < top + 13; y++) for (let x = -uw + 1; x < uw; x++) P(BG, ux + x, y, y === top + 10 ? okc(0.86, 0.1, 80) : okc(0.74, 0.11, 70));
        for (let k = 0; k < 4; k++) { P(BG, ux + side * (uw + 1 + k), CY - 10, MOL); P(BG, ux + side * (uw + 1 + k), CY - 9, k === 3 ? MOL : MC[1]); } P(BG, ux + side * (uw + 4), CY - 8, MOL);
      } else {
        const tc = tops.slice(0, 3);
        for (let k = 0; k < 3; k++) { const jx = mx + k * 10, jh = 14 + (k % 2) * 4, fill = tc[k] ? tc[k].col : teaC, FL = tone(fill, 0.08), LID = [okc(0.74, 0.12, [350, 160, 80][k]), okc(0.62, 0.12, [350, 160, 80][k])];
          for (let y = CY - jh; y < CY; y++) for (let x = 0; x < 9; x++) { const fy = y - (CY - jh), e = x === 0 || x === 8 || y === CY - 1 || fy === 0; if ((x === 0 || x === 8) && (fy === 0 || y === CY - 1)) continue; P(BG, jx + x, y, e ? MOL : fy < 3 ? (fy === 1 ? LID[0] : LID[1]) : fy === 3 ? MOL : x === 1 ? okc(0.96, 0.02, 230) : (x + y) % 3 ? fill : FL); } }
      }
      for (let x = mx - 1; x < mx + 30; x++) for (let y = CY; y < CY + 2; y++) if (BG[y * G + x] === CT[2] || BG[y * G + x] === CT[3]) P(BG, x, y, CTS);
    }
    // the cup's shadow on the counter, cast away from the light: a flat oval of the counter's shadow colour
    { const away = Math.sign(CX - hx) || side, sw = halfW(BOT) + 4; for (let y = CY - 1; y < CY + 3; y++) for (let x = CX - sw + away * 2; x <= CX + sw + away * 4; x++) { const ex = (x - CX - away * 3) / (sw + 1), ey = (y - CY - 0.5) / 2.6; if (ex * ex + ey * ey <= 1 && y < CF) P(BG, x, y, CTS); } }
    R();   // (pass 2: the background heart is now one of the charm motifs, chosen on the cute stream; the call keeps the layout stream where it was)

    // ---------- the toppings: each kind its own little sprite, drawn at whole sizes for this framing (never scaled) ----------
    // codes in a sprite: 1 outline, 2 light, 3 base, 4 shade, 5 white shine, 6 dark detail, 7 accent, 8 pale
    const KS = [1.0, 1.2, 1.45][SZ], SPR = {};
    const mkM = (w, h) => ({ w, h, m: new Uint8Array(w * h) });
    const fromRows = rows => { const o = mkM(rows[0].length, rows.length); rows.forEach((r, j) => { for (let i = 0; i < o.w; i++) { const ch = r[i]; o.m[j * o.w + i] = ch === '.' ? 0 : ch === '#' ? 9 : +ch; } }); return o; };
    const ovalM = (w, h) => { const o = mkM(w, h); ovalRows(w, h).forEach((rw, j) => { const x0 = (w - rw) >> 1; for (let i = x0; i < x0 + rw; i++) o.m[j * w + i] = 9; }); return o; };
    const rrectM = (w, h, cr) => { const o = mkM(w, h), ins = [[], [1], [2, 1], [3, 1, 1]][cr]; for (let j = 0; j < h; j++) { const k = Math.min(j, h - 1 - j), d = k < ins.length ? ins[k] : 0; for (let i = d; i < w - d; i++) o.m[j * w + i] = 9; } return o; };
    // the shared shading: an outline where asked, light on the top-left inside edge, shade on the bottom-right, the rest the base
    const shadeM = (o, ol, ring) => { const { w, h, m } = o, at = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] ? 1 : 0, E = new Uint8Array(w * h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (m[j * w + i] && (!at(i - 1, j) || !at(i + 1, j) || !at(i, j - 1) || !at(i, j + 1))) E[j * w + i] = 1;
      const out = new Uint8Array(w * h), inE = (i, j) => i >= 0 && j >= 0 && i < w && j < h ? E[j * w + i] : 1;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = m[j * w + i]; if (!v) continue; if (v !== 9) { out[j * w + i] = v; continue; }
        if (ol && E[j * w + i]) { out[j * w + i] = 1; continue; }
        const tl = ol ? inE(i - 1, j) && !E[j * w + i] || inE(i, j - 1) && !E[j * w + i] : !at(i - 1, j) || !at(i, j - 1), br = ol ? inE(i + 1, j) || inE(i, j + 1) : !at(i + 1, j) || !at(i, j + 1);
        out[j * w + i] = br && !(tl && ring) ? 4 : tl && ring ? 2 : 3; }
      return { w, h, c: out }; };
    const shine = (s, n) => { if (!n) return s; let bi = -1, bd = 1e9; for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const v = s.c[j * s.w + i]; if (v < 2 || v > 4) continue; const d = len(i - s.w * 0.3, j - s.h * 0.28); if (d < bd) { bd = d; bi = j * s.w + i; } } if (bi >= 0) { s.c[bi] = 5; if (n > 1 && s.c[bi + 1] >= 2 && s.c[bi + 1] <= 4) s.c[bi + 1] = 5; } return s; };
    const HEART = [['##.##', '#####', '.###.', '..#..'], ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], ['.###.###.', '#########', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....']];
    const STAR = [['..#..', '.###.', '#####', '.###.', '.#.#.'], ['...#...', '..###..', '#######', '.#####.', '..###..', '.##.##.'], ['....#....', '...###...', '...###...', '#########', '.#######.', '..#####..', '..#####..', '.###.###.', '.##...##.']];
    const BEAR = [['#...#', '#####', '.###.', '#####', '.###.', '##.##'], ['##...##', '#######', '.#####.', '..###..', '#######', '.#####.', '.##.##.'], ['.##...##.', '.#######.', '.#######.', '..#####..', '...###...', '#########', '.#######.', '.#######.', '.###.###.']];
    const RABBIT = [['#.#.', '#.#.', '###.', '#6##', '.##.'], ['.#.#..', '.#.#..', '.####.', '##6###', '######', '.####.'], ['.##.##..', '.##.##..', '.##.##..', '.######.', '###6####', '########', '########', '.######.']];
    function spriteFor(b) {
      const k = b.k, d = b.d, v = b.rot, nm = b.tp.e[0], key = k + '|' + d + '|' + (v & 3) + '|' + nm;
      if (SPR[key]) return SPR[key];
      let o, ol = d >= 5, ring = d >= 8, sh = d >= 7 ? 2 : 1, glassy = 0, s;
      switch (k) {
        case 'pearl': case 'mini': o = ovalM(d, d); ol = false; ring = false; if (nm === 'Gold-Leaf Pearls') { s = shine(shadeM(o, false, false), sh); for (const [i, j] of [[d - 3, d >> 1], [(d >> 1), d - 2]]) s.c[j * d + i] = 7; } break;
        case 'pop': o = ovalM(d, d); sh = 2; break;
        case 'crystal': o = ovalM(d, d); glassy = 0.62; sh = 2; break;
        case 'sago': o = ovalM(d, d); ol = false; glassy = 0.55; break;
        case 'seed': o = d >= 4 ? fromRows(['.88.', '8668', '8668', '.88.']) : fromRows(['.8.', '868', '.8.']); ol = false; glassy = 0.6; sh = 0; break;
        case 'ball': o = rrectM(d + 2, Math.max(3, Math.round(d * 0.75)), d >= 6 ? 2 : 1); break;
        case 'mochi': o = rrectM(d, d, d >= 7 ? 3 : 2); s = shine(shadeM(o, ol, ring), 1); for (let q = 0; q < 3; q++) { const i = 2 + Math.floor(hs(q, v, 91) * (d - 4)), j = 2 + Math.floor(hs(q, v, 92) * (d - 4)); if (s.c[j * d + i] === 3) s.c[j * d + i] = 8; } break;
        case 'cube': o = rrectM(d, d, 1); break;
        case 'clear': o = rrectM(d, d, 1); glassy = 0.72; break;
        case 'ice': o = rrectM(d, d, d >= 11 ? 3 : 2); glassy = 0.88; s = shadeM(o, true, false); for (const [i, j] of [[2, 2], [3, 2], [2, 3], [3, 3], [4, 2], [2, 4]]) if (i < d - 3 && j < d - 3 && (d >= 9 || i + j < 6)) s.c[j * d + i] = 5; s.c[(d - 3) * d + d - 3] = 2; break;
        case 'chunk': o = rrectM(d, d, 0); { const cr = v & 3, cs = Math.max(2, d >> 2); for (let j = 0; j < cs; j++) for (let i = 0; i < cs - j; i++) { const x = cr & 1 ? d - 1 - i : i, y = cr & 2 ? d - 1 - j : j; o.m[y * d + x] = 0; } } break;
        case 'blob': { const w = d + 2, h = Math.max(4, Math.round(d * 0.72)); o = mkM(w, h); for (let j = 0; j < h; j++) { const ins = j === 0 ? 3 : j === 1 ? 1 : 0; for (let i = ins; i < w - ins; i++) o.m[j * w + i] = j < 3 && j > 0 && i > ins && i < w - ins - 1 ? 7 : 9; } } break;
        case 'bean': o = d >= 4 ? fromRows(['.##.', '####', '###.', '.##.']) : fromRows(['.##', '###', '##.']); ol = false; sh = 0; break;
        case 'rice': o = fromRows(v & 1 ? ['##.', '.##'] : ['.##', '##.']); ol = false; sh = 0; break;
        case 'grain': o = ovalM(d + 1, d); ol = d >= 5; break;
        case 'crumb': o = fromRows([['##', '#.'], ['##', '.#'], ['#.', '##'], ['.#', '##']][v & 3]); ol = false; sh = 0; break;
        case 'petal': o = nm === 'Rose Petals' ? fromRows(v & 1 ? ['.##', '###', '##.'] : ['##.', '###', '.##']) : SZ === 2 ? fromRows(['..#..', '.###.', '##7##', '.###.', '..#..']) : fromRows(['.#.', '#7#', '.#.']); ol = false; sh = 0; break;
        case 'leaf': o = fromRows([['..####..', '.######.', '########', '.######.', '..####..'], ['..#..', '.###.', '#####', '#####', '#####', '.###.', '..#..'], ['...###', '..####', '.####.', '####..', '###...', '.#....'], ['###...', '####..', '.####.', '..####', '...###', '....#.']][v & 3]); ol = true; break;
        case 'slice': o = fromRows([['#####', '#888#', '.#8#.', '..#..'], ['.#####.', '#######', '##888##', '.#888#.', '..#8#..', '...#...'], ['..#####..', '.#######.', '###888###', '.##888##.', '..##8##..', '...###...', '....#....']][SZ]); ol = false; sh = 0; break;
        case 'wheel': o = ovalM(d, d); s = shadeM(o, true, false); { const c0 = (d - 1) / 2; for (let j = 0; j < d; j++) for (let i = 0; i < d; i++) { const q = s.c[j * d + i]; if (!q || q === 1) continue; const nE = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b2]) => s.c[(j + b2) * d + i + a] === 1); if (nE || Math.abs(i - c0) < 0.6 || Math.abs(j - c0) < 0.6) s.c[j * d + i] = 8; else s.c[j * d + i] = 3; } } break;
        case 'kiwi': o = ovalM(d, d); s = shadeM(o, true, false); { const c0 = (d - 1) / 2; for (let j = 0; j < d; j++) for (let i = 0; i < d; i++) { const q = s.c[j * d + i]; if (!q || q === 1) continue; const rr = len(i - c0, j - c0) / (d / 2); s.c[j * d + i] = rr < 0.3 ? 8 : rr < 0.62 && (i + j) % 2 === 0 && rr > 0.38 ? 6 : 3; } } break;
        case 'lychee': o = ovalM(Math.max(3, d - 1), d + 1); glassy = 0.72; if (nm === 'Longans') { s = shine(shadeM(o, ol, ring), 1); const w = o.w; s.c[(d >> 1) * w + (w >> 1)] = 6; } break;
        case 'grape': o = ovalM(Math.max(3, d - 1), d + 1); break;
        case 'berry': o = ovalM(d, d); ol = false; s = shine(shadeM(o, false, false), 1); s.c[d >> 1] = 6; break;
        case 'cherry': { o = ovalM(d, d); const w = d + 1, h = d + 2, o2 = mkM(w, h); for (let j = 0; j < d; j++) for (let i = 0; i < d; i++) o2.m[(j + 2) * w + i] = o.m[j * d + i]; o = o2; s = shine(shadeM(o, d >= 5, false), 1); s.c[1 * w + (d >> 1) + 1] = 7; s.c[0 * w + (d >> 1) + 2] = 7; s.c[0 * w + (d >> 1) + 1] = 0; break; }
        case 'wedge': { const w = d + 2, h = Math.max(3, (d >> 1) + 2), full = ovalM(w, h * 2 - 1); o = mkM(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) o.m[j * w + i] = full.m[(v & 1 ? j + h - 1 : j) * w + i]; s = shadeM(o, true, false); break; }
        case 'pulp': o = ovalM(d, d); glassy = 0.7; s = shine(shadeM(o, ol, false), 1); s.c[(d >> 1) * d + (d >> 1)] = 6; s.c[((d >> 1) + 1) * d + (d >> 1) - 1] = 6; break;
        case 'sac': o = fromRows(v & 1 ? ['.#', '##', '#.'] : ['#.', '##', '.#']); ol = false; glassy = 0.75; sh = 0; break;
        case 'strip': { const L2 = d + 4, th = SZ ? 4 : 3; o = (v & 3) === 1 ? rrectM(th, L2, 1) : rrectM(L2, th, 1); ol = true; glassy = 0.85; sh = 1; break; }
        case 'diamond': { const w = d | 1; o = mkM(w, w); const c0 = w >> 1; for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) if (Math.abs(i - c0) + Math.abs(j - c0) <= c0) o.m[j * w + i] = 9; break; }
        case 'marsh': o = rrectM(d, Math.max(2, d - 1), d >= 5 ? 1 : 0); s = shadeM(o, ol, false); for (let i = 0; i < o.w; i++) { const q = (ol ? 1 : 0) * o.w + i; if (s.c[q] >= 2 && s.c[q] <= 4) s.c[q] = nm[0] === 'T' ? 7 : 8; } break;
        case 'riceball': o = ovalM(d, d); s = shine(shadeM(o, true, false), 1); for (const [i, j] of [[d - 3, d - 3], [d - 4, d - 3], [d - 3, d - 4]]) if (s.c[j * d + i] > 1) s.c[j * d + i] = 6; break;
        case 'star': o = fromRows(STAR[SZ]); break;
        case 'heart': o = fromRows(HEART[SZ]); glassy = 0.82; break;
        case 'bear': o = fromRows(BEAR[SZ]); glassy = nm[0] === 'S' ? 0.9 : 0.8; break;
        case 'rabbit': o = fromRows(RABBIT[SZ]); glassy = 0.9; ol = SZ > 0; break;
        case 'crescent': { o = ovalM(d, d); const cx2 = d * 0.78, cy2 = d * 0.32, rr = d * 0.42; for (let j = 0; j < d; j++) for (let i = 0; i < d; i++) if ((i + 0.5 - cx2) ** 2 + (j + 0.5 - cy2) ** 2 < rr * rr) o.m[j * d + i] = 0; break; }
        case 'blossom': o = ovalM(d, d); glassy = 0.45; s = shine(shadeM(o, true, false), 1); { const c0 = d >> 1; for (const [i, j] of [[0, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]) s.c[(c0 + j) * d + c0 + i] = 7; s.c[c0 * d + c0] = 8; } break;
        case 'oyster': { // the guest from Lungful: an oyster lying open on the bottom, its top shell raised to show the nacre, the pearl sitting in it
          const w = Math.min(15, d | 1), h = Math.round(w * 0.75), ow = mkM(w, h), top = ovalM(w, h + (h & 1 ? 0 : 1)); o = ow;
          for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (top.m[j * w + i]) o.m[j * w + i] = j < h * 0.45 ? 8 : 9;
          s = shadeM(o, true, false); for (let j = Math.ceil(h * 0.45); j < h; j++) for (let i = 0; i < w; i++) if (s.c[j * w + i] > 1 && s.c[j * w + i] < 5) s.c[j * w + i] = (j - Math.ceil(h * 0.45)) % 2 ? 4 : 3;
          const pr = Math.max(2, Math.round(w * 0.18)), pc = w >> 1, pj = Math.round(h * 0.45); for (let j = -pr; j <= pr; j++) for (let i = -pr; i <= pr; i++) if (inC(i, j, pr)) s.c[(pj + j) * w + pc + i] = i + j > 1 ? 7 : 5;
          break; }
        default: o = ovalM(d, d);
      }
      if (!s) s = shine(shadeM(o, ol, ring), glassy ? 1 : sh);
      s.glassy = glassy; SPR[key] = s; return s;
    }
    // each topping's few colours (outline, light, base, shade, shine, dark detail, accent, pale), from its own colour under the light
    const palOf = b => {
      if (b.k === 'oyster') return [0, okc(0.36, 0.035, 250), okc(0.97, 0.02, 320), okc(0.6, 0.03, 245), okc(0.5, 0.03, 250), okc(0.99, 0.01, 300), 0, okc(0.86, 0.045, 300), okc(0.92, 0.04, 340)];
      // ice: pale mint and white, a soft round shine, a mint outline
      if (b.k === 'ice') return [0, okc(0.72, 0.06, 190), okc(0.99, 0.012, 180), okc(0.95, 0.03, 178), okc(0.89, 0.045, 185), WHITE, 0, 0, 0];
      const cc = b.c, [l, ch, h] = toOk(cc), nm = b.tp.e[0], dark = l < 0.45;
      const OL = b.k === 'ice' ? okc(0.66, 0.06, 225) : b.k === 'wheel' ? okc(clamp(l - 0.12, 0.3, 0.75), Math.min(0.2, ch * 1.2), h) : b.k === 'wedge' ? (nm.indexOf('Apple') >= 0 ? okc(0.56, 0.17, 25) : nm.indexOf('Pear') >= 0 ? okc(0.68, 0.12, 110) : okc(0.62, 0.15, 35)) : b.k === 'kiwi' ? okc(0.46, 0.06, 60) : b.k === 'riceball' ? okc(0.72, 0.02, 250) : b.k === 'oyster' ? okc(0.36, 0.03, 250) : okc(clamp(l * 0.55, 0.29, 0.56), Math.min(0.2, ch * 1.25 + 0.02), h);
      const base = b.k === 'riceball' ? okc(0.97, 0.008, 85) : b.k === 'oyster' ? okc(0.52, 0.03, 250) : cc;
      return [0, OL, dark ? okc(l + 0.12, ch * 0.9, h) : okc(Math.min(0.98, l + 0.07), ch * 0.85, (h + hd(h, keyH) * 0.2 + 360) % 360), base, dark ? okc(Math.max(0.16, l - 0.07), ch, h) : okc(l - 0.09, Math.min(0.24, ch * 1.08), (h + hd(h, ambH) * 0.2 + 360) % 360),
        okc(0.98, 0.012, keyH), b.k === 'kiwi' || b.k === 'pulp' || b.k === 'lychee' ? okc(0.22, 0.03, 60) : b.k === 'rabbit' ? okc(0.6, 0.2, 20) : b.k === 'berry' ? okc(Math.max(0.2, l - 0.15), ch, h) : b.k === 'seed' ? cc : b.k === 'riceball' ? cc : b.k === 'oyster' ? okc(0.86, 0.04, 300) : okc(0.3, 0.04, h),
        nm === 'Gold-Leaf Pearls' ? okc(0.86, 0.15, 90) : b.k === 'cherry' ? okc(0.6, 0.12, 135) : b.k === 'blossom' ? cc : b.k === 'blob' ? (nm === 'Egg Pudding' ? okc(0.6, 0.13, 55) : okc(l - 0.12, ch, h)) : b.k === 'marsh' ? okc(0.72, 0.09, 60) : okc(0.86, 0.12, 95),
        b.k === 'blossom' ? okc(0.9, 0.12, 95) : b.k === 'seed' ? okc(0.88, 0.02, 150) : b.k === 'oyster' ? okc(0.94, 0.03, 340) : okc(0.97, 0.02, h)];
    };

    // ---------- the bodies ----------
    let level0 = TOP + 9 + (ICE === 'Extra Ice' ? 0 : 3) + (SZ === 2 ? 3 : 0);
    let level = level0;
    const bodies = [];
    const addBody = (tp, x, y) => { const k = bodies.length, rough = tp.twist === 'Homemade' || tp.e[0].indexOf('Hand-Rolled') >= 0, kd = tp.e[1], hsz = ['star', 'heart', 'bear', 'rabbit', 'slice', 'petal', 'rice', 'crumb', 'sac', 'seed', 'leaf'].includes(kd);
      let d = Math.max(2, Math.round(2 * tp.e[4] * KS)); if (rough) d += hs(k, 3, 77) < 0.35 ? -1 : hs(k, 3, 77) > 0.7 ? 1 : 0; if (kd === 'oyster') d = [11, 13, 15][SZ];
      const b = { tp, k: kd, d, r: 0, dens: tp.e[3], x, y, vx: 0, vy: 0, rot: ri(8), gone: false, up: -1, c: tp.rb ? RB[k % RB.length] : tp.col };
      const sp = spriteFor(b); b.r = hsz ? Math.max(sp.w, sp.h) / 2 : Math.max(sp.w, sp.h) / 2; b.pal = palOf(b); bodies.push(b); };
    for (const tp of ICE !== 'No Ice' ? tops.concat([iceTop]) : tops) { const cnt = Math.round(tp.e[5] * (tp.twist === 'Extra' ? 1.5 : 1) * (FRAME === 'At the Stall' ? 0.7 : 0.8)); for (let i = 0; i < Math.max(1, cnt); i++) addBody(tp, CX + (R() - 0.5) * HW, TOP + 14 + R() * (BOT - TOP - 20)); }
    // the straw: through the lid, its foot in the cup; drawn at one of a few clean pixel slopes (straight, 1:4, 1:3, 1:2, 1:1)
    const SLOPES = [[0, 1], [1, 4], [1, 3], [1, 2], [1, 1]], SWD = [4, 5, 6][SZ];   // the straw's width, outline to outline
    // (pass 3) as in the founder's pick: through the lid a little off the middle, its foot leaning across into the toppings
    const lidY0 = (mug ? TOP : TOP - 1 - DH), UPS = clamp(TOP - DH - 7, 8, 24);
    const lidX = CX - side * Math.round(HW * (milk || bag ? 0.15 : 0.3));
    const straw = { fx: milk ? lidX + 0 * ri(3) : CX + side * (Math.round(HW * 0.12) + ri(3) - 1), fy: BOT - 5, tfx: 0, tfy: 0 };
    let slope = [0, 1], sdir = 0;
    const qOff = dy => sdir * Math.sign(dy) * Math.floor(Math.abs(dy) * slope[0] / slope[1]);
    const setSlope = () => { const fy = Math.round(straw.fy), dy = fy - lidY0, s = dy > 0 ? (straw.fx - lidX) / dy : 0; sdir = Math.sign(s);
      const order = SLOPES.slice().sort((a, b) => Math.abs(Math.atan(Math.abs(s)) - Math.atan(a[0] / a[1])) - Math.abs(Math.atan(Math.abs(s)) - Math.atan(b[0] / b[1])));
      for (const sl of order) { slope = sl; if (Math.abs(footX() - CX) <= halfW(fy) - 2 - (SWD >> 1)) return; } slope = SLOPES[0]; };
    const footX = () => lidX + qOff(Math.round(straw.fy) - lidY0);
    const strawTop = () => [lidX + qOff(-UPS), lidY0 - UPS];
    setSlope();
    straw.tfx = straw.fx; straw.tfy = straw.fy;
    let swirl = 0, suck = 0, shake = 0;
    const sounds = { slurp: 0, clack: 0 };
    const out = [], sparks = [], bubbles = [];
    let eaten = 0, finished = false, pour = 0, pourBodies = [];
    function step(dt) {
      const sx = Math.sin(shake * 40) * shake * 2, fx = footX();
      for (const b of bodies) {
        if (b.gone) continue;
        if (b.up >= 0) continue;
        if (b.tp.guest) { b.x = CX - side * HW * 0.4; b.y = BOT - 2 - Math.round(b.r * 0.55); continue; }
        const wet = b.y > level;
        if (wet) { b.vy += (b.dens - 0.5) * 70 * dt; if (b.dens < 0.3 && b.y < level + b.r + 1) b.vy -= 20 * dt; }
        else b.vy += 60 * dt;
        if (wet && swirl > 0.02) { const dx = b.x - CX, dy = b.y - (level + BOT) / 2; b.vx += -dy * 0.5 * swirl * dt * 6; b.vy += dx * 0.5 * swirl * dt * 2; }
        if (shake > 0.05) { b.vx += sx * 30 * dt; b.vy -= (L() - 0.3) * 50 * shake * dt; }
        if (suck > 0) {
          const dx = fx - b.x, dy = straw.fy - b.y, d = len(dx, dy) || 1;
          if (d < 11) { b.vx += dx / d * 50 * dt * suck; b.vy += dy / d * 50 * dt * suck; }
          if (d < b.r + 3.4 && b.k !== 'ice' && b.k !== 'blob' && b.tp.e[4] < 4.2 && !bodies.some(o => o.up >= 0 && o.up < 8)) { b.up = 0; sounds.slurp++; }
        }
        b.vx *= wet ? Math.pow(0.12, dt) : Math.pow(0.6, dt); b.vy *= wet ? Math.pow(0.2, dt) : 1;
        b.x += b.vx * dt; b.y += b.vy * dt;
      }
      for (let it = 0; it < 2; it++) {
        for (let i = 0; i < bodies.length; i++) { const p = bodies[i]; if (p.gone || p.up >= 0) continue; for (let j = i + 1; j < bodies.length; j++) { const q = bodies[j]; if (q.gone || q.up >= 0) continue; const dx = q.x - p.x, dy = q.y - p.y, rr = p.r + q.r - 0.6; if (dx > rr || dx < -rr || dy > rr || dy < -rr) continue; const d2 = dx * dx + dy * dy; if (d2 < rr * rr && d2 > 1e-5) { const d = Math.sqrt(d2), o = (rr - d) / 2, nx = dx / d, ny = dy / d, fp = p.tp.guest ? 0 : q.tp.guest ? 2 : 1, fq = 2 - fp; p.x -= nx * o * fp; p.y -= ny * o * fp; q.x += nx * o * fq; q.y += ny * o * fq; } } }
        for (const b of bodies) {
          if (b.gone || b.up >= 0 || b.tp.guest) continue;
          // the straw as a capsule from its foot up to the lid
          const ax = fx, ay = straw.fy, bx = lidX, by = lidY0, ex = bx - ax, ey = by - ay, l2 = ex * ex + ey * ey || 1; const tt = clamp(((b.x - ax) * ex + (b.y - ay) * ey) / l2, 0, 1); const px = ax + ex * tt, py = ay + ey * tt, dx = b.x - px, dy = b.y - py, d = len(dx, dy), rr = b.r + SWD / 2 + 0.5;
          if (d < rr && d > 1e-4) { b.x = px + dx / d * rr; b.y = py + dy / d * rr; b.vx += dx / d * 6; b.vy += dy / d * 4; }
          const hw = halfW(Math.round(b.y)) - 1 - b.r; if (b.x < CX - hw) { b.x = CX - hw; b.vx = Math.abs(b.vx) * 0.3; } if (b.x > CX + hw) { b.x = CX + hw; b.vx = -Math.abs(b.vx) * 0.3; } if (b.y > BOT - 1 - b.r) { b.y = BOT - 1 - b.r; b.vy = Math.min(0, b.vy); } if (b.y < TOP + 2 + b.r) { b.y = TOP + 2 + b.r; b.vy = Math.max(0, b.vy); }
        }
      }
    }
        for (let i = 0; i < 200; i++) step(1 / 30);

    // ---------- drawing ----------
    const STRAWS = [[0, 0.13], [158, 0.11], [92, 0.13], [238, 0.11], [300, 0.11], [32, 0.14], [345, 0.15], [200, 0.1]];
    const sH = pick(STRAWS), STR = [OLof(okc(0.72, sH[1], sH[0])), okc(0.86, sH[1] * 0.7, (sH[0] + hd(sH[0], keyH) * 0.2 + 360) % 360), okc(0.75, sH[1], sH[0]), okc(0.66, sH[1] * 1.05, (sH[0] + hd(sH[0], ambH) * 0.2 + 360) % 360)], STRAWC = STR[2], striped = R() < 0.4;
    R();
    let NOW = 0, frameN = 0;
    // ---------- (pass 2) faces: fifteen resting faces, each drawn as pixel art at three sizes ----------
    // 'big' (a 3x4 eye box: the cup), 'mid' (2x3: the critters and the big lights), 'small' (2x2: pearls and little things).
    // Eye templates are the LEFT eye (e eye, w white, i iris, s star, h heart, H its shine); the right eye is its mirror, or, where
    // the catch-lights must stay top-left (nm), the same template moved across. Open eyes (open) blink.
    const EYES = {
      dot: { huge: ['.ee.', 'wwee', 'wwee', 'eeee', 'eewe', '.ee.'], big: ['wwe', 'eee', 'eee', 'eew'], mid: ['we', 'ee', 'ee'], small: ['we', 'ee'], nm: 1, open: 1 },
      anime: { huge: ['.eee.', 'eeeee', 'ewwie', 'ewiie', 'eiiwe', 'eiiie', '.eee.'], big: ['.eee.', 'eeeee', 'ewwie', 'eiiwe', '.eie.'], mid: ['eeee', 'ewie', 'eiwe', '.ee.'], small: ['wi', 'ie'], nm: 1, open: 1 },
      round: { huge: ['.eee.', 'ewwee', 'ewwee', 'eeeee', 'eeewe', '.eee.'], big: ['.eee.', 'ewwee', 'eweee', 'eeewe', '.eee.'], mid: ['.ee.', 'ewee', 'eeee', '.ee.'], small: ['we', 'ee'], nm: 1, open: 1 },
      star: { huge: ['...s...', '..sss..', 'sssssss', '.swsss.', '..sss..', '.ss.ss.', '.s...s.'], big: ['..s..', '.sss.', 'sswss', '.sss.', '.s.s.'], mid: ['.s.', 'sws', '.s.'], small: ['.s.', 'sws', '.s.'], open: 1 },
      heart: { huge: ['.hh.hh.', 'hHHhhhh', 'hHhhhhh', 'hhhhhhh', '.hhhhh.', '..hhh..', '...h...'], big: ['hh.hh', 'hHhhh', '.hhh.', '..h..'], mid: ['h.h', 'hhh', '.h.'], small: ['h.h', '.h.'], open: 1 },
      side: { huge: ['.ee.', 'eeww', 'eeww', 'eeee', 'weee', '.ee.'], big: ['eww', 'eee', 'eee', 'wee'], mid: ['ew', 'ee', 'ee'], small: ['ew', 'ee'], nm: 1, open: 1 },
      happy: { huge: ['.....', '.eee.', 'e...e', 'e...e'], big: ['...', '.e.', 'e.e', 'e.e'], mid: ['....', '.ee.', 'e..e'], small: ['.e.', 'e.e'] },
      line: { huge: ['....', '....', '....', 'eeee'], big: ['...', '...', 'eee'], mid: ['..', 'ee'], small: ['..', 'ee'] },
      sleep: { huge: ['.....', '.....', '.....', 'eeeee', 'e....'], big: ['....', '....', 'eeee', 'e...'], mid: ['...', 'eee', 'e..'], small: ['..', 'ee'] },
      u: { huge: ['.....', '.....', 'e...e', 'e...e', '.eee.'], big: ['....', 'e..e', '.ee.'], mid: ['...', 'e.e', '.e.'], small: ['e.e', '.e.'] },
      squeeze: { huge: ['ee...', '..ee.', '....e', '..ee.', 'ee...'], big: ['e..', '.e.', '..e', '.e.', 'e..'], mid: ['e.', '.e', 'e.'], small: ['e.', '.e', 'e.'] },
    };
    // mouths, centred under the eyes (m the open mouth, p a tongue, c a beak)
    const MOUTHS = {
      u: { huge: ['e...e', '.eee.'], big: ['e...e', '.eee.'], mid: ['e...e', '.eee.'], small: ['e.e', '.e.'] },
      v: { huge: ['e.e', '.e.'], big: ['e.e', '.e.'], mid: ['e.e', '.e.'], small: ['e.e', '.e.'] },
      w: { huge: ['e..e..e', '.ee.ee.'], big: ['e.e.e', '.e.e.'], mid: ['e.e.e', '.e.e.'], small: ['e.e', '.e.'] },
      D: { huge: ['eeeeeee', 'emmmmme', '.emmpe.', '..eee..'], big: ['eeeee', 'emmpe', '.eee.'], mid: ['eeeee', '.epe.'], small: ['eee', '.p.'] },
      o: { huge: ['.eee.', 'emmme', 'emmme', '.eee.'], big: ['.ee.', 'e..e', '.ee.'], mid: ['ee', 'ee'], small: ['e'] },
      flat: { huge: ['eee'], big: ['eee'], mid: ['eee'], small: ['ee'] },
      wave: { huge: ['.e.e.e.', 'e.e.e.e'], big: ['.e.e.', 'e.e.e'], mid: ['.e.e.', 'e.e.e'], small: ['e.e'] },
      blep: { huge: ['eeeee', '..pp.', '..pp.'], big: ['eeeee', '..pp.', '..pp.'], mid: ['eeee', '..pp'], small: ['eee', '..p'] },
      e3: { huge: ['ee.', '..e', '.e.', '..e', 'ee.'], big: ['ee.', '..e', 'ee.'], mid: ['ee.', '..e', 'ee.'], small: ['e.', '.e', 'e.'] },
      beak: { huge: ['ccc', '.c.'], big: ['ccc', '.c.'], mid: ['ccc', '.c.'], small: ['cc'] },
    };
    // cheeks under the outer corner of each eye: ovals, heavy blush, little hearts, freckles, three blush lines, or none
    const CHEEKS = {
      oval: { huge: ['.bbb.', 'bbbbb', '.bbb.'], big: ['bbb', 'bbb'], mid: ['bb'], small: ['b'] }, heavy: { huge: ['.bbbb.', 'bbbbbb', 'bbbbbb', '.bbbb.'], big: ['.bbb', 'bbbb'], mid: ['bbb'], small: ['b'] },
      heart: { huge: ['bb.bb', 'bbbbb', '.bbb.', '..b..'], big: ['b.b', 'bbb', '.b.'], mid: ['bb'], small: ['b'] }, freck: { huge: ['f.f.', '.f.f'], big: ['f.f', '.f.'], mid: ['f.f'], small: ['f'] },
      lines: { huge: ['.b.b.b', 'b.b.b.'], big: ['.b.b', 'b.b.'], mid: ['.b', 'b.'], small: ['b'] },
    };
    const FDEF = {
      dot: { L: 'dot', m: 'u' }, happy: { L: 'happy', m: 'v' }, anime: { L: 'anime', m: 'v' }, star: { L: 'star', m: 'o' }, heart: { L: 'heart', m: 'u' },
      wink: { L: 'dot', R: 'happy', m: 'u' }, sleepy: { L: 'sleep', m: 'o', ex: 'z' }, cat: { L: 'dot', m: 'w' }, grin: { L: 'dot', m: 'D' },
      amazed: { L: 'round', m: 'o' }, squeeze: { L: 'squeeze', m: 'wave' }, shy: { L: 'side', m: 'flat', ch: 'heavy', sw: 1 },
      content: { L: 'u', m: 'v', ch: 'heavy' }, blep: { L: 'dot', m: 'blep' }, whistle: { L: 'dot', m: 'e3', ex: 'note' },
      // reactions
      yum: { L: 'happy', m: 'D' }, yumH: { L: 'heart', m: 'D' }, yumS: { L: 'star', m: 'D' },
      eek: { L: 'round', m: 'o' }, eekX: { L: 'squeeze', m: 'wave', sw: 1 }, eekD: { L: 'dot', m: 'o', sw: 1 },
    };
    const EYEC = [okc(0.3, 0.08, 330), okc(0.29, 0.08, 265), okc(0.31, 0.06, 40)], IRIS = [okc(0.62, 0.11, 195), okc(0.58, 0.14, 300), okc(0.62, 0.14, 5), okc(0.64, 0.12, 145), okc(0.66, 0.1, 245)];
    const STARC = [okc(0.74, 0.15, 350), okc(0.76, 0.11, 235), okc(0.8, 0.12, 165)], FCOL = { w: WHITE, h: okc(0.62, 0.19, 12), H: okc(0.92, 0.05, 10), m: okc(0.46, 0.13, 12), p: okc(0.74, 0.13, 8), d: okc(0.86, 0.07, 225), D: WHITE, c: okc(0.76, 0.13, 55) };
    // one face's look: the kind, its eye colour (on the body it sits on), its cheeks, sometimes little round brows
    const mkFace = (kind, ec, bc, bodyH) => { const d = FDEF[kind], col = Object.assign({}, FCOL, { e: ec, b: bc, f: tone(bc, -0.12, 1.1), i: qp(IRIS) });
      const sc = STARC.filter(u => Math.abs(hd(toOk(u)[2], bodyH == null ? 0 : bodyH)) > 50); col.s = sc.length ? qp(sc) : STARC[1];
      const ch = d.ch || qw([['oval', 6], ['none', 5], ['lines', 2], ['freck', 1], ['heart', 0.5]]), brow = EYES[d.L].open && !d.R && Q() < 0.06;
      return Object.assign({ kind, ch, brow, col }, d); };
    const FSZ = { huge: [4, 5], big: [3, 4], mid: [2, 3], small: [2, 2], tiny: [1, 1] };
    const tpl = (buf, rows, x0, y0, col, flip) => { const w = rows[0].length; for (let j = 0; j < rows.length; j++) for (let i = 0; i < w; i++) { const ch = rows[j][flip ? w - 1 - i : i]; if (ch !== '.' && col[ch]) P(buf, x0 + i, y0 + j, col[ch]); } };
    // cx is the face's middle pixel, ey the eyes' top row, gap the space between the eyes; react (a face kind) replaces the resting
    // face for a moment, blink closes open eyes to a line
    function drawFace(buf, cx, ey, gap, size, f, react, blink) {
      const r = react ? Object.assign({}, f, FDEF[react], { ch: f.ch === 'none' ? 'oval' : f.ch }) : f, [ew, eh] = FSZ[size], h = gap >> 1, x0L = cx - h - ew, col = f.col;
      const kL = blink && EYES[r.L].open ? 'line' : r.L, kR = blink && EYES[r.R || r.L].open ? 'line' : r.R || r.L, tall = size !== 'tiny' && EYES[kL][size].length > eh ? 1 : 0;
      if (size === 'tiny') { const op = k => EYES[k].open && k !== 'heart' && k !== 'star'; for (const sd of [-1, 1]) P(buf, cx + sd * (h + 1), ey, op(sd < 0 ? kL : kR) ? col.e : col.e); if (!(blink || !op(kL))) { P(buf, cx - h - 1, ey - 1, col.e); P(buf, cx + h + 1, ey - 1, col.e); } P(buf, cx, ey + 2, ['D', 'o', 'blep'].includes(r.m) ? col.m : col.e); return; }
      const ch = CHEEKS[r.ch]; if (ch) { const rows = ch[size], tw = rows[0].length, xa = x0L - tw + 1, ya = ey + eh + tall + (f.chDy || 0); tpl(buf, rows, xa, ya, col, false); tpl(buf, rows, 2 * cx - xa - tw + 1, ya, col, true); }
      for (const sd of [-1, 1]) { const k = sd < 0 ? kL : kR, E = EYES[k], rows = E[size], tw = rows[0].length, xaL = x0L - ((tw - ew) >> 1);
        tpl(buf, rows, sd < 0 ? xaL : 2 * cx - xaL - tw + 1, ey, col, sd > 0 && !E.nm); }
      if (r.brow && size !== 'small' && EYES[kL].open) { const bw = size === 'huge' ? 3 : 2, xa = x0L + (size === 'mid' ? 0 : 1); for (let i = 0; i < bw; i++) { P(buf, xa + i, ey - 2, col.e); P(buf, 2 * cx - xa - i, ey - 2, col.e); } }
      const M = MOUTHS[r.m][size], mw = M[0].length; tpl(buf, M, cx - (mw >> 1) + (r.m === 'e3' ? 1 : 0), ey + eh + (size === 'huge' ? 1 : 0) + (f.mDy || 0), col, false);
      if (r.sw) tpl(buf, size === 'big' || size === 'huge' ? ['.d.', 'dDd', 'ddd', '.d.'] : ['.d', 'dd'], 2 * cx - x0L + 2, ey - (size === 'mid' || size === 'small' ? 2 : 3), col, false);
    }
    ri(70); ri(90);   // (pass 3) were the cup face's blink timing: kept so the layout stream does not shift
    function drawBody(b, X, Y) {
      const s = spriteFor(b), x0 = Math.round(X) - (s.w >> 1), y0 = Math.round(Y) - (s.h >> 1), pal = b.pal, gl = s.glassy;
      for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const q = s.c[j * s.w + i]; if (!q) continue; const x = x0 + i, y = y0 + j; if (x < 0 || y < 0 || x >= G || y >= G) continue; let v = pal[q];
        if (gl && (q === 2 || q === 3 || q === 4 || q === 8)) v = mix(F[y * G + x], v, gl);
        F[y * G + x] = v; if (TOPM) { const tidx = y * G + x; TOPM[tidx] = b.tp.guest ? (q | 16) : q; OBJM[tidx] = 1; } }
      // how it was made shows: frost on frozen fruit, a fresh gloss, a honey glint
      const tw = b.tp.twist, cx = x0 + (s.w >> 1), cy = y0 + (s.h >> 1);
      if (tw === 'Frozen') { P(F, x0 + 1, y0, WHITE); P(F, x0 + 2, y0, WHITE); P(F, x0, y0 + 1, WHITE); }
      else if (tw === 'Fresh-Made') P(F, cx + 1, y0 + 1, pal[5]);
      else if (tw === 'Honey-Soaked') P(F, cx, y0 + s.h - 1, H('#f0b848'));
      // a rare one catches the light now and then in its tier's colour: a little four-point twinkle
      if (RANK[b.tp.ct] >= 2 && Math.sin(NOW * 2.6 + b.rot * 1.9 + b.x * 0.3) > 0.9) { const tc = H(TIER[b.tp.ct][0]), tx = x0 + s.w, ty = y0 - 1; P(F, tx, ty, WHITE); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P(F, tx + i, ty + j, tc); }
    }
    const cupTint = jar ? H('#dcf2f2') : CUP === 'Frosted Cup' ? H('#f2f6f8') : H('#e8f4fa'), TINT = CUP === 'Frosted Cup' ? 0.55 : 0.22;
    const OLT = OLof(teaC), OLG = okc(0.34, 0.05, 230);
    // the tea as a lit ramp: its shadow side turns toward the ambient, its lit side toward the light; the lit side faces the light
    const litS = Math.sign(hx - CX) || -side, [tL, tC, tH] = toOk(teaC), ttw = Math.sign(hd(tH, keyH)) || 1;
    const TEAR = [-0.14, -0.07, 0, 0.06, 0.12].map((dl, i) => i === 2 ? teaC : okc(clamp(tL + dl, 0.12, 0.97), tC * (i === 0 || i === 4 ? 0.85 : 1.05), (tH + ttw * (i - 2) * 7 + 360) % 360));
    const BPEA = mix(teaC, H('#9a58c8'), 0.5), BPEAR = [tone(BPEA, -0.07), BPEA, tone(BPEA, 0.06)];
    const drops = []; // condensation, if there is ice
    if (ICE !== 'No Ice') for (let k = 0; k < 7; k++) { const y = TOP + 6 + ri(Math.round((BOT - TOP) * 0.8)); drops.push({ y, x: ri(1000) / 1000, sl: R() < 0.25 ? 0.5 + R() : 0 }); }
    let cardBox = null, hover = null, strip = null, cardLit = false;
    const REG = new Uint8Array(G * G), STRM = new Uint8Array(G * G);
    function drawCup(t) {
      const sx = Math.round(Math.sin(shake * 40) * shake * 2), T0 = TOP + sqz, lidY = lidY0 + sqz, lv = Math.round(level);
      // the cup's silhouette this frame: 1 the body, 2 the lid or rim seen from above, 3 the dome, 4 the bottle's cap, 5 the mug's handle, 6 the jar's lid, 7 the bag's loop
      let x0 = G, x1 = 0, y0 = G;
      REG.fill(0); STRM.fill(0); if (TOPM) TOPM.fill(0);
      const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < G && y < G) { REG[y * G + x] = v; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; } };
      for (let y = T0; y <= BOT; y++) { const hw = halfW(y); for (let x = CX - hw; x <= CX + hw; x++) set(x + sx, y, 1); }
      const hwT = halfW(T0), ry = rimRy;
      if (!bag && !milk && !jar) ovalRows(2 * hwT + 3, 2 * ry + 1).forEach((rw, j) => { const xa = CX - (rw >> 1); for (let x = xa; x < xa + rw; x++) if (!(mug && j > ry && REG[(T0 - ry + j) * G + x + sx] === 1)) set(x + sx, T0 - ry + j, j <= ry || REG[(T0 - ry + j) * G + x + sx] !== 1 ? 2 : 2); });
      if (dome) ovalRows(2 * hwT + 3, 2 * DH + 1).forEach((rw, j) => { if (j > DH) return; const xa = CX - (rw >> 1); for (let x = xa; x < xa + rw; x++) { const y = T0 - ry - DH + j + 1; if (!REG[y * G + x + sx]) set(x + sx, y, 3); } });
      if (milk) for (let y = T0 - 3; y < T0 + 1; y++) for (let x = CX - hwT - 1; x <= CX + hwT + 1; x++) if (!(y === T0 - 3 && Math.abs(x - CX) === hwT + 1)) set(x + sx, y, 4);
      if (jar) for (let y = T0 - 4; y < T0 + 1; y++) for (let x = CX - hwT - 1; x <= CX + hwT + 1; x++) if (!(y === T0 - 4 && Math.abs(x - CX) === hwT + 1)) set(x + sx, y, 6);
      if (mug) { const ya = T0 + Math.round((BOT - T0) * 0.18), hh = Math.round((BOT - T0) * 0.52), dep = [6, 8, 10][SZ]; for (let j = 0; j <= hh; j++) { const e = Math.round(Math.sin(j / hh * Math.PI) * dep), y = ya + j, xe = CX + side * (halfW(y) + 1); for (let q = 0; q <= e + 1; q++) { const x = xe + side * q; if (q > e - 2 || j < 2 || j > hh - 2) set(x + sx, y, 5); } } }
      if (bag) for (let y = T0; y < T0 + 3; y++) { const hw = halfW(y); for (let x = CX - hw; x <= CX + hw; x++) set(x + sx, y, 4); }
      if (bag) { const lh = Math.min(13, T0 - 4); for (let a = 0; a <= 64; a++) { const u = a / 64, x = CX + Math.round((u * 2 - 1) * (hwT + 3)), y = T0 - 1 - Math.round(Math.sin(u * Math.PI) * lh); for (let q = 0; q < 3; q++) if (!REG[(y + q) * G + x + sx]) set(x + sx, y + q, 7); } }
      const RE = (x, y) => x >= 0 && y >= 0 && x < G && y < G ? REG[y * G + x] : 0;
      const pal2 = (r, x, y, plain) => {
        if (r === 1) {
          const xx = x - sx, hw = halfW(y), fromL = xx - (CX - hw), fromR = CX + hw - xx, nearLit = litS < 0 ? fromL : fromR, nearSh = litS < 0 ? fromR : fromL;
          if (y >= lv) {
            if (y === lv && !cream) return TEAR[4];
            if (TEA[0] === 'Butterfly Pea' && y < lv + (BOT - lv) * 0.42) return nearLit <= 3 ? BPEAR[2] : nearSh <= 3 ? BPEAR[0] : BPEAR[1];
            let v = nearLit <= 3 ? TEAR[3] : nearSh <= 3 ? TEAR[1] : y >= BOT - 1 ? TEAR[1] : teaC;
            if (plain) return v;
            if (TEA[0] === 'Brown Sugar Milk' && Math.sin(xx * 0.35 - CX * 0.35 + Math.sin(y * 0.11) * 2.2 + y * 0.12) > 0.55) v = mix(teaC, okc(0.6, 0.09, 55), 0.55);
            if (TEA[0] === 'Gold Oolong' && hs(xx >> 1, y >> 1, 9) < 0.012) v = okc(0.97, 0.06, 90);
            return v;
          }
          return mix(F[y * G + x], cupTint, TINT);
        }
        if (r === 2) return mug ? mix(F[y * G + x], cupTint, 0.3) : mix(okc(0.97, 0.012, sH[0]), STRAWC, ((x - CX + 40) >> 2) % 3 === 0 && rimRy > 2 ? 0.25 : 0.06);
        if (r === 3) return mix(F[y * G + x], cupTint, 0.3);
        if (r === 4) return (x - CX + 40) % 4 === 0 ? STR[1] : STRAWC;
        if (r === 5) return mix(F[y * G + x], cupTint, 0.45);
        if (r === 6) return y === T0 - 3 ? STR[1] : (x - CX + 41) % 3 === 0 ? STR[3] : STRAWC;
        return y === RE(x, y - 1) ? STRAWC : STRAWC;
      };
      // inside: tea below the level, the glass over what is behind above it
      for (let y = Math.max(0, y0); y <= BOT; y++) for (let x = Math.max(0, x0); x <= Math.min(G - 1, x1); x++) { const r = REG[y * G + x]; if (r) F[y * G + x] = pal2(r, x, y); }
      // the top of the tea, seen a little from above: a flat oval a step lighter, its far edge brighter
      if (cream && lv < BOT - 6) for (let y = lv; y < lv + [3, 4, 5][SZ]; y++) { const hw = halfW(y); for (let x = CX - hw + 1; x < CX + hw; x++) P(F, x + sx, y, y === lv ? okc(0.99, 0.01, 85) : (x + y) % 6 === 0 ? okc(0.9, 0.03, 75) : okc(0.95, 0.02, 80)); }
      else if (lv < BOT - 4 && lv > T0 + ry + 1) { const sr = Math.max(1, ry - 1); ovalRows(2 * halfW(lv) - 1, 2 * sr + 1).forEach((rw, j) => { const y = lv - sr + j; if (y >= lv) return; const xa = CX - (rw >> 1); for (let x = xa; x < xa + rw; x++) if (REG[y * G + x + sx] === 1) P(F, x + sx, y, TEAR[3]); }); }
      // the toppings
      for (const b of bodies) if (!b.gone && b.up < 0 && !b.tp.guest) drawBody(b, b.x + sx, b.y);
      for (const b of bodies) if (!b.gone && b.up < 0 && b.tp.guest) drawBody(b, b.x + sx, b.y);
      for (const bu of bubbles) { const bx = Math.round(bu.x + sx), by = Math.round(bu.y); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) if (RE(bx + i, by + j) === 1) P(F, bx + i, by + j, i + j === 0 ? WHITE : TEAR[4]); }
      // the straw, inside the cup (behind the front of the glass)
      const fyD = Math.round(straw.fy), [tx, ty] = strawTop();
      const strawRow = (y, inside) => { const xc = lidX + qOff(y - lidY0) + sx, xa = xc - (SWD >> 1); for (let p = 0; p < SWD; p++) { const x = xa + p; let v = p === 0 || p === SWD - 1 ? STR[0] : p === 1 ? STR[1] : p === SWD - 2 && SWD > 4 ? STR[3] : STR[2]; if (striped && p > 0 && p < SWD - 1 && ((y - lidY0 + 600) % 7) < 2) v = okc(0.97, 0.01, sH[0]); if (y === ty && p > 0 && p < SWD - 1) v = STR[0]; else if (y === ty + 1 && p > 0 && p < SWD - 1) v = STR[3];
          if (inside) { const r = RE(x, y); if (r === 1 && y >= lv) v = mix(v, teaC, 0.4); else if (r === 1 || r === 3) v = mix(v, cupTint, 0.15); }
          P(F, x, y, v); if (x >= 0 && x < G && y >= 0 && y < G) { const sidx = y * G + x; if (inside) { STRM[sidx] = 1; if (OBJM) OBJM[sidx] = 1; } else if (leg) { STRM[sidx] = 2; OBJM[sidx] = 1; } } } };
      for (let y = lidY + 1; y <= fyD; y++) strawRow(y, true);
      // pearls on their way up the straw
      for (const b of bodies) if (b.up >= 0) { const yy = Math.round(fyD - b.up), xi = lidX + qOff(yy - lidY0) + sx - (SWD >> 1) + 1, n = SWD - 2; ovalRows(n, n).forEach((rw, j) => { const xa = xi + ((n - rw) >> 1); for (let i = 0; i < rw; i++) P(F, xa + i, yy - (n >> 1) + j, j === 0 && i === 0 ? b.pal[5] : b.pal[3]); }); }
      // (pass 3) the cup's print, as on the founder's pick: on some paper and plastic cups a band under the rim, in the empty glass
      // above the tea (one light row, the straw's colour, one shade row)
      if (BAND) { const yb = T0 + ry + 2; for (let j = 0; j < 3; j++) { const y = yb + j, hw = halfW(y); for (let x = CX - hw + 1; x < CX + hw; x++) if (RE(x + sx, y) === 1 && !STRM[y * G + x + sx]) P(F, x + sx, y, j === 0 ? STR[1] : j === 1 ? STRAWC : STR[3]); } }
      // the front of the glass: a highlight streak on the lit side and the condensation
      // a soft round shine down the lit side: a 2 px bar with round ends, then a little dot below it
      { const lx = (y) => litS < 0 ? CX - halfW(y) + 3 : CX + halfW(y) - 4, y0s = T0 + 4 + (dome ? 0 : 1), len2 = Math.round((BOT - T0) * 0.36), dotY = y0s + len2 + 3;
        const sh = (x, y, k) => { if (RE(x, y) === 1 && !STRM[y * G + x]) F[y * G + x] = mix(F[y * G + x], WHITE, k); };
        for (let y = y0s; y < y0s + len2; y++) { const x = lx(y) + sx, end = y === y0s || y === y0s + len2 - 1; sh(x, y, end ? 0.4 : 0.62); if (!end) sh(x - litS, y, 0.62); }
        for (let j = 0; j < 2; j++) { const x = lx(dotY + j) + sx; sh(x, dotY + j, 0.55); sh(x - litS, dotY + j, 0.55); } }
      for (const dr of drops) { const y = Math.round(dr.y), hw = halfW(y); const x = CX - hw + 3 + Math.round(dr.x * (hw * 2 - 6)) + sx; if (RE(x, y) === 1 && RE(x + 1, y + 2) === 1 && !STRM[y * G + x]) for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) if (j < 2 || i === 0) P(F, x + i, y + j, mix(F[(y + j) * G + x + i], WHITE, j === 0 && i === 0 ? 0.6 : 0.3)); }
      // the backlight catches both edges of the cup where the light stands behind it (one inside pixel of the light's colour)
      for (let y = Math.max(0, T0 + 1); y < BOT - 1; y++) { const hw = halfW(y); for (const sd of [-1, 1]) { const xo = CX + sd * (hw + 1) + sx; if (xo >= 0 && xo < G && DM[y * G + xo]) P(F, CX + sd * (hw - 1) + sx, y, y >= lv ? mix(TEAR[4], RIMC, 0.5) : RIMC); } }
      // the outline: one pixel round the whole silhouette, the tea's own dark below the level and a cool glass dark above it
      const ot = (x, y) => { const r = RE(x, y); return r === 1 && y >= lv ? OLT : r === 4 || r === 6 || r === 7 ? STR[0] : OLG; };
      for (let y = Math.max(0, y0); y <= BOT; y++) for (let x = Math.max(0, x0); x <= Math.min(G - 1, x1); x++) { const r = REG[y * G + x]; if (!r) continue; if (!RE(x - 1, y) || !RE(x + 1, y) || !RE(x, y - 1) || !RE(x, y + 1)) F[y * G + x] = ot(x, y); }
      // inner lines: the rim's front edge, the dome's seam, the cap's and the lid's lower edge
      if (!bag && !milk && !jar) for (let x = CX - hwT - 1; x <= CX + hwT + 1; x++) { let y = T0 + ry; while (y > T0 - ry && RE(x + sx, y) !== 2) y--; if (RE(x + sx, y) !== 2 || RE(x + sx, y + 1) !== 1) continue; P(F, x + sx, y, (x - CX) * litS > hwT * 0.2 ? WHITE : mix(WHITE, OLG, 0.3)); }
      if (milk || jar) for (let x = CX - hwT - 1; x <= CX + hwT + 1; x++) if (RE(x + sx, T0 + 1) === 1) P(F, x + sx, T0, STR[0]);
      if (dome) { const yS = T0 - ry; for (let x = CX - hwT; x <= CX + hwT; x++) if (RE(x + sx, yS) === 3 || RE(x + sx, yS) === 2) { if (RE(x + sx, yS - 1) === 3) P(F, x + sx, yS, mix(OLG, WHITE, 0.3)); } const gx = CX - Math.round(hwT * 0.5) + sx; for (let j = 2; j < DH - 1; j++) P(F, gx + (j > DH / 2 ? 1 : 0), T0 - ry - DH + 1 + j, WHITE); }
      // the straw out above the lid, through its little hole
      for (let y = ty; y <= lidY; y++) strawRow(y, false);
      { const xc = lidX + qOff(lidY - lidY0) + sx, xa = xc - (SWD >> 1); P(F, xa - 1, lidY, OLG); P(F, xa + SWD, lidY, OLG); }
      // a little four-point sparkle on the glass, near the rim on the lit side: it twinkles (when sparkles are this print's charm)
      if (SPK) { const tw = Math.floor(t * 1.3 + SALT % 7) % 4, gx = CX + litS * (halfW(T0 + 6) - 6) + sx, gy = T0 + 6; if (RE(gx, gy) === 1 && tw !== 3) { P(F, gx, gy, WHITE); if (tw !== 0) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P(F, gx + i, gy + j, mix(GET(F, gx + i, gy + j), WHITE, 0.7)); } }
      return [tx, ty];
    }
    // how sweet: in the readable 5-pixel face, or in small capitals when a narrow card has no room
    function sweetTxt(x, y) { (finished ? GONEL : SWL).forEach((l, i) => txt(F, tiny, l, x, y + i * 7, finished ? LINKG : LINK2, 'left')); }
    // the set's shared label plaque: a pastel card with a 1 px dark-lilac outline and dark-lilac ink; the best topping's tier
    // colour (exact) rides as a small framed tab at the card's left edge beside its name
    const kraft = R() < 0.18, pH = pick([85, 85, 95, 20, 150, 220, 60, 320]), PAP = kraft ? [okc(0.96, 0.03, 75), okc(0.93, 0.04, 72), okc(0.85, 0.045, 66)] : [okc(0.985, 0.012, pH), okc(0.955, 0.026, pH), okc(0.88, 0.035, pH)];
    const POL = okc(0.34, 0.07, 305), INK = okc(0.3, 0.065, 300), INK2 = okc(0.46, 0.1, 345), INK3 = okc(0.5, 0.05, 300), INKG = okc(0.5, 0.11, 150);
    let LPAP = PAP, LPOL = POL, LINK = INK, LINK2 = INK2, LINK3 = INK3, LINKG = INKG, LSTR = STR, LSTRAWC = STRAWC, LCORD = [okc(0.5, 0.06, 40), okc(0.66, 0.06, 50)], LTAPE = [okc(0.96, 0.05, 95), okc(0.92, 0.06, 92)], LCTS = CTS;
    // a rounded card (corners of radius 2), fill(x, y) inside a 1 px outline
    const plaque = (x0, y0, w, h, fill, olc) => { const ins = y => { const k = Math.min(y, h - 1 - y); return k === 0 ? 2 : k === 1 ? 1 : 0; }, In = (x, y) => y >= 0 && y < h && x >= ins(y) && x < w - ins(y);
      for (let y = 0; y < h; y++) for (let x = ins(y); x < w - ins(y); x++) P(F, x0 + x, y0 + y, !In(x - 1, y) || !In(x + 1, y) || !In(x, y - 1) || !In(x, y + 1) ? olc : fill(x, y)); };
    // the best topping's line(s) on a card: a dotted rule above, the tier tab at the left edge, the name in ink
    function nameTag(nm, tier, x0, y0, w, lit) {
      const lines = tiny.wrap(nm, w - 11), h = lines.length * 7 + 3, tc = H(TIER[tier][0]);
      for (let x = 6; x < w - 3; x += 2) P(F, x0 + x, y0 - 1, LPAP[2]);
      for (let y = 0; y < h; y++) for (let x = 1; x <= 4; x++) P(F, x0 + x, y0 + y, y === 0 || y === h - 1 || x === 4 ? LPOL : tc);
      lines.forEach((l, i) => txt(F, tiny, l, x0 + 7, y0 + 7 + i * 7, lit ? LINK2 : LINK, 'left'));
      if (tier === 'Legend' || tier === 'Unique') { P(F, x0 + 2, y0 + 1, WHITE); }
      return h;
    }
    const stripH = w => tiny.wrap(best.name, w - 11).length * 7 + 3;
    // the hover tag: a little plaque of its own
    function hoverTag(nm, tier, x0, y0, w) { const h = tiny.wrap(nm, w - 11).length * 7 + 5; plaque(x0, y0, w, h, () => LPAP[1], LPOL); nameTag(nm, tier, x0, y0 + 1, w, false); }
    function drawCard() {
      const olc = cardLit && best.ct !== 'Common' ? H(TIER[best.ct][0]) : LPOL;
      if (label === 'slip') {
        // the order slip on the wall: a length of till paper with the order number, the tea and how sweet, torn off at the
        // foot in even zigzags; taped up in the shop and on the wet window, hung on two cords under the market lights or the kiosk's awning
        const { x0, y0, w, h, lines } = slip;
        if (slip.cords >= 0) for (const cx of [x0 + 5, x0 + w - 7]) for (let y = slip.cords; y < y0 + 1; y++) { P(F, cx, y, LCORD[0]); P(F, cx + 1, y, LCORD[1]); }
        for (let x = 0; x < w; x++) { const bot = h - 1 - [2, 1, 0, 1][x % 4]; for (let y = 0; y <= bot; y++) { const ex = x === 0 || x === w - 1; if (ex && (y === 0 || y === bot)) continue; P(F, x0 + x, y0 + y, ex || y === 0 || y === bot ? olc : y === 1 ? LPAP[0] : LPAP[1]); } }
        txt(F, bys, 'NO.' + slip.no, x0 + 4, y0 + 7, LINK3, 'left');
        for (let x = 4; x < w - 3; x += 2) P(F, x0 + x, y0 + 9, LPAP[2]);
        lines.forEach((l, i) => txt(F, tiny, l, x0 + 4, y0 + 17 + i * 7, LINK, 'left'));
        sweetTxt(x0 + 4, y0 + 18 + lines.length * 7);
        if (slip.cords < 0) for (const tx2 of [x0 - 2, x0 + w - 6]) for (let j = -2; j <= 1; j++) for (let i = 0; i < 8; i++) P(F, tx2 + i, y0 + j, j === -2 ? LTAPE[0] : LTAPE[1]);
        strip = [x0, y0 + 22 + (lines.length + SWN - 1) * 7, w];
      } else {
        // a tent card standing on the counter (or at the stall, the same card hung on two cords), a stripe of the straw's colour along its top
        const [x0, y0, w, h] = cardBox, lines = tiny.wrap(TEA[0], w - 9), board = label === 'board';
        if (board) for (const cx of [x0 + 6, x0 + w - 8]) for (let y = 0; y < y0 + 1; y++) { P(F, cx, y, LCORD[0]); P(F, cx + 1, y, LCORD[1]); }
        plaque(x0, y0, w, h, (x, y) => y < 4 ? (y === 1 ? LSTR[1] : LSTRAWC) : y === 4 ? LSTR[0] : y === 5 ? LPAP[0] : LPAP[1], olc);
        if (!board) for (let x = 1; x < w + 1; x++) if (CY < CF) P(F, x0 + x, CY, LCTS);
        lines.forEach((l, i) => txt(F, tiny, l, x0 + 4, y0 + 12 + i * 7, LINK, 'left'));
        sweetTxt(x0 + 4, y0 + 13 + lines.length * 7);
        strip = [x0, y0 + 17 + (lines.length + SWN - 1) * 7, w];
      }
    }
    const ri2 = ri(6);
    // where the card stands (or the slip or the board hangs), known before anything perches on it
    if (label === 'slip') cardBox = [slip.x0, slip.y0, slip.w, slip.h];
    else { const w = CW, lines = tiny.wrap(TEA[0], w - 9), h = (lines.length + SWN - 1) * 7 + 18 + stripH(w), board = label === 'board';
      cardBox = [board ? (side > 0 ? 4 : G - w - 4) : side > 0 ? clamp(CX - cupMax - w - 4 - (ri2 & 3), 4, G - w - 4) : clamp(CX + cupMax + 4 + (ri2 & 3), 4, G - w - 4), board ? 12 : CY - h, w, h]; }
    // the sparrow: a round little bird that hops along the counter on the open side, pecks, and goes for anything that shoots out of the straw
    const spSide = slip ? -side : side, spHome = clamp(CX + spSide * (cupMax + 18), 8, G - 8), sparrow = ODD === 'sparrow' ? { x: spHome, y: CY - 1, tx: 0, dir: -spSide, hop: 0, peck: 0, fly: -9, home: spHome } : null;
    if (sparrow) sparrow.tx = sparrow.x;
    const SPB = (() => { const w = 12, h = 10, m = new Uint8Array(w * h); const body = ovalRows(10, 8), head = ovalRows(7, 7);
      body.forEach((rw, j) => { const xa = (10 - rw) >> 1; for (let i = xa; i < xa + rw; i++) m[(j + 2) * w + i] = 3; });
      head.forEach((rw, j) => { const xa = 4 + ((7 - rw) >> 1); for (let i = xa; i < xa + rw; i++) m[j * w + i] = 3; });
      const o = new Uint8Array(w * h), at = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (!m[j * w + i]) continue; o[j * w + i] = !at(i - 1, j) || !at(i + 1, j) || !at(i, j - 1) || !at(i, j + 1) ? 1 : j >= 6 && i >= 3 ? 8 : j <= 2 ? 4 : j >= 4 && j <= 6 && i >= 1 && i <= 4 ? 4 : 3; }
      o[2 * w + 7] = 5; o[2 * w + 8] = 6; o[3 * w + 7] = 6; o[3 * w + 8] = 6; o[5 * w + 8] = 9; o[5 * w + 9] = 9; o[3 * w + 11] = 7; o[4 * w + 11] = 7; return { w, h, c: o }; })();
    const SPC = [0, okc(0.36, 0.06, 40), 0, okc(0.76, 0.07, 55), okc(0.64, 0.07, 45), WHITE, okc(0.3, 0.06, 35), okc(0.84, 0.13, 75), okc(0.96, 0.025, 85), okc(0.82, 0.1, 5)];
    function drawSparrow(t) {
      const sp = sparrow, fl = t - sp.fly < 1.6, up = fl ? Math.round(Math.sin(Math.min(1, (t - sp.fly) / 1.6) * Math.PI) * 26) : Math.round(Math.abs(Math.sin(sp.hop * Math.PI)) * 3), x = Math.round(sp.x), y = Math.round(sp.y - up), d = sp.dir, pk = sp.peck > 0 ? 1 : 0;
      if (!fl) for (let i = -4; i <= 4; i++) P(F, x + i, CY, CTS);
      if (CRITM) { markBuf = CRITM; markVal = 1; }
      const { w, h, c: o } = SPB, x0 = x - (w >> 1), y0 = y - h;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = o[j * w + i]; if (!q) continue; const ii = d > 0 ? i : w - 1 - i, jj = j + (pk && i >= 4 ? 1 : 0); P(F, x0 + ii, y0 + jj, SPC[q]); }
      if (fl && Math.floor(t * 16) % 2) for (let i = 2; i < 6; i++) P(F, x0 + (d > 0 ? i : w - 1 - i), y0 + 3, SPC[4]);
      if (!fl) { P(F, x - 1, y, SPC[7]); P(F, x + 1, y, SPC[7]); }
      markBuf = null;
    }
    // ---------- (pass 2) the critter cast: eight species at home at a tea stall, each in two to five colour morphs ----------
    // cat, panda, shiba, red panda, penguin, frog, capybara and (pass 3) a hamster. Each is built once as a sitting sprite
    // (codes: 1 outline, 2 light, 3 base, 4 shade, 6 marking, 7 inner ear, 8 pale, 9 beak and feet, 10 white shine) with its face's spot.
    const SPECIES = ['cat', 'panda', 'shiba', 'redpanda', 'penguin', 'frog', 'capy', 'hamster'];
    const MORPHS = {
      cat: [[85, 0.04, 0.94], [250, 0.012, 0.97], [295, 0.035, 0.84], [62, 0.09, 0.84], [30, 0.05, 0.9]],   // cream, white, lilac, ginger, peach
      panda: [[290, 0.045, 0.56], [45, 0.05, 0.58], [350, 0.06, 0.6]],   // its patches: slate-lilac, cocoa, rose
      shiba: [[55, 0.11, 0.74], [80, 0.05, 0.9], [300, 0.03, 0.6]],   // red, cream, sesame
      redpanda: [[42, 0.13, 0.66], [58, 0.11, 0.76]],
      penguin: [[255, 0.06, 0.56], [290, 0.045, 0.62], [235, 0.02, 0.78]],   // blue, lilac, a grey chick
      frog: [[140, 0.12, 0.76], [172, 0.09, 0.8], [5, 0.09, 0.8]],   // green, mint, strawberry
      capy: [[62, 0.06, 0.72], [45, 0.06, 0.64], [78, 0.04, 0.86]],
      hamster: [[68, 0.09, 0.8], [48, 0.075, 0.7], [290, 0.03, 0.76]],   // (pass 3, in place of the pearl sprite) golden, cinnamon, dove grey
    };
    function mkCrit(sp, mo, lie) {
      // (pass 2 fix) two whole-body poses per species: sitting up (front on) and lying down (a loaf seen from the side: the same
      // head at the front, the body and the species' own tail behind it). lie builds the lying one.
      const w = lie ? 28 : 19, H0 = 22, m = new Uint8Array(w * H0), HM = new Uint8Array(w * H0);
      let inHead = false;
      const set = (i, j, v) => { if (i >= 0 && j >= 0 && i < w && j < H0) { m[j * w + i] = v; if (inHead) HM[j * w + i] = 1; } }, at = (i, j) => i >= 0 && j >= 0 && i < w && j < H0 ? m[j * w + i] : 0;
      const oval = (x0, y0, ow, oh, v, onlyOn) => ovalRows(ow, oh).forEach((rw, j) => { const xa = x0 + ((ow - rw) >> 1); for (let i = xa; i < xa + rw; i++) if (!onlyOn || at(i, y0 + j)) set(i, y0 + j, v); });
      const shape = (x0, y0, rows, v) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === 'x') set(x0 + i, y0 + j, v); });
      const [mh, mc, ml] = MORPHS[sp][mo]; let E = 4, h = 20, F = { cx: 9, ey: 9, gap: 5, size: 'mid', mDy: 0 }, paws = 8, beak = false, neck = 12, pawX = [6, 10];
      const feet = [];
      if (sp === 'hamster') {
        // (pass 3) a round little hamster: one soft ball of a body with small round ears, a cream muzzle and tummy, cream paws
        if (lie) { oval(5, 6, 19, 10, 3); inHead = true; oval(2, 2, 15, 12, 3); oval(2, 0, 5, 4, 3); oval(12, 0, 5, 4, 3); oval(5, 8, 9, 6, 8, true); inHead = false; h = 16; pawX = [5, 10]; }
        else { oval(2, 0, 5, 4, 3); oval(12, 0, 5, 4, 3); oval(1, 2, 17, 15, 3); oval(4, 7, 11, 7, 8, true); h = 17; pawX = [5, 11]; }
        set(4, 1, 7); set(14, 1, 7); F = { cx: 9, ey: 5, gap: 5, size: 'mid', mDy: 0 }; neck = lie ? 0 : 9; paws = 8;
      } else if (sp === 'penguin') {
        if (lie) { oval(5, 5, 22, 10, 3); oval(7, 11, 18, 4, 8, true); oval(13, 7, 9, 4, 4); inHead = true; oval(2, 0, 15, 12, 3); oval(3, 2, 7, 9, 8, true); oval(9, 2, 7, 9, 8, true); inHead = false; h = 15; neck = 0; feet.push([25, 12], [26, 12], [25, 13], [26, 13]); }
        else { oval(0, 9, 3, 6, 4); oval(16, 9, 3, 6, 4); oval(2, 0, 15, 12, 3); oval(2, 8, 15, 10, 3); oval(3, 2, 7, 9, 8, true); oval(9, 2, 7, 9, 8, true); oval(5, 10, 9, 7, 8, true); h = 18; neck = 9; }
        F = { cx: 9, ey: 5, gap: 5, size: 'mid', mDy: 0 }; beak = true; paws = 0;
      } else if (sp === 'frog') {
        E = 2;
        if (lie) { oval(5, E + 5, 17, 10, 3); oval(17, E + 8, 9, 7, 3); oval(20, E + 13, 8, 2, 3); inHead = true; oval(1, E, 17, 10, 3); oval(2, 0, 6, 5, 3); oval(11, 0, 6, 5, 3); inHead = false; neck = 0; pawX = [7, 11]; }
        else { oval(3, E + 7, 13, 8, 3); oval(1, E, 17, 10, 3); oval(2, 0, 6, 5, 3); oval(11, 0, 6, 5, 3); oval(5, E + 9, 9, 5, 8, true); neck = E + 8; }
        h = E + 15; F = { cx: 9, ey: 1, gap: 7, size: 'mid', mDy: 3, chDy: 3 };
      } else {
        if (sp === 'panda') E = 3; else if (sp === 'capy') E = 2;
        if (lie) {
          // the body behind, then the tail: a cat's raised curl, a shiba's curl on its back, a red panda's ringed brush
          oval(4, E + 6, 21, 10, 3); h = E + 16; neck = 0; pawX = [6, 10];
          if (sp === 'cat') shape(23, E, ['...xx', '..xxx', '..xxx', '..xxx', '..xxx', '.xxx.', 'xxx..', 'xxx..', 'xxx..'], 3);
          if (sp === 'shiba') { oval(18, E + 2, 7, 6, 3); set(20, E + 4, 8); set(21, E + 4, 8); set(21, E + 5, 8); }
          if (sp === 'redpanda') { oval(19, E + 8, 9, 7, 3); for (let j = E + 8; j < E + 15; j++) for (const x of [21, 24]) if (at(x, j)) set(x, j, 6); }
          if (sp === 'panda' || sp === 'redpanda') for (let j = E + 12; j < E + 16; j++) for (let i = 0; i < w; i++) if (at(i, j) === 3 && (i < 12 || (i > 15 && i < 22))) set(i, j, 6);
          inHead = true;
        }
        if (sp === 'panda') { oval(1, 0, 5, 5, 6); oval(13, 0, 5, 5, 6); }
        else if (sp === 'capy') { for (const x0 of [3, 13]) { set(x0, 0, 4); set(x0 + 1, 0, 4); for (let i = -1; i <= 2; i++) set(x0 + i, 1, 4); } }
        else for (let j = 0; j < 5; j++) for (let i = 1; i <= 2 + j; i++) for (const x of [1 + i, 17 - i]) { if (sp === 'redpanda' && (j === 0 || (j === 1 && i === 1))) continue;
          const inner = j > 0 && j < 4 && i > 1 && i < 2 + j; set(x, j, sp === 'redpanda' ? (inner ? 6 : 8) : inner ? (sp === 'cat' ? 7 : 8) : 3); }
        if (!lie) {
          if (sp === 'redpanda') { oval(14, E + 4, 5, 12, 3); for (let j = E + 4; j < E + 16; j++) if ((j - E) % 3 === 0) for (let i = 14; i < 19; i++) if (at(i, j)) set(i, j, 6); }
          if (sp === 'shiba') { oval(14, E + 7, 5, 5, 3); set(16, E + 9, 8); }
          if (sp === 'cat') shape(14, E + 6, ['...xx', '..xxx', '..xxx', '..xxx', '..xxx', '.xxx.', 'xxx..', 'xxx..'], 3);
          if (sp !== 'capy') oval(3, E + 8, 13, 8, sp === 'redpanda' ? 6 : 3);
        }
        if (sp === 'capy') { for (let j = 0; j < 12; j++) { const ins = [2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2][j]; for (let i = 2 + ins; i <= 16 - ins; i++) set(i, E + j, 3); } if (!lie) { h = E + 17; oval(3, E + 9, 13, 8, 3); neck = E + 11; }
          for (let j = E + 6; j < E + 12; j++) { const ins = [2, 1, 0, 0, 0, 1][j - E - 6]; for (let i = 4 + ins; i <= 14 - ins; i++) if (at(i, j) === 3 && HM[j * w + i] === (lie ? 1 : 0)) set(i, j, 6); } set(7, E + 7, 9); set(11, E + 7, 9); F = { cx: 9, ey: E + 3, gap: 7, size: 'mid', mDy: 2, chDy: -1 }; }
        else { oval(2, E, 15, 11, 3); if (!lie) { h = E + 16; neck = E + 10; } F = { cx: 9, ey: E + 5, gap: 5, size: 'mid', mDy: 0 }; }
        inHead = false;
        if (sp === 'shiba') { for (let j = E + 6; j <= E + 10; j++) { const r = [4, 5, 5, 4, 3][j - E - 6]; for (let i = 9 - r; i <= 9 + r; i++) if (at(i, j) === 3) set(i, j, 8); } if (!lie) oval(6, E + 10, 7, 5, 8, true); set(6, E + 3, 8); set(12, E + 3, 8); }
        if (sp === 'redpanda') { oval(6, E + 7, 7, 4, 8, true); oval(2, E + 5, 4, 4, 8, true); oval(13, E + 5, 4, 4, 8, true); for (const x of [5, 6, 12, 13]) { set(x, E + 2, 8); set(x, E + 3, 8); } }
        if (sp === 'panda') { oval(4, F.ey - 1, 4, 5, 6, true); oval(11, F.ey - 1, 4, 5, 6, true); if (!lie) for (let j = E + 10; j < E + 14; j++) for (let i = 0; i < w; i++) if (at(i, j) === 3 && (i < 6 || i > 12)) set(i, j, 6); paws = 6; }
      }
      // the outline round everything, then light on the top-left inside edge and shade along the bottom
      const o = new Uint8Array(w * h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = at(i, j); if (!v) continue; const edge = !at(i - 1, j) || !at(i + 1, j) || !at(i, j - 1) || !at(i, j + 1);
        o[j * w + i] = edge ? 1 : v !== 3 ? v : j >= h - 4 ? 4 : (!at(i - 2, j) || !at(i, j - 2)) && j < E + 6 ? 2 : 3; }
      // lying: the head stands out from the body behind it (a line of outline on the body along the head's edge)
      if (lie) for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const q = j * w + i; if (HM[q] || !o[q] || o[q] === 1) continue; if (HM[q - 1] || HM[q - w] || HM[q - w - 1]) o[q] = 1; }
      if (paws) { for (const px of pawX) for (let j = h - 3; j < h - 1; j++) for (let i = 0; i < 3; i++) o[j * w + px + i] = paws; if (!lie) for (let j = h - 3; j < h - 1; j++) o[j * w + 9] = 4; }
      for (const [fx, fy] of feet) o[fy * w + fx] = 9;
      let bx0 = w, bx1 = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (o[j * w + i]) { bx0 = Math.min(bx0, i); bx1 = Math.max(bx1, i); }
      const B = okc(sp === 'panda' ? 0.97 : ml, sp === 'panda' ? 0.01 : mc, sp === 'panda' ? 250 : mh);
      const MK = sp === 'panda' ? okc(ml, mc, mh) : sp === 'redpanda' ? okc(0.54, 0.1, 35) : sp === 'capy' ? tone(B, -0.11, 1.1, 20, 0.3) : tone(B, -0.08);
      const PALE = sp === 'cat' || sp === 'frog' || sp === 'capy' ? tone(B, 0.06, 0.55) : okc(0.97, 0.015, 80);
      const pal = [0, OLof(sp === 'panda' ? MK : B), tone(B, 0.03, 0.8, keyH, 0.3), B, tone(B, -0.07, 1.1, ambH, 0.4), WHITE, MK, okc(0.82, 0.1, 5), PALE, sp === 'capy' ? OLof(B) : okc(0.78, 0.13, 58), WHITE];
      return { sp, w, h, c: o, pal, F, E, neck, bx0, bx1, beak, B, lie: !!lie };
    }
    // a critter's own tiny cup of pearl tea
    const ITEMS = {
      boba: [['....ss.', '....ss.', 'ooooooo', 'oTTTTTo', 'ottttto', '.oppto.', '..ooo..'], { s: okc(0.78, 0.12, 350), o: okc(0.4, 0.05, 40), T: okc(0.92, 0.04, 70), t: okc(0.84, 0.06, 60), p: okc(0.5, 0.07, 345) }] };
    const CRITS = [];
    function drawCrit(buf, k, t) {
      const S = k.S, w = S.w, hh = S.h, napping = k.pose === 'nap' && t - k.woke > 6, hopT = t - k.hop;
      let dx = k.lean ? k.lean(t) : 0, dy = hopT < 0.45 ? -Math.round(Math.sin(hopT / 0.45 * Math.PI) * 4) : shake > 0.5 && k.slot === 'peek' ? -2 : 0;
      if (k.pose === 'ride' && (t * 0.8 + k.ph) % 2 < 0.3) dy -= 1;
      if (k.pose === 'sit' && (t * 0.4 + k.ph) % 3 < 0.25) dy -= 1;
      if (k.move) { const mv = k.move(t); dx += mv[0]; dy += mv[1]; }
      const x0 = k.x0 + dx, y0 = k.yb - hh + 1 + dy, dir = k.dirF ? k.dirF(t) : k.dir, nap = napping && !S.lie ? 2 : 0;
      if (k.shadow && dy > -3) for (let i = S.bx0 + 2; i <= S.bx1 - 2; i++) P(buf, x0 + (dir > 0 ? i : w - 1 - i), k.yb + 1, CTS);
      if (CRITM) { markBuf = CRITM; markVal = 1; }
      for (let j = 0; j < hh; j++) { if (nap && j >= S.neck && j < S.neck + 2) continue; const yy = y0 + (nap && j < S.neck ? j + 2 : j);
        for (let i = 0; i < w; i++) { const q = S.c[j * w + i]; if (q) P(buf, x0 + (dir > 0 ? i : w - 1 - i), yy, S.pal[q]); } }
      if (k.yuzu) tpl(buf, ['..ll', '.oo.', 'oyyo', 'oyyo', '.oo.'], x0 + (S.lie && dir < 0 ? w - 12 : 8), y0 - 3 + nap, { l: okc(0.66, 0.13, 140), o: okc(0.5, 0.12, 50), y: okc(0.82, 0.13, 70) }, false);
      if (S.sp === 'penguin' && !S.lie) for (const fx2 of [5, 11]) for (let i = 0; i < 3; i++) P(buf, x0 + fx2 + i, y0 + hh, S.pal[9]);
      const fcx = x0 + (dir > 0 ? S.F.cx : w - 1 - S.F.cx) + (k.look ? k.look(t) : 0), fey = y0 + S.F.ey + nap;
      const blink = (frameN + k.blinkO) % k.blinkP < 3, react = hopT < 1.3 ? k.tapR : !napping && suck > 0 && k.pose === 'sip' ? 'happy' : null;   // (pass 3) a sipper sips along, eyes shut happily, while you drink
      const face = napping ? k.sleepF : k.face;
      drawFace(buf, fcx, fey, S.F.gap, S.F.size, face, react, blink && !napping); k.lastF = [fcx, fey];
      if (hopT < 1.2) { const px = fcx - 2 + Math.round(k.dir * hopT * 3), py = y0 - 4 - Math.round(hopT * 5); if (k.pop === 'note') tpl(buf, ['..nn', '..nn', '..n.', 'nnn.', 'nnn.'], px, py - 1, { n: NOTEC }, false); else if (k.pop === 'star') tpl(buf, STAR[0], px, py, { '#': okc(0.96, 0.05, 95) }, false); else tpl(buf, HEART[0], px, py, { '#': okc(0.8, 0.13, 0) }, false); }
      if (S.beak && !napping) tpl(buf, MOUTHS.beak[S.F.size], fcx - 1, fey + 3, { c: S.pal[9] }, false);
      // a sipper holds its own tiny cup of pearl tea up to its mouth in both paws
      if (k.pose === 'sip' && !napping) { const it = ITEMS[k.item], rows = it[0], iy = fey + 3 + (S.F.mDy || 0);
        tpl(buf, rows, fcx - (rows[0].length >> 1) - 1, iy, it[1], false);
        for (const sd of [-1, 1]) tpl(buf, ['.oo.', 'oppo', '.oo.'], fcx + (sd < 0 ? -6 : 3) - 1, iy + rows.length - 3, { o: S.pal[1], p: S.sp === 'panda' ? S.pal[6] : S.pal[8] }, false); }
      markBuf = null;
    }
    let refillAt = -1, LEG = null;
    function frame(t) {
      NOW = t;
      // (pass 3) the cup breathes now and then: a gentle one-pixel squish, in whole pixels
      const calm = !finished && suck === 0 && crumple < 0.05;
      sqz = calm && (t * 0.5 + (SALT % 97) / 97) % 1.6 < 0.16 ? 1 : 0;
      F.set(BG);
      if (CRITM) { CRITM.fill(0); CARDM.fill(0); OBJM.fill(0); }
      if (!LEG) for (const a of anim) {
        if (a.kind === 'drops') for (const d of a.d) { const y0 = Math.round(d.v ? (d.y + t * d.v) % (CB - 14) : d.y) + 2; ['.##.', '####', '####', '.##.'].forEach((r, j) => { for (let i = 0; i < 4; i++) if (r[i] === '#' && y0 + j < CB - 2) P(F, d.x + i, y0 + j, j === 1 && i === 1 ? a.c[1] : j === 3 || (j === 2 && i === 3) ? a.c[2] : a.c[0]); }); }
        if (a.kind === 'steam') for (let k = 0; k < 3; k++) { const ph = (t * 0.3 + k / 3) % 1, x = Math.round(a.x + Math.sin(ph * 6 + k) * 2), y = Math.round(a.y - ph * 20); if (ph < 0.8) { P(F, x, y, mix(F[clamp(y, 0, G - 1) * G + clamp(x, 0, G - 1)], WHITE, 0.4)); P(F, x + 1, y, mix(F[clamp(y, 0, G - 1) * G + clamp(x + 1, 0, G - 1)], WHITE, 0.4)); } }
        if (a.kind === 'cloud') { const x0 = Math.round(((a.x0 + t * 1.5) % (G + 40)) - 30), w = a.w; for (const [ox, oy, r] of [[Math.round(w * 0.3), 0, 4], [Math.round(w * 0.6), -2, 5], [Math.round(w * 0.85), 1, 3]]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (inC(i, j, r) && oy + j <= 3) P(F, x0 + ox + i, a.y + oy + j, oy + j >= 2 ? a.c[1] : a.c[0]); }
      }
      for (const k of CRITS) if (k.slot === 'peek') drawCrit(F, k, t);
      const [tx, ty] = drawCup(t);
      if (CARDM) { markBuf = CARDM; markVal = 1; }
      drawCard();
      markBuf = null;
      for (const k of CRITS) if (k.slot !== 'peek') drawCrit(F, k, t);
      for (const k of CRITS) if (k.pair && k.dir > 0) { const b = k.pair, mx = Math.round((k.lastF[0] + b.lastF[0]) / 2);
        if (k.mode === 'boop' && (t + k.boop) % 4 < 1.1 && (t + k.boop) % 4 > 0.3) tpl(F, HEART[0], mx - 2, Math.min(k.box[1], b.box[1]) - 3 - Math.round(((t + k.boop) % 4) * 3), { '#': okc(0.78, 0.15, 5) }, false); }
      drawCharms(t);
      for (const o of out) { const ox = Math.round(o.x), oy = Math.round(o.y); if (oy >= CY - 3) for (let i = -1; i <= 1; i++) P(F, ox + i, CY, CTS); drawBody(o.b, ox, Math.round(o.y - o.z)); }
      for (const p of sparks) { const x = Math.round(p.x), y = Math.round(p.y); P(F, x, y, p.c); if (p.life > 0.3) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P(F, x + i, y + j, p.c === WHITE ? okc(0.92, 0.04, keyH) : tone(p.c, 0.08)); }
      if (pour > 0) { for (let y = 0; y < Math.max(TOP, level); y++) for (let o = -1; o <= 1; o++) P(F, lidX + o, y, o === -1 ? TEAR[4] : o === 1 ? TEAR[1] : teaC); }
      if (sparrow) drawSparrow(t);
      if (LEG) LEG.render(t);
      // the best thing in the cup on its dark strip, in its tier's colour
      if (strip) nameTag(best.name, best.ct, strip[0], strip[1], strip[2], cardLit);
      if (hover) {
        const lines = tiny.wrap(hover.name, 76), w = Math.max(...lines.map(l => tiny.width(l))) + 12, h = lines.length * 7 + 5;
        const hx2 = clamp(Math.round(hover.x) - (w >> 1), 2, G - w - 2), hy2 = clamp(Math.round(hover.y) - h - 4, 2, G - h - 2);
        hoverTag(hover.name, hover.tier, hx2, hy2, w);
      }
      void tx; void ty;
      g.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = false;
      const k = Math.max(1, Math.floor(S / G)), dd = k * G, o = Math.floor((S - dd) / 2);
      if (o > 0) { ctx.fillStyle = '#0a0a0c'; ctx.fillRect(0, 0, S, S); }
      ctx.drawImage(art, o, o, dd, dd);
    }
    // ---------- (pass 2) who is here: the critters and where they perch, and the charm ----------
    let SPK = false;
    drawCup(0);   // the cup's silhouette once, to find the top of its lid
    const OCC = [], CUPB = (() => { let x0 = G, x1 = 0, y0 = G; for (let y = 0; y <= BOT; y++) for (let x = 0; x < G; x++) if (REG[y * G + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); } return [x0 - 1, y0 - 1, x1 + 1, CY]; })();   // a pixel spare for its squash and puff
    const topAt = x => { for (let y = 0; y <= BOT; y++) if (REG[y * G + x]) return y; return BOT; };
    const hit = (a, b) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
    const inFrame = b => b[0] >= 4 && b[1] >= 4 && b[2] <= G - 5 && b[3] <= G - 5;
    const freeOf = (b, skip) => inFrame(b) && !OCC.some(o => o !== skip && hit(b, o));
    { const [tx, ty] = strawTop(), sxa = Math.min(tx, lidX) - (SWD >> 1) - 2; OCC.push([sxa, ty - 2, Math.max(tx, lidX) + (SWD >> 1) + 2, lidY0 + 2]); }
    OCC.push(CUPB); if (cardBox) OCC.push([cardBox[0] - 1, cardBox[1] - (label === 'card' ? 0 : 1), cardBox[0] + cardBox[2], label === 'card' ? CY : cardBox[1] + cardBox[3] + 1]);
    if (label !== 'card' && cardBox) OCC.push([cardBox[0], 0, cardBox[0] + cardBox[2], cardBox[1]]);   // the cords above a board or slip
    if (machine) OCC.push([machine.x - 1, machine.y - 3, machine.x + 30, CY]);
    if (sparrow) OCC.push([sparrow.home - 9, CY - 14, sparrow.home + 9, CY + 1]);
    const CUPO = OCC[1], CARDO = OCC[2];
    // (pass 3) the critters, with restraint: none on about half the prints, one on two in five, two together now and then. They
    // do quiet things that fit a tea stall: sit and watch, nap, sip their own tiny tea, ride the lid, peek out from behind the cup.
    const NC = sparrow ? qw([[0, 3], [1, 1]]) : qw([[0, 50], [1, 40], [2, 10]]);
    // their faces: mostly plain dot eyes, ^^, u u or :3; the big sparkly, star and heart eyes only now and then
    const CFACE = [['dot', 3.5], ['happy', 3.5], ['content', 3], ['cat', 2.5], ['sleepy', 1], ['wink', 1], ['blep', 1], ['shy', 1], ['amazed', 1], ['anime', 0.7], ['grin', 0.5], ['star', 0.4], ['heart', 0.4], ['squeeze', 0.3]];
    const FPOOL = CFACE.map(e => e[0]);
    const newCrit = sp => { const mo = qi(MORPHS[sp].length), S = mkCrit(sp, mo), pink = Math.abs(hd(toOk(S.B)[2], 5)) < 30 && toOk(S.B)[1] > 0.06;
      const ec = sp === 'panda' ? okc(0.27, 0.05, toOk(S.pal[6])[2]) : S.pal[1], kind = qw(CFACE.filter(e => !(S.beak && ['D', 'blep', 'e3', 'w'].includes(FDEF[e[0]].m))));
      return { S, Ssit: S, Slie: mkCrit(sp, mo, true), face: mkFace(kind, ec, pink ? okc(0.68, 0.14, 8) : okc(0.8, 0.1, 5), toOk(S.B)[2]), sleepF: mkFace('sleepy', ec, okc(0.8, 0.1, 5)), kind, sp, dir: Q() < 0.5 ? 1 : -1, blinkP: 80 + qi(60), blinkO: qi(80), hop: -9, woke: -99, ph: Q() * 3,
        yuzu: sp === 'capy' && Q() < 0.25, tapR: qp(['yum', 'yumH', 'yumS', 'eek']), pop: qp(['heart', 'note', 'star']), item: 'boba' }; };
    const boxOf = (k, x0, yb) => [x0 + (k.dir > 0 ? k.S.bx0 : k.S.w - 1 - k.S.bx1), yb - k.S.h + 1 - 2, x0 + (k.dir > 0 ? k.S.bx1 : k.S.w - 1 - k.S.bx0), yb + 1];
    // where one can sit: [kind, x range for its box's left edge, the row its feet are on]
    const spots = (k, wantW) => {
      const out = [], W = (wantW || 0) + k.S.bx1 - k.S.bx0 + 1;
      const scan = (kind, xa, xb, yb, skip) => { for (let x = xa; x + W - 1 <= xb; x++) { const b = [x, yb - k.S.h - 1, x + W - 1, yb + 1]; if (freeOf(b, skip)) out.push([kind, x, yb]); } };
      if (label === 'card') scan('card', cardBox[0] + 1, cardBox[0] + cardBox[2] - 2, cardBox[1] + 1, CARDO);
      scan('counter', 4, G - 5, CY - 3, null);
      if (machine && machine.what === 'seal') scan('mach', machine.x + 1, machine.x + 26, machine.y, OCC.find(o => o[0] === machine.x - 1));
      if (!bag && !wantW) { const hwT = halfW(TOP); for (let q = 2; q <= hwT; q++) { const xc = CX + side * q, x = xc - (W >> 1), yb = topAt(xc) + 1, b = [x, yb - k.S.h - 1, x + W - 1, yb - 3];
        if (x >= CX - hwT && x + W - 1 <= CX + hwT && freeOf(b, CUPO)) out.push(['lid', x, yb]); } }
      return out; };
    const putAt = (k, kind, xl, yb) => { k.x0 = xl - (k.dir > 0 ? k.S.bx0 : k.S.w - 1 - k.S.bx1); k.yb = yb; k.slot = kind; k.shadow = kind === 'counter'; const b = boxOf(k, k.x0, yb); OCC.push(b); k.box = b; CRITS.push(k); };
    const posesFor = kind => kind === 'lid' ? [['ride', 3], ['nap', 2]] : [['sit', 3], ['nap', 1.2], ['sip', 2.2]];
    const one = (k, away) => {
      // peeking out from behind the cup on its open side (the old companion's spot), or perched somewhere it fits; (pass 2 fix) about
      // a third lie down instead (a loaf, napping or lounging), and a second critter that is not paired keeps well away from the first
      const lie = Q() < 0.34; if (lie) k.S = k.Slie;
      const hw0 = halfW(clamp(CY - 11, TOP, BOT)), W = k.S.bx1 - k.S.bx0 + 1, room = cs => cs > 0 ? G - 6 - (CX + hw0) : CX - hw0 - 5;
      let cs = label === 'slip' ? (room(side) >= room(-side) ? side : -side) : side;
      const hide = clamp(W - room(cs), 3, 8), xl0 = cs > 0 ? CX + hw0 + 1 - hide : CX - hw0 - 1 + hide - (W - 1), peekOK = !lie && !sparrow && W - hide <= room(cs) && freeOf([xl0, CY - 3 - k.S.h - 1, xl0 + W - 1, CY - 2], CUPO);
      const ax = away ? (away.box[0] + away.box[2]) / 2 : 0, gapTo = x => Math.abs(x + W / 2 - ax) - W / 2 - (away ? (away.box[2] - away.box[0]) / 2 : 0);
      const farOK = x => !away || gapTo(x) >= 14 || (Math.sign(x + W / 2 - CX) !== Math.sign(ax - CX) && gapTo(x) >= 6);
      const sp = spots(k).filter(s => farOK(s[1])), byKind = {}; for (const s of sp) (byKind[s[0]] = byKind[s[0]] || []).push(s);
      const kinds = Object.keys(byKind).map(kd => [kd, kd === 'counter' ? 3 : kd === 'card' ? 3 : 2]); if (peekOK && farOK(xl0)) kinds.push(['peek', 3]);
      if (!kinds.length) return false;
      const kd = qw(kinds);
      if (kd === 'peek') { const xl = xl0; k.dir = -cs; k.x0 = xl - (k.dir > 0 ? k.S.bx0 : k.S.w - 1 - k.S.bx1); k.yb = CY - 3; k.slot = 'peek'; k.cs = cs; k.pose = 'peek';
        const lp = 4 + Q() * 3; k.lean = t => (t % lp) > lp - 1.6 ? ((t % lp) > lp - 1.3 && (t % lp) < lp - 0.3 ? 2 : 1) * cs : 0; k.box = boxOf(k, k.x0, k.yb); OCC.push(k.box); CRITS.push(k); k.look = () => 0; return true; }
      const s = qp(byKind[kd]);
      if (lie) { k.dir = s[0] === 'lid' ? k.dir : s[1] + W / 2 < CX ? -1 : 1; putAt(k, s[0], s[1], s[2]); k.pose = qw([['nap', 2], ['lounge', 2]]); k.look = () => 0; return true; }
      putAt(k, s[0], s[1], s[2]); k.pose = qw(posesFor(s[0]));
      k.look = () => Math.sign(CX - (k.x0 + 9)) * (k.slot === 'lid' ? 0 : 1);
      return true; };
    if (NC >= 1) { const a = newCrit(qp(SPECIES)); if (NC === 2) {
        const b = newCrit(Q() < 0.25 ? a.sp : qp(SPECIES));
        const wa = a.S.bx1 - a.S.bx0 + 1, wb = b.S.bx1 - b.S.bx0 + 1, mode = qw([['boop', 2], ['snug', 3]]), gap = 1;
        // (pass 2 fix) a pair needs room round it (4 px clear either side), or the two go their own ways
        const tall = a.S.h >= b.S.h ? a : b, sp = spots(tall, wa + gap + wb - (tall.S.bx1 - tall.S.bx0 + 1) + 8);
        if (sp.length) { const s = qp(sp), xa = s[1] + 4; a.dir = 1; b.dir = -1; putAt(a, s[0], xa, s[2]); putAt(b, s[0], xa + wa + gap, s[2]);
          OCC.pop(); OCC.pop(); const bb = [xa, s[2] - Math.max(a.S.h, b.S.h) - 2, xa + wa + gap + wb - 1, s[2] + 1]; OCC.push(bb); a.box = b.box = bb;
          a.pair = b; b.pair = a; a.mode = b.mode = mode; a.pose = b.pose = mode === 'snug' ? 'nap' : 'sit'; a.look = () => 1; b.look = () => -1;
          if (mode === 'boop') { const ph = Q() * 4; a.lean = t => (t + ph) % 4 < 0.7 ? 1 : 0; b.lean = t => (t + ph) % 4 < 0.7 ? -1 : 0; a.boop = ph; }
        } else if (one(a)) one(b, a);
      } else one(a); }
    // (pass 3) the charm, with restraint: on about one print in four, one small thing that fits the scene (steam off a hot tea,
    // a bubble, a petal at the park, a star at night, a glint on the glass, rarely a note or a heart). A napper's z or a pair's
    // boop heart is that print's one charm.
    const CHARM = qw([['steam', ICE === 'No Ice' ? 4 : 0], ['bubbles', 2], ['petals', STALL === 'Park Kiosk' ? 3 : 0.4], ['stars', NIGHT ? 2.5 : 0.4], ['sparkle', 2], ['notes', 0.6], ['hearts', 0.6]]);
    const extras = CRITS.some(k => k.pose === 'nap' || k.face.ex || k.mode === 'boop') ? 1 : 0;
    const CHS = [];
    const NCH = !extras && Q() < 0.22 ? 1 : 0; SPK = CHARM === 'sparkle' && NCH > 0;
    { const n = NCH - (CHARM === 'sparkle' ? 1 : 0), cw = 7, chh = CHARM === 'steam' ? 14 : 12;
      const cands = []; for (let y = 6; y < CY - chh - 2; y += 2) for (let x = 5; x < G - 5 - cw; x += 2) { const b = [x, y, x + cw - 1, y + chh - 1]; if (!freeOf(b) || OCC.some(o => hit([x - 2, y - 1, x + cw + 1, y + chh], o))) continue; const d = len(x + 3 - (CX + side * cupMax * 0.5), y + chh / 2 - TOP); if (d < 46) cands.push([d + Q() * 14, b]); }
      if (CHARM === 'steam') { const x = CX - side * 2 - 3, b = [x, lidY0 - DH - 16, x + 6, lidY0 - DH - 3]; cands.length = 0; if (freeOf(b)) cands.push([0, b]); }
      cands.sort((p, q) => p[0] - q[0]);
      for (const [, b] of cands) { if (CHS.length >= n) break; if (CHS.some(o => hit([b[0] - 3, b[1] - 3, b[2] + 3, b[3] + 3], o.b))) continue; CHS.push({ b, ph: Q() * 6, v: qi(3) }); }
      for (const o of CHS) OCC.push(o.b); }
    const NOTEC = okc(0.62, 0.13, qp([300, 350, 200, 160])), PET = okc(0.88, 0.07, qp([350, 20, 300]));
    function drawCharms(t) {
      for (const o of CHS) { const [x0, y0, x1, y1] = o.b, ph = t * 0.5 + o.ph, u = ph % 1, hgt = y1 - y0 + 1;
        if (CHARM === 'hearts') { const y = y1 - 3 - Math.round(((t * 0.35 + o.ph) % 1) * (hgt - 5)); tpl(F, HEART[0], x0 + 1 + (Math.floor(t * 1.2 + o.ph) % 2), y, { '#': okc(0.8, 0.13, 5) }, false); }
        else if (CHARM === 'notes') { const y = y1 - 4 - Math.round(((t * 0.3 + o.ph) % 1) * (hgt - 6)); tpl(F, o.v ? ['..nn', '..nn', '..n.', 'nnn.', 'nnn.'] : ['.nnnn', '.n..n', '.n..n', 'nn.nn', 'nn.nn'], x0 + 1 + (Math.floor(t * 1.5 + o.ph) % 2), y, { n: NOTEC }, false); }
        else if (CHARM === 'bubbles') { const y = y1 - 3 - Math.round(((t * 0.4 + o.ph) % 1) * (hgt - 4)); tpl(F, o.v === 2 ? ['.bb.', 'bw.b', 'b..b', '.bb.'] : ['.b.', 'bwb', '.b.'], x0 + 2, y, { b: okc(0.9, 0.04, 220), w: WHITE }, false); }
        else if (CHARM === 'petals') { const p = (t * 0.25 + o.ph) % 1, y = y0 + Math.round(p * (hgt - 3)), x = x0 + 1 + Math.round((Math.sin(p * 6.3 + o.ph) + 1) * 2); tpl(F, Math.floor(t * 2 + o.ph) % 2 ? ['.pp', 'pp.'] : ['pp.', '.pp'], x, y, { p: PET }, false); }
        else if (CHARM === 'steam') { for (let k = 0; k < 2; k++) { const p = (t * 0.35 + k * 0.5) % 1, y = y1 - 4 - Math.round(p * (hgt - 6)); if (p < 0.85) tpl(F, Math.floor(p * 4 + k) % 2 ? ['.ss', 'ss.', '.ss'] : ['ss.', '.ss', 'ss.'], x0 + 2, y, { s: mix(GET(F, x0 + 3, y + 1), WHITE, 0.55) }, false); } }
        else if (CHARM === 'stars') { const on = (Math.floor(t * 1.4 + o.ph) % 4) !== 0; tpl(F, on ? STAR[0] : ['.#.', '###', '.#.'], x0 + 1 + (on ? 0 : 1), y0 + 3 + (on ? 0 : 1), { '#': okc(0.96, 0.05, 95) }, false); }
        else if (SPK) { const tw = Math.floor(t * 1.3 + o.ph) % 4, gx = x0 + 3, gy = y0 + 5; if (tw !== 3) { P(F, gx, gy, WHITE); if (tw !== 0) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P(F, gx + i, gy + j, okc(0.92, 0.05, keyH)); if (tw === 2) for (const [i, j] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) P(F, gx + i, gy + j, okc(0.9, 0.05, keyH)); } }
      }
      // a z drifting up from a sleeper
      const zz = (x, y, ph) => { const p = (t * 0.45 + ph) % 1; if (p < 0.8) tpl(F, p < 0.4 ? ['zzz', '.z.', 'zzz'] : ['zzzz', '..z.', '.z..', 'zzzz'], x, y - Math.round(p * 5), { z: okc(0.95, 0.03, 290) }, false); };
      for (const k of CRITS) if ((k.pose === 'nap' && t - k.woke > 6) || k.face.ex === 'z') zz(k.box[0] + (k.box[2] - k.box[0]) / 2 + 3, k.box[1] - 2, k.ph);
    }
    // ---------- Legendary 1/400 Pixel-Perfect Media Renderer (zero overhead on Standard) ----------
    if (leg) {
      LEG = (() => {
        const LR = leg.R, N = G * G;
        const p32 = hx => { const q = parseInt(hx.slice(1), 16); return (0xff000000 | (q & 255) << 16 | (q & 0xff00) | (q >>> 16)) >>> 0; };
        const blend = (a, b, w) => {
          const iw = 256 - w;
          const r = (((a & 255) * iw + (b & 255) * w) >> 8);
          const gg = ((((a >>> 8) & 255) * iw + ((b >>> 8) & 255) * w) >> 8);
          const bl = ((((a >>> 16) & 255) * iw + ((b >>> 16) & 255) * w) >> 8);
          return (0xff000000 | (bl << 16) | (gg << 8) | r) >>> 0;
        };
        // Precompute background luma & structural edges (stalls, windows, machine)
        const bgLuma = new Uint8Array(N), bgEdge = new Uint8Array(N);
        for (let i = 0; i < N; i++) {
          const v = BG[i];
          bgLuma[i] = (77 * (v & 255) + 150 * ((v >>> 8) & 255) + 29 * ((v >>> 16) & 255)) >> 8;
        }
        for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) {
          const i = y * G + x, l0 = bgLuma[i];
          bgEdge[i] = Math.max(Math.abs(l0 - bgLuma[i - 1]), Math.abs(l0 - bgLuma[i + 1]), Math.abs(l0 - bgLuma[i - G]), Math.abs(l0 - bgLuma[i + G]));
        }
        const machBox = machine ? [machine.x - 1, machine.y - 2, machine.x + 29, CY] : null;
        const inMach = (x, y) => {
          if (!machBox || x < machBox[0] || x > machBox[2] || y < machBox[1] || y > machBox[3]) return false;
          const v = BG[y * G + x];
          return v !== CT[2] && v !== CT[3] && v !== CT[1] && v !== CTS;
        };
        // OKLCH-tuned palettes (hue turning dark->light, chroma peaking in midtones, zero #1afe49)
        const REEF_PALS = {
          'Abyssal Cyan': {
            r: ['#050d22', '#0b2242', '#134966', '#228a9e', '#58e2d8', '#dcfffc'],
            acc: ['#541634', '#a82c58', '#f26480', '#ffc8d6'],
            sea: ['#040a18', '#0a1c32', '#12364e', '#1e5c72'],
            blush: '#ff7490',
            card: { pap: ['#113050', '#0a1e36', '#1c5270'], pol: '#58e2d8', ink: '#dcfffc', ink2: '#ff8ea4', ink3: '#74cce0', inkg: '#74f4c8', str: ['#08182e', '#92f4ec', '#289cb0', '#165a74'], cord: ['#184a68', '#58e2d8'], tape: ['#228a9e', '#134966'], cts: '#040a18' }
          },
          'Electric Violet': {
            r: ['#0c061f', '#1f1248', '#44247e', '#8640be', '#d47ef6', '#f8dcff'],
            acc: ['#5a3410', '#b8761e', '#f8c848', '#fff2b0'],
            sea: ['#080416', '#160d34', '#2c1a58', '#482c80'],
            blush: '#ff88b8',
            card: { pap: ['#22124c', '#140a30', '#482884'], pol: '#d47ef6', ink: '#f8dcff', ink2: '#ffd464', ink3: '#b88ae0', inkg: '#84f0d0', str: ['#100828', '#eab8ff', '#8640be', '#44247e'], cord: ['#44247e', '#d47ef6'], tape: ['#8640be', '#44247e'], cts: '#080416' }
          },
          'Seafoam Jade': {
            r: ['#04131a', '#092b34', '#135652', '#26987c', '#62e4a8', '#e2fff2'],
            acc: ['#5c2214', '#b84c26', '#fa8e4c', '#ffd8ae'],
            sea: ['#030e14', '#08222a', '#104042', '#1c6862'],
            blush: '#ff966c',
            card: { pap: ['#0d363a', '#072026', '#1a5a56'], pol: '#62e4a8', ink: '#e2fff2', ink2: '#ffa66c', ink3: '#7ad0b2', inkg: '#ffe078', str: ['#061a20', '#9ef4c8', '#26987c', '#135652'], cord: ['#135652', '#62e4a8'], tape: ['#26987c', '#135652'], cts: '#030e14' }
          }
        };
        const GRID_PALS = {
          'Iso Cyan': {
            r: ['#050816', '#0b1530', '#123c66', '#1ca2d8', '#4eeeff', '#e6ffff'],
            acc: ['#4e1c0a', '#b84812', '#ff9e24', '#fff0a8'],
            dual: false,
            blush: '#ff7ca8',
            card: { pap: ['#0a1830', '#060e20', '#16385c'], pol: '#4eeeff', ink: '#e6ffff', ink2: '#ffb238', ink3: '#6ad2f0', inkg: '#84f6e8', str: ['#060d1e', '#b8fcff', '#4eeeff', '#1ca2d8'], cord: ['#123c66', '#4eeeff'], tape: ['#ff9e24', '#b84812'], cts: '#050816' }
          },
          'Clu Amber': {
            r: ['#090714', '#1b1228', '#5a2a16', '#c85814', '#ffb02e', '#fff6cc'],
            acc: ['#082a48', '#147cb8', '#3ce8ff', '#e4ffff'],
            dual: false,
            blush: '#ff8298',
            card: { pap: ['#1c1124', '#0e0916', '#48241e'], pol: '#ffb02e', ink: '#fff6cc', ink2: '#4eeeff', ink3: '#e8a85c', inkg: '#8af4e8', str: ['#0e0814', '#ffe896', '#ffb02e', '#c85814'], cord: ['#5a2a16', '#ffb02e'], tape: ['#3ce8ff', '#147cb8'], cts: '#090714' }
          },
          'Dual Overdrive': {
            r: ['#060718', '#0e1432', '#144070', '#20a6e0', '#56f2ff', '#e8ffff'],
            acc: ['#541b0c', '#c64e14', '#ffa426', '#fff2b0'],
            dual: true,
            blush: '#ff80a6',
            card: { pap: ['#0d1532', '#070b1e', '#223664'], pol: '#56f2ff', ink: '#e8ffff', ink2: '#ffa828', ink3: '#7ec8f4', inkg: '#ffd468', str: ['#070b1e', '#ffe89a', '#ffa426', '#c64e14'], cord: ['#144070', '#ffa426'], tape: ['#56f2ff', '#20a6e0'], cts: '#060718' }
          }
        };
        const NEB_PALS = {
          'Orion Magenta': {
            r: ['#070516', '#1d1042', '#521c76', '#a83496', '#eb74bc', '#ffe8f8'],
            acc: ['#18486e', '#3eb4dc', '#88f0ff', '#e8ffff'],
            blush: '#ff8ec6',
            card: { pap: ['#1c1040', '#0e0826', '#4c2272'], pol: '#eb74bc', ink: '#ffe8f8', ink2: '#88f0ff', ink3: '#c486da', inkg: '#88f0d0', str: ['#0e0824', '#c8f8ff', '#3eb4dc', '#18486e'], cord: ['#4c2272', '#eb74bc'], tape: ['#a83496', '#521c76'], cts: '#070516' }
          },
          'Carina Gold': {
            r: ['#050a18', '#142652', '#443e66', '#a86430', '#f0b248', '#fff4d4'],
            acc: ['#163a68', '#3e8ce0', '#86d6ff', '#e4f8ff'],
            blush: '#ffa482',
            card: { pap: ['#14244a', '#0a142e', '#46446c'], pol: '#f0b248', ink: '#fff4d4', ink2: '#86d6ff', ink3: '#c8a878', inkg: '#8ae8c0', str: ['#0a1228', '#ffe498', '#f0b248', '#a86430'], cord: ['#443e66', '#f0b248'], tape: ['#a86430', '#443e66'], cts: '#050a18' }
          },
          'Helix Teal': {
            r: ['#040c16', '#0c2842', '#1c5a76', '#3ca0b6', '#84e4dc', '#e8fffe'],
            acc: ['#5a1642', '#b63878', '#f67ab4', '#ffd8ec'],
            blush: '#ff8cc2',
            card: { pap: ['#0e304c', '#061828', '#1e5c78'], pol: '#84e4dc', ink: '#e8fffe', ink2: '#f67ab4', ink3: '#7ac8d4', inkg: '#ffe078', str: ['#061422', '#c0faf4', '#3ca0b6', '#1c5a76'], cord: ['#1c5a76', '#84e4dc'], tape: ['#3ca0b6', '#1c5a76'], cts: '#040c16' }
          }
        };
        const pal = leg.id === 0 ? REEF_PALS[LT.glow] : leg.id === 1 ? GRID_PALS[LT.matrix] : NEB_PALS[LT.nebula];
        const R32 = new Uint32Array(pal.r.map(p32));
        const ACC = new Uint32Array(pal.acc.map(p32));
        const SEA = pal.sea ? new Uint32Array(pal.sea.map(p32)) : null;
        const BLUSH = p32(pal.blush);
        // Apply bespoke Legendary card palette
        const cd = pal.card;
        LPAP = cd.pap.map(p32); LPOL = p32(cd.pol); LINK = p32(cd.ink); LINK2 = p32(cd.ink2); LINK3 = p32(cd.ink3); LINKG = p32(cd.inkg);
        LSTR = cd.str.map(p32); LSTRAWC = LSTR[2]; LCORD = cd.cord.map(p32); LTAPE = cd.tape.map(p32); LCTS = p32(cd.cts);

        // Scratch buffers (zero per-frame allocations)
        const lumB = new Uint8Array(N), satB = new Uint8Array(N), warmB = new Int16Array(N), srcF = new Uint32Array(N);
        const pings = [];
        const plot = (x, y, col) => { x = x | 0; y = y | 0; if (x >= 0 && y >= 0 && x < G && y < G && !CARDM[y * G + x]) F[y * G + x] = col; };
        const plotBg = (x, y, col) => { x = x | 0; y = y | 0; if (x >= 0 && y >= 0 && x < G && y < G && !CARDM[y * G + x] && !REG[y * G + x] && !CRITM[y * G + x]) F[y * G + x] = col; };
        const plotStar = (cx, cy, r, col, core, bgOnly) => {
          const fn = bgOnly ? plotBg : plot;
          fn(cx, cy, core || col);
          for (let k = 1; k <= r; k++) { fn(cx - k, cy, col); fn(cx + k, cy, col); fn(cx, cy - k, col); fn(cx, cy + k, col); }
        };

        // ---- Precomputed per-legendary geometry ----
        // Legendary 0: Bioluminescent Reef flora, jellyfish, plankton & bubbles
        const coralMask = leg.id === 0 && LT.flora === 'Staghorn Coral' ? new Uint8Array(N) : null;
        const kelpStems = [], jellies = [], plankton = [], reefBubbles = [];
        if (leg.id === 0) {
          if (coralMask) {
            // Deterministic branching staghorn coral silhouettes along left & right counter flanks
            const growBranch = (x0, y0, ang, len0, depth) => {
              let x = x0, y = y0;
              for (let s = 0; s < len0; s++) {
                const ix = Math.round(x), iy = Math.round(y);
                const rad = depth === 0 && s < len0 * 0.5 ? 1 : 0;
                for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) {
                  const px = ix + i, py = iy + j;
                  if (px >= 0 && px < G && py >= 2 && py < CB + 2) {
                    const idx = py * G + px;
                    if (!coralMask[idx]) coralMask[idx] = s >= len0 - 2 ? 2 : 1;
                  }
                }
                x += Math.cos(ang); y += Math.sin(ang);
              }
              if (depth < 2 && len0 > 5) {
                growBranch(x, y, ang - LR.range(0.45, 0.72), Math.round(len0 * 0.65), depth + 1);
                growBranch(x, y, ang + LR.range(0.45, 0.72), Math.round(len0 * 0.65), depth + 1);
              }
            };
            const leftX = [6, 15, 23], rightX = [G - 7, G - 16, G - 24];
            for (const bx of leftX) growBranch(bx + LR.int(-2, 2), CB + 1, -1.57 + LR.range(-0.22, 0.28), LR.int(12, 22), 0);
            for (const bx of rightX) growBranch(bx + LR.int(-2, 2), CB + 1, -1.57 + LR.range(-0.28, 0.22), LR.int(12, 22), 0);
          }
          if (LT.flora === 'Kelp Forest') {
            const xs = [5, 13, 22, G - 6, G - 14, G - 23];
            for (const kx of xs) kelpStems.push({ x: kx + LR.int(-2, 2), h: LR.int(34, CB - 12), ph: LR.range(0, 6.28), sp: LR.range(1.1, 1.9), bulb: LR.bool(0.75) });
          }
          if (LT.flora === 'Moon Jellyfish') {
            const jFree = (jx, jy, r) => {
              if (jx - r < 4 || jx + r > G - 5 || jy - r < 6 || jy + r + 5 > CB - 4) return false;
              if (cardBox && jx + r + 2 >= cardBox[0] && jx - r - 2 <= cardBox[0] + cardBox[2] && jy + r + 6 >= cardBox[1] && jy - r - 2 <= cardBox[1] + cardBox[3]) return false;
              if (jx + r + 3 >= CUPB[0] && jx - r - 3 <= CUPB[2] && jy + r + 6 >= CUPB[1] - 10 && jy - r - 2 <= CUPB[3]) return false;
              return true;
            };
            for (let k = 0; k < 3; k++) {
              const r = LR.int(4, 6);
              let px = -1, py = -1;
              for (let tr = 0; tr < 24; tr++) {
                const cx2 = LR.int(8, G - 9), cy2 = LR.int(10, Math.max(16, CB - 20));
                if (jFree(cx2, cy2, r) && !jellies.some(o => len(o.x - cx2, o.y - cy2) < r + o.r + 6)) { px = cx2; py = cy2; break; }
              }
              if (px >= 0) jellies.push({ x: px, y: py, r, ph: LR.range(0, 6.28), sp: LR.range(1.2, 2.0) });
            }
          }
          const nPlank = LT.light === 'Plankton Bloom' ? 44 : 22;
          for (let k = 0; k < nPlank; k++) plankton.push({ x: LR.range(3, G - 4), y: LR.range(4, CB + 6), vx: LR.range(-2.4, 2.4), vy: LR.range(-3.2, -0.6), ph: LR.range(0, 6.28), warm: LR.bool(0.32), big: LR.bool(0.28) });
          for (let k = 0; k < 14; k++) reefBubbles.push({ x: LR.range(5, G - 6), y: LR.range(6, CB), sp: LR.range(5, 11), ph: LR.range(0, 6.28), r2: LR.bool(0.45) });
        }

        // Legendary 1: Lightcycle Pearl cyber horizon architecture, orthogonal lightcycle tracks & data conduits
        const SKYARC = leg.id === 1 ? new Uint8Array(N) : null;
        const gridVPX = leg.id === 1 ? Math.round(G * 0.5 + LR.range(-9, 9)) : 62;
        const gridSpread = leg.id === 1 ? LR.range(0.38, 0.48) : 0.42;
        const gridDepthK = leg.id === 1 ? LR.range(20, 26) : 22;
        const cycleTracks = [], dataCols = [], bitOrbs = [];
        if (leg.id === 1) {
          const fillRectArc = (x0, y0, w, h, edgeVal) => {
            for (let y = Math.max(2, y0); y < Math.min(CB, y0 + h); y++) {
              for (let x = Math.max(0, x0); x < Math.min(G, x0 + w); x++) {
                const isEdge = x === x0 || x === x0 + w - 1 || y === y0;
                const idx = y * G + x;
                if (isEdge) SKYARC[idx] = edgeVal;
                else if (SKYARC[idx] < 2) SKYARC[idx] = 1;
              }
            }
          };
          if (LT.horizon === 'Recogniser Gate') {
            // Monumental stepped Tron Recogniser pylon towers & overhead cyber crossbar arch
            const gxL = LR.int(7, 15), gxR = G - LR.int(16, 24), gw = LR.int(9, 13), topY = LR.int(10, 17);
            fillRectArc(gxL, topY, gw, CB - topY, 2);
            fillRectArc(gxR, topY, gw, CB - topY, 2);
            fillRectArc(gxL - 3, CB - 18, gw + 6, 18, 3);
            fillRectArc(gxR - 3, CB - 18, gw + 6, 18, 3);
            fillRectArc(gxL, topY, gxR + gw - gxL, 5, 3);
            // Inner glowing neon slits on pylons
            for (let y = topY + 7; y < CB - 6; y += 6) {
              for (let i = 2; i < gw - 2; i++) {
                SKYARC[y * G + clamp(gxL + i, 0, G - 1)] = 3;
                SKYARC[y * G + clamp(gxR + i, 0, G - 1)] = 3;
              }
            }
          } else if (LT.horizon === 'Laser Spire') {
            // Stepped cyber-citadel monolith spires & beacon needles rising along the horizon
            let sx = 2;
            while (sx < G - 6) {
              const sw = LR.int(8, 15), sh = LR.int(16, Math.min(54, CB - 14));
              const colTag = LR.bool(0.35) ? 3 : 2;
              fillRectArc(sx, CB - sh, sw, sh, colTag);
              if (sh > 28 && sw >= 10) {
                const aw = Math.max(4, sw - 6), ah = LR.int(6, 13);
                fillRectArc(sx + ((sw - aw) >> 1), CB - sh - ah, aw, ah, colTag === 3 ? 2 : 3);
                const ax = sx + (sw >> 1);
                for (let y = Math.max(4, CB - sh - ah - 7); y < CB - sh - ah; y++) SKYARC[y * G + ax] = 3;
              }
              for (let y = CB - sh + 4; y < CB - 3; y += 5) {
                if (LR.bool(0.6)) for (let i = 2; i < sw - 2; i += 2) SKYARC[y * G + clamp(sx + i, 0, G - 1)] = colTag;
              }
              sx += sw + LR.int(3, 8);
            }
          } else {
            // Identity Disc: twin angled cyber-truss beacons + floating geometric Bit octahedrons
            for (const bx of [LR.int(8, 16), G - LR.int(9, 17)]) {
              for (let y = 14; y < CB; y++) {
                const lean = Math.round((y - 14) * 0.08) * (bx < G / 2 ? -1 : 1);
                const x1 = clamp(bx + lean, 1, G - 2);
                SKYARC[y * G + x1] = 2;
                if (y % 7 === 0) for (let q = -2; q <= 2; q++) SKYARC[y * G + clamp(x1 + q, 0, G - 1)] = 3;
              }
            }
            for (let k = 0; k < 5; k++) {
              const bx = LR.int(9, G - 10), by = LR.int(10, Math.max(18, CB - 16));
              if (len(bx - CX, by - (TOP + BOT) * 0.5) > cupMax + 10) {
                bitOrbs.push({ x: bx, y: by, ph: LR.range(0, 6.28), sp: LR.range(1.6, 2.9), acc: k % 2 === 1 });
              }
            }
          }
          // Precompute 90-degree orthogonal Lightcycle Ribbon tracks (each track is an array of pixel coords)
          const buildTrack = (pts, speed, tail, acc) => {
            const path = [];
            for (let k = 0; k < pts.length - 1; k++) {
              let [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
              const dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0);
              while (x0 !== x1 || y0 !== y1) {
                path.push([x0, y0]);
                if (x0 !== x1) x0 += dx; else y0 += dy;
              }
            }
            path.push(pts[pts.length - 1]);
            cycleTracks.push({ path, speed, tail, acc, ph: LR.range(0, path.length) });
          };
          const yHi = LR.int(11, 22), yMid = LR.int(28, Math.max(34, CB - 22)), yLo = Math.max(yMid + 8, CB - 7);
          const xTurnA = LR.int(22, 46), xTurnB = LR.int(76, 102);
          if (LT.ribbon === 'Cycle Trails') {
            buildTrack([[2, yLo], [xTurnA, yLo], [xTurnA, yMid], [xTurnB, yMid], [xTurnB, yHi], [G - 3, yHi]], LR.range(26, 36), 34, false);
            buildTrack([[G - 3, yLo - 4], [xTurnB + 6, yLo - 4], [xTurnB + 6, yHi + 6], [xTurnA - 5, yHi + 6], [xTurnA - 5, yMid + 8], [2, yMid + 8]], LR.range(24, 34), 32, true);
            buildTrack([[2, CB - 2], [G - 3, CB - 2]], LR.range(42, 54), 26, true);
          } else if (LT.ribbon === 'Data Cascade') {
            for (let k = 0; k < 10; k++) {
              const cx0 = Math.round(6 + k * ((G - 12) / 9) + LR.range(-3, 3));
              dataCols.push({ x: clamp(cx0, 3, G - 4), sp: LR.range(18, 34), ph: LR.range(0, 60), len: LR.int(6, 13), acc: k % 3 === 1 });
            }
            buildTrack([[2, CB - 2], [G - 3, CB - 2]], LR.range(38, 50), 28, false);
            buildTrack([[G - 3, CB - 5], [2, CB - 5]], LR.range(34, 46), 24, true);
          } else {
            // Pulse Wave: twin sleek racing horizon light-ribbons + animated floor shockwave
            buildTrack([[2, CB - 3], [xTurnA, CB - 3], [xTurnA, CB - 12], [xTurnB, CB - 12], [xTurnB, CB - 3], [G - 3, CB - 3]], LR.range(32, 44), 36, false);
            buildTrack([[G - 3, yMid], [xTurnB - 4, yMid], [xTurnB - 4, yHi], [xTurnA + 4, yHi], [xTurnA + 4, yMid], [2, yMid]], LR.range(28, 38), 30, true);
          }
        }

        // Legendary 2: Cosmic Nebula cloud field, stars, constellations, meteors & vortex
        const NEB = leg.id === 2 ? new Uint8Array(N) : null;
        const stars = [], constEdges = [], meteors = [], vortex = [];
        const ringTilt = leg.id === 2 ? LR.range(-0.48, -0.22) * (LR.bool() ? 1 : -1) : 0;
        const eclAng = leg.id === 2 ? LR.range(-0.9, 0.9) : 0;
        if (leg.id === 2) {
          const f1 = LR.range(0.032, 0.052), f2 = LR.range(0.065, 0.095), p1 = LR.range(0, 6.28), p2 = LR.range(0, 6.28), p3 = LR.range(0, 6.28);
          const tilt = LR.range(0.4, 1.3), sT = Math.sin(tilt), cT = Math.cos(tilt);
          for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
            const u = x * cT - y * sT, v = x * sT + y * cT;
            const w1 = Math.sin(u * f1 + p1) * Math.cos(v * f1 * 0.85 + p2);
            const w2 = Math.sin((u + w1 * 18) * f2 + p3) * 0.55 + Math.cos((v - w1 * 14) * f2 * 1.15 + p1) * 0.45;
            const band = Math.exp(-(((v - 38) * 0.022) ** 2)) * 0.45;
            const val = clamp((w1 * 0.45 + w2 * 0.45 + band + 0.65) * 0.56, 0, 1);
            NEB[y * G + x] = Math.round(val * 255);
          }
          for (let k = 0; k < 52; k++) stars.push({ x: LR.int(2, G - 3), y: LR.int(2, CB - 3), ph: LR.range(0, 6.28), sp: LR.range(1.4, 3.6), big: k < 9, acc: LR.bool(0.32) });
          if (LT.body === 'Constellation Chart') {
            const pts = stars.slice(0, 7);
            for (let i = 0; i < pts.length - 1; i++) {
              let bestJ = -1, bestD = 1e9;
              for (let j = i + 1; j < pts.length; j++) { const d = len(pts[i].x - pts[j].x, pts[i].y - pts[j].y); if (d < bestD && d > 12 && d < 58) { bestD = d; bestJ = j; } }
              if (bestJ >= 0) constEdges.push([pts[i], pts[bestJ]]);
            }
          }
          if (LT.motion === 'Meteor Shower') {
            for (let k = 0; k < 4; k++) meteors.push({ x0: LR.range(14, G - 10), y0: LR.range(4, 36), dx: LR.bool() ? -1 : 1, period: LR.range(2.2, 3.6), ph: LR.range(0, 2.5), len: LR.int(8, 13) });
          }
          if (LT.motion === 'Stardust Vortex') {
            for (let k = 0; k < 28; k++) vortex.push({ r: LR.range(cupMax + 6, 60), ang: LR.range(0, 6.28), sp: LR.range(0.28, 0.68) * (k % 2 ? 1 : -1), ry: LR.range(0.45, 0.78), acc: LR.bool(0.4), ph: LR.range(0, 6.28) });
          }
        }

        // Precompute static geometry, LUTs & baked background layers for fast <1ms legendary frames
        const regOutE = new Uint8Array(N), halfWTab = new Float32Array(G);
        for (let y = 0; y < G; y++) halfWTab[y] = Math.max(8, halfW(clamp(y, TOP, BOT)));
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const i = y * G + x;
          if (!REG[i]) continue;
          if (x === 0 || y === 0 || x === G - 1 || y === G - 1 || !REG[i - 1] || !REG[i + 1] || !REG[i - G] || !REG[i + G]) {
            const litE = (litS < 0 && x > 0 && !REG[i - 1]) || (litS > 0 && x < G - 1 && !REG[i + 1]) || (y > 0 && !REG[i - G]);
            regOutE[i] = litE ? 2 : 1;
          }
        }
        const dmDistN = new Float32Array(N), dmAng = new Float32Array(N), dHaloArr = new Float32Array(N);
        for (let y = 0; y < CB; y++) for (let x = 0; x < G; x++) {
          const i = y * G + x, dx = x - hx, dy = y - hy, d = len(dx, dy);
          dmDistN[i] = d / Math.max(1, hr);
          dHaloArr[i] = d - hr;
          if (DM[i]) dmAng[i] = Math.atan2(dy, dx);
        }
        // L0 precomputed tables
        let l0SinX01 = null, l0CosX01 = null, l0BaseLvl = null, l0CntStatic = null, l0CntPool = null, l0SurfY = null;
        let l0SinX17 = null, l0CosX17 = null, l0SinX09 = null, l0CosX09 = null, l0SinX075 = null, l0CosX075 = null, l0SinX05 = null, l0CosX05 = null, l0SinX10 = null;
        if (leg.id === 0) {
          l0SinX01 = new Float32Array(G); l0CosX01 = new Float32Array(G); l0SurfY = new Float32Array(G);
          l0SinX17 = new Float32Array(G); l0CosX17 = new Float32Array(G);
          l0SinX09 = new Float32Array(G); l0CosX09 = new Float32Array(G);
          l0SinX075 = new Float32Array(G); l0CosX075 = new Float32Array(G);
          l0SinX05 = new Float32Array(G); l0CosX05 = new Float32Array(G);
          l0SinX10 = new Float32Array(G);
          for (let x = 0; x < G; x++) {
            l0SinX01[x] = Math.sin(x * 0.1); l0CosX01[x] = Math.cos(x * 0.1);
            l0SinX17[x] = Math.sin(x * 0.17); l0CosX17[x] = Math.cos(x * 0.17);
            l0SinX09[x] = Math.sin(x * 0.09 + 1.2); l0CosX09[x] = Math.cos(x * 0.09 + 1.2);
            l0SinX075[x] = Math.sin(x * 0.075); l0CosX075[x] = Math.cos(x * 0.075);
            l0SinX05[x] = Math.sin(x * 0.05); l0CosX05[x] = Math.cos(x * 0.05);
            l0SinX10[x] = Math.sin(x * 0.1) * 1.5;
          }
          l0BaseLvl = new Float32Array(CB * G);
          for (let y = 0; y < CB; y++) {
            const by = (y & 3) * 4, depth = y / Math.max(1, CB), row = y * G;
            for (let x = 0; x < G; x++) {
              const i = row + x, bay = BAY[by + (x & 3)];
              let lvl = (1 - depth) * 1.65 + (bay / 16 - 0.5) * 0.45;
              const dH = dHaloArr[i];
              if (dH > 0 && dH < 9) lvl += (1 - dH / 9) * 1.1;
              l0BaseLvl[i] = lvl;
            }
          }
          l0CntStatic = new Uint32Array(N); l0CntPool = new Float32Array(N);
          const ripples0 = LT.light === 'Tidal Ripples';
          for (let y = CB; y < G; y++) {
            const by = (y & 3) * 4, row = y * G;
            for (let x = 0; x < G; x++) {
              const i = row + x, bay = BAY[by + (x & 3)];
              if (inMach(x, y)) l0CntStatic[i] = bgEdge[i] > 16 ? R32[0] : bgLuma[i] > 175 ? R32[3] : bgLuma[i] > 125 ? SEA[3] : SEA[2];
              else if (y === CB || y === CF) l0CntStatic[i] = Math.abs(x - CX) < cupMax + 16 ? R32[4] : R32[3];
              else if (y > CF) l0CntStatic[i] = y >= G - 2 ? SEA[0] : ((x + y * 2) % 9 === 0 ? SEA[2] : SEA[1]);
              else {
                const ex = (x - CX) / (cupMax + 22), ey = (y - CB - 2) / Math.max(8, CF - CB);
                const pool = Math.max(0, 1 - (ex * ex + ey * ey * 1.7));
                l0CntPool[i] = pool + (bay / 16 - 0.5) * 0.3;
                if (!ripples0) {
                  const pv = l0CntPool[i];
                  l0CntStatic[i] = pv > 0.72 ? R32[3] : pv > 0.35 ? SEA[3] : pv > 0.12 ? SEA[2] : SEA[1];
                }
              }
            }
          }
        }
        // L1 precomputed static background + perspective floor LUTs
        let l1BgStatic = null, l1FloorStatic = null, l1OnV = null, l1UCur = null, l1PadCode = null, l1VRib = null;
        if (leg.id === 1) {
          l1BgStatic = new Uint32Array(N); l1FloorStatic = new Uint32Array(N); l1OnV = new Uint8Array(N); l1UCur = new Int16Array(N); l1PadCode = new Uint8Array(N); l1VRib = new Uint8Array(N);
          const dual0 = pal.dual;
          for (let y = 0; y < G; y++) {
            const row = y * G, by = (y & 3) * 4, hw = halfWTab[y], ribX = Math.round(hw * 0.56);
            const dyF = y > CB ? (y - CB + 3.2) : 1, uDen = dyF * gridSpread + 2.0;
            for (let x = 0; x < G; x++) {
              const i = row + x, bay = BAY[by + (x & 3)];
              if (REG[i] === 1 && Math.abs(Math.abs(x - CX) - ribX) === 0 && (y % 3 !== 0)) l1VRib[i] = 1;
              if (y >= CB) {
                if (inMach(x, y)) l1BgStatic[i] = bgEdge[i] > 16 ? R32[4] : bgLuma[i] > 180 ? ACC[2] : bgLuma[i] > 125 ? R32[2] : R32[0];
                else if (y === CB) { const nearC = Math.abs(x - CX) < cupMax + 18 || Math.abs(x - hx) < hr + 8; l1BgStatic[i] = nearC ? R32[5] : (dual0 && ((x >> 3) & 1)) ? ACC[2] : R32[4]; }
                else if (y > CF) { const bus = y === CF + 3 && ((x % 12) >= 2 && (x % 12) <= 7); l1BgStatic[i] = bus ? ((x % 24 < 12) ? R32[3] : ACC[1]) : (y === G - 1 ? R32[2] : R32[0]); }
                else if (y < CF) {
                  const uCur = Math.floor((x - gridVPX) / uDen), uPrv = Math.floor((x - 1 - gridVPX) / uDen);
                  l1UCur[i] = uCur;
                  const onV = x > 0 && uCur !== uPrv;
                  if (onV) l1OnV[i] = 1;
                  const ex = (x - CX) / (cupMax + 11), ey = (y - CY + 1) / 4.4, padD = ex * ex + ey * ey;
                  if (padD >= 0.72 && padD <= 1.05) { l1PadCode[i] = padD > 0.84 ? 3 : 2; l1FloorStatic[i] = padD > 0.84 ? ACC[2] : R32[4]; }
                  else if (onV) {
                    const railAlt = dual0 ? (uCur & 1) : (uCur === 0 || uCur === -1);
                    l1FloorStatic[i] = railAlt ? (y > CB + 7 ? ACC[2] : ACC[1]) : (y > CB + 8 ? R32[4] : R32[3]);
                  } else if (padD < 0.72) { l1PadCode[i] = 1; l1FloorStatic[i] = ((x + y) & 1) ? R32[2] : R32[1]; }
                  else { l1FloorStatic[i] = ((y - CB) < 4 && bay < 6) ? R32[1] : R32[0]; }
                }
              } else {
                const arc = SKYARC[i];
                if (arc >= 2) l1BgStatic[i] = arc === 3 ? ACC[2] : R32[3];
                else if (arc === 1) l1BgStatic[i] = R32[0];
                else if (!DM[i]) {
                  const hDist = CB - y;
                  if (hDist < 14) {
                    const glow = (1 - hDist / 14) * 1.45 + (bay / 16 - 0.5) * 0.55;
                    l1BgStatic[i] = glow > 1.25 ? (dual0 ? ACC[0] : R32[2]) : glow > 0.55 ? R32[1] : R32[0];
                  } else {
                    const dHalo = dHaloArr[i];
                    if (dHalo > 0 && dHalo < 5 && (dHalo < 2.2 || bay < 5)) l1BgStatic[i] = R32[2];
                    else if (((x * 37 + y * 73) & 255) === 0 && y < CB - 18) l1BgStatic[i] = ((x + y) & 1) ? R32[3] : ACC[1];
                    else l1BgStatic[i] = R32[0];
                  }
                }
              }
            }
          }
        }
        // L2 precomputed static counter, planet, rings & nebula base
        let l2BgStatic = null, l2IsSkyDyn = null, l2NebBase = null, l2ShiftX = null, l2AurY = null, l2AurM = null;
        let l2CupSwSin = null, l2CupSwCos = null, l2CupLv = -999;
        if (leg.id === 2) {
          l2BgStatic = new Uint32Array(N); l2IsSkyDyn = new Uint8Array(N); l2NebBase = new Float32Array(N);
          l2ShiftX = new Float32Array(G); l2AurY = new Float32Array(G); l2AurM = new Float32Array(G);
          l2CupSwSin = new Float32Array(N); l2CupSwCos = new Float32Array(N);
          const ringed0 = LT.body === 'Ringed Planet', eclipse0 = LT.body === 'Total Eclipse';
          const rCos0 = Math.cos(ringTilt), rSin0 = Math.sin(ringTilt);
          for (let y = 0; y < G; y++) {
            const row = y * G, by = (y & 3) * 4;
            for (let x = 0; x < G; x++) {
              const i = row + x, bay = BAY[by + (x & 3)];
              if (y >= CB) {
                if (inMach(x, y)) l2BgStatic[i] = bgEdge[i] > 16 ? R32[0] : bgLuma[i] > 175 ? ACC[2] : R32[1];
                else if (y === CB || y === CF) l2BgStatic[i] = Math.abs(x - CX) < cupMax + 16 ? R32[4] : R32[3];
                else if (y > CF) l2BgStatic[i] = (y === CF + 3 && (x % 8 === 3 || x % 8 === 4)) ? ACC[1] : R32[0];
                else {
                  const ex = (x - CX) / (cupMax + 20), ey = (y - CB - 2) / Math.max(8, CF - CB);
                  const pool = Math.max(0, 1 - (ex * ex + ey * ey * 1.8));
                  const pv = pool + (NEB[i] / 255) * 0.28 + (bay / 16 - 0.5) * 0.25;
                  l2BgStatic[i] = pv > 0.78 ? R32[3] : pv > 0.42 ? R32[2] : pv > 0.16 ? R32[1] : R32[0];
                }
              } else {
                const dx = x - hx, dy = y - hy, d = len(dx, dy);
                const rx = dx * rCos0 - dy * rSin0, ry = dx * rSin0 + dy * rCos0;
                const rDist = ringed0 ? Math.abs(Math.hypot(rx / (hr * 1.75), ry / (hr * 0.44)) - 1) : 9;
                const onRing = ringed0 && rDist < 0.13;
                if (onRing && ry >= 0) l2BgStatic[i] = rDist < 0.05 ? R32[5] : ACC[2];
                else if (DM[i]) {
                  if (eclipse0) { const rn = dmDistN[i]; l2BgStatic[i] = rn > 0.87 ? R32[5] : rn > 0.78 ? R32[4] : R32[0]; }
                  else if (ringed0) {
                    const band = Math.sin(ry * 0.48 + Math.sin(rx * 0.12) * 0.6), shade = (dx * litS) / Math.max(1, hr);
                    const pv = 0.55 + shade * 0.4 + band * 0.22 + (bay / 16 - 0.5) * 0.2;
                    l2BgStatic[i] = pv > 0.9 ? R32[5] : pv > 0.62 ? R32[4] : pv > 0.35 ? R32[3] : R32[1];
                  } else {
                    const rn = dmDistN[i], mv = (1 - rn * 0.55) * 2.5 + (bay / 16 - 0.5) * 0.3;
                    l2BgStatic[i] = mv > 2.2 ? R32[5] : mv > 1.55 ? R32[4] : mv > 0.95 ? R32[3] : R32[2];
                  }
                } else if (onRing && ry < 0) l2BgStatic[i] = ACC[1];
                else {
                  l2IsSkyDyn[i] = 1;
                  let nv = NEB[i] / 255;
                  if (eclipse0 && d < hr + 10) nv += (1 - (d - hr) / 10) * 0.72;
                  l2NebBase[i] = nv;
                }
              }
            }
          }
        }

        function ping(x, y, kind) {
          if (pings.length > 6) pings.shift();
          pings.push({ x: Math.round(x), y: Math.round(y), t0: NOW, kind: kind || 'tap' });
        }

        function render(t) {
          const lv = Math.round(level);

          if (leg.id === 0) {
            // ================= LEGENDARY 0: BIOLUMINESCENT REEF =================
            const caustics = LT.light === 'Sunbeam Caustics', bloom = LT.light === 'Plankton Bloom', ripples = LT.light === 'Tidal Ripples';
            const phT = t * 1.3;
            const cPh = Math.sin(t * 0.7) * 0.6, invSpan = 1 / Math.max(24, BOT - lv);
            const t03 = t * 0.3, sT03 = Math.sin(t03), cT03 = Math.cos(t03);
            for (let x = 0; x < G; x++) l0SurfY[x] = 2.5 + Math.sin(x * 0.16 + t * 1.8) * 1.1 + Math.cos(x * 0.31 - t * 1.1) * 0.7;
            for (let y = 0; y < G; y++) {
              const row = y * G, by = (y & 3) * 4, hwY = halfWTab[y], invHwY = 1 / hwY;
              const sY22 = Math.sin(y * 0.22 - phT), cY22 = Math.cos(y * 0.22 - phT);
              const depth = y < CB ? y / Math.max(1, CB) : 0;
              const caustMul = (1 - depth * 0.65) * 1.15;
              const sC1 = caustics ? Math.sin(-y * 0.085 + cPh) : 0, cC1 = caustics ? Math.cos(-y * 0.085 + cPh) : 0;
              const sC2 = caustics ? Math.sin(-y * 0.04) : 0, cC2 = caustics ? Math.cos(-y * 0.04) : 0;
              const bCosY = bloom ? Math.cos(y * 0.08 - t * 0.25) : 0, bSinY = bloom ? Math.sin(y * 0.05 - t * 0.2) : 0, bCosY2 = bloom ? Math.cos(y * 0.05 - t * 0.2) : 0;
              const ripYOff = ripples ? Math.sin(y * 0.35 + phT) * 2.2 : 0, ripY24 = ripples ? y * 0.24 - phT : 0;
              const sRY = ripples ? Math.sin(ripYOff) : 0, cRY = ripples ? Math.cos(ripYOff) : 0;
              for (let x = 0; x < G; x++) {
                const i = row + x;
                if (!OBJM[i] && !REG[i]) {
                  if (y >= CB) {
                    const stC = l0CntStatic[i];
                    if (stC) { F[i] = stC; continue; }
                    const rip = (Math.sin(x * 0.28) * cRY + Math.cos(x * 0.28) * sRY) * 0.35;
                    const pv = l0CntPool[i] + rip;
                    F[i] = pv > 0.72 ? R32[3] : pv > 0.35 ? SEA[3] : pv > 0.12 ? SEA[2] : SEA[1];
                    continue;
                  }
                }
                if (CARDM[i]) continue;
                const cr = CRITM[i], tp = TOPM[i], st = STRM[i], rg = REG[i];
                if (cr) {
                  const v = F[i], r = v & 255, gg = (v >>> 8) & 255, bl = (v >>> 16) & 255;
                  const l0 = (77 * r + 150 * gg + 29 * bl) >> 8;
                  const mx = r > gg ? (r > bl ? r : bl) : (gg > bl ? gg : bl), mn = r < gg ? (r < bl ? r : bl) : (gg < bl ? gg : bl);
                  const rim = (x > 0 && !CRITM[i - 1] && litS < 0) || (x < G - 1 && !CRITM[i + 1] && litS > 0) || (y > 0 && !CRITM[i - G]);
                  if (l0 < 98) F[i] = R32[0];
                  else if (l0 > 236 && (mx - mn) < 24) F[i] = R32[5];
                  else if (r > gg + 20 && r > bl + 10) F[i] = BLUSH;
                  else if (rim && l0 > 130) F[i] = R32[4];
                  else { const idx = l0 > 205 ? 5 : l0 > 160 ? 4 : l0 > 120 ? 3 : 2; F[i] = blend(R32[idx], v, 108); }
                } else if (tp) {
                  const q = tp & 15, guest = tp >= 16;
                  if (guest) {
                    F[i] = q === 1 ? R32[0] : q === 5 ? R32[5] : q === 7 ? ACC[3] : q === 8 ? R32[4] : q === 3 ? R32[3] : R32[2];
                  } else {
                    const v = F[i], r = v & 255, gg = (v >>> 8) & 255, bl = (v >>> 16) & 255;
                    const mx = r > gg ? (r > bl ? r : bl) : (gg > bl ? gg : bl), mn = r < gg ? (r < bl ? r : bl) : (gg < bl ? gg : bl);
                    if (r - bl > 26 && (mx - mn) > 32) F[i] = q === 1 ? ACC[0] : q === 6 ? R32[0] : (q === 5 || q === 7) ? ACC[3] : (q === 2 || q === 8) ? ACC[2] : q === 4 ? ACC[1] : ACC[2];
                    else F[i] = q === 1 ? R32[0] : q === 6 ? R32[0] : (q === 5 || q === 7) ? R32[5] : (q === 2 || q === 8) ? R32[4] : q === 4 ? R32[2] : R32[3];
                  }
                } else if (st) {
                  const outE = (x > 0 && !STRM[i - 1]) || (x < G - 1 && !STRM[i + 1]);
                  if (outE) F[i] = R32[0];
                  else {
                    const v = F[i], l0 = (77 * (v & 255) + 150 * ((v >>> 8) & 255) + 29 * ((v >>> 16) & 255)) >> 8;
                    F[i] = l0 > 215 ? ACC[3] : l0 > 155 ? ACC[2] : ACC[1];
                  }
                } else if (rg) {
                  const oe = regOutE[i];
                  if (oe) { F[i] = oe === 2 ? R32[4] : R32[0]; }
                  else if (rg === 1 && y >= lv) {
                    if (y === lv || (cream && y < lv + 3)) F[i] = y === lv ? R32[5] : ((x + y) & 1) ? R32[4] : R32[5];
                    else {
                      const v = F[i], l0 = (77 * (v & 255) + 150 * ((v >>> 8) & 255) + 29 * ((v >>> 16) & 255)) >> 8;
                      if (l0 > 230) F[i] = R32[5];
                      else {
                        const cxD = Math.abs(x - CX) * invHwY;
                        const wave = (l0SinX01[x] * cY22 + l0CosX01[x] * sY22) * 0.14;
                        const gVal = clamp(0.82 - cxD * 0.55 - (y - lv) * invSpan * 0.22 + wave, 0, 0.99);
                        const f = gVal * 3 + (BAY[by + (x & 3)] / 16 - 0.5) * 0.45;
                        F[i] = f > 2.35 ? R32[4] : f > 1.35 ? R32[3] : R32[2];
                      }
                    }
                  } else {
                    const v = F[i], l0 = (77 * (v & 255) + 150 * ((v >>> 8) & 255) + 29 * ((v >>> 16) & 255)) >> 8;
                    const shinePx = l0 > bgLuma[i] + 24 || (rg === 2 && l0 > 210);
                    F[i] = shinePx ? R32[5] : rg === 2 || rg === 4 || rg === 6 ? R32[3] : DM[i] ? R32[2] : R32[1];
                  }
                } else if (y >= CB) {
                  const stC = l0CntStatic[i];
                  if (stC) F[i] = stC;
                  else {
                    const rip = (Math.sin(x * 0.28) * cRY + Math.cos(x * 0.28) * sRY) * 0.35;
                    const pv = l0CntPool[i] + rip;
                    F[i] = pv > 0.72 ? R32[3] : pv > 0.35 ? SEA[3] : pv > 0.12 ? SEA[2] : SEA[1];
                  }
                } else if (DM[i]) {
                  const d = dmDistN[i], bay = BAY[by + (x & 3)];
                  const ring = Math.abs(Math.sin(d * 7 - phT)) > 0.82 ? 0.5 : 0;
                  const mv = (1 - d * 0.6) * 2.6 + ring + (bay / 16 - 0.5) * 0.35;
                  F[i] = mv > 2.35 ? R32[5] : mv > 1.65 ? R32[4] : mv > 0.95 ? R32[3] : R32[2];
                } else {
                  let lvl = l0BaseLvl[i];
                  if (caustics) {
                    const ray = (l0SinX17[x] * cC1 + l0CosX17[x] * sC1) * (l0SinX09[x] * cC2 + l0CosX09[x] * sC2);
                    if (ray > 0.38) lvl += caustMul;
                  } else if (bloom) {
                    const cl = (l0SinX075[x] * cT03 + l0CosX075[x] * sT03) * bCosY + (l0SinX05[x] * bCosY2 + l0CosX05[x] * bSinY);
                    if (cl > 0.65) lvl += 0.95;
                  } else if (ripples) {
                    if (Math.sin(ripY24 + l0SinX10[x]) > 0.52) lvl += 0.85;
                  }
                  if (y < l0SurfY[x]) lvl += 1.0;
                  if (bgEdge[i] > 26 && lvl < 1.2) lvl += 0.45;
                  F[i] = lvl > 2.75 ? R32[3] : lvl > 1.75 ? R32[2] : lvl > 0.72 ? R32[1] : R32[0];
                }
              }
            }
            // Reef Flora overlays (strictly behind cup, critters & card)
            if (coralMask) {
              const pulse = Math.sin(t * 2.2) > 0;
              for (let y = 2; y < CB + 2; y++) for (let x = 0; x < G; x++) {
                const cm = coralMask[y * G + x];
                if (!cm) continue;
                plotBg(x, y, cm === 2 ? (pulse && ((x + y) & 1) ? ACC[3] : ACC[2]) : ((x + y) & 3) === 0 ? ACC[1] : SEA[0]);
              }
            }
            for (const ks of kelpStems) {
              for (let j = 0; j < ks.h; j++) {
                const y = CB - j;
                const sx2 = ks.x + Math.round(Math.sin(j * 0.16 - t * ks.sp + ks.ph) * 1.6);
                plotBg(sx2, y, j > ks.h - 6 ? R32[3] : SEA[2]);
                if (j % 5 === 2) {
                  const dir = (j / 5 | 0) % 2 ? 1 : -1;
                  plotBg(sx2 + dir, y, R32[2]); plotBg(sx2 + dir * 2, y - 1, R32[3]);
                  if (ks.bulb && j % 10 === 2) plotBg(sx2 + dir * 2, y - 2, ACC[2]);
                }
              }
            }
            for (const jl of jellies) {
              const jy = Math.round(jl.y + Math.sin(t * jl.sp + jl.ph) * 2.5), r = jl.r;
              for (let j = -r; j <= 1; j++) for (let i = -r; i <= r; i++) {
                if (i * i + j * j * 1.3 <= r * r + 1) {
                  const edge = i * i + j * j * 1.3 >= (r - 1.3) * (r - 1.3) || j === 1;
                  plotBg(jl.x + i, jy + j, edge ? R32[5] : j < -1 ? R32[4] : R32[3]);
                }
              }
              for (let k = -1; k <= 1; k++) for (let s = 2; s <= r + 4; s++) {
                const tx2 = jl.x + k * 2 + Math.round(Math.sin(s * 0.6 - t * 3 + jl.ph + k) * 0.9);
                plotBg(tx2, jy + s, s % 2 === 0 ? ACC[2] : R32[3]);
              }
            }
            // Glowing plankton motes & rising bubbles
            for (const pl of plankton) {
              const px = ((pl.x + t * pl.vx) % G + G) % G, py = ((pl.y + t * pl.vy) % (CB + 4) + (CB + 4)) % (CB + 4);
              const tw = Math.sin(t * 2.8 + pl.ph);
              if (tw > -0.35) {
                const col = pl.warm ? (tw > 0.55 ? ACC[3] : ACC[2]) : (tw > 0.55 ? R32[5] : R32[4]);
                if (pl.big && tw > 0.5) plotStar(Math.round(px), Math.round(py), 1, pl.warm ? ACC[2] : R32[3], col, true);
                else plotBg(Math.round(px), Math.round(py), col);
              }
            }
            for (const rb of reefBubbles) {
              const py = CB - ((rb.y + t * rb.sp) % Math.max(12, CB - 4));
              const px = Math.round(rb.x + Math.sin(py * 0.25 + rb.ph) * 1.4);
              plotBg(px, Math.round(py), R32[5]);
              if (rb.r2) { plotBg(px + 1, Math.round(py), R32[3]); plotBg(px, Math.round(py) + 1, R32[3]); }
            }
            // Micro-sparkles inside the glowing tea & tiny critter air bubbles
            for (let k = 0; k < 8; k++) {
              const sy = lv + 2 + ((Math.floor(k * 9 + t * 5)) % Math.max(4, BOT - lv - 4));
              const hw = halfW(sy) - 3;
              const sx2 = CX + Math.round(Math.sin(k * 2.3 + t * 1.4) * Math.max(2, hw));
              if (sx2 >= 0 && sx2 < G && sy < BOT && REG[sy * G + sx2] === 1 && !TOPM[sy * G + sx2] && !STRM[sy * G + sx2]) F[sy * G + sx2] = R32[5];
            }
            for (const k of CRITS) {
              const by = Math.round(k.box[1] - 2 - ((t * 5 + k.ph * 3) % 9));
              const bx = Math.round((k.box[0] + k.box[2]) * 0.5 + Math.sin(t * 2 + k.ph) * 1.5);
              plotBg(bx, by, R32[5]);
            }
          } else if (leg.id === 1) {
            // ================= LEGENDARY 1: LIGHTCYCLE PEARL (TRON LIGHTCYCLE GRID) =================
            const dual = pal.dual, isPulse = LT.ribbon === 'Pulse Wave';
            const isGate = LT.horizon === 'Recogniser Gate', isSpire = LT.horizon === 'Laser Spire', isDisc = LT.horizon === 'Identity Disc';
            const scroll = -t * (isPulse ? 0.85 : 0.42);
            const pulseZ = isPulse ? (5.5 - ((t * 2.8) % 5.5)) : -99;
            const scanOff = Math.floor(t * 7), invSpan = 1 / Math.max(24, BOT - lv);
            const t2Floor = Math.floor(t * 2), t09 = t * 0.9, t11 = t * 1.1;
            for (let y = 0; y < G; y++) {
              const row = y * G, by = (y & 3) * 4, hwY = halfWTab[y], invHwY = 1 / hwY, ribX = Math.round(hwY * 0.56);
              const dyF = y > CB ? (y - CB + 3.2) : 1;
              const zF = y > CB ? (gridDepthK * 0.92) / dyF : 0;
              const zPrev = y > CB + 1 ? (gridDepthK * 0.92) / (dyF - 1) : zF;
              const zScrF = Math.floor(zF + scroll);
              const onH = y > CB + 1 && y < CF && zScrF !== Math.floor(zPrev + scroll);
              const hOdd = zScrF & 1;
              const pulseHit = isPulse && Math.abs(zF - pulseZ) < 0.48;
              const scanBar = ((y + scanOff) % 6 === 0);
              const yOddEven = (y & 1) === 0;
              const staticFloorRow = y >= CB && y !== CF && !onH && !pulseHit;
              for (let x = 0; x < G; x++) {
                const i = row + x;
                if (!OBJM[i] && !REG[i]) {
                  if (staticFloorRow) { F[i] = l1BgStatic[i] || l1FloorStatic[i]; continue; }
                  if (y < CB) {
                    const stS = l1BgStatic[i];
                    if (stS) { F[i] = stS; continue; }
                  }
                }
                if (CARDM[i]) continue;
                const cr = CRITM[i], tp = TOPM[i], st = STRM[i], rg = REG[i];
                if (cr) {
                  const v = F[i], r = v & 255, gg = (v >>> 8) & 255, bl = (v >>> 16) & 255;
                  const l0 = (77 * r + 150 * gg + 29 * bl) >> 8;
                  const mx = r > gg ? (r > bl ? r : bl) : (gg > bl ? gg : bl), mn = r < gg ? (r < bl ? r : bl) : (gg < bl ? gg : bl);
                  const rim = (x === 0 || x === G - 1 || y === 0 || y === G - 1 || !CRITM[i - 1] || !CRITM[i + 1] || !CRITM[i - G]);
                  if (l0 < 98) F[i] = R32[0];
                  else if (l0 > 236 && (mx - mn) < 24) F[i] = R32[5];
                  else if (r > gg + 20 && r > bl + 10) F[i] = BLUSH;
                  else if (rim && l0 > 118) F[i] = dual ? ACC[2] : R32[4];
                  else { const idx = l0 > 205 ? 4 : l0 > 160 ? 3 : l0 > 120 ? 2 : 1; F[i] = blend(R32[idx], v, 76); }
                } else if (tp) {
                  const q = tp & 15, guest = tp >= 16;
                  if (guest) {
                    F[i] = q === 1 ? R32[0] : (q === 5 || q === 7) ? R32[5] : q === 8 ? ACC[2] : q === 3 ? R32[4] : R32[2];
                  } else if (q === 1 || q === 6) {
                    F[i] = R32[0];
                  } else {
                    const v = F[i], r = v & 255, gg = (v >>> 8) & 255, bl = (v >>> 16) & 255;
                    const l0 = (77 * r + 150 * gg + 29 * bl) >> 8;
                    const mx = r > gg ? (r > bl ? r : bl) : (gg > bl ? gg : bl), mn = r < gg ? (r < bl ? r : bl) : (gg < bl ? gg : bl);
                    if ((r - bl > 22 && (mx - mn) > 28) || (dual && l0 > 145)) F[i] = (q === 5 || q === 7) ? ACC[3] : (q === 2 || q === 8) ? ACC[2] : q === 4 ? ACC[0] : ACC[1];
                    else F[i] = (q === 5 || q === 7) ? R32[5] : (q === 2 || q === 8) ? R32[4] : q === 4 ? R32[1] : (l0 < 120 ? R32[1] : R32[3]);
                  }
                } else if (st) {
                  const outE = (x > 0 && !STRM[i - 1]) || (x < G - 1 && !STRM[i + 1]);
                  if (outE) F[i] = R32[0];
                  else {
                    const v = F[i], l0 = (77 * (v & 255) + 150 * ((v >>> 8) & 255) + 29 * ((v >>> 16) & 255)) >> 8;
                    F[i] = l0 > 210 ? ACC[3] : l0 > 155 ? ACC[2] : ACC[1];
                  }
                } else if (rg) {
                  const oe = regOutE[i];
                  if (oe) { F[i] = oe === 2 ? R32[5] : R32[4]; }
                  else if (rg === 1 && y >= lv) {
                    if (y === lv) F[i] = dual ? ACC[3] : R32[5];
                    else if (cream && y < lv + 3) F[i] = ((x + y) & 1) ? R32[4] : ACC[2];
                    else {
                      const cxD = Math.abs(x - CX) * invHwY;
                      const wireRib = Math.abs(x - CX) === ribX && yOddEven;
                      const coreGlow = clamp(0.95 - cxD * 0.72 - (y - lv) * invSpan * 0.2, 0, 0.99);
                      const fv = coreGlow * 2.5 + (BAY[by + (x & 3)] / 16 - 0.5) * 0.35;
                      if (dual) {
                        if (wireRib) F[i] = R32[3];
                        else if (scanBar && cxD < 0.85) F[i] = ACC[2];
                        else F[i] = fv > 1.75 ? ACC[1] : fv > 0.85 ? ACC[0] : R32[1];
                      } else {
                        if (wireRib) F[i] = R32[4];
                        else if (scanBar && cxD < 0.85) F[i] = R32[3];
                        else F[i] = fv > 1.7 ? R32[3] : fv > 0.85 ? R32[2] : R32[1];
                      }
                    }
                  } else {
                    const v = F[i], r = v & 255, gg = (v >>> 8) & 255, bl = (v >>> 16) & 255;
                    const l0 = (77 * r + 150 * gg + 29 * bl) >> 8;
                    const mx = r > gg ? (r > bl ? r : bl) : (gg > bl ? gg : bl), mn = r < gg ? (r < bl ? r : bl) : (gg < bl ? gg : bl);
                    const shinePx = (l0 > 242 && (mx - mn) < 22) || (rg === 2 && l0 > 236);
                    F[i] = shinePx ? R32[5] : (rg === 2 || rg === 4 || rg === 6) ? (y === TOP || y === TOP + 1 ? R32[4] : R32[3]) : l1VRib[i] ? R32[2] : DM[i] ? R32[1] : R32[0];
                  }
                } else if (y >= CB) {
                  const stC = l1BgStatic[i];
                  if (stC) F[i] = stC;
                  else if (y === CF) F[i] = ((x + scanOff) % 14 < 4) ? ACC[2] : R32[4];
                  else if (!onH && !pulseHit) {
                    F[i] = l1FloorStatic[i];
                  } else {
                    const pc = l1PadCode[i];
                    if (pc >= 2) F[i] = pc === 3 ? ACC[2] : R32[4];
                    else {
                      const onV = l1OnV[i];
                      if (onH && onV) F[i] = pulseHit ? R32[5] : (dual && (l1UCur[i] & 1)) ? ACC[3] : R32[5];
                      else if (onH || onV) {
                        const uc = l1UCur[i];
                        const railAlt = dual ? ((onV && (uc & 1)) || (onH && hOdd)) : (onV && (uc === 0 || uc === -1));
                        if (pulseHit) F[i] = railAlt ? ACC[3] : R32[5];
                        else if (railAlt) F[i] = y > CB + 7 ? ACC[2] : ACC[1];
                        else F[i] = y > CB + 8 ? R32[4] : R32[3];
                      } else if (pc === 1) F[i] = ((x + y) & 1) ? R32[2] : R32[1];
                      else F[i] = ((y - CB) < 4 && BAY[by + (x & 3)] < 6) ? R32[1] : R32[0];
                    }
                  }
                } else if (l1BgStatic[i]) {
                  F[i] = l1BgStatic[i];
                } else {
                  const rn = dmDistN[i], dx = x - hx, dy = y - hy;
                  if (isSpire) {
                    const sliced = dy > -2 && ((y + t2Floor) % 4 === 0 || (dy > hr * 0.45 && (y % 4 === 1)));
                    if (rn > 0.9) F[i] = R32[5];
                    else if (sliced) F[i] = R32[0];
                    else if (rn > 0.78) F[i] = R32[4];
                    else F[i] = dy < -hr * 0.25 ? ACC[3] : dy < hr * 0.2 ? ACC[2] : ACC[1];
                  } else if (isDisc) {
                    const cardTick = (Math.abs(dx) <= 1 || Math.abs(dy) <= 1) && rn > 0.42 && rn < 0.94;
                    const seg = Math.sin((dmAng[i] + t09) * 4) > -0.35;
                    if (rn > 0.88) F[i] = seg ? R32[5] : R32[3];
                    else if (rn > 0.78) F[i] = R32[4];
                    else if (cardTick) F[i] = R32[5];
                    else if (rn > 0.56 && rn < 0.68) F[i] = seg ? ACC[2] : ACC[1];
                    else if (rn > 0.34 && rn < 0.42) F[i] = R32[3];
                    else F[i] = R32[0];
                  } else {
                    const seg = Math.sin((dmAng[i] - t11) * 6) > -0.25;
                    if (rn > 0.89) F[i] = seg ? R32[5] : R32[4];
                    else if (rn > 0.76) F[i] = seg ? R32[4] : R32[2];
                    else if (rn > 0.58 && rn < 0.68) F[i] = ACC[2];
                    else if (rn > 0.5 && rn <= 0.58) F[i] = ACC[0];
                    else F[i] = (rn < 0.16 && (BAY[by + (x & 3)] < 4)) ? R32[2] : R32[0];
                  }
                }
              }
            }
            // Data Cascade vertical laser conduits & pulsing cyber packets
            for (const dc of dataCols) {
              const head = Math.floor((t * dc.sp + dc.ph) % (CB + dc.len));
              for (let s = 0; s < dc.len; s++) {
                const py = CB - 2 - (head - s);
                if (py >= 3 && py < CB - 1) {
                  plotBg(dc.x, py, s === 0 ? (dc.acc ? ACC[3] : R32[5]) : s < 4 ? (dc.acc ? ACC[2] : R32[4]) : (dc.acc ? ACC[1] : R32[2]));
                }
              }
            }
            // Orthogonal 90-degree Lightcycle Ribbons with blazing leading heads!
            for (const tr of cycleTracks) {
              const pLen = tr.path.length;
              if (pLen < 4) continue;
              const headI = Math.floor((t * tr.speed + tr.ph) % pLen);
              for (let s = 0; s < tr.tail; s++) {
                const idx = headI - s;
                if (idx < 0) break;
                const [rx, ry] = tr.path[idx];
                const col = s < 2 ? (tr.acc ? ACC[3] : R32[5]) : s < 14 ? (tr.acc ? ACC[2] : R32[4]) : s < 24 ? (tr.acc ? ACC[1] : R32[3]) : (tr.acc ? ACC[0] : R32[2]);
                plotBg(rx, ry, col);
                if (s === 0) {
                  plotBg(rx + 1, ry, col);
                  plotBg(rx - 1, ry, col);
                  plotBg(rx, ry - 1, tr.acc ? ACC[2] : R32[4]);
                  plotBg(rx, ry + 1, tr.acc ? ACC[2] : R32[4]);
                }
              }
            }
            // Floating geometric Bit octahedrons (Identity Disc horizon)
            for (const bt of bitOrbs) {
              const by = Math.round(bt.y + Math.sin(t * bt.sp + bt.ph) * 2.2);
              const flip = Math.sin(t * 2.4 + bt.ph) > 0;
              const cOut = (bt.acc !== flip) ? ACC[2] : R32[4];
              const cIn = (bt.acc !== flip) ? ACC[3] : R32[5];
              plotBg(bt.x, by - 2, cOut); plotBg(bt.x, by + 2, cOut);
              plotBg(bt.x - 2, by, cOut); plotBg(bt.x + 2, by, cOut);
              plotBg(bt.x - 1, by - 1, cOut); plotBg(bt.x + 1, by - 1, cOut);
              plotBg(bt.x - 1, by + 1, cOut); plotBg(bt.x + 1, by + 1, cOut);
              plotBg(bt.x, by, cIn);
            }
            // Rising cyber energy motes inside the liquid plasma chamber
            for (let k = 0; k < 8; k++) {
              const sy = lv + 2 + ((Math.floor(k * 9 + t * 7)) % Math.max(4, BOT - lv - 4));
              const hw = halfW(sy) - 3;
              const sx2 = CX + Math.round(Math.sin(k * 2.1 + t * 1.2) * Math.max(2, hw));
              if (sx2 >= 0 && sx2 < G && sy < BOT && REG[sy * G + sx2] === 1 && !TOPM[sy * G + sx2] && !STRM[sy * G + sx2]) {
                F[sy * G + sx2] = (k % 2 === 0) ? R32[5] : ACC[3];
              }
            }
            // Razor-sharp 4px neon HUD corner brackets
            for (const [cx0, cy0, dx, dy] of [[2, 2, 1, 1], [G - 3, 2, -1, 1], [2, G - 3, 1, -1], [G - 3, G - 3, -1, -1]]) {
              for (let k = 0; k < 4; k++) {
                plot(cx0 + dx * k, cy0, k === 0 ? R32[5] : R32[4]);
                plot(cx0, cy0 + dy * k, k === 0 ? R32[5] : R32[4]);
              }
            }
          } else {
            // ================= LEGENDARY 2: COSMIC NEBULA =================
            const ringed = LT.body === 'Ringed Planet', eclipse = LT.body === 'Total Eclipse', constel = LT.body === 'Constellation Chart';
            const aurora = LT.motion === 'Aurora Curtain';
            const aurMaxY = CB * 0.68, liqMidY = (lv + BOT) * 0.5;
            if (lv !== l2CupLv) {
              l2CupLv = lv;
              for (let y = Math.max(0, lv); y < G; y++) {
                const gy = (y - liqMidY) * 1.3, row = y * G;
                for (let x = 0; x < G; x++) {
                  const i = row + x;
                  if (REG[i] !== 1) continue;
                  const gx = x - CX, ph = Math.atan2(gy, gx) * 2 + Math.sqrt(gx * gx + gy * gy) * 0.22;
                  l2CupSwSin[i] = Math.sin(ph); l2CupSwCos[i] = Math.cos(ph);
                }
              }
            }
            const sT11 = Math.sin(t * 1.1), cT11 = Math.cos(t * 1.1);
            for (let x = 0; x < G; x++) {
              l2ShiftX[x] = Math.sin(t * 0.6 + x * 0.04) * 0.035;
              if (aurora) {
                l2AurY[x] = 14 + Math.sin(x * 0.08 + t * 0.9) * 7 + Math.cos(x * 0.15 - t * 0.6) * 4;
                l2AurM[x] = 0.5 + 0.5 * Math.sin(x * 0.22 + t * 1.5);
              }
            }
            for (let y = 0; y < G; y++) {
              const row = y * G, by = (y & 3) * 4, inAurY = aurora && y < aurMaxY;
              for (let x = 0; x < G; x++) {
                const i = row + x;
                if (!OBJM[i] && !REG[i]) {
                  if (!l2IsSkyDyn[i]) { F[i] = l2BgStatic[i]; continue; }
                  const bay = BAY[by + (x & 3)];
                  if (inAurY) {
                    const ay = (y - l2AurY[x]) * (1 / 22);
                    if (ay > 0 && ay < 1) {
                      const au = (1 - ay) * l2AurM[x];
                      if (au + (bay / 16 - 0.5) * 0.35 > 0.52) { F[i] = au > 0.75 ? ACC[3] : ACC[2]; continue; }
                    }
                  }
                  const f = (l2NebBase[i] + l2ShiftX[x]) * 4.1 + (bay / 16 - 0.5) * 0.5;
                  F[i] = f > 3.25 ? R32[4] : f > 2.4 ? R32[3] : f > 1.55 ? R32[2] : f > 0.78 ? R32[1] : R32[0];
                  continue;
                }
                if (CARDM[i]) continue;
                const cr = CRITM[i], tp = TOPM[i], st = STRM[i], rg = REG[i];
                if (cr) {
                  const v = F[i], r = v & 255, gg = (v >>> 8) & 255, bl = (v >>> 16) & 255;
                  const l0 = (77 * r + 150 * gg + 29 * bl) >> 8;
                  const mx = r > gg ? (r > bl ? r : bl) : (gg > bl ? gg : bl), mn = r < gg ? (r < bl ? r : bl) : (gg < bl ? gg : bl);
                  const rim = (x > 0 && !CRITM[i - 1] && litS < 0) || (x < G - 1 && !CRITM[i + 1] && litS > 0) || (y > 0 && !CRITM[i - G]);
                  if (l0 < 98) F[i] = R32[0];
                  else if (l0 > 236 && (mx - mn) < 24) F[i] = R32[5];
                  else if (r > gg + 20 && r > bl + 10) F[i] = BLUSH;
                  else if (rim && l0 > 130) F[i] = ACC[2];
                  else { const idx = l0 > 205 ? 5 : l0 > 165 ? 4 : l0 > 120 ? 3 : 2; F[i] = blend(R32[idx], v, 102); }
                } else if (tp) {
                  const q = tp & 15, guest = tp >= 16;
                  if (guest) {
                    F[i] = q === 1 ? R32[0] : (q === 5 || q === 7) ? R32[5] : q === 8 ? ACC[3] : ACC[2];
                  } else if (q === 1 || q === 6) {
                    F[i] = R32[0];
                  } else {
                    const v = F[i], r = v & 255, gg = (v >>> 8) & 255, bl = (v >>> 16) & 255;
                    const mx = r > gg ? (r > bl ? r : bl) : (gg > bl ? gg : bl), mn = r < gg ? (r < bl ? r : bl) : (gg < bl ? gg : bl);
                    const alt = r - bl > 24 && (mx - mn) > 30;
                    if (q === 5 || q === 7) F[i] = alt ? R32[5] : ACC[3];
                    else if (q === 2 || q === 8) F[i] = alt ? R32[4] : ACC[2];
                    else if (q === 4) F[i] = alt ? R32[2] : ACC[0];
                    else F[i] = alt ? R32[3] : ACC[1];
                  }
                } else if (st) {
                  const outE = (x > 0 && !STRM[i - 1]) || (x < G - 1 && !STRM[i + 1]);
                  if (outE) F[i] = R32[0];
                  else {
                    const v = F[i], l0 = (77 * (v & 255) + 150 * ((v >>> 8) & 255) + 29 * ((v >>> 16) & 255)) >> 8;
                    F[i] = l0 > 215 ? ACC[3] : l0 > 160 ? ACC[2] : ACC[1];
                  }
                } else if (rg) {
                  const oe = regOutE[i];
                  if (oe) { F[i] = oe === 2 ? R32[5] : R32[0]; }
                  else if (rg === 1 && y >= lv) {
                    if (y === lv || (cream && y < lv + 3)) F[i] = y === lv ? R32[5] : ((x + y) & 1) ? R32[4] : ACC[3];
                    else {
                      const sw = (l2CupSwSin[i] * cT11 - l2CupSwCos[i] * sT11) * 0.5 + 0.5;
                      const nv = (NEB[i] * (0.5 / 255)) + sw * 0.5 + (BAY[by + (x & 3)] / 16 - 0.5) * 0.22;
                      if (((x * 19 + y * 37) & 63) === 0 && nv > 0.55) F[i] = R32[5];
                      else if (nv > 0.78) F[i] = ACC[2];
                      else F[i] = nv > 0.58 ? R32[3] : nv > 0.36 ? R32[2] : R32[1];
                    }
                  } else {
                    const v = F[i], l0 = (77 * (v & 255) + 150 * ((v >>> 8) & 255) + 29 * ((v >>> 16) & 255)) >> 8;
                    const shinePx = l0 > bgLuma[i] + 24 || (rg === 2 && l0 > 210);
                    F[i] = shinePx ? R32[5] : rg === 2 || rg === 4 || rg === 6 ? R32[3] : DM[i] ? R32[2] : R32[1];
                  }
                } else if (!l2IsSkyDyn[i]) {
                  F[i] = l2BgStatic[i];
                } else {
                  const bay = BAY[by + (x & 3)];
                  if (inAurY) {
                    const ay = (y - l2AurY[x]) * (1 / 22);
                    if (ay > 0 && ay < 1) {
                      const au = (1 - ay) * l2AurM[x];
                      if (au + (bay / 16 - 0.5) * 0.35 > 0.52) { F[i] = au > 0.75 ? ACC[3] : ACC[2]; continue; }
                    }
                  }
                  const f = (l2NebBase[i] + l2ShiftX[x]) * 4.1 + (bay / 16 - 0.5) * 0.5;
                  F[i] = f > 3.25 ? R32[4] : f > 2.4 ? R32[3] : f > 1.55 ? R32[2] : f > 0.78 ? R32[1] : R32[0];
                }
              }
            }
            // Eclipse diamond-ring flare
            if (eclipse) {
              const fx = Math.round(hx + Math.cos(eclAng) * hr), fy = Math.round(hy + Math.sin(eclAng) * hr);
              plotStar(fx, fy, 4, R32[4], R32[5], true);
              plotBg(fx - 1, fy - 1, R32[5]); plotBg(fx + 1, fy + 1, R32[5]); plotBg(fx - 1, fy + 1, R32[5]); plotBg(fx + 1, fy - 1, R32[5]);
            }
            // Constellation lines & astrolabe orbit arc
            if (constel) {
              for (const [a, b] of constEdges) {
                const steps = Math.max(4, Math.ceil(len(b.x - a.x, b.y - a.y)));
                for (let s = 1; s < steps; s += 2) plotBg(Math.round(a.x + (b.x - a.x) * s / steps), Math.round(a.y + (b.y - a.y) * s / steps), ACC[1]);
              }
              const rOrb = hr + 12;
              for (let k = 0; k < 64; k += 2) {
                const th = k / 64 * 6.2832;
                plotBg(Math.round(hx + Math.cos(th) * rOrb), Math.round(hy + Math.sin(th) * rOrb), ACC[1]);
              }
            }
            // Twinkling multi-scale starfield
            for (const st2 of stars) {
              const tw = Math.sin(t * st2.sp + st2.ph);
              if (st2.big) {
                if (tw > 0.2) plotStar(st2.x, st2.y, tw > 0.72 ? 2 : 1, st2.acc ? ACC[2] : R32[4], R32[5], true);
                else plotBg(st2.x, st2.y, st2.acc ? ACC[2] : R32[5]);
              } else if (tw > -0.45) {
                plotBg(st2.x, st2.y, tw > 0.5 ? R32[5] : st2.acc ? ACC[2] : R32[3]);
              }
            }
            // Meteor Shower streaks
            for (const m of meteors) {
              const cyc = (t + m.ph) % m.period;
              if (cyc < 0.75) {
                const p = cyc / 0.75, hx2 = m.x0 + m.dx * p * 38, hy2 = m.y0 + p * 26;
                for (let s = 0; s < m.len; s++) {
                  const mx = Math.round(hx2 - m.dx * s * 0.9), my = Math.round(hy2 - s * 0.62);
                  plotBg(mx, my, s < 2 ? R32[5] : s < 5 ? ACC[2] : R32[3]);
                }
              }
            }
            // Stardust Vortex orbiting motes
            for (const vo of vortex) {
              const a = vo.ang + t * vo.sp;
              const vx = Math.round(CX + Math.cos(a) * vo.r), vy = Math.round((TOP + BOT) * 0.45 + Math.sin(a) * vo.r * vo.ry);
              if (Math.sin(t * 3 + vo.ph) > -0.3) plotBg(vx, vy, vo.acc ? ACC[2] : R32[5]);
            }
          }

          // Interactive tap / stir / shake / refill Legendary pings
          for (let k = pings.length - 1; k >= 0; k--) {
            const pg = pings[k], age = t - pg.t0;
            if (age < 0 || age > 0.85) { if (age > 0.85) pings.splice(k, 1); continue; }
            const rad = Math.round(2 + age * 22), col = R32[5], col2 = ACC[2];
            if (leg.id === 0) {
              // Expanding bioluminescent sonar ring
              const nP = Math.max(16, rad * 5);
              for (let s = 0; s < nP; s += 2) {
                const th = s / nP * 6.2832;
                plot(Math.round(pg.x + Math.cos(th) * rad), Math.round(pg.y + Math.sin(th) * rad), age < 0.35 ? col : col2);
              }
            } else if (leg.id === 1) {
              // Expanding orthogonal neon diamond shock-grid & cardinal vector sparks
              const dr = Math.max(2, Math.round(rad * 0.72));
              for (let s = 0; s <= dr; s += 2) {
                const c = (s === 0 || s === dr) ? col : (age < 0.38 ? R32[4] : col2);
                plot(pg.x + s, pg.y - (dr - s), c);
                plot(pg.x + s, pg.y + (dr - s), c);
                plot(pg.x - s, pg.y - (dr - s), c);
                plot(pg.x - s, pg.y + (dr - s), c);
              }
              plotStar(pg.x, pg.y, Math.max(1, 3 - Math.floor(age * 3)), col2, col, false);
            } else {
              // Cosmic supernova cross flare & diagonal star sparks
              plotStar(pg.x, pg.y, Math.max(1, 4 - Math.floor(age * 4)), col2, col, false);
              for (let s = 0; s < 4; s++) {
                const th = s * 1.5708 + 0.785;
                plot(Math.round(pg.x + Math.cos(th) * rad * 0.65), Math.round(pg.y + Math.sin(th) * rad * 0.65), col2);
              }
            }
          }
        }

        return { render, ping };
      })();
    }
    frame(0);

    // ---------- play ----------
    const toArt = (u, v) => { const k = Math.max(1, Math.floor(S / G)), o = Math.floor((S - k * G) / 2); return [(u * S - o) / k, (v * S - o) / k]; };
    let last = 0, acc = 0, slurpT = 0, prevM = null, emptyT = 0, hoverT = 0;
    return (t) => {
      const dt = Math.min(0.1, Math.max(0, t - last)); last = t; frameN++;
      const inp = c.input, [mx, my] = toArt(inp.x, inp.y);
      const [tx, ty] = strawTop();
      // the top of the straw: hold it to drink
      const segD = (() => { const ex = tx - lidX, ey = ty - lidY0, l2 = ex * ex + ey * ey || 1, k = clamp(((mx - lidX) * ex + (my - lidY0) * ey) / l2, 0, 1.3); return len(mx - lidX - ex * k, my - lidY0 - ey * k); })();
      const onTop = inp.inside && inp.down && my < TOP + 3 && segD < 10;
      suck = onTop && !finished ? 1 : 0;
      // drag in the cup: the straw's foot follows
      if (inp.inside && inp.down && !onTop && inCup(mx, my)) {
        straw.tfx = clamp(mx, CX - halfW(Math.round(my)) + 4, CX + halfW(Math.round(my)) - 4); straw.tfy = clamp(my, TOP + 10, BOT - 3);
        if (prevM) { const sp = len(mx - prevM[0], my - prevM[1]); swirl = Math.min(1.5, swirl + sp * 0.05);
          if (sp > 1.2) for (const b of bodies) if (!b.gone && b.up < 0 && b.k === 'pop' && len(b.x - footX(), b.y - straw.fy) < b.r + 3.5) { b.gone = true; eaten++; if (LEG) LEG.ping(b.x, b.y, 'pop'); for (let k = 0; k < 9; k++) sparks.push({ x: b.x, y: b.y, vx: Math.cos(k * 0.7) * (14 + L() * 10), vy: Math.sin(k * 0.7) * (14 + L() * 10), life: 0.45, c: k % 3 ? b.c : WHITE }); c.sound.hit('click', 0.14); c.sound.note(86 + Math.floor(L() * 4) * 2, { dur: 0.05, vel: 0.07, wave: 'square', cutoff: 2600 }); break; } }
        prevM = [mx, my];
      } else prevM = null;
      if (suck) { let nb = null, nd = 1e9; for (const b of bodies) if (!b.gone && b.up < 0 && b.k !== 'ice' && b.k !== 'blob') { const d = len(b.x - footX(), b.y - straw.fy); if (d < nd) { nd = d; nb = b; } } if (nb && nd > nb.r + 2) { straw.tfx += (nb.x - straw.tfx) * Math.min(1, dt * 1.5); straw.tfy += (Math.min(BOT - 3, nb.y) - straw.tfy) * Math.min(1, dt * 1.5); } }
      straw.fx += (straw.tfx - straw.fx) * Math.min(1, dt * 14); straw.fy += (straw.tfy - straw.fy) * Math.min(1, dt * 14);
      setSlope();
      hover = hoverT > 0 ? hover : null; hoverT -= dt;
      cardLit = !!(inp.inside && cardBox && mx >= cardBox[0] && mx < cardBox[0] + cardBox[2] && my >= cardBox[1] && my < cardBox[1] + cardBox[3]);
      if (inp.inside && !inp.down) { const b = bodies.find(b => !b.gone && b.up < 0 && Math.abs(b.x - mx) < b.r + 1.5 && Math.abs(b.y - my) < b.r + 1.5); if (b) hover = { name: b.tp.name, tier: b.tp.ct, x: b.x, y: b.y - b.r }; }
      for (const tp of inp.taps()) {
        const [x, y] = toArt(tp.x, tp.y);
        if (LEG) LEG.ping(x, y, 'tap');
        if (cardBox && x >= cardBox[0] - 2 && x < cardBox[0] + cardBox[2] + 2 && y >= cardBox[1] - 2 && y < cardBox[1] + cardBox[3] + 2) {
          // a refill: tea poured back in, what was eaten dropped back in from the top
          pour = 1.1; finished = false; eaten = 0;
          pourBodies = bodies.filter(b => b.gone); for (const b of pourBodies) { b.gone = false; b.up = -1; b.x = lidX + (L() - 0.5) * 4; b.y = TOP + 3; b.vx = (L() - 0.5) * 20; b.vy = 10; }
          for (const o of out) addBody(o.b.tp, lidX, TOP + 3); out.length = 0;
          c.sound.hit('noise', 0.07, { dur: 1, cutoff: 1400 }); c.sound.note(79, { dur: 0.2, vel: 0.05, wave: 'sine' }); continue;
        }
        if (sparrow && t - sparrow.fly > 1.6 && len(sparrow.x - x, sparrow.y - 5 - y) < 8) { sparrow.fly = t; sparrow.home = clamp(CX + Math.sign(sparrow.home - CX) * (cupMax + 12 + L() * 22), 8, G - 8); sparrow.x = sparrow.home; c.sound.hit('noise', 0.08, { cutoff: 3000, dur: 0.2 }); [96, 99].forEach((n2, k) => c.sound.note(n2, { dur: 0.05, vel: 0.05, wave: 'sine', at: k * 0.07 })); continue; }
        const tk = CRITS.find(k => x >= k.box[0] - 1 && x <= k.box[2] + 1 && y >= k.box[1] - 1 && y <= k.box[3] + 1 && !inCup(x, y));
        if (tk) { tk.hop = t; tk.woke = t; if (tk.pair) { tk.pair.hop = t + 0.15; tk.pair.woke = t; } [91, 95, 98].forEach((n2, k) => c.sound.note(n2, { dur: 0.07, vel: 0.05, wave: 'sine', at: k * 0.06 })); continue; }
        let hitOut = false;
        for (let i = out.length - 1; i >= 0; i--) { const o = out[i]; if (len(o.x - x, o.y - y) < 10) { out.splice(i, 1); o.b.gone = false; o.b.up = -1; o.b.x = lidX; o.b.y = TOP + 3; o.b.vx = 0; o.b.vy = 20; c.sound.note(84, { dur: 0.1, vel: 0.05, wave: 'sine' }); c.sound.hit('click', 0.1); hitOut = true; break; } }
        if (hitOut) continue;
        if (inCup(x, y) || len(x - tx, y - ty) < 10) { if (inCup(x, y)) { const hb = bodies.find(b => !b.gone && b.up < 0 && len(b.x - x, b.y - y) < b.r + 3); if (hb) { hover = { name: hb.tp.name, tier: hb.tp.ct, x: hb.x, y: hb.y - hb.r }; hoverT = 1.6; } swirl = Math.min(1.5, swirl + 0.6); straw.tfx = clamp(x, CX - halfW(Math.round(y)) + 4, CX + halfW(Math.round(y)) - 4); straw.tfy = clamp(y, TOP + 10, BOT - 3); c.sound.hit('blip', 0.03); } continue; }
        // anywhere else: a shake of the cup
        shake = 1; for (let k = 0; k < 6; k++) bubbles.push({ x: CX + (L() - 0.5) * HW, y: BOT - 4 - L() * 10, v: 10 + L() * 14 }); c.sound.hit('hat', 0.08); c.sound.hit('click', 0.06);
        for (const o of out) { o.vy = -40 - L() * 30; o.vx += (o.x - x) * 0.8; }
      }
      // drinking
      if (suck) for (const k of CRITS) if (k.pose === 'nap' && t - k.woke > 5) k.woke = t;
      if (suck) { if (level < BOT - 3) { level = Math.min(BOT - 3, level + dt * 5.5); if (t - slurpT > 0.22) { slurpT = t; c.sound.hit('noise', 0.03, { dur: 0.15, cutoff: 600 + L() * 400 }); } } else { if (!glass) crumple = Math.min(1, crumple + dt * 0.9); if (t - emptyT > 0.35) { emptyT = t; c.sound.hit('noise', 0.05, { dur: 0.25, cutoff: 2600 }); } } }
      else if (crumple > 0) { if (crumple > 0.3) { c.sound.hit('click', 0.12); c.sound.note(60 + Math.round(crumple * 7), { dur: 0.06, vel: 0.05, wave: 'triangle' }); for (let k = 0; k < 6; k++) sparks.push({ x: CX + (k % 2 ? -1 : 1) * (HW - 2), y: (TOP + BOT) / 2 + (k - 3) * 3, vx: (k % 2 ? -1 : 1) * 14, vy: -6, life: 0.35, c: WHITE }); } crumple = 0; }
      // pearls on the way up; near the bottom one sometimes shoots right out
      const Ls = Math.round(straw.fy) - ty;
      for (const b of bodies) if (b.up >= 0 && !b.gone) {
        b.up += dt * (suck ? 40 : 6);
        if (b.up >= Ls) {
          b.gone = true; eaten++;
          if (level > BOT - 14 && out.length < 8 && L() < 0.35) { const o = { b: { tp: b.tp, k: b.k, d: b.d, r: b.r, rot: b.rot, c: b.c, pal: b.pal, x: 0 }, x: tx, y: ty, z: 0, vx: (tx > CX ? 1 : -1) * (25 + L() * 30), vy: -50 - L() * 30, vz: 0 }; out.push(o); c.sound.note(88, { dur: 0.08, vel: 0.07, wave: 'square', cutoff: 1800 }); }
        }
        if (!suck && b.up > 0 && b.up < Ls) b.up = Math.max(0, b.up - dt * 30);
      }
      if (sparrow) {
        sparrow.peck = Math.max(0, sparrow.peck - dt);
        // it goes for a pearl that shot out onto the counter, and eats it
        const food = out.find(o => o.y >= CY - 3 && Math.abs(o.vy) < 1 && Math.sign(o.x - CX) === Math.sign(sparrow.home - CX));
        sparrow.tx = food ? food.x - sparrow.dir * 4 : sparrow.home;
        if (t - sparrow.fly > 1.6) {
          if (Math.abs(sparrow.tx - sparrow.x) > 2) { sparrow.dir = sparrow.tx > sparrow.x ? 1 : -1; sparrow.hop = (sparrow.hop + dt * 3) % 1; sparrow.x += sparrow.dir * dt * 14 * (sparrow.hop < 0.5 ? 1 : 0.2); }
          else { sparrow.hop = 0; if (food && sparrow.peck <= 0) { sparrow.peck = 0.3; out.splice(out.indexOf(food), 1); c.sound.note(98, { dur: 0.04, vel: 0.05, wave: 'sine' }); c.sound.note(101, { dur: 0.04, vel: 0.04, wave: 'sine', at: 0.06 }); } else if (Math.sin(t * 1.7) > 0.96 && sparrow.peck <= 0) sparrow.peck = 0.25; }
          sparrow.x = clamp(sparrow.x, 6, G - 6); if (Math.abs(sparrow.x - CX) < cupMax + 8) sparrow.x = CX + Math.sign(sparrow.home - CX) * (cupMax + 8);
        }
      }
      if (ODD === 'bottomless' && finished && refillAt < 0) refillAt = t + 1.4;
      if (refillAt > 0 && t >= refillAt) { refillAt = -1; pour = 1.1; finished = false; eaten = 0; pourBodies = bodies.filter(b => b.gone); for (const b of pourBodies) { b.gone = false; b.up = -1; b.x = CX + (L() - 0.5) * HW; b.y = BOT - 6 - L() * 10; b.vx = 0; b.vy = -20; } for (let k = 0; k < 20; k++) sparks.push({ x: CX + (L() - 0.5) * HW * 2, y: BOT - L() * (BOT - TOP), vx: (L() - 0.5) * 16, vy: -14 - L() * 14, life: 0.8, c: k % 2 ? okc(0.97, 0.07, 95) : teaC }); [79, 84, 88, 91].forEach((n2, k) => c.sound.note(n2, { dur: 0.4, vel: 0.05, wave: 'sine', at: k * 0.08 })); }
      // the drink is finished: nothing left to drink but ice
      if (!finished && !pour && level >= BOT - 4 && bodies.every(b => b.gone || b.k === 'ice' || b.k === 'blob')) { finished = true; [0, 4, 7, 12].forEach((iv, k) => c.sound.note(76 + iv, { dur: 0.5, vel: 0.05, wave: 'sine', at: k * 0.1 })); for (let k = 0; k < 24; k++) sparks.push({ x: CX + (L() - 0.5) * HW * 2.4, y: TOP + L() * (BOT - TOP), vx: (L() - 0.5) * 30, vy: -10 - L() * 20, life: 0.6 + L() * 0.6, c: k % 2 ? WHITE : STRAWC }); }
      if (pour > 0) { pour -= dt; level = Math.max(level0, level - dt * 70); if (pour <= 0) { pour = 0; level = level0; } }
      if (sounds.slurp) { c.sound.note(72 + Math.floor(L() * 5) * 2, { dur: 0.08, vel: 0.08, wave: 'sine' }); sounds.slurp = 0; }
      // things that shot out of the straw: fall, bounce on the counter, roll to a stop
      for (const o of out) {
        o.vy += 220 * dt; o.x += o.vx * dt; o.y += o.vy * dt;
        if (o.y > CY - 2) { o.y = CY - 2; if (o.vy > 40) { o.vy = -o.vy * 0.45; c.sound.hit('click', 0.05); } else o.vy = 0; o.vx *= Math.pow(0.2, dt); }
        if (o.x < 3 || o.x > G - 3) { o.vx = -o.vx * 0.6; o.x = clamp(o.x, 3, G - 3); }
        if (o.y > TOP - 4 && Math.abs(o.x - CX) < halfW(clamp(Math.round(o.y), TOP, BOT)) + 2) { const sgn = o.x < CX ? -1 : 1; o.x = CX + sgn * (halfW(clamp(Math.round(o.y), TOP, BOT)) + 2); o.vx = sgn * Math.max(12, Math.abs(o.vx) * 0.5); }
      }
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92; p.life -= dt; if (p.life <= 0) sparks.splice(i, 1); }
      for (let i = bubbles.length - 1; i >= 0; i--) { const bu = bubbles[i]; bu.y -= bu.v * dt; bu.x += Math.sin(t * 8 + i) * dt * 3; if (bu.y < level || bubbles.length > 30) bubbles.splice(i, 1); }
      if (L() < dt * 0.6 && bubbles.length < 6 && level < BOT - 8) bubbles.push({ x: CX + (L() - 0.5) * HW, y: BOT - 4, v: 6 + L() * 6 });
      for (const dr of drops) if (dr.sl) { dr.y += dr.sl * dt * 3; if (dr.y > BOT - 4) dr.y = TOP + 6; }
      swirl *= Math.pow(0.35, dt); shake = Math.max(0, shake - dt * 1.6);
      acc += dt; let k = 0; while (acc >= 1 / 30 && k < 4) { acc -= 1 / 30; k++; step(1 / 30); }
      if (acc > 0.2) acc = 0;
      frame(t);
    };
  },
});

})((window.PrintsRtReal && window.PrintsRtReal['drop05']) || (window.__protoMain && window.Proto));

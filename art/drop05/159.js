// Swapsies: from collections-replacements/lab/loot2/pieces/159.js (import-daily-issue.mjs), wrapped to get the runtime as Proto
;(function (Proto) {
if (!Proto) return;
// 159 Swapsies: a sticker album lying open on a table, its spread printed with one big pale panorama
// and the stickers that have been stuck into it in full colour; the gaps are numbered and waiting.
// A packet has just been torn open beside it. Every token is one album, one page and one packet.
// ==== roll (pure: tables and roll; tools/build-rolls.cjs copies this block into rolls.js) ====
ProtoRolls.add(159, (Math => {
  // [name, weight], as the album draws them: the album and its print, the table it lies on, its condition
  const ALBUMS = [['Thunder Lizard Gulch', 36], ['Wonders of the Air', 34], ['Moon Colony', 30]];
  const PRINTS = { 'Thunder Lizard Gulch': [['Dawn', 50], ['High Noon', 50]], 'Wonders of the Air': [['Summer Blue', 55], ['Golden Evening', 45]], 'Moon Colony': [['Earthshine', 55], ['Long Night', 45]] };
  const TABLES = [['Pine Desk', 28], ['Rag Rug', 24], ['Kitchen Oilcloth', 24], ['Patchwork Quilt', 24]];
  const CONDS = [['Crisp', 34], ['Dog-Eared', 26], ['Tea-Ringed', 20], ['Felt-Tipped', 20]];
  // how much of the page is stuck in
  const FRS = [[0, 3], [0.15, 8], [0.3, 14], [0.4, 16], [0.5, 16], [0.6, 14], [0.7, 10], [0.8, 6], [0.9, 3], [1, 4]];
  // the panorama's pieces, in the order the page lays them out: [name, w, h, x range, y range, the set's big sticker]. Each
  // takes the first of 90 random spots that keeps clear of the gutter, the edges and the pieces already down, or is left
  // out: so how many fit (K, the Grade's "of K") is this geometry. 'lake': the Gulch's lake goes in there, and the
  // long-neck (x range null) wades in it
  const PW = 142, PH = 80, GUT = 71;
  const PIECES = {
    'Thunder Lizard Gulch': [['The Smoking Mountain', 30, 36, [18, 124], [20, 22], true], ['First Light', 18, 18, [10, 132], [24, 30]], ['Sky Lizards', 22, 16, [12, 130], [9, 14]], 'lake',
      ['Long-Neck Wading', 28, 24, null, [47, 50]], ['Three-Horn', 24, 18, [12, 130], [62, 66]], ['Sail-Back', 22, 18, [12, 130], [58, 64]], ['The Nest', 18, 14, [10, 132], [70, 72]],
      ['Tar Pit', 22, 14, [12, 130], [68, 72]], ['Fern Gully', 18, 24, [10, 132], [64, 66]], ['Little Raptor', 16, 14, [10, 132], [60, 72]], ['Giant Dragonfly', 16, 12, [10, 132], [34, 46]]],
    'Wonders of the Air': [['The Grand Airship', 38, 22, [22, 120], [14, 22], true], ['The High Peak', 24, 26, [14, 128], [40, 44]], ['Red Balloon', 16, 24, [10, 132], [14, 40]],
      ['Blue Balloon', 16, 22, [10, 132], [12, 40]], ['Racing Balloon', 14, 20, [10, 132], [12, 42]], ['The Mail Plane', 22, 14, [12, 130], [8, 34]], ['Cloud Castle', 26, 18, [14, 128], [26, 36]],
      ['Hangar Two', 24, 16, [14, 128], [62, 70]], ['River Bend', 20, 14, [12, 130], [68, 72]], ['Patchwork Farm', 20, 14, [12, 130], [60, 72]], ['The Glider', 22, 12, [12, 130], [8, 44]],
      ['Geese Going South', 22, 14, [12, 130], [8, 40]]],
    'Moon Colony': [['The Ringed Giant', 34, 30, [20, 122], [15, 17], true], ['Twin Moons', 18, 14, [10, 132], [8, 14]], ['Rocket on the Pad', 18, 36, [12, 130], [44, 52]],
      ['Dome Gardens', 30, 20, [16, 126], [52, 56]], ['Moon Buggy', 22, 14, [12, 130], [66, 72]], ['Big Dish', 18, 18, [10, 132], [46, 54]], ['First Footprints', 20, 16, [12, 130], [64, 72]],
      ['Supply Lander', 18, 16, [10, 132], [58, 70]], ['Crater Rim', 24, 12, [14, 128], [70, 73]], ['Signal Mast', 12, 26, [8, 134], [44, 50]], ['Weather Satellite', 18, 12, [10, 132], [8, 36]]],
  };
  const NP = {}; for (const a in PIECES) NP[a] = PIECES[a].filter(e => e !== 'lake').length;
  // the albums printed on each layout (the variety pass): [album, its two prints (the layout's print weights, in order), the
  // pieces' names in the layout's order (null: the layout's own)]. Each reuses its layout's pieces, sizes and spots, so how
  // many fit (the Grade's "of K") is the same law; the album is picked after the layout (dealt among the layout's albums)
  const THEMES = {
    'Thunder Lizard Gulch': [['Thunder Lizard Gulch', 'Dawn', 'High Noon', null],
      ['The Flower Show', 'Spring Morning', 'High Summer', ['The Prize Sunflower', 'Sunny Spell', 'Cabbage Whites', 'Water Lilies', 'Tulip Bed', 'Prize Roses', 'The Beehive', 'Watering Can', 'Foxgloves', 'Garden Snail', 'Bumblebee']],
      ['Safari Plains', 'Dry Season', 'Red Dusk', ['The Great Baobab', 'Snowy Peak', 'Vultures Circling', 'Hippo Wallowing', 'The Lion', 'Zebra', 'Old Tortoise', 'Termite Hill', 'Young Giraffe', 'Meerkat', 'Bee-Eater']],
      ['Dogs in the Park', 'Sunday Morning', 'Autumn Leaves', ['The Bandstand', 'Lost Balloon', 'Pigeons', 'Labrador Swimming', 'Sheepdog', 'Dalmatian', 'Dog Bowl', 'Park Bench', 'Lamp Post', 'Dachshund', 'Frisbee']]],
    'Wonders of the Air': [['Wonders of the Air', 'Summer Blue', 'Golden Evening', null],
      ['Under the Sea', 'Coral Blue', 'Midnight Deep', ['The Blue Whale', 'Coral Tower', 'Pink Jellyfish', 'Seahorse', 'Little Squid', 'Hammerhead', 'Shoal of Fish', 'The Shipwreck', 'Red Crab', 'Giant Clam', 'Manta Ray', 'Sea Turtle']],
      ['Kite Day', 'Breezy Blue', 'Candy Dusk', ['The Dragon Kite', 'The Windmill', 'Diamond Kite', 'Box Kite', 'Delta Kite', 'Swooping Swift', 'The Rainbow', 'Ice Cream Van', 'Picnic Rug', 'Duck Pond', 'Stunt Kite', 'Seagulls']],
      ['Fireworks Night', 'Bonfire Night', 'New Year', ['The Great Starburst', 'The Bonfire', 'Rocket Rising', 'Green Peony', 'Roman Candle', 'Comet Tail', 'Golden Rain', 'Chestnut Cart', 'Toffee Apples', 'Catherine Wheel', 'Shooting Star', 'Sky Lanterns']]],
    'Moon Colony': [['Moon Colony', 'Earthshine', 'Long Night', null],
      ['Cup Final', 'Sunny Saturday', 'Under the Lights', ['The Golden Cup', 'Floodlights', 'The Goalkeeper', 'The Goal', 'Team Coach', 'The Match Ball', 'The Referee', 'Corner Flag', 'Centre Spot', 'The Striker', 'The Blimp']],
      ['Spooky Hollow', 'Full Moon', 'Green Fog', ['The Harvest Moon', 'Bats', 'Haunted Tower', 'The Haunted House', 'Black Cat', 'Cauldron', 'The Ghost', 'Jack-o\'-Lantern', 'Graveyard', 'Dead Tree', 'Witch on a Broom']],
      ['Pirate Cove', 'Tropic Noon', 'Stormy Dusk', ['The Jolly Roger', 'Parrot', 'Palm Island', 'The Pirate Ship', 'Rowing Boat', 'Sea Serpent', 'Message in a Bottle', 'Treasure Chest', 'X Marks the Spot', 'Lighthouse', 'Albatross']]],
  };
  const RANK = { Common: 0, Core: 1, Chase: 2, Legend: 3 }, CTN = ['Common', 'Core', 'Chase', 'Legend'];
  const wp = (r, list) => { let s = 0; for (const e of list) s += e[1]; let x = r() * s; for (const e of list) { x -= e[1]; if (x < 0) return e[0]; } return list[0][0]; };
  const RI = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const shuffle = (r, arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; };
  // a packet of five from the packet's own seed (ps) and its number: shinies rarer, now and then a gold foil (the art opens
  // the later packets in play with it)
  function packetOf(ps, slots, n) {
    let s = (ps ^ Math.imul(n + 7, 0x85ebca6b)) >>> 0;
    const r = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    for (let i = 0; i < 4; i++) r();
    const out = []; for (let i = 0; i < 5; i++) { let tot = 0; for (const m of slots) tot += m.shine ? 0.35 : 1; let x = r() * tot; let pick = slots[0]; for (const m of slots) { x -= m.shine ? 0.35 : 1; if (x < 0) { pick = m; break; } } out.push({ m: pick, jx: r(), jy: r(), gold: r() < 0.055 }); }
    return out;
  }
  const tierOf = (m, gold) => m.living ? 'Legend' : gold || m.shine === 'Gold' || m.guest ? 'Chase' : m.shine ? 'Core' : 'Common';
  // the colour tier (the re-tier, docs/RETIER-07.md) of sticker m on the page st (natural's state): its own chance, ln(the
  // likeliest's / its own) (the big sticker shiny 13.5% or gold 3.5%, one other shiny 10% among the rest, a gold foil in a
  // packet), + the odds of the page: the album and its print, the condition and the table; cuts 0.7 / 0.85 / 1.05 give Core,
  // Chase and Legend, never below the old tier (tierOf); the living sticker and the guest keep theirs. The art asks it too, so a
  // sticker stuck in or upgraded later takes its own
  function ctOf(st, m, gold) {
    const old = tierOf(m, gold); if (m.living || m.guest) return old;
    const AP = { 'Thunder Lizard Gulch': 36, 'Wonders of the Air': 34, 'Moon Colony': 30 }[st.layout] / 100 * PRINTS[st.layout][st.pidx][1] / 100;   // the layout and its print's weight (the albums on a layout share them)
    const cx = Math.log(0.34 * 0.55 / AP) + Math.log(34 / { Crisp: 34, 'Dog-Eared': 26, 'Tea-Ringed': 20, 'Felt-Tipped': 20 }[st.cond]) + Math.log(28 / { 'Pine Desk': 28, 'Rag Rug': 24, 'Kitchen Oilcloth': 24, 'Patchwork Quilt': 24 }[st.table]);
    const q = 0.1 / Math.max(1, st.K - 1);
    const own = gold || m.shine === 'Gold' ? Math.log(0.83 / 0.035) : !m.shine ? 0 : m.hero ? Math.log(0.83 / 0.135) : Math.log((1 - q) / q), s = own + cx;
    return CTN[Math.max(RANK[old], s >= 1.05 ? 3 : s >= 0.85 ? 2 : s >= 0.7 ? 1 : 0)];
  }
  const label = m => (m.living ? 'A Living ' : m.shine ? m.shine + ' ' : '') + 'No. ' + m.no + ' ' + m.name;
  const GUEST_NAME = 'The Astronaut from Weightless';
  // natural(r, fix): the album as it was opened, on the roll's stream r: album, print, table, condition (fix.Condition when
  // the roll hands it in), the panorama's layout (how many pieces fit), the numbers, the shinies, how much is stuck in,
  // the first packet, the swaps, the paper plane, the living sticker and the guest. fix.deal (the site's card) rides along
  function natural(r, fix) {
    fix = fix || {};
    // the panorama's layout and the album it's in; with fix.K (the Grade's "of K", handed in by fixOf) the two are drawn
    // again together until exactly K pieces fit: that is P(album, layout | K) exactly (a layout that has already lost too
    // many pieces, or fitted too many, is given up early; an album with fewer than K pieces can't)
    // (each piece takes the first of 90 random spots that is free: inside the picture, clear of the gutter and 2 clear of
    // the pieces already down, as the art's place() did; kept in plain arrays while it tries)
    let album = '', m = 0, lakeC = 0, lakeRX = 0;
    const X = [], Y = [], WD = [], HT = [], EN = [], IX = [];
    for (let a = 0; a < 1000000; a++) {
      album = wp(r, ALBUMS); m = 0; lakeC = 0; lakeRX = 0;
      const L = PIECES[album], n = NP[album], want = fix.K;
      if (want != null && n < want) continue;
      let lost = 0, gave = false, ix = -1;
      for (const e of L) {
        if (e === 'lake') { lakeC = 20 + r() * 100; lakeRX = 24 + r() * 8; continue; }
        ix++;
        const w = e[1], h = e[2], xr = e[3] || [lakeC - 8, lakeC + 8], yr = e[4];
        let ok = false;
        for (let k = 0; k < 90; k++) {
          const x = xr[0] + r() * (xr[1] - xr[0]), y = yr[0] + r() * (yr[1] - yr[0]);
          if (x - w / 2 < 1 || y - h / 2 < 1 || x + w / 2 > PW - 1 || y + h / 2 > PH - 1) continue;
          if (Math.abs(x - GUT) < w / 2 + 2) continue;
          let j = 0; for (; j < m; j++) if (Math.abs(x - X[j]) < (w + WD[j]) / 2 + 2 && Math.abs(y - Y[j]) < (h + HT[j]) / 2 + 2) break;
          if (j < m) continue;
          X[m] = Math.round(x); Y[m] = Math.round(y); WD[m] = w; HT[m] = h; EN[m] = e; IX[m] = ix; m++; ok = true; break;
        }
        if (!ok) lost++;
        if (want != null && (lost > n - want || m > want)) { gave = true; break; }
      }
      if (want == null || (!gave && m === want)) break;
    }
    // the album printed on this layout: dealt (card * 3 + 1) mod 4 among the layout's four (a run's neighbours differ), or
    // from the stream when nothing is dealt (drawn either way, so the rest of the stream doesn't move); its print by the
    // layout's print weights
    const TL = THEMES[album], dk = fix.deal && fix.deal.card != null ? fix.deal.card : -1, tq = r();
    const TH = TL[dk >= 0 ? (dk * 3 + 1) % TL.length : Math.floor(tq * TL.length)], theme = TH[0];
    const marks = []; for (let j = 0; j < m; j++) marks.push({ name: TH[3] ? TH[3][IX[j]] : EN[j][0], pi: IX[j], x: X[j], y: Y[j], w: WD[j], h: HT[j], hero: !!EN[j][5] });
    const pidx = wp(r, PRINTS[album].map((e, i) => [i, e[1]])), print = TH[1 + pidx], table = wp(r, TABLES);
    const cond = fix.Condition || wp(r, CONDS);
    // the page: its spaces in order, their numbers, the shinies, which are stuck
    const slots = marks.slice().sort((p, q) => (p.x > GUT) - (q.x > GUT) || p.x - q.x || p.y - q.y);
    const K = slots.length, base = 1 + 12 * RI(r, 0, 15);   // which page of the album (sixteen, the variety pass)
    slots.forEach((m, i) => { m.no = base + i; m.x0 = Math.round(m.x - m.w / 2); m.y0 = Math.round(m.y - m.h / 2); m.stuck = false; });
    const hero = slots.find(m => m.hero);
    const others = shuffle(r, slots.filter(m => !m.hero));
    if (hero) { const r0 = r(); hero.shine = r0 < 0.035 ? 'Gold' : r0 < 0.17 ? 'Shiny' : undefined; }
    if (others.length) others[0].shine = r() < 0.1 ? 'Shiny' : undefined;
    // how much is stuck in: with the cell's F and K handed in, FR (a pick of its own) from those that give F of K, by weight
    const Fof = fr => fr === 1 ? K : Math.min(K - 1, Math.round(K * fr)), FC = fix.F != null ? FRS.filter(e => Fof(e[0]) === fix.F) : null;
    const FR = wp(r, FC && FC.length ? FC : FRS), F = Fof(FR);
    shuffle(r, slots.slice()).slice(0, F).forEach(m => { m.stuck = true; });
    // the first packet (its seed was a hash slice), the swaps
    const ps = Math.floor(r() * 4294967296) >>> 0, first = packetOf(ps, slots, 0);
    const dupes = new Set(); let newN = 0; for (const l of first) { if (l.m.stuck || dupes.has(l.m)) continue; dupes.add(l.m); newN++; }
    const swaps = wp(r, [[0, 10], [RI(r, 1, 4), 30], [RI(r, 5, 9), 30], [RI(r, 10, 16), 22], [RI(r, 20, 30), 8]]);
    // the rare things (a side stream before): a friend sends swaps by paper plane (6.5%), the big sticker is alive (0.6%);
    // the guest from Weightless (1.45%, a hash slice before)
    const PLANE = r() < 0.065, LIVING = !!hero && r() < 0.006;
    if (LIVING) hero.living = true;
    const GUEST = r() < 0.0145;
    const st = { album: theme, layout: album, print, pidx, table, cond, K };
    const pct = K ? F / K : 0;
    const got = slots.filter(m => m.stuck).sort((p, q) => RANK[tierOf(q)] - RANK[tierOf(p)]), names = got.map(label);
    if (GUEST) names.unshift(GUEST_NAME + ' (a Swap)');
    const rows = [
      ['Album', theme], ['Print', print],
      ['Grade', (F === K ? 'Page Complete' : pct >= 0.7 ? 'Nearly There' : pct >= 0.35 ? 'Halfway' : F ? 'Just Started' : 'Brand New') + ' (' + F + ' of ' + K + ')'],
      ['Packet', newN + ' New and ' + (5 - newN) + (5 - newN === 1 ? ' Double' : ' Doubles') + (first.some(l => l.gold) ? ' with a Gold Foil' : first.some(l => l.m.shine) ? ' with a Shiny' : '')],
      ['Swaps', (swaps === 0 ? 'None' : swaps >= 20 ? 'A Fat Wad (' + swaps + ')' : swaps === 1 ? 'A Single Double' : swaps + ' Doubles') + (PLANE ? ' and More by Paper Plane' : '')],
      ['In the Album', names.length ? names.join(', ') : 'Nothing Stuck In Yet'],
      ['Condition', cond],
    ];
    for (const m of slots) if (m.stuck) rows.push(['__tier|In the Album|' + label(m), ctOf(st, m)]);
    if (GUEST) rows.push(['__tier|In the Album|' + GUEST_NAME + ' (a Swap)', 'Chase']);
    return { rows, album: theme, layout: album, print, pidx, table, cond, K, F, marks, slots, lakeC, lakeRX, base, ps, first, newN, swaps, PLANE, LIVING, GUEST, deal: fix.deal || null };
  }
  // the Grade, measured (tools/roll-measure.cjs, 1,000,000 calls of natural; a 6-piece page, 1 in 1,000,000 there, is left out:
  // it would take a million tries to roll)
  const JOINT = { "Halfway (5 of 9)": 136156, "Halfway (4 of 9)": 72056, "Just Started (3 of 9)": 63247, "Halfway (5 of 10)": 54134, "Halfway (4 of 10)": 53716, "Just Started (3 of 10)": 47350, "Halfway (6 of 10)": 46964, "Halfway (6 of 9)": 45539, "Halfway (4 of 8)": 36453, "Halfway (3 of 8)": 36359, "Just Started (1 of 9)": 36355, "Nearly There (6 of 8)": 36247, "Nearly There (7 of 10)": 33729, "Just Started (2 of 8)": 32015, "Halfway (5 of 8)": 31867, "Nearly There (7 of 9)": 26977, "Just Started (2 of 10)": 26924, "Nearly There (8 of 10)": 20091, "Just Started (1 of 8)": 18220, "Page Complete (9 of 9)": 17974, "Brand New (0 of 9)": 13571, "Page Complete (10 of 10)": 13494, "Nearly There (8 of 9)": 13470, "Nearly There (9 of 10)": 10154, "Brand New (0 of 10)": 10146, "Page Complete (8 of 8)": 9142, "Halfway (6 of 11)": 7418, "Halfway (4 of 11)": 7145, "Brand New (0 of 8)": 6857, "Nearly There (7 of 8)": 6612, "Just Started (3 of 11)": 6308, "Halfway (7 of 11)": 6221, "Nearly There (8 of 11)": 4592, "Just Started (2 of 11)": 3564, "Nearly There (9 of 11)": 2755, "Page Complete (11 of 11)": 1849, "Nearly There (10 of 11)": 1392, "Brand New (0 of 11)": 1379, "Halfway (4 of 7)": 472, "Halfway (3 of 7)": 260, "Just Started (2 of 7)": 204, "Nearly There (6 of 7)": 156, "Nearly There (5 of 7)": 153, "Just Started (1 of 7)": 131, "Page Complete (7 of 7)": 57, "Brand New (0 of 7)": 51, "Halfway (5 of 12)": 18, "Just Started (4 of 12)": 17, "Halfway (6 of 12)": 13, "Halfway (8 of 12)": 7, "Nearly There (10 of 12)": 6, "Halfway (7 of 12)": 5, "Nearly There (11 of 12)": 3, "Just Started (2 of 12)": 3, "Brand New (0 of 12)": 2 };
  const PACKET = { "2 New and 3 Doubles": 219306, "1 New and 4 Doubles": 169218, "3 New and 2 Doubles": 159381, "0 New and 5 Doubles": 84777, "2 New and 3 Doubles with a Gold Foil": 75513, "4 New and 1 Double": 69114, "1 New and 4 Doubles with a Gold Foil": 58050, "3 New and 2 Doubles with a Gold Foil": 54974, "0 New and 5 Doubles with a Gold Foil": 28789, "4 New and 1 Double with a Gold Foil": 23620, "5 New and 0 Doubles": 13648, "2 New and 3 Doubles with a Shiny": 11647, "3 New and 2 Doubles with a Shiny": 9272, "1 New and 4 Doubles with a Shiny": 8163, "5 New and 0 Doubles with a Gold Foil": 4822, "4 New and 1 Double with a Shiny": 4537, "0 New and 5 Doubles with a Shiny": 4042, "5 New and 0 Doubles with a Shiny": 1127 };
  const traits = {
    // the layout's weight, shared evenly by its four albums (undealt); a print, the layout x its print's weight
    'Album': { look: true, values: Object.fromEntries(ALBUMS.flatMap(([lay, w]) => THEMES[lay].map(T => [T[0], w]))) },
    'Print': { look: true, values: Object.fromEntries(ALBUMS.flatMap(([lay, w]) => THEMES[lay].flatMap(T => PRINTS[lay].map((e, i) => [T[1 + i], w * e[1]])))) },
    'Grade': { joint: 'g1', values: ProtoRolls.marginal(JOINT, 0) },
    'Packet': { look: true, values: PACKET },   // roll-measure counts (it hangs on the page)
    'Swaps': { list: true },
    'In the Album': { list: true },
    'Condition': { values: Object.fromEntries(CONDS) },
  };
  // fixOf: the cell's "F of K" goes to natural, which draws the album and its layout until K pieces fit and picks FR among
  // those that give F (both exact: see natural), so the rarest pages (12 pieces, 1 in 10,000) don't take 10,000 whole tries
  const fixOf = want => { const m = /\((\d+) of (\d+)\)$/.exec(want[0] || ''); return m ? { F: +m[1], K: +m[2] } : {}; };
  // deal (the site's, at mint: { card, of }) rides in fix, so __pick keeps it; the lab deals nothing
  return { traits, natural, packetOf, ctOf, fixOf, roll: (hash, deal) => ProtoRolls.byCell(hash, { natural, direct: { Condition: traits.Condition.values }, joint: JOINT, keys: ['Grade'], fixOf: deal && deal.card != null ? w => Object.assign(fixOf(w), { deal: { card: deal.card, of: deal.of } }) : fixOf }) };
})(Math));
// ==== end roll ====
Proto.add({
  num: 159,
  name: 'Swapsies', countTraits: ["Grade"],
  fam: 'Packs & Cards',
  grid: 125,
  recipe: 'An invented sticker album lying open on a table under a hanging lamp, seen from the chair or from above, every sticker, word and prop drawn as pixel art at one size: one of twelve (Thunder Lizard Gulch, Wonders of the Air, Moon Colony, The Flower Show, Safari Plains, Dogs in the Park, Under the Sea, Kite Day, Fireworks Night, Cup Final, Spooky Hollow or Pirate Cove), each in one of two prints, with one panorama printed pale across both pages and eight to twelve numbered spaces, each a piece of the picture (a smoking mountain, a grand airship, a rocket on the pad, a prize sunflower, a hippo wallowing, the bandstand, the blue whale, the dragon kite, the great starburst, the golden cup, the haunted house, the jolly roger and the rest). The album is a hardback with a ribbon, a ring binder, a scrapbook of sugar paper tied with cord (its stickers in photo corners), a stapled annual or a spiral-bound book. Usually a third to two thirds are stuck in, a complete page rarely, each listed by its number and name; a packet of five has just been torn open (some new, some doubles), the five lying beside it, with a rubber-banded wad of swaps nearby and, about half the time, a small critter by the packet (a guinea pig, puppy, fox cub, raccoon, hedgehog, ladybird, kitten, koala or hamster) napping, nibbling or watching. A shiny sticker is rarer, a gold one rarer still, and very rarely the set\'s big sticker is alive; the tag names what you point at in its tier colour. Now and then a swap from somewhere else lies on the table: the astronaut from Weightless, drifting on a scrap of starry sky. The album, its print, which stickers you have, the packet, the swaps, the album’s wear and format, the table and the wall vary; rarely a friend next door sends swaps by paper plane. In homage to the Booster collection from Drop 04.',
  interactive: 'Drag a loose sticker onto its space, or tap it and it finds its own way; doubles go on the swaps pile, gold foils upgrade. Tear open each new packet, tap the table to make things jump, and finish the page.',
  music: true,
  seed: 6,
  make(c) {
    const S = c.size, G = 125, ctx = c.ctx;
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
    const leg = legOf(c, 'Swapsies', ['Holographic Foil', 'Earthrise Album', 'Midnight Neon']);
    // ---------- mulberry32 from the hash ----------
    let ms = (parseInt(c.hash.slice(2, 10), 16) ^ parseInt(c.hash.slice(42, 50), 16)) >>> 0;
    const R = () => { ms = (ms + 0x6D2B79F5) >>> 0; let t = ms; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < 10; i++) R();
    const wp = list => { let s = 0; for (const e of list) s += e[1]; let x = R() * s; for (const e of list) { x -= e[1]; if (x < 0) return e[0]; } return list[0][0]; };
    const RI = (a, b) => a + Math.floor(R() * (b - a + 1));
    const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; };
    const tiny = c.type.face('tiny'), micro = c.type.face('micro'), byt = c.type.face('bytesized');
    const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const pk = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
    const P = h => { const v = hx(h); return pk(v[0], v[1], v[2]); };
    const un = p => [p & 255, (p >>> 8) & 255, (p >>> 16) & 255];
    const mix = (p, q, u) => { const a = un(p), b = un(q); return pk(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), Math.round(a[2] + (b[2] - a[2]) * u)); };
    const mul = (p, f, tn) => { const a = un(p); return pk(Math.min(255, Math.round(a[0] * f * tn[0])), Math.min(255, Math.round(a[1] * f * tn[1])), Math.min(255, Math.round(a[2] * f * tn[2]))); };
    const RP = arr => arr.map(P);
    // the polish pass: which look this file is, a second stream for the new variety (so the old one, and the old pictures, don't
    // move) and OKLCH colours for ramps built per mint
    const LOOK = 'A';
    let ms2 = (parseInt(c.hash.slice(18, 26), 16) ^ parseInt(c.hash.slice(50, 58), 16) ^ 0x9e3779b9) >>> 0;
    const R2 = () => { ms2 = (ms2 + 0x6D2B79F5) >>> 0; let t = ms2; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < 6; i++) R2();
    // round 2: a third stream for the camera, the wear, the swaps and the packet's foil (so round 1's colours keep their draws)
    let ms3 = (parseInt(c.hash.slice(26, 34), 16) ^ parseInt(c.hash.slice(58, 66) || c.hash.slice(10, 18), 16) ^ 0x85ebca6b) >>> 0;
    const R3 = () => { ms3 = (ms3 + 0x6D2B79F5) >>> 0; let t = ms3; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < 6; i++) R3();
    const OK = (L, C, h) => {
      const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
      const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
      const f = v => Math.round(255 * Math.max(0, Math.min(1, v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)));
      return pk(f(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), f(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), f(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s));
    };
    const turn = (h, to, u) => h + ((((to - h) % 360) + 540) % 360 - 180) * u;   // a hue turned part way toward another
    const BY4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (BY4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

    // ---------- what this token is ----------
    // this print's rolled album (the roll block above): album, print, table, condition, the panorama's layout, the page,
    // the first packet, the swaps and the rare things
    const S0 = ProtoRolls.state(c, 159), RD = ProtoRolls.def(159);
    const ALBUM = S0.album;
    const PRINT = S0.print;
    const TABLE = S0.table;
    const STAGE = wp([['Album Above', 55], ['Album Below', 45]]), PKL = R() < 0.55;
    const COND = S0.cond;

    const PAINT = KS => {
    // ---------- the panorama: painted once, full colour; the page prints it pale ----------
    // The roll lays the pieces out in its own 142 x 80 picture box (PW, PH, GUT below are that box). The cute pass draws the
    // picture at KS of that on the 125 grid: every shape is rasterised again at the new size (circles, ellipses, lines and the
    // sprites' slots are tested at the new pixels' centres; sprites are shaded and outlined after, one pixel at the new size),
    // never a bitmap scaled. QW x QH is the picture as drawn; QG its gutter column.
    const PW = 142, PH = 80, GUT = 71, QW = Math.round(PW * KS), QH = Math.round(PH * KS), QG = Math.round(GUT * KS);
    const SC = new Uint32Array(QW * QH);
    const vx = v => Math.floor((Math.round(v) + 0.5) * KS);   // a pixel of the roll's box to the one it falls in
    const spR = (X, Y, p) => { if (X >= 0 && Y >= 0 && X < QW && Y < QH) SC[Y * QW + X] = p; };
    const sp = (x, y, p) => spR(vx(x), vx(y), p);
    const gv = (x, y) => { const X = Math.max(0, Math.min(QW - 1, vx(x))), Y = Math.max(0, Math.min(QH - 1, vx(y))); return SC[Y * QW + X]; };
    const rect = (x, y, w, h, p) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) sp(x + i, y + j, p); };
    // an ellipse tested at the new pixels' centres; one too small to cover a centre still sets the pixel it sits in
    const ell = (cx, cy, rx, ry, set, W, H) => { let any = false; const X0 = Math.max(0, Math.floor((cx - rx) * KS) - 1), X1 = Math.min(W - 1, Math.ceil((cx + rx) * KS) + 1), Y0 = Math.max(0, Math.floor((cy - ry) * KS) - 1), Y1 = Math.min(H - 1, Math.ceil((cy + ry) * KS) + 1);
      for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) { const u = ((X + 0.5) / KS - cx) / rx, v = ((Y + 0.5) / KS - cy) / ry; if (u * u + v * v <= 1) { set(X, Y); any = true; } }
      if (!any) { const X = Math.floor(cx * KS), Y = Math.floor(cy * KS); if (X >= 0 && Y >= 0 && X < W && Y < H) set(X, Y); } };
    const disc = (cx, cy, rx, ry, p) => ell(cx, cy, rx, ry, (X, Y) => { SC[Y * QW + X] = p; }, QW, QH);
    const marks = S0.marks;
    const place = name => marks.find(m => m.name === name) || null;
    const bands = (cols, y0, y1) => { for (let Y = vx(y0); Y < Math.min(QH, vx(y1 - 1) + 1); Y++) { const y = (Y + 0.5) / KS, b = Math.max(0, Math.min(cols.length - 1, Math.floor((y - y0) / (y1 - y0) * cols.length))); for (let X = 0; X < QW; X++) SC[Y * QW + X] = cols[b]; } };
    // a small sprite: its shapes go into colour slots at the new size, then it is shaded from the top left and outlined in
    // each slot's own dark, one new pixel thick
    const spr = (w, h) => { const W = Math.max(1, Math.round(w * KS)), H = Math.max(1, Math.round(h * KS)); return { w: W, h: H, d: new Int8Array(W * H).fill(-1) }; };
    const sIx = (s, x, y) => { const X = vx(x), Y = vx(y); return X >= 0 && Y >= 0 && X < s.w && Y < s.h ? Y * s.w + X : -1; };
    const sSet = (s, x, y, ci) => { const i = sIx(s, x, y); if (i >= 0) s.d[i] = ci; };
    const sGet = (s, x, y) => { const i = sIx(s, x, y); return i >= 0 ? s.d[i] : -2; };
    const sEll = (s, cx, cy, rx, ry, ci) => ell(cx, cy, rx, ry, (X, Y) => { s.d[Y * s.w + X] = ci; }, s.w, s.h);
    const sRect = (s, x, y, w, h, ci) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) sSet(s, x + i, y + j, ci); };
    const sLine = (s, x0, y0, x1, y1, ci, th) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (th && th > 1) sEll(s, x + 0.5, y + 0.5, th / 2, th / 2, ci); else sSet(s, x, y, ci); } };
    const stamp = (s, ox, oy, ramps, flip) => {
      const at = (x, y) => (x < 0 || y < 0 || x >= s.w || y >= s.h ? -1 : s.d[y * s.w + x]), OX = Math.round(ox * KS), OYs = Math.round(oy * KS);
      for (let y = -1; y <= s.h; y++) for (let x = -1; x <= s.w; x++) {
        const X = flip ? OX + s.w - 1 - x : OX + x, Y = OYs + y, ci = at(x, y);
        if (ci < 0) {
          const nb = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].find(v => v >= 0);
          if (nb !== undefined && ramps[nb][3]) spR(X, Y, ramps[nb][3]);
          continue;
        }
        const r = ramps[ci], up = at(x, y - 1) !== ci, dn = at(x, y + 1) !== ci, lf = at(flip ? x + 1 : x - 1, y) !== ci;
        spR(X, Y, up || (lf && !dn) ? r[0] : dn ? r[2] : r[1]);
      }
    };
    let COVER;
    // for the albums printed on the layouts (the variety pass): piece i of the layout by its index, ramps, the print, a
    // pattern laid into a sprite's slot, a starfield, a firework burst
    const pm = i => marks.find(m => m.pi === i) || null, T4 = (...h) => h.map(v => v ? P(v) : 0), DK = S0.pidx === 1;
    const hn = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
    const pat = (s, a, b, f) => { for (let Y = 0; Y < s.h; Y++) for (let X = 0; X < s.w; X++) if (s.d[Y * s.w + X] === a && f(Math.floor((X + 0.5) / KS), Math.floor((Y + 0.5) / KS))) s.d[Y * s.w + X] = b; };
    const starsIn = (n, y1) => { for (let k = 0; k < n; k++) { const x = Math.floor(R() * PW), y = Math.floor(R() * y1), b = R(); if (k % 4) continue; sp(x, y, P(b > 0.45 ? '#ffffff' : '#d8dcff')); if (k % 12 === 0) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) spR(vx(x) + dx, vx(y) + dy, P('#a8b4f0')); } };   // round 2: a few calm stars, a twinkle cross now and then (draws kept)
    const burst = (cx, cy, r, cols, n) => { for (let k = 0; k < n; k++) { const an = k / n * Math.PI * 2; for (let d = Math.ceil(r * 0.35); d <= r; d++) sp(cx + Math.cos(an) * d, cy + Math.sin(an) * d * 0.95, d > r - 1.5 ? cols[0] : d % 2 ? cols[1] : cols[2]); } disc(cx, cy, 1.5, 1.5, cols[0]); };
    let q;
    // a pass over the picture's own pixels (for washes and lattices: each pixel once, at the new size)
    const forR = (y0, y1, fn) => { for (let Y = 0; Y < QH; Y++) { const y = Math.floor((Y + 0.5) / KS); if (y < y0 || y >= y1) continue; for (let X = 0; X < QW; X++) fn(Math.floor((X + 0.5) / KS), y, Y * QW + X, X, Y); } };
    if (ALBUM === 'Thunder Lizard Gulch') {
      const dawn = PRINT === 'Dawn';
      const sky = RP(dawn ? ['#4e4682', '#8a5a8e', '#d47a8a', '#f4b08e'] : ['#3a78c4', '#5896d6', '#86bce6', '#bcdcee']);
      const far = RP(dawn ? ['#9a7a9a', '#7a5e82'] : ['#8aa6b6', '#6a8a9e']);
      const VR = [RP(dawn ? ['#b08a86', '#7e5a64', '#563a4a', '#2e1e2a'] : ['#a08e7a', '#6e5e50', '#4a3e36', '#241c18'])];
      const lava = RP(['#fff0a0', '#ffc040', '#f06a28']);
      const smoke = RP(dawn ? ['#e8d8e0', '#bca8c4', '#8a7a9e'] : ['#ffffff', '#d4d4dc', '#a0a0ae']);
      const hill = RP(dawn ? ['#6a8a5e', '#4e7050'] : ['#5aa452', '#3c8444']);
      const lake = RP(dawn ? ['#f8c8b0', '#8a9ac4', '#5a6a9e'] : ['#d8f0fa', '#58a6d8', '#2e72aa']);
      const grd = RP(dawn ? ['#8c9a56', '#6e8446', '#526a38'] : ['#a2be52', '#82a242', '#628434']);
      const fern = RP(dawn ? ['#8ac25a', '#4e8a40', '#2e5a32', '#14301c'] : ['#9ad860', '#4ea448', '#2a6a36', '#10301a']);
      const SAUR = RP(dawn ? ['#c4c2a0', '#8e9478', '#5e6a58', '#2a3228'] : ['#b8c8a0', '#7e9a72', '#52705a', '#20302a']);
      const TRI = [RP(['#f0b07a', '#c47a4e', '#8a4e32', '#3e2216']), RP(['#ffd88a', '#e09a4e', '#a0602e', '#4a2610']), RP(['#fffaf0', '#ece0c4', '#b4a484', '#4a3a2a'])];
      const FLY = RP(dawn ? ['#a07a92', '#6e4a6e', '#4a2e50', '#200e26'] : ['#8a7a9a', '#5e4e74', '#3e3054', '#1a1028']);
      const SAIL = [RP(['#a8c8a0', '#6e9a6e', '#4a6e52', '#1e3024']), RP(['#ffb090', '#e06a4a', '#a8402e', '#4a1810'])];
      const NEST = [RP(['#c8a070', '#9a7048', '#6a4a2e', '#2e1e10']), RP(['#fffaf0', '#f0e6d0', '#c8b898', '#5a4a3a'])];
      COVER = RP(['#4a8a4a', '#2e6a3a', '#1a4026']);
      // layout first, painted back to front after
      const vol = place('The Smoking Mountain', 30, 36, [18, 124], [20, 22], true);
      const sun = place('First Light', 18, 18, [10, 132], [24, 30]);
      const fly = place('Sky Lizards', 22, 16, [12, 130], [9, 14]);
      const lakeC = S0.lakeC, lakeRX = S0.lakeRX;
      const saur = place('Long-Neck Wading', 28, 24, [lakeC - 8, lakeC + 8], [47, 50]);
      const tri = place('Three-Horn', 24, 18, [12, 130], [62, 66]);
      const sail = place('Sail-Back', 22, 18, [12, 130], [58, 64]);
      const nest = place('The Nest', 18, 14, [10, 132], [70, 72]);
      const tar = place('Tar Pit', 22, 14, [12, 130], [68, 72]);
      const fernM = place('Fern Gully', 18, 24, [10, 132], [64, 66]);
      const rap = place('Little Raptor', 16, 14, [10, 132], [60, 72]);
      const dfly = place('Giant Dragonfly', 16, 12, [10, 132], [34, 46]);
      bands(sky, 0, 46);
      if (sun) { disc(sun.x, sun.y, 6, 6, P(dawn ? '#ffe8b0' : '#fffff0')); disc(sun.x, sun.y, 4, 4, P('#fffcf0')); }
      const a1 = R() * 6, a2 = R() * 6;
      for (let x = 0; x < PW; x++) { const yr = 36 + Math.round(3 * Math.sin(x * 0.08 + a1) + 2 * Math.sin(x * 0.21 + a2)); for (let y = yr; y < 52; y++) sp(x, y, y === yr ? far[0] : far[1]); }
      if (vol) {
        const vx = vol.x;
        for (let y = 8; y < 50; y++) { const hw = 3 + (y - 8) * 0.72; for (let x = Math.floor(vx - hw); x <= vx + hw; x++) { const u = (x - (vx - hw)) / (2 * hw); sp(x, y, u < 0.3 ? VR[0][0] : u < 0.68 ? VR[0][1] : VR[0][2]); } }
        rect(vx - 3, 8, 7, 1, VR[0][3]); rect(vx - 1, 8, 3, 1, lava[1]);
        let lx = vx - 1; for (let y = 9; y < 30; y++) { lx += (y % 3 === 0 ? -1 : 0); sp(lx, y, y < 18 ? lava[0] : lava[1]); if (y > 20) sp(lx + 1, y, lava[2]); }
        for (let i = 0; i < 7; i++) { const cx = vx + i * 2.6 + i * i * 0.35, cy = 5 - i * 1.6, r = 2.4 + i * 0.7; for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const u = x + 0.5 - cx, v = y + 0.5 - cy; if (u * u + v * v <= r * r) sp(x, y, v > r * 0.3 ? smoke[2] : u + v < -r * 0.4 ? smoke[0] : smoke[1]); } }
      }
      const a3 = R() * 6;
      for (let x = 0; x < PW; x++) { const yh = 47 + Math.round(2 * Math.sin(x * 0.13 + a3)); for (let y = yh; y < 58; y++) sp(x, y, y < yh + 2 ? hill[0] : hill[1]); }
      for (let y = 56; y < PH; y++) for (let x = 0; x < PW; x++) sp(x, y, y < 63 ? grd[0] : y < 71 ? grd[1] : grd[2]);
      for (let k = 0; k < 90; k++) { const x = Math.floor(R() * PW), y = 57 + Math.floor(R() * 23); sp(x, y, grd[2]); sp(x - 1, y - 1, grd[2]); sp(x + 1, y - 1, y > 70 ? fern[3] : grd[2]); }
      disc(lakeC, 54, lakeRX, 5, lake[1]);
      for (let k = 0; k < 10; k++) { const x = lakeC - lakeRX * 0.8 + R() * lakeRX * 1.6, y = 51 + Math.floor(R() * 7); rect(x, y, 3 + Math.floor(R() * 4), 1, k % 3 ? lake[0] : lake[2]); }
      if (fly) for (let k = 0; k < 3; k++) { const s = spr(11, 5); sLine(s, 0, 2, 4, 0, 0); sLine(s, 5, 1, 10, 3, 0); sLine(s, 1, 3, 5, 1, 0); sEll(s, 5.5, 2, 2.2, 1.2, 0); stamp(s, fly.x - 9 + k * 6 - (k === 1 ? 2 : 0), fly.y - 5 + (k === 1 ? 5 : k * 2), [FLY], k === 2); }
      if (saur) {
        const s = spr(30, 20); sEll(s, 18, 13, 9, 5, 0); for (let i = 0; i <= 10; i++) { const u = i / 10; sEll(s, 11 - u * 7 + 0.5, 11 - u * 8 + u * u * 1.5, 1.5, 1.5, 0); } sEll(s, 3.5, 2.5, 2.6, 1.7, 0);
        sLine(s, 26, 13, 29, 17, 0, 2); sRect(s, 13, 16, 2, 4, 0); sRect(s, 22, 16, 2, 4, 0); sEll(s, 18, 15, 6, 1.4, 1);
        stamp(s, saur.x - 15, saur.y - 11, [SAUR, [SAUR[0], SAUR[0], SAUR[1], SAUR[3]]], saur.x > lakeC + 2);
        rect(saur.x - 12, saur.y + 6, 24, 1, lake[0]); rect(saur.x - 8, saur.y + 8, 16, 1, lake[1]);
      }
      if (sail) { const s = spr(22, 14); sEll(s, 11, 10, 8, 3, 0); sEll(s, 11, 7, 6, 5, 1); sEll(s, 2.5, 9.5, 2.5, 1.8, 0); sLine(s, 18, 10, 21, 12, 0, 2); sRect(s, 6, 12, 2, 2, 0); sRect(s, 14, 12, 2, 2, 0); for (let x = 7; x < 16; x += 3) sLine(s, x, 3, x, 8, 0); stamp(s, sail.x - 11, sail.y - 8, SAIL, R() < 0.5); }
      if (tri) { const s = spr(22, 13); sEll(s, 13, 7, 7, 4, 0); sEll(s, 7, 5, 3, 4, 1); sEll(s, 4, 7.5, 3, 2.4, 0); sLine(s, 4, 5, 1, 2, 2); sLine(s, 6, 4, 4, 1, 2); sLine(s, 1, 8, 0, 7, 2); sRect(s, 8, 10, 2, 3, 0); sRect(s, 16, 10, 2, 3, 0); stamp(s, tri.x - 11, tri.y - 7, TRI, R() < 0.5); }
      if (nest) { const s = spr(14, 8); sEll(s, 7, 6, 7, 2.2, 0); sEll(s, 4, 3.5, 1.6, 2.2, 1); sEll(s, 7, 3, 1.6, 2.4, 1); sEll(s, 10, 3.5, 1.6, 2.2, 1); stamp(s, nest.x - 7, nest.y - 4, NEST); sp(nest.x - 3, nest.y - 2, NEST[1][2]); sp(nest.x + 3, nest.y - 1, NEST[1][2]); }
      if (tar) { disc(tar.x, tar.y + 1, 9, 3, P('#1e1a22')); disc(tar.x - 2, tar.y, 6, 1.6, P('#2e2a36')); sp(tar.x + 3, tar.y, P('#6a6a7a')); sp(tar.x - 4, tar.y + 1, P('#6a6a7a')); const s = spr(8, 6); sLine(s, 0, 5, 6, 0, 0, 2); sEll(s, 6.5, 0.8, 1.4, 1.2, 0); stamp(s, tar.x + 2, tar.y - 6, [RP(['#fffaf0', '#e0d6c0', '#a89a80', '#3a3020'])]); }
      if (rap) { const s = spr(13, 10); sEll(s, 6, 4.5, 3.4, 2.2, 0); sEll(s, 10, 2.2, 2, 1.5, 0); sLine(s, 3, 4, 0, 2, 0, 2); sLine(s, 5, 6, 4, 9, 0); sLine(s, 7, 6, 8, 9, 0); sLine(s, 9, 4, 10, 6, 0); sSet(s, 11, 1, 1); stamp(s, rap.x - 6, rap.y - 5, [RP(dawn ? ['#d8b07a', '#a8784a', '#704a30', '#2e1a10'] : ['#c8c070', '#8a9a4a', '#5a6a32', '#1e2610']), [P('#ffffff'), P('#1a1a1a'), P('#1a1a1a'), 0]], R() < 0.5); }
      if (dfly) { const s = spr(12, 7); sLine(s, 0, 3, 11, 3, 0); sEll(s, 10.5, 3.5, 1.4, 1.4, 0); sEll(s, 6, 1.4, 2.6, 1.2, 1); sEll(s, 6, 5.4, 2.6, 1.2, 1); sEll(s, 3.5, 1.6, 2, 1, 1); sEll(s, 3.5, 5.2, 2, 1, 1); stamp(s, dfly.x - 6, dfly.y - 3, [RP(['#7ae0d0', '#2a9a9a', '#1a5a6a', '#0a2a30']), RP(['#ffffff', '#d8f0f8', '#9ac0d8', '#4a6a8a'])], R() < 0.5); }
      if (fernM) for (let k = 0; k < 3; k++) { const s = spr(16, 20); const bx = 8, by = 19; for (let f = 0; f < 5; f++) { const an = -Math.PI / 2 + (f - 2) * 0.42; let x = bx, y = by; for (let i = 0; i < 16; i++) { x += Math.cos(an + i * 0.05 * (f - 2)) * 1; y += Math.sin(an + i * 0.05 * (f - 2)) * 1; sSet(s, x, y, 0); if (i % 2 === 0 && i > 2) { sSet(s, x - 1, y, 0); sSet(s, x + 1, y, 0); } } } stamp(s, fernM.x - 8 + (k - 1) * 5, fernM.y - 10 + (k === 1 ? -2 : 2), [fern], k === 2); }
      // ferns spilling in at the foot of the picture, outside any sticker
      for (let k = 0; k < 6; k++) { const x = Math.floor(R() * PW); if (marks.some(m => Math.abs(x - m.x) < m.w / 2 + 4 && m.y + m.h / 2 > 70)) continue; for (let i = 0; i < 8; i++) { sp(x + Math.round(Math.sin(i * 0.6) * 2), PH - 1 - i, fern[2]); sp(x + 1 + Math.round(Math.sin(i * 0.6) * 2), PH - 1 - i, fern[1]); } }
    } else if (ALBUM === 'Wonders of the Air') {
      const eve = PRINT === 'Golden Evening';
      const sky = RP(eve ? ['#3e3a78', '#6e4a88', '#b46482', '#e8907a', '#f8c084'] : ['#2e7ad0', '#4890da', '#6aa8e4', '#90c2ee', '#bcdcf6']);
      const cl = RP(eve ? ['#ffe8c8', '#f4b8a0', '#b07a92', '#5a4070'] : ['#ffffff', '#e6eef8', '#b4c6de', '#6a80a8']);
      const peak = RP(eve ? ['#ffe4d0', '#c8909e', '#7a5a7e', '#3a2a4a'] : ['#ffffff', '#b8c0d8', '#7a84a4', '#3a405a']);
      const rock = RP(eve ? ['#9a6a7a', '#6a4a62'] : ['#7a8aa0', '#5a6a82']);
      const fields = RP(eve ? ['#9aa04a', '#7a8a3e', '#c8a04a', '#6a7a38', '#b8884a'] : ['#9ccc52', '#7ab244', '#d6c85a', '#5e9a3c', '#e0b85e']);
      const hedge = P(eve ? '#3e4a2a' : '#3a6a2a'), river = RP(eve ? ['#ffd0a0', '#c8889a'] : ['#e0f4ff', '#6ab0e4']);
      const SHIP = [RP(eve ? ['#fff0e0', '#e0c8c0', '#a08890', '#4a3a48'] : ['#ffffff', '#d8dce6', '#9aa2b4', '#3e4658']), RP(['#ff9a80', '#e0483a', '#a02a2a', '#4a1010']), RP(['#f0d080', '#b88a3a', '#7a5420', '#3a2408'])];
      const BAL = [[RP(['#ff9a80', '#e0483a', '#a02a2a', '#4a1010']), RP(['#fff4c0', '#f8d040', '#c09020', '#4a3008'])], [RP(['#a0d8ff', '#3a7ae0', '#22409a', '#0e1848']), RP(['#ffffff', '#e6e6ee', '#b0b0c0', '#3a3a4a'])], [RP(['#b8f09a', '#3aa84a', '#1e6a3a', '#0a2a18']), RP(['#ffc8e8', '#f070b0', '#a83a78', '#4a1030'])]];
      const BASK = RP(['#d8a060', '#a06a38', '#6a4420', '#2e1c0a']), ROPE = P('#4a3a2a');
      const PLANE = [RP(['#ffb090', '#e0503a', '#a02a20', '#401008']), RP(['#fff4c8', '#f0d070', '#b89030', '#4a3410']), RP(['#e0e0e8', '#8a8a9a', '#5a5a6a', '#202028'])];
      COVER = RP(['#4a7ac8', '#2e5aa0', '#1a3466']);
      const ship = place('The Grand Airship', 38, 22, [22, 120], [14, 22], true);
      const pk1 = place('The High Peak', 24, 26, [14, 128], [40, 44]);
      const b1 = place('Red Balloon', 16, 24, [10, 132], [14, 40]);
      const b2 = place('Blue Balloon', 16, 22, [10, 132], [12, 40]);
      const b3 = place('Racing Balloon', 14, 20, [10, 132], [12, 42]);
      const pl = place('The Mail Plane', 22, 14, [12, 130], [8, 34]);
      const cld = place('Cloud Castle', 26, 18, [14, 128], [26, 36]);
      const hang = place('Hangar Two', 24, 16, [14, 128], [62, 70]);
      const riv = place('River Bend', 20, 14, [12, 130], [68, 72]);
      const farm = place('Patchwork Farm', 20, 14, [12, 130], [60, 72]);
      const glid = place('The Glider', 22, 12, [12, 130], [8, 44]);
      const geese = place('Geese Going South', 22, 14, [12, 130], [8, 40]);
      bands(sky, 0, 52);
      // clouds: piled discs, lit from the top left, shadowed underneath
      const cloud = (cx, cy, sc) => { const pts = [[0, 0, 6], [-7, 2, 4.5], [7, 1.5, 5], [-3, -3, 4.5], [4, -3.5, 4], [12, 3, 3.5], [-12, 3, 3]]; for (const p of pts) { const x0 = cx + p[0] * sc, y0 = cy + p[1] * sc, r = p[2] * sc; for (let y = Math.floor(y0 - r); y <= y0 + r; y++) for (let x = Math.floor(x0 - r); x <= x0 + r; x++) { const u = x + 0.5 - x0, v = y + 0.5 - y0; if (u * u + v * v > r * r || y > cy + 4 * sc) continue; sp(x, y, y > cy + 2.4 * sc ? cl[2] : v > r * 0.35 ? cl[1] : u + v < -r * 0.3 ? cl[0] : cl[1]); } } rect(cx - 14 * sc, cy + 4 * sc, 28 * sc, 1, cl[3]); };
      for (let k = 0; k < 3; k++) { const x = 10 + R() * 122, y = 34 + R() * 10; cloud(x, y, 0.7 + R() * 0.3); }
      if (cld) cloud(cld.x, cld.y, 1);
      // mountains on the horizon, one of them the High Peak
      const a1 = R() * 6; for (let x = 0; x < PW; x++) { const yr = 46 + Math.round(2 * Math.sin(x * 0.1 + a1)); for (let y = yr; y < 56; y++) sp(x, y, rock[1]); }
      if (pk1) { const px = pk1.x, top = pk1.y - 12; for (let y = top; y < 56; y++) { const hw = (y - top) * 0.9; for (let x = Math.floor(px - hw); x <= px + hw; x++) { const u = (x - px) / Math.max(1, hw); sp(x, y, y < top + 6 + Math.round(Math.sin(x * 1.3) * 1.2) ? (u < 0.1 ? peak[0] : peak[1]) : u < -0.2 ? rock[0] : rock[1]); } } }
      // the patchwork fields, rows deepening toward us, hedges between, the river through them
      let y = 55, row = 0; const rv = 20 + R() * 100;
      while (y < PH) { const hgt = 3 + row; let x = -Math.floor(R() * 10); while (x < PW) { const w = 10 + Math.floor(R() * 16) + row * 3; rect(x, y, w, hgt, fields[Math.floor(R() * fields.length)]); rect(x, y, 1, hgt, hedge); x += w; } rect(0, y, PW, 1, hedge); y += hgt; row++; }
      for (let yy = 55; yy < PH; yy++) { const t = (yy - 55) / 25, cx = rv + Math.sin(yy * 0.22) * (4 + t * 8), w = 1 + t * 5; for (let x = Math.floor(cx - w / 2); x <= cx + w / 2; x++) sp(x, yy, x < cx - w / 4 ? river[0] : river[1]); }
      if (riv) { for (let yy = riv.y - 6; yy < riv.y + 7; yy++) { const cx = riv.x + Math.sin(yy * 0.5) * 5, w = 3; for (let x = Math.floor(cx - w); x <= cx + w; x++) sp(x, yy, x < cx ? river[0] : river[1]); } rect(riv.x - 2, riv.y - 1, 5, 1, P('#7a5a3a')); rect(riv.x - 2, riv.y, 1, 2, P('#4a3420')); rect(riv.x + 2, riv.y, 1, 2, P('#4a3420')); }
      if (farm) { rect(farm.x - 4, farm.y - 3, 8, 6, P('#f0e6d0')); for (let i = 0; i < 6; i++) rect(farm.x - 5 + i, farm.y - 3 - Math.min(i, 5 - i), 10 - i * 2 > 0 ? 1 : 1, 1, P('#b8402a')); rect(farm.x - 5, farm.y - 4, 10, 1, P('#b8402a')); rect(farm.x - 4, farm.y - 6, 8, 2, P('#d0583a')); rect(farm.x - 1, farm.y, 2, 3, P('#5a3a2a')); rect(farm.x + 5, farm.y - 1, 3, 4, P('#e0c060')); }
      if (hang) { const s = spr(22, 11); sEll(s, 11, 11, 10, 9, 0); for (let x = 2; x < 21; x += 3) sLine(s, x, 3, x, 10, 1); sRect(s, 7, 5, 8, 6, 2); stamp(s, hang.x - 11, hang.y - 6, [RP(eve ? ['#e8c0a8', '#b08a8a', '#7a6070', '#3a2a3a'] : ['#e8eef4', '#aab6c6', '#6a768a', '#262c3a']), RP(eve ? ['#c8a098', '#9a7a80', '#6a5060', '#3a2a3a'] : ['#c8d0dc', '#8e9aac', '#5a6478', '#262c3a']), RP(['#4a4050', '#2a2230', '#1a141e', '#0a080c'])]); rect(hang.x + 9, hang.y - 9, 1, 9, P('#4a4a5a')); rect(hang.x + 10, hang.y - 9, 3, 2, P('#f07a2a')); sp(hang.x + 13, hang.y - 8, P('#f8f0e0')); }
      if (glid) { const s = spr(20, 6); sLine(s, 0, 2, 19, 2, 0); sLine(s, 2, 3, 17, 3, 1); sLine(s, 8, 4, 15, 4, 2); sEll(s, 10, 4, 2, 1.2, 2); sLine(s, 15, 4, 18, 5, 2); stamp(s, glid.x - 10, glid.y - 3, [RP(['#ffffff', '#f0f0f4', '#b8bccc', '#3a405a']), RP(['#ffd060', '#f0b030', '#b07a10', '#3a2a08']), RP(['#ffffff', '#d8dce6', '#9aa2b4', '#3a405a'])]); }
      if (geese) for (let k = 0; k < 5; k++) { const gx = geese.x - 8 + Math.abs(k - 2) * 4 * (k < 2 ? -1 : 1) + 8 - (k < 2 ? 8 : 0), gy = geese.y - 4 + Math.abs(k - 2) * 3; const gc = P(eve ? '#3a2a40' : '#2a3448'); sp(gx - 2, gy, gc); sp(gx - 1, gy - 1, gc); sp(gx, gy, gc); sp(gx + 1, gy - 1, gc); sp(gx + 2, gy, gc); }
      const balloon = (m, cols, sz) => { if (!m) return; const s = spr(14, 22); sEll(s, 7, 7, 6 * sz, 7 * sz, 0); for (let yy = 12; yy < 16; yy++) { const hw = 5 - (yy - 12) * 1.1; for (let x = Math.round(7 - hw); x < 7 + hw; x++) sSet(s, x, yy, 0); } for (let yy = 0; yy < 16; yy++) for (let x = 0; x < 14; x++) if (sGet(s, x, yy) === 0 && Math.floor((x - 1) / 2) % 2 === 1) sSet(s, x, yy, 1); sLine(s, 3, 15, 5, 19, 3); sLine(s, 11, 15, 9, 19, 3); sRect(s, 5, 19, 5, 3, 2); stamp(s, m.x - 7, m.y - 11, [cols[0], cols[1], BASK, [ROPE, ROPE, ROPE, 0]]); };
      balloon(b1, BAL[0], 1); balloon(b2, BAL[1], 1); balloon(b3, BAL[2], 0.85);
      if (pl) { const s = spr(18, 9); sLine(s, 2, 4, 14, 4, 0, 2); sRect(s, 5, 0, 7, 2, 1); sRect(s, 5, 7, 7, 1, 1); sLine(s, 7, 2, 7, 6, 2); sLine(s, 10, 2, 10, 6, 2); sLine(s, 1, 1, 2, 4, 0, 2); sRect(s, 16, 1, 1, 7, 2); sEll(s, 15, 4.5, 1, 1, 2); stamp(s, pl.x - 9, pl.y - 4, PLANE, pl.x > 71); }
      if (ship) { const s = spr(36, 18); sEll(s, 17, 7, 16, 6, 0); for (let x = 4; x < 32; x++) if (Math.floor(x / 4) % 3 === 0) for (let yy = 0; yy < 18; yy++) if (sGet(s, x, yy) === 0) sSet(s, x, yy, 1); sLine(s, 31, 3, 35, 0, 1, 2); sLine(s, 31, 11, 35, 14, 1, 2); sLine(s, 32, 7, 35, 7, 1, 2); sRect(s, 13, 13, 9, 3, 2); sLine(s, 14, 12, 16, 13, 2); sLine(s, 20, 12, 18, 13, 2); stamp(s, ship.x - 18, ship.y - 9, SHIP, ship.x > 71); for (let i = 0; i < 3; i++) sp(ship.x - 4 + i * 3 + (ship.x > 71 ? 1 : 0), ship.y + 5, P('#fff0a0')); }
    } else if (ALBUM === 'Moon Colony') {
      const night = PRINT === 'Long Night';
      const sky = RP(night ? ['#06040e', '#0e0a1e', '#18122e'] : ['#080c22', '#101a38', '#1a2a4e']);
      const PLN = night ? [RP(['#b8fff0', '#48b0aa', '#1e6a72', '#0a2a32']), RP(['#ffffff', '#c8f0e8', '#78b0b0', '#2a4a4a'])] : [RP(['#ffe6b0', '#e0a868', '#a0643e', '#4a2416']), RP(['#ffffff', '#f0e6c8', '#c0b090', '#4a3e2a'])];
      const reg = RP(night ? ['#b0a8c8', '#8a82a8', '#665e86', '#443c62'] : ['#d4d4dc', '#acacbc', '#848498', '#5c5c74']);
      const METAL = RP(['#ffffff', '#c8ccd8', '#8a90a0', '#2e3240']), RED = RP(['#ff9a80', '#e04a3a', '#a02a2a', '#401010']), GLASS = RP(night ? ['#fff0c0', '#e0b060', '#8a6030', '#2a1e10'] : ['#e8fffa', '#8ad8e0', '#4a8aa0', '#1a3a50']);
      const GOLD = RP(['#fff4b0', '#f0c040', '#b08020', '#4a3008']), DARK = RP(['#5a5e70', '#3a3e4c', '#24262e', '#0c0c10']);
      COVER = RP(['#3a3a6a', '#24244a', '#12122a']);
      const planet = place('The Ringed Giant', 34, 30, [20, 122], [15, 17], true);
      const moons = place('Twin Moons', 18, 14, [10, 132], [8, 14]);
      const rocket = place('Rocket on the Pad', 18, 36, [12, 130], [44, 52]);
      const domes = place('Dome Gardens', 30, 20, [16, 126], [52, 56]);
      const rover = place('Moon Buggy', 22, 14, [12, 130], [66, 72]);
      const dish = place('Big Dish', 18, 18, [10, 132], [46, 54]);
      const walker = place('First Footprints', 20, 16, [12, 130], [64, 72]);
      const lander = place('Supply Lander', 18, 16, [10, 132], [58, 70]);
      const crater = place('Crater Rim', 24, 12, [14, 128], [70, 73]);
      const mast = place('Signal Mast', 12, 26, [8, 134], [44, 50]);
      const sat = place('Weather Satellite', 18, 12, [10, 132], [8, 36]);
      bands(sky, 0, 48);
      for (let k = 0; k < 70; k++) { const x = Math.floor(R() * PW), y = Math.floor(R() * 44), b = R(); if (k % 4) continue; sp(x, y, P(b > 0.4 ? '#ffffff' : '#d8dcff')); if (k % 12 === 0) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) spR(vx(x) + dx, vx(y) + dy, P('#a8b4f0')); }
      if (planet) {
        const px = planet.x, py = planet.y + 1, r = 11, RX = 17, RY = 3.6, ring = PLN[1];
        for (let y = Math.floor(py - RY - 1); y <= py; y++) for (let x = Math.floor(px - RX - 1); x <= px + RX + 1; x++) { const u = (x + 0.5 - px) / RX, v = (y + 0.5 - py) / RY, e = u * u + v * v; if (e <= 1 && e >= 0.55) sp(x, y, e > 0.8 ? ring[1] : ring[2]); }
        for (let y = Math.floor(py - r); y <= py + r; y++) for (let x = Math.floor(px - r); x <= px + r; x++) { const u = x + 0.5 - px, v = y + 0.5 - py; if (u * u + v * v > r * r) continue; const band = Math.floor((v + r) / 3.2) % 3, lit = u * 0.6 + v * 0.8; sp(x, y, lit > 6 ? PLN[0][3] : lit > 2.5 ? PLN[0][2] : band === 0 ? PLN[0][0] : band === 1 ? PLN[0][1] : (u + v < -8 ? PLN[0][0] : PLN[0][1])); }
        for (let y = Math.floor(py); y <= py + RY + 1; y++) for (let x = Math.floor(px - RX - 1); x <= px + RX + 1; x++) { const u = (x + 0.5 - px) / RX, v = (y + 0.5 - py) / RY, e = u * u + v * v; if (e <= 1 && e >= 0.55) sp(x, y, e > 0.8 ? ring[0] : ring[1]); }
      }
      if (moons) { disc(moons.x - 3, moons.y - 1, 3, 3, P('#e0e0f0')); sp(moons.x - 4, moons.y - 2, P('#ffffff')); disc(moons.x - 2, moons.y - 1, 2.4, 2.6, sky[0]); disc(moons.x + 4, moons.y + 2, 1.6, 1.6, P('#c0b0d8')); }
      const a1 = R() * 6; for (let x = 0; x < PW; x++) { const yr = 40 + Math.round(Math.abs(Math.sin(x * 0.09 + a1)) * 5 + Math.sin(x * 0.4) * 1); for (let y = yr; y < 50; y++) sp(x, y, y === yr ? reg[2] : reg[3]); }
      for (let y = 48; y < PH; y++) for (let x = 0; x < PW; x++) sp(x, y, y < 54 ? reg[2] : y < 64 ? reg[1] : reg[0]);
      for (let k = 0; k < 120; k++) { const x = Math.floor(R() * PW), y = 50 + Math.floor(R() * 30); sp(x, y, reg[y > 64 ? 1 : 3]); }
      const crat = (cx, cy, rx) => { const ry = rx * 0.32; disc(cx, cy, rx, ry, reg[3]); disc(cx + rx * 0.15, cy + ry * 0.2, rx * 0.8, ry * 0.7, reg[2]); for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x + 0.5 - cx) / rx; if (Math.abs(u) <= 1) sp(x, Math.round(cy + ry * Math.sqrt(1 - u * u)), reg[0]); } };
      for (let k = 0; k < 4; k++) crat(10 + R() * 122, 56 + R() * 20, 3 + R() * 4);
      if (crater) crat(crater.x, crater.y, 10);
      if (sat) { const s = spr(16, 7); sRect(s, 6, 1, 4, 5, 0); sRect(s, 0, 2, 5, 3, 1); sRect(s, 11, 2, 5, 3, 1); sLine(s, 8, 0, 8, 1, 0); stamp(s, sat.x - 8, sat.y - 3, [GOLD, RP(['#8ab8ff', '#3a5ab0', '#22307a', '#0e1440'])]); }
      if (mast) { for (let y = mast.y - 12; y < mast.y + 12; y++) { sp(mast.x - 1, y, METAL[2]); sp(mast.x + 1, y, METAL[2]); if (y % 3 === 0) sp(mast.x, y, METAL[1]); } sp(mast.x, mast.y - 13, P('#ff4a3a')); sp(mast.x, mast.y - 14, P('#ffb0a0')); }
      if (dish) { const s = spr(16, 16); for (let i = 0; i < 12; i++) { const u = i / 11 * Math.PI; sEll(s, 8 + Math.cos(u + 2.4) * 6, 6 + Math.sin(u + 2.4) * 4, 1.4, 1.4, 0); } sLine(s, 8, 7, 8, 14, 1, 2); sRect(s, 5, 14, 7, 2, 1); sLine(s, 8, 6, 5, 2, 1); stamp(s, dish.x - 8, dish.y - 8, [METAL, DARK]); }
      if (rocket) { const s = spr(14, 34); sRect(s, 4, 8, 6, 20, 0); for (let yy = 0; yy < 8; yy++) { const hw = yy * 0.4; sRect(s, Math.round(7 - hw), yy, Math.max(1, Math.round(hw * 2)), 1, 1); } sRect(s, 4, 12, 6, 2, 1); sRect(s, 4, 22, 6, 2, 1); sEll(s, 7, 17, 1.5, 1.5, 2); sLine(s, 3, 22, 1, 29, 1, 2); sLine(s, 10, 22, 12, 29, 1, 2); sRect(s, 0, 30, 14, 3, 3); stamp(s, rocket.x - 7, rocket.y - 17, [METAL, RED, GLASS, DARK]); for (let y = rocket.y - 12; y < rocket.y + 13; y++) if (y % 2 === 0) sp(rocket.x + 7, y, METAL[2]); }
      if (domes) { for (const [dx, rr] of [[-7, 7], [6, 9]]) { const s = spr(rr * 2 + 2, rr + 2); sEll(s, rr + 1, rr + 1, rr, rr, 0); sRect(s, 0, rr, rr * 2 + 2, 2, 1); for (let i = 0; i < 3; i++) sEll(s, rr - 3 + i * 3, rr - 1, 1.2, 1.6, 2); stamp(s, domes.x + dx - rr - 1, domes.y + 6 - rr - 2, [GLASS, METAL, RP(['#a8ff9a', '#4ac85a', '#2a7a3a', '#0a2a12'])]); } rect(domes.x - 1, domes.y + 3, 3, 2, METAL[1]); }
      if (lander) { const s = spr(16, 12); sRect(s, 4, 1, 8, 5, 0); sRect(s, 6, 0, 4, 1, 1); sLine(s, 4, 5, 1, 10, 1); sLine(s, 11, 5, 14, 10, 1); sLine(s, 6, 6, 5, 10, 1); sLine(s, 10, 6, 11, 10, 1); sRect(s, 0, 10, 3, 1, 1); sRect(s, 13, 10, 3, 1, 1); stamp(s, lander.x - 8, lander.y - 6, [GOLD, METAL]); }
      if (rover) { const s = spr(20, 10); sRect(s, 2, 3, 15, 3, 0); sRect(s, 6, 1, 4, 2, 1); sLine(s, 15, 3, 17, 0, 1); for (const wx of [4, 9.5, 15]) sEll(s, wx, 7.5, 2, 2, 2); stamp(s, rover.x - 10, rover.y - 5, [METAL, RED, DARK], R() < 0.5); }
      if (walker) {
        const s = spr(10, 12); sEll(s, 5, 4, 3.2, 3.2, 0); sEll(s, 5, 8, 3, 2.6, 0); sEll(s, 5.6, 3.8, 1.8, 1.4, 1); sRect(s, 3, 10, 2, 2, 0); sRect(s, 6, 10, 2, 2, 0); sRect(s, 1, 6, 1, 3, 2);
        const fl = R() < 0.5; stamp(s, walker.x + (fl ? -8 : 1), walker.y - 7, [METAL, GOLD, DARK], fl);
        for (let i = 0; i < 5; i++) { const fx = walker.x + (fl ? 3 + i * 2 : -2 - i * 2), fy = walker.y + 5 + (i % 2); if (fx >= 0) sp(fx, fy, reg[3]); }
      }
    } else if (ALBUM === 'The Flower Show') {
      bands(RP(DK ? ['#3a86d0', '#5aa0dc', '#82bce6', '#b4d8f0'] : ['#8ec4ea', '#a8d4f0', '#c4e2f4', '#e0f0f8']), 0, 48);
      const HEDGE = RP(DK ? ['#4e8a3a', '#2e6a2e'] : ['#6aa84e', '#447a3a']), LAWN = RP(DK ? ['#8cc24a', '#7ab040', '#5e9634'] : ['#9ad064', '#86c056', '#6aa448']);
      COVER = RP(['#e07aa8', '#b84a80', '#7a2a54']);
      // a clipped hedge along the back with a border of flowers, the lawn mown in stripes, the pond with its stone edge
      const a1 = R() * 6; for (let x = 0; x < PW; x++) { const yt = 38 + Math.round(1.5 * Math.sin(x * 0.3 + a1)); for (let y = yt; y < 50; y++) sp(x, y, y < yt + 2 ? HEDGE[0] : HEDGE[1]); }
      for (let y = 48; y < PH; y++) for (let x = 0; x < PW; x++) sp(x, y, y < 50 ? LAWN[2] : (Math.floor((x + (y - 48) * 0.6) / 9) % 2 ? LAWN[0] : LAWN[1]));
      const FLC = RP(['#ff6a8a', '#ffe060', '#c080ff', '#ffffff', '#ff9a40']); for (let k = 0; k < 60; k++) sp(Math.floor(R() * PW), 45 + Math.floor(R() * 4), FLC[k % 5]);
      disc(S0.lakeC, 55, S0.lakeRX, 5, P('#c0b8a8')); disc(S0.lakeC, 55, S0.lakeRX - 2, 3.6, P(DK ? '#3a8ad0' : '#6ab0e0')); for (let k = 0; k < 8; k++) rect(S0.lakeC - S0.lakeRX * 0.6 + R() * S0.lakeRX * 1.2, 53 + Math.floor(R() * 5), 3, 1, P('#d8f0fa'));
      const GRN = T4('#9ad860', '#4ea448', '#2a6a36', '#10301a');
      if ((q = pm(0))) { const s = spr(30, 50); for (let k = 0; k < 14; k++) { const an = k / 14 * Math.PI * 2; sEll(s, 15 + Math.cos(an) * 8.5, 12 + Math.sin(an) * 8.5, 3, 3, 0); } sEll(s, 15, 12, 6, 6, 1); sRect(s, 14, 18, 3, 32, 2); sEll(s, 9, 30, 6, 2.4, 2); sEll(s, 21, 38, 6, 2.4, 2); stamp(s, q.x - 15, q.y - 17, [T4('#fff27a', '#f8c824', '#d08a10', '#7a4a08'), T4('#dca06a', '#c08250', '#8e5a34', '#4a2410'), GRN]); }
      if ((q = pm(1))) { const c0 = P('#fff6c0'), c1 = P('#ffd84a'); for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4 + 0.2; for (let r = 7; r < 9.5; r += 0.5) sp(q.x + Math.cos(an) * r, q.y + Math.sin(an) * r, c1); } disc(q.x, q.y, 5.5, 5.5, c1); disc(q.x - 1, q.y - 1, 3.5, 3.5, c0); }
      if ((q = pm(2))) for (let k = 0; k < 2; k++) { const s = spr(9, 7); sEll(s, 2.5, 2.5, 2.5, 2.5, 0); sEll(s, 6.5, 2.5, 2.5, 2.5, 0); sEll(s, 3, 5.2, 1.8, 1.6, 0); sEll(s, 6, 5.2, 1.8, 1.6, 0); sRect(s, 4, 1, 1, 6, 1); stamp(s, q.x - 9 + k * 9, q.y - 6 + k * 5, [T4('#ffffff', '#f4f4ec', '#c8c8c0', '#5a5a60'), T4('#4a4a50', '#2a2a30', '#1a1a20', '#0a0a10')]); sp(q.x - 7 + k * 9, q.y - 5 + k * 5, P('#2a2a30')); sp(q.x - 2 + k * 9, q.y - 5 + k * 5, P('#2a2a30')); }
      if ((q = pm(3))) {
        for (const [dx, h] of [[-12, 19], [-9, 15], [11, 17]]) { for (let y = 56 - h; y < 57; y++) sp(q.x + dx, y, P('#3e7a32')); rect(q.x + dx - 1, 56 - h, 3, 5, P('#7a4a26')); sp(q.x + dx - 1, 56 - h, P('#a06a3a')); }
        for (const [dx, dy] of [[-5, 54], [5, 56], [-1, 58]]) { const s = spr(11, 5); sEll(s, 5.5, 2.5, 5.5, 2.5, 0); sSet(s, 5, 2, -1); sSet(s, 6, 1, -1); stamp(s, q.x + dx - 5, dy - 2, [GRN]); }
        const s = spr(7, 6); sEll(s, 3.5, 2.5, 3, 2.5, 0); sEll(s, 3.5, 4, 3.5, 1.6, 1); stamp(s, q.x + 3, 50, [T4('#ffd0e8', '#f080b8', '#b04a80', '#5a1a3a'), T4('#ffffff', '#fff4c0', '#e0c060', '#6a5020')]);
        const f = spr(8, 6); sEll(f, 4, 3.5, 3.5, 2.2, 0); sEll(f, 2, 1.5, 1.3, 1.3, 0); sEll(f, 6, 1.5, 1.3, 1.3, 0); stamp(f, q.x - 8, 50, [T4('#b8f07a', '#6ac040', '#3a8a2a', '#14401a')]); sp(q.x - 6, 51, P('#1a1a1a')); sp(q.x - 2, 51, P('#1a1a1a'));
      }
      if ((q = pm(4))) { rect(q.x - 11, q.y + 5, 22, 3, P('#6a4a30')); rect(q.x - 11, q.y + 5, 22, 1, P('#8a6440')); const TC = [T4('#ff9a9a', '#e83a3a', '#a01e2a', '#4a0a10'), T4('#fff09a', '#f8c830', '#c08a10', '#4a3008'), T4('#ffd0f0', '#f070c0', '#b03a88', '#4a1038')]; for (let k = 0; k < 5; k++) { const x = Math.round(q.x - 9 + k * 4.5); for (let y = q.y - 3; y < q.y + 5; y++) sp(x, y, P('#3a8a3a')); sp(x + 1, q.y + 1, P('#5aaa4a')); sp(x - 1, q.y + 2, P('#5aaa4a')); const s = spr(5, 6); sEll(s, 2.5, 3, 2.5, 3, 0); sSet(s, 2, 0, -1); sSet(s, 0, 0, 0); sSet(s, 4, 0, 0); stamp(s, x - 2, q.y - 8 + (k % 2) * 2, [TC[k % 3]]); } }
      if ((q = pm(5))) { const s = spr(22, 14); sEll(s, 11, 8, 10, 6, 0); for (const [x, y] of [[5, 6], [10, 4], [15, 5], [8, 9], [14, 10], [18, 8], [4, 10]]) sEll(s, x, y, 2, 1.8, 1); stamp(s, q.x - 11, q.y - 5, [T4('#7ac85a', '#3a8a3a', '#22602a', '#0e3014'), T4('#ff8a9a', '#e0283a', '#a0101e', '#4a0410')]); disc(q.x + 7, q.y - 6, 3, 3, P('#3a5ae0')); disc(q.x + 7, q.y - 6, 1.5, 1.5, P('#f0c040')); rect(q.x + 6, q.y - 3, 1, 4, P('#3a5ae0')); rect(q.x + 8, q.y - 3, 1, 4, P('#2a40a8')); }
      if ((q = pm(6))) { const s = spr(14, 12); for (let k = 0; k < 4; k++) sEll(s, 7, 3 + k * 2.4, 3.4 + k * 1.1, 1.8, k % 2); sRect(s, 5, 9, 4, 3, 2); stamp(s, q.x - 7, q.y - 6, [T4('#ffe8a0', '#e0b860', '#a87a30', '#4a3010'), T4('#f0d088', '#c89a48', '#906424', '#4a3010'), T4('#3a2a1a', '#2a1a10', '#1a1008', '#0a0804')]); for (const [dx, dy] of [[-8, -5], [7, -3]]) { sp(q.x + dx, q.y + dy, P('#f8c830')); sp(q.x + dx + 1, q.y + dy, P('#1a1a1a')); sp(q.x + dx, q.y + dy - 1, P('#ffffff')); } }
      if ((q = pm(7))) { const s = spr(22, 12); sRect(s, 5, 4, 10, 7, 0); sEll(s, 10, 4, 5, 1.2, 0); sLine(s, 14, 8, 19, 2, 0, 2); sEll(s, 20, 2, 1.8, 1.8, 1); for (let a = 0; a <= 12; a++) { const an = Math.PI + a / 12 * Math.PI; sSet(s, 10 + Math.cos(an) * 4.5, 3 + Math.sin(an) * 3, 0); } sLine(s, 4, 5, 1, 8, 0); sLine(s, 1, 8, 4, 10, 0); stamp(s, q.x - 11, q.y - 6, [T4('#a8e0b0', '#4aa86a', '#2a7044', '#10301e'), T4('#e0e0e8', '#a0a0b0', '#6a6a7a', '#2a2a34')]); }
      if ((q = pm(8))) { const s = spr(18, 26); for (const [x0, top] of [[6, 1], [12, 5]]) { sRect(s, x0, top, 1, 24 - top, 0); for (let y = top + 1; y < 19; y += 2.4) { sEll(s, x0 - 1.5, y, 1.8, 1.3, 1); sEll(s, x0 + 2, y + 1.2, 1.8, 1.3, 1); } } sEll(s, 5, 23, 5, 2.2, 0); sEll(s, 13, 23.5, 5, 2, 0); stamp(s, q.x - 9, q.y - 12, [GRN, T4('#f4c0f0', '#d070d0', '#9a3a9a', '#401a44')]); }
      if ((q = pm(9))) { const s = spr(16, 11); sEll(s, 8, 9, 7.5, 1.6, 1); sEll(s, 7, 5, 4.6, 4.6, 0); sLine(s, 13, 8, 15, 3, 1); sLine(s, 12, 8, 13, 3, 1); stamp(s, q.x - 8, q.y - 5, [T4('#f0c890', '#c8884a', '#8a5428', '#3a200c'), T4('#d8d8b8', '#a8a888', '#78785e', '#30302a')]); for (let a = 0; a < 14; a++) { const r = 0.6 + a * 0.22, an = a * 0.75; sp(q.x - 1 + Math.cos(an) * r, q.y + Math.sin(an) * r, P('#6a3a18')); } }
      if ((q = pm(10))) { const s = spr(14, 10); sEll(s, 4.5, 2.5, 3, 2.2, 1); sEll(s, 9, 2.5, 3, 2.2, 1); sEll(s, 7, 6.5, 5.5, 3.2, 0); pat(s, 0, 2, x => x === 5 || x === 6 || x === 9 || x === 10); stamp(s, q.x - 7, q.y - 5, [T4('#fff27a', '#f8c824', '#c08a10', '#3a2a08'), T4('#ffffff', '#e8f4ff', '#b0c8e0', '#5a6a80'), T4('#3a3a3a', '#1e1e1e', '#101010', '#000000')]); sp(q.x + 4, q.y + 1, P('#ffffff')); }
    } else if (ALBUM === 'Safari Plains') {
      bands(RP(DK ? ['#4a3a6a', '#9a4a6a', '#e06a4a', '#f8a050'] : ['#7ab0d8', '#a0c8e4', '#d0e0e0', '#f0e8c8']), 0, 46);
      const FAR = RP(DK ? ['#8a4a5a', '#6a3a50'] : ['#b8b8a0', '#9aa088']), SAV = RP(DK ? ['#c88a4a', '#a86a3a', '#8a5030'] : ['#e8c870', '#d4b05a', '#b8924a']);
      COVER = RP(['#d8a050', '#a8742e', '#6a4818']);
      const a1 = R() * 6; for (let x = 0; x < PW; x++) { const yr = 40 + Math.round(2 * Math.sin(x * 0.05 + a1) + Math.sin(x * 0.23)); for (let y = yr; y < 50; y++) sp(x, y, y === yr ? FAR[0] : FAR[1]); }
      for (let y = 46; y < PH; y++) for (let x = 0; x < PW; x++) sp(x, y, y < 52 ? SAV[0] : y < 66 ? SAV[1] : SAV[2]);
      for (let k = 0; k < 70; k++) { const x = Math.floor(R() * PW), y = 48 + Math.floor(R() * 32); sp(x, y, SAV[2]); sp(x - 1, y - 1, SAV[0]); sp(x + 1, y - 1, SAV[2]); }
      const ac = Math.floor(10 + R() * 120); for (let y = 38; y < 47; y++) sp(ac, y, P('#4a3420')); for (let x = -7; x <= 7; x++) { sp(ac + x, 37, P(DK ? '#3a2a30' : '#5a7a3a')); if (Math.abs(x) < 5) sp(ac + x, 36, P(DK ? '#3a2a30' : '#6a8a44')); }
      const WAT = P(DK ? '#c8708a' : '#6a9ab0'), WL = P(DK ? '#f8c0a0' : '#c8e8f0');
      disc(S0.lakeC, 55, S0.lakeRX, 4.5, P('#8a6a4a')); disc(S0.lakeC, 55, S0.lakeRX - 2, 3.5, WAT); for (let k = 0; k < 6; k++) rect(S0.lakeC - S0.lakeRX * 0.6 + R() * S0.lakeRX * 1.2, 53 + Math.floor(R() * 4), 3, 1, WL);
      if ((q = pm(0))) { const s = spr(30, 46), BR = [[3, 8], [9, 4], [15, 2], [21, 4], [27, 8], [6, 14], [24, 14]]; sEll(s, 15, 36, 6.5, 10, 0); sRect(s, 10, 18, 10, 20, 0); sEll(s, 15, 44, 8, 2.5, 0); for (const [x1, y1] of BR) sLine(s, 15, 19, x1, y1 + 2, 0, 2); for (const [x1, y1] of BR) sEll(s, x1, y1, 3.4, 2.3, 1); stamp(s, q.x - 15, q.y - 18, [T4('#d8b8a0', '#a8846a', '#7a5a48', '#3a2820'), T4('#9ac860', '#5a9a3a', '#3a6a2a', '#14301a')]); }
      if ((q = pm(1))) { const top = q.y - 8; for (let y = top; y <= 42; y++) { const hw = (y - top) * 0.75; for (let x = Math.floor(q.x - hw); x <= q.x + hw; x++) { const u = (x - q.x) / Math.max(1, hw); sp(x, y, y < top + 5 + Math.round(Math.sin(x * 1.7)) ? (u < 0 ? P('#ffffff') : P('#d8e0f0')) : u < -0.15 ? FAR[0] : FAR[1]); } } }
      if ((q = pm(2))) for (let k = 0; k < 3; k++) { const s = spr(11, 5); sLine(s, 0, 1, 4, 3, 0); sLine(s, 10, 1, 6, 3, 0); sLine(s, 0, 0, 0, 2, 0); sLine(s, 10, 0, 10, 2, 0); sEll(s, 5, 3, 1.6, 1.2, 0); sSet(s, 5, 1, 1); stamp(s, q.x - 9 + k * 6 - (k === 1 ? 1 : 0), q.y - 6 + (k === 1 ? 6 : k), [T4('#6a5a50', '#3a302a', '#241c18', '#100c0a'), T4('#f0c0b0', '#d89a8a', '#a06a60', '#3a2420')]); }
      if ((q = pm(3))) { const s = spr(28, 14); sEll(s, 16, 9, 11, 5, 0); sEll(s, 6, 8, 6, 4.5, 0); sEll(s, 4, 3.5, 1.4, 1.6, 0); sEll(s, 9, 3.5, 1.4, 1.6, 0); sEll(s, 2.5, 10, 2.5, 2, 1); stamp(s, q.x - 14, 43, [T4('#c8a8c0', '#8a7090', '#5a4a68', '#241c30'), T4('#f0b8c0', '#d08a98', '#9a5a6a', '#3a1c24')]); sp(q.x - 10, 48, P('#1a1a1a')); sp(q.x - 6, 48, P('#1a1a1a')); for (let y = 52; y < 58; y++) for (let x = q.x - 14; x < q.x + 14; x++) sp(x, y, y === 52 || (x + y) % 6 === 0 ? WL : WAT); sp(q.x + 6, 42, P('#3a2a20')); sp(q.x + 7, 42, P('#f0c040')); sp(q.x + 6, 41, P('#3a2a20')); }
      if ((q = pm(4))) { const s = spr(24, 16); sEll(s, 14, 8, 8, 4.2, 0); sRect(s, 8, 10, 2, 6, 0); sRect(s, 12, 11, 2, 5, 0); sRect(s, 17, 11, 2, 5, 0); sRect(s, 20, 10, 2, 6, 0); sLine(s, 22, 6, 23, 1, 0); sEll(s, 23, 1.5, 1, 1.4, 1); sEll(s, 6, 6, 5.5, 5.5, 1); sEll(s, 5, 7, 3, 3, 0); stamp(s, q.x - 12, q.y - 7, [T4('#ffd890', '#e0a850', '#a87430', '#4a2c10'), T4('#d88a40', '#a85e28', '#6a3414', '#2a1408')]); sp(q.x - 8, q.y - 1, P('#1a1a1a')); sp(q.x - 9, q.y + 1, P('#3a1a10')); }
      if ((q = pm(5))) { const s = spr(22, 17); sEll(s, 11, 7, 7, 3.6, 0); for (const x of [5, 8, 14, 16]) sRect(s, x, 9, 2, 7, 0); sLine(s, 17, 6, 19, 1, 0, 3); sEll(s, 20, 2, 2.4, 1.6, 0); sLine(s, 4, 6, 2, 9, 0); pat(s, 0, 1, (x, y) => (x + Math.floor(y / 3)) % 3 === 0 && x < 19); stamp(s, q.x - 11, q.y - 8, [T4('#ffffff', '#f0f0f0', '#c8c8d0', '#202028'), T4('#4a4a52', '#26262e', '#141418', '#000000')]); }
      if ((q = pm(6))) { const s = spr(18, 11); sEll(s, 8, 7, 7, 5.5, 0); for (let y = 8; y < 11; y++) for (let x = 0; x < 18; x++) if (sGet(s, x, y) === 0) sSet(s, x, y, -1); sRect(s, 3, 8, 2, 3, 1); sRect(s, 11, 8, 2, 3, 1); sEll(s, 15.5, 7, 2, 1.6, 1); pat(s, 0, 2, (x, y) => (x * 2 + y * 3) % 7 === 0); stamp(s, q.x - 9, q.y - 5, [T4('#c8b86a', '#8a8040', '#5a5428', '#24200c'), T4('#c8c0a0', '#968e70', '#646048', '#28261a'), T4('#6a6030', '#4a4420', '#302c14', '#141208')]); sp(q.x + 7, q.y + 1, P('#1a1a1a')); }
      if ((q = pm(7))) { const s = spr(22, 16); sEll(s, 11, 14, 10, 2.5, 0); for (const [x, h, w] of [[11, 14, 3.2], [6, 9, 2.6], [16, 10, 2.6], [8.5, 11, 2]]) for (let y = 14 - h; y < 15; y++) sEll(s, x, y, w * (0.45 + (y - (14 - h)) / h * 0.8), 1, 0); stamp(s, q.x - 11, q.y - 9, [T4('#f0b080', '#c07a50', '#8a4a30', '#3a1c10')]); }
      if ((q = pm(8))) { const s = spr(18, 26); sEll(s, 8, 16, 5.5, 3.2, 0); for (const x of [4, 6, 10, 12]) sRect(s, x, 18, 1, 8, 0); sLine(s, 11, 15, 14, 4, 0, 3); sEll(s, 15, 3, 2.6, 1.6, 0); sSet(s, 14, 0, 2); sSet(s, 16, 0, 2); sLine(s, 3, 15, 1, 19, 0); pat(s, 0, 1, (x, y) => ((x * 3 + y * 5) % 9) < 3); stamp(s, q.x - 9, q.y - 13, [T4('#ffe8b0', '#f8c870', '#c89040', '#4a2c10'), T4('#d08a40', '#a8642a', '#7a4418', '#4a2c10'), T4('#6a3a1a', '#4a2410', '#2a1408', '#100804')]); sp(q.x + 6, q.y - 10, P('#1a1a1a')); }
      if ((q = pm(9))) for (let k = 0; k < 2; k++) { const s = spr(6, 12); sEll(s, 3, 7, 2.2, 4, 0); sEll(s, 3, 2.5, 1.8, 2, 0); sRect(s, 1, 10, 4, 2, 0); stamp(s, q.x - 7 + k * 7, q.y - 6 + k, [T4('#f8e0b0', '#d0b078', '#907450', '#3a2c18')]); sp(q.x - 5 + k * 7, q.y - 4 + k, P('#1a1a1a')); }
      if ((q = pm(10))) { const s = spr(16, 8); sEll(s, 8, 4, 4, 2.2, 0); sEll(s, 4, 3.5, 2.2, 2, 1); sEll(s, 9, 2.5, 3.5, 1.4, 2); sLine(s, 12, 4, 15, 5, 0); sLine(s, 2, 3, 0, 4, 3); stamp(s, q.x - 8, q.y - 4, [T4('#a8f07a', '#4ac04a', '#2a8a3a', '#0e3014'), T4('#fff4a0', '#f8d040', '#c09a20', '#4a3008'), T4('#a0e0ff', '#3aa0e0', '#2268a8', '#0e2a48'), [P('#3a3a3a'), P('#1a1a1a'), P('#101010'), 0]]); sp(q.x - 4, q.y - 1, P('#1a1a1a')); }
    } else if (ALBUM === 'Dogs in the Park') {
      bands(RP(DK ? ['#5a6aa8', '#8a8ab8', '#d8a888', '#f4c890'] : ['#4a9ae0', '#6ab0e8', '#94c8f0', '#c4e0f6']), 0, 46);
      const TREE = DK ? RP(['#f0a040', '#d06a2a', '#a04a20']) : RP(['#6ab84a', '#4a9a3a', '#2e7a30']), GR = RP(DK ? ['#a8b850', '#8aa040', '#6a8030'] : ['#86d05a', '#6ab84a', '#52a03e']);
      COVER = RP(['#4aa070', '#2e7a52', '#1a4a32']);
      for (let k = 0; k < 16; k++) { const x = k * 10 + R() * 6 - 3, y = 40 + R() * 3, r = 5 + R() * 3; for (let yy = Math.floor(y - r); yy < 50; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) { const u = xx + 0.5 - x, v = yy + 0.5 - y; if (u * u + v * v <= r * r || (yy > y && Math.abs(u) < 1)) sp(xx, yy, Math.abs(u) < 1 && yy > y ? P('#5a3a2a') : u + v < -r * 0.5 ? TREE[0] : v > r * 0.4 ? TREE[2] : TREE[1]); } }
      for (let y = 48; y < PH; y++) for (let x = 0; x < PW; x++) sp(x, y, y < 52 ? GR[0] : y < 64 ? GR[1] : GR[2]);
      const pth = R() * 60 + 40; for (let y = 48; y < PH; y++) { const cx = pth + Math.sin(y * 0.15) * 10, w = 2 + (y - 48) * 0.35; for (let x = Math.floor(cx - w); x <= cx + w; x++) sp(x, y, P(Math.abs(x - cx) > w - 1 ? '#c8b088' : '#e8d4a8')); }
      if (DK) for (let k = 0; k < 40; k++) sp(Math.floor(R() * PW), 50 + Math.floor(R() * 30), RP(['#f0a040', '#d06a2a', '#e8c040'])[k % 3]);
      const WAT = P(DK ? '#6a8ab8' : '#5aa8e0'), WL = P('#d8f0fa');
      disc(S0.lakeC, 55, S0.lakeRX, 5, P('#a8a090')); disc(S0.lakeC, 55, S0.lakeRX - 2, 3.6, WAT); for (let k = 0; k < 6; k++) rect(S0.lakeC - S0.lakeRX * 0.6 + R() * S0.lakeRX * 1.2, 53 + Math.floor(R() * 4), 3, 1, WL);
      if ((q = pm(0))) { const s = spr(30, 44); for (let y = 2; y < 14; y++) { const hw = 2 + (y - 2) * 1.15; for (let x = Math.round(15 - hw); x <= 15 + hw; x++) sSet(s, x, y, 0); } sRect(s, 14, 0, 2, 2, 2); sRect(s, 1, 14, 28, 2, 1); for (const x of [3, 9, 20, 26]) sRect(s, x, 16, 2, 20, 1); sRect(s, 2, 28, 26, 1, 1); for (let x = 3; x < 28; x += 2) sSet(s, x, 29, 1); sRect(s, 0, 36, 30, 6, 2); pat(s, 0, 3, x => Math.floor(x / 3) % 2 === 0); stamp(s, q.x - 15, q.y - 18, [T4('#ff9a8a', '#e0483a', '#a02a20', '#401008'), T4('#ffffff', '#f0ece0', '#c0b8a8', '#4a443a'), T4('#a8d8a0', '#4a9a5a', '#2a6a3a', '#10301a'), T4('#ffffff', '#f4f0e8', '#d0c8b8', '#401008')]); rect(q.x - 2, q.y - 22, 1, 4, P('#3a3a3a')); rect(q.x - 1, q.y - 22, 4, 2, P('#e0483a')); }
      if ((q = pm(1))) { const s = spr(12, 14); sEll(s, 6, 5.5, 5, 5.5, 0); sRect(s, 5, 11, 2, 2, 0); stamp(s, q.x - 6, q.y - 9, [T4('#ffa090', '#e8403a', '#a82424', '#4a0a0a')]); sp(q.x - 3, q.y - 6, P('#ffffff')); for (let y = 0; y < 8; y++) sp(q.x + Math.round(Math.sin(y * 0.9) * 1.5), q.y + 4 + y, P('#5a5a5a')); }
      if ((q = pm(2))) for (let k = 0; k < 3; k++) { const s = spr(9, 6); sLine(s, 0, 0, 3, 3, 0); sLine(s, 8, 0, 5, 3, 0); sEll(s, 4.5, 3.5, 2.5, 1.5, 0); sSet(s, 4, 2, 1); stamp(s, q.x - 9 + k * 6, q.y - 6 + [0, 6, 2][k], [T4('#e0e4ec', '#a8acbc', '#787c90', '#2a2c38'), T4('#a8e0c0', '#5aa890', '#3a7868', '#1a3830')]); }
      if ((q = pm(3))) { const s = spr(26, 12); sEll(s, 15, 8, 9, 3.5, 0); sEll(s, 5, 5, 4, 3.6, 0); sEll(s, 2, 6.5, 2.2, 1.6, 0); sEll(s, 6, 3, 1.6, 3, 1); sLine(s, 0, 4, 10, 6, 2, 2); stamp(s, q.x - 13, 45, [T4('#ffe8a0', '#f0c060', '#c08a30', '#4a3010'), T4('#e8b060', '#c08a40', '#8a5a20', '#4a3010'), T4('#c89a68', '#9a6a40', '#6a4424', '#2a1a0a')]); sp(q.x - 9, 49, P('#1a1a1a')); sp(q.x - 12, 51, P('#1a1a1a')); for (let y = 53; y < 58; y++) for (let x = q.x - 13; x < q.x + 13; x++) sp(x, y, y === 53 || (x * 2 + y) % 7 === 0 ? WL : WAT); for (const dx of [-11, 11]) rect(q.x + dx - 2, 54, 4, 1, WL); }
      const dogS = (bw, bh, hx, sp2) => { const s = spr(bw + 6, bh + 9); sEll(s, bw / 2 + 2, 5 + bh / 2, bw / 2, bh / 2, 0); for (const x of [3, 6, bw - 2, bw + 1]) sRect(s, x, 5 + bh - 2, 2, 6, 0); sEll(s, hx, 4, 3.2, 3, 0); sEll(s, hx - 3, 5, 2, 1.4, 0); sEll(s, hx + 1, 2.5, 1.4, 2.6, 1); sLine(s, bw + 3, 6, bw + 5, 2, sp2, 2); return s; };
      if ((q = pm(4))) { const s = dogS(16, 7, 4, 0); pat(s, 0, 1, (x, y) => x > 7 && x < 15 || y > 12); stamp(s, q.x - 11, q.y - 8, [T4('#ffffff', '#ecece8', '#c0c0bc', '#202024'), T4('#4a4a52', '#2a2a30', '#18181c', '#000000')]); sp(q.x - 9, q.y - 5, P('#1a1a1a')); }
      if ((q = pm(5))) { const s = dogS(14, 6, 4, 0); pat(s, 0, 1, (x, y) => (x * 7 + y * 11) % 13 === 0); sRect(s, 5, 6, 3, 1, 2); stamp(s, q.x - 10, q.y - 8, [T4('#ffffff', '#f4f4f0', '#c8c8c4', '#202024'), T4('#3a3a40', '#202024', '#101014', '#000000'), T4('#ff7a6a', '#e0302a', '#a01818', '#400808')]); sp(q.x - 7, q.y - 5, P('#1a1a1a')); }
      if ((q = pm(6))) { const s = spr(18, 11); sEll(s, 9, 7, 7.5, 3.4, 0); sEll(s, 9, 5, 6, 1.5, 1); sRect(s, 5, 1, 9, 2, 2); sEll(s, 5, 1, 1.4, 1.4, 2); sEll(s, 5, 3, 1.4, 1.4, 2); sEll(s, 14, 1, 1.4, 1.4, 2); sEll(s, 14, 3, 1.4, 1.4, 2); stamp(s, q.x - 9, q.y - 4, [T4('#ff9a8a', '#e0483a', '#a02a20', '#401008'), T4('#a87a50', '#7a5030', '#5a3420', '#2a1408'), T4('#ffffff', '#f4ece0', '#c8bca8', '#4a4030')]); }
      if ((q = pm(7))) { const s = spr(22, 12); for (const y of [1, 3, 6]) sRect(s, 1, y, 20, 2, 0); sRect(s, 2, 8, 2, 4, 1); sRect(s, 18, 8, 2, 4, 1); sRect(s, 2, 0, 1, 8, 1); sRect(s, 19, 0, 1, 8, 1); stamp(s, q.x - 11, q.y - 6, [T4('#9ae0a0', '#3a9a5a', '#226a3a', '#0e301a'), T4('#5a5a64', '#3a3a44', '#24242c', '#0a0a10')]); }
      if ((q = pm(8))) { const s = spr(10, 26); sRect(s, 4, 6, 2, 19, 0); sRect(s, 2, 24, 6, 2, 0); sRect(s, 1, 5, 8, 1, 0); sRect(s, 2, 1, 6, 4, 1); sRect(s, 3, 0, 4, 1, 0); stamp(s, q.x - 5, q.y - 13, [T4('#5a6a6a', '#3a4444', '#24302e', '#0a1010'), T4('#fffae0', '#ffe890', '#e0b850', '#4a3a10')]); }
      if ((q = pm(9))) { const s = spr(16, 9); sEll(s, 8.5, 4.5, 5.5, 2.2, 0); for (const x of [4, 12]) sRect(s, x, 6, 2, 3, 0); sEll(s, 2.6, 3.5, 2.4, 2, 0); sEll(s, 1, 4.5, 1.4, 1, 0); sEll(s, 3.5, 4, 1, 2, 1); sLine(s, 14, 4, 15, 2, 0); stamp(s, q.x - 8, q.y - 4, [T4('#d88a50', '#a85e30', '#7a3e1c', '#2a1408'), T4('#a86a3a', '#7a4824', '#5a3014', '#2a1408')]); sp(q.x - 6, q.y - 2, P('#1a1a1a')); }
      if ((q = pm(10))) { const s = spr(12, 6); sEll(s, 6, 3, 5.6, 2.2, 0); sEll(s, 6, 2.5, 3, 1, 1); stamp(s, q.x - 4, q.y - 3, [T4('#ffd080', '#f8901a', '#b85a10', '#4a2008'), T4('#ffe8b0', '#ffc060', '#d08a30', '#4a2008')]); for (const [dy, l] of [[-1, 4], [1, 6], [3, 3]]) rect(q.x - 6 - l, q.y + dy, l, 1, P('#ffffff')); }
    } else if (ALBUM === 'Under the Sea') {
      bands(RP(DK ? ['#081a44', '#0c2454', '#102e64', '#143874', '#184284'] : ['#7adcea', '#52c4e0', '#36acd4', '#2694c4', '#1a7cb2']), 0, 56);
      forR(0, 44, (x, y, i) => { if (((x + y * 0.45) % 26) < 3) SC[i] = mix(SC[i], P('#ffffff'), 0.14 * (1 - y / 44)); });
      const REEF = RP(DK ? ['#1e3a6a', '#16305a'] : ['#2a84a8', '#226e94']), SAND = RP(DK ? ['#8a8070', '#6a6258', '#504a44'] : ['#f0dca0', '#dcc488', '#c4aa70']);
      COVER = RP(['#3ab0c8', '#1e8098', '#0e4a5a']);
      const a1 = R() * 6; for (let x = 0; x < PW; x++) { const yr = 46 + Math.round(3 * Math.abs(Math.sin(x * 0.07 + a1)) + Math.sin(x * 0.3)); for (let y = yr; y < 58; y++) sp(x, y, y === yr ? REEF[0] : REEF[1]); }
      const a2 = R() * 6; for (let x = 0; x < PW; x++) { const yt = 55 + Math.round(1.5 * Math.sin(x * 0.12 + a2)); for (let y = yt; y < PH; y++) sp(x, y, y < yt + 2 ? SAND[0] : y < 68 ? SAND[1] : SAND[2]); }
      for (let k = 0; k < 40; k++) { const x = Math.floor(R() * PW), y = 58 + Math.floor(R() * 22); sp(x, y, SAND[2]); }
      for (let k = 0; k < 7; k++) { const x = Math.floor(R() * PW), h = 6 + Math.floor(R() * 10); for (let i = 0; i < h; i++) sp(x + Math.round(Math.sin(i * 0.7 + k) * 1.2), 60 - i + Math.floor(R() * 2), P(DK ? '#2a6a5a' : '#3aa060')); }
      for (let k = 0; k < 14; k++) { const x = Math.floor(R() * PW), y = Math.floor(R() * 50); sp(x, y, P('#d8f4ff')); if (k % 3 === 0) { sp(x + 1, y - 2, P('#b8e4f4')); } }
      if ((q = pm(0))) { const s = spr(38, 18); sEll(s, 21, 8, 15, 6.5, 0); sEll(s, 8, 9, 6, 3.4, 0); sLine(s, 3, 9, 0, 4, 0, 2); sLine(s, 3, 9, 0, 14, 0, 2); sEll(s, 22, 12, 12, 2.6, 1); pat(s, 1, 2, (x, y) => y % 2 === 0 && x > 14); sEll(s, 22, 15, 3.5, 1.6, 0); stamp(s, q.x - 19, q.y - 9, [T4('#9ab8e0', '#5a7ab0', '#3a5488', '#14203a'), T4('#e0e8f4', '#c0cce0', '#9aa8c0', '#3a4458'), T4('#b0bcd0', '#8a98b0', '#6a7890', '#3a4458')], q.x < 71); const ex = q.x < 71 ? q.x - 12 : q.x + 12; for (let k = 0; k < 4; k++) sp(q.x + (q.x < 71 ? -14 : 14) + (k % 2), q.y - 11 - k, P('#e0f4ff')); }
      if ((q = pm(1))) { const s = spr(24, 26), base = 25; sEll(s, 12, 23, 7, 3, 1); for (const [x1, y1, x2, y2] of [[12, base, 12, 10], [12, 16, 6, 6], [12, 13, 18, 3], [6, 6, 3, 1], [6, 8, 9, 2], [18, 3, 21, 0], [12, 10, 13, 1], [12, 18, 20, 12], [20, 12, 22, 6]]) sLine(s, x1, y1, x2, y2, 0, 3); stamp(s, q.x - 12, q.y - 12, [T4('#ffb0c0', '#f06a8a', '#b03a5a', '#4a1424'), T4('#ffd890', '#f0a040', '#b06a20', '#4a2808')]); }
      if ((q = pm(2))) { const s = spr(16, 24); sEll(s, 8, 6, 6.5, 5, 0); for (let y = 7; y < 12; y++) for (let x = 0; x < 16; x++) if (sGet(s, x, y) === 0) sSet(s, x, y, -1); for (const x0 of [3, 6, 9, 12]) for (let y = 7; y < 23; y++) sSet(s, x0 + Math.round(Math.sin(y * 0.6 + x0) * 1.2), y, 1); stamp(s, q.x - 8, q.y - 12, [T4('#ffd8f0', '#f8a0d8', '#c868a8', '#5a2048'), T4('#ffe8f8', '#f0b0e0', '#c880b8', 0)]); }
      if ((q = pm(3))) { const s = spr(16, 22); sEll(s, 7, 4, 2.8, 2.4, 0); sLine(s, 9, 4, 13, 5, 0, 2); sSet(s, 6, 1, 1); sSet(s, 7, 0, 1); for (let i = 0; i <= 10; i++) { const u = i / 10; sEll(s, 6 + Math.sin(u * 2.2) * 3, 6 + u * 10, 2.6 - u * 0.8, 1.6, 0); } for (let i = 0; i <= 10; i++) { const an = i / 10 * Math.PI * 1.4; sSet(s, 9 + Math.cos(an) * 2.5 - 2, 18 + Math.sin(an) * 2.5, 0); } sEll(s, 4, 9, 1.4, 2.4, 1); stamp(s, q.x - 8, q.y - 11, [T4('#fff0a0', '#f8b830', '#c07a18', '#4a2808'), T4('#ffd0a0', '#f88a40', '#b85a20', '#4a2008')]); sp(q.x - 1, q.y - 7, P('#1a1a1a')); }
      if ((q = pm(4))) { const s = spr(14, 20); sEll(s, 7, 6, 3.6, 6, 0); sLine(s, 3, 1, 7, -1, 0, 2); sLine(s, 11, 1, 7, -1, 0, 2); for (const x0 of [4, 6, 8, 10]) sLine(s, x0, 11, x0 + (x0 - 7) * 0.8, 19, 1); stamp(s, q.x - 7, q.y - 9, [T4('#ffb0a0', '#e8604a', '#a83a2a', '#401008'), T4('#ffc8b8', '#f08070', '#b05040', '#401008')]); sp(q.x - 2, q.y + 1, P('#ffffff')); sp(q.x + 2, q.y + 1, P('#ffffff')); sp(q.x - 2, q.y + 2, P('#1a1a1a')); sp(q.x + 2, q.y + 2, P('#1a1a1a')); }
      if ((q = pm(5))) { const s = spr(22, 12); sEll(s, 10, 6, 8, 2.8, 0); sRect(s, 18, 2, 2, 8, 0); sLine(s, 10, 3, 12, 0, 0, 2); sLine(s, 2, 6, 0, 2, 0, 2); sLine(s, 2, 6, 0, 10, 0, 2); sEll(s, 10, 7.5, 6, 1.2, 1); stamp(s, q.x - 11, q.y - 6, [T4('#c8d0dc', '#8a96a8', '#5a6478', '#1e2430'), T4('#f0f4f8', '#d8e0e8', '#a8b4c4', '#1e2430')], q.x > 71); }
      if ((q = pm(6))) { const FC = [T4('#ffffff', '#d8e4f0', '#98a8c0', '#2a3448'), T4('#fff4a0', '#f8d040', '#c09a20', '#4a3008')]; for (let k = 0; k < 7; k++) { const s = spr(6, 4); sEll(s, 2.5, 2, 2.4, 1.5, 0); sSet(s, 5, 1, 0); sSet(s, 5, 3, 0); sSet(s, 5, 2, 0); const fx = q.x - 10 + (k % 4) * 6 + (k > 3 ? 3 : 0), fy = q.y - 6 + Math.floor(k / 4) * 6 + (k % 2) * 2; stamp(s, fx, fy, [FC[k % 3 === 0 ? 1 : 0]], q.x > 71); sp(fx + (q.x > 71 ? 4 : 1), fy + 1, P('#1a1a1a')); } }
      if ((q = pm(7))) { const s = spr(24, 16); for (let y = 8; y < 15; y++) { const hw = 11 - (y - 8) * 0.6; for (let x = Math.round(12 - hw); x <= 12 + hw; x++) sSet(s, x, y + Math.round((x - 12) * 0.15), 0); } sLine(s, 10, 9, 6, 0, 1, 2); sLine(s, 7, 3, 3, 4, 1); for (const x of [6, 11, 16]) sEll(s, x, 11.5, 1, 1, 2); stamp(s, q.x - 12, q.y - 8, [T4('#c89a68', '#8a6440', '#5a3e24', '#24180c'), T4('#a8845a', '#7a5a3a', '#4a3420', '#24180c'), T4('#203040', '#102030', '#081018', 0)]); for (let k = 0; k < 4; k++) sp(q.x - 4 + k * 3, q.y + 6 - (k % 2), P(DK ? '#2a6a5a' : '#3aa060')); }
      if ((q = pm(8))) { const s = spr(20, 12); sEll(s, 10, 6, 5, 3.4, 0); for (const sx of [-1, 1]) { sLine(s, 10 + sx * 4, 5, 10 + sx * 7, 2, 0, 2); sEll(s, 10 + sx * 8, 2, 1.8, 1.6, 0); for (let k = 0; k < 3; k++) sLine(s, 10 + sx * 4, 7 + k, 10 + sx * 8, 9 + k * 1.2, 0); } sRect(s, 8, 1, 1, 2, 1); sRect(s, 11, 1, 1, 2, 1); stamp(s, q.x - 10, q.y - 6, [T4('#ff9a7a', '#e8442a', '#a82818', '#400a04'), T4('#1a1a1a', '#1a1a1a', '#1a1a1a', 0)]); }
      if ((q = pm(9))) { const s = spr(20, 13); sEll(s, 10, 9, 8.5, 3.2, 0); for (let y = 0; y < 9; y++) for (let x = 0; x < 20; x++) { const u = (x + 0.5 - 10) / 8.5, v = (y + 0.5 - 8) / 7; if (u * u + v * v <= 1) sSet(s, x, y, 1); } pat(s, 1, 0, x => x % 3 === 0); sEll(s, 10, 8.5, 2.2, 2, 2); stamp(s, q.x - 10, q.y - 7, [T4('#d8b0d8', '#a87ab0', '#7a5088', '#2a1a34'), T4('#f0c8e8', '#c898c8', '#9a6a9a', '#2a1a34'), T4('#ffffff', '#f4f0f8', '#c8c0d8', '#4a4458')]); }
      if ((q = pm(10))) { const s = spr(22, 12); for (let y = 0; y < 8; y++) { const hw = y < 4 ? 2 + y * 2.6 : 2 + (8 - y) * 2.6; for (let x = Math.round(11 - hw); x <= 11 + hw; x++) sSet(s, x, y + 1, 0); } sLine(s, 11, 8, 12, 11, 0); sEll(s, 11, 3, 2.4, 1.4, 1); stamp(s, q.x - 11, q.y - 6, [T4('#5a6a8a', '#36445e', '#222c40', '#0a0e18'), T4('#d8e0f0', '#b0bcd0', '#8a98b0', 0)]); }
      if ((q = pm(11))) { const s = spr(22, 14); sEll(s, 11, 7, 6.5, 4.5, 0); sEll(s, 19, 6, 2.4, 2, 1); for (const [x1, y1] of [[4, 2], [5, 12], [16, 2], [16, 12]]) sLine(s, 11 + (x1 > 11 ? 3 : -3), 7, x1, y1, 1, 2); pat(s, 0, 2, (x, y) => (x + y * 2) % 5 === 0); stamp(s, q.x - 11, q.y - 7, [T4('#a8d878', '#5a9a3a', '#3a6a28', '#14300c'), T4('#d8e0a0', '#a8b070', '#788048', '#2a2c14'), T4('#6a8a2a', '#4a6a1e', '#2e4a12', '#14300c')], q.x > 71); }
    } else if (ALBUM === 'Kite Day') {
      bands(RP(DK ? ['#6a5ab0', '#a07ac8', '#e09ac8', '#f8c0c8', '#ffe0c8'] : ['#3a90e0', '#58a6e8', '#7abcee', '#a0d0f4', '#c8e4f8']), 0, 52);
      const HL = RP(DK ? ['#9ab070', '#7a9a5a', '#5e8048'] : ['#8ad060', '#6ab84a', '#4e9a3a']), HF = RP(DK ? ['#7a8a60', '#5e7050'] : ['#6aa858', '#4e8a46']);
      COVER = RP(['#f0a030', '#c07018', '#7a400a']);
      for (let k = 0; k < 3; k++) { const x = 10 + R() * 122, y = 8 + R() * 30; for (let i = -6; i <= 6; i++) for (let j = -2; j <= 1; j++) if (i * i / 36 + j * j / 4 <= 1) sp(x + i, y + j, P(DK ? '#ffe8f0' : '#ffffff')); }
      const a1 = R() * 6; for (let x = 0; x < PW; x++) { const yr = 44 + Math.round(4 * Math.sin(x * 0.04 + a1)); for (let y = yr; y < 58; y++) sp(x, y, y === yr ? HF[0] : HF[1]); }
      const a2 = R() * 6; for (let x = 0; x < PW; x++) { const yr = 54 + Math.round(3 * Math.sin(x * 0.06 + a2)); for (let y = yr; y < PH; y++) sp(x, y, y < yr + 2 ? HL[0] : y < 68 ? HL[1] : HL[2]); }
      for (let k = 0; k < 50; k++) sp(Math.floor(R() * PW), 58 + Math.floor(R() * 22), P(['#ffffff', '#ffe060', '#ff9ab8'][k % 3]));
      const KC = [T4('#ff9a8a', '#e8403a', '#a82424', '#3a0a0a'), T4('#fff09a', '#f8c830', '#c08a10', '#4a3008'), T4('#a0d8ff', '#3a8ae0', '#2250a0', '#0e1a48'), T4('#b8f09a', '#4ab84a', '#2a7a32', '#0e3014'), T4('#ffc8f0', '#f070c0', '#b03a88', '#4a1038')];
      const tail = (x, y, n, dx, c) => { for (let i = 0; i < n; i++) { const X = x + i * dx, Y = y + i + Math.round(Math.sin(i * 0.7) * 1.5); sp(X, Y, P('#4a4a5a')); if (i % 3 === 2) { sp(X - 1, Y, c); sp(X + 1, Y, c); } } };
      if ((q = pm(0))) { const s = spr(38, 20), f = q.x > 71; for (let k = 0; k < 9; k++) sEll(s, 9 + k * 3.3, 10 + Math.sin(k * 0.9) * 4, 2.6 - k * 0.08, 2.6 - k * 0.08, k % 2 ? 1 : 0); sEll(s, 5, 9, 4.6, 4, 0); sLine(s, 2, 5, 0, 1, 1, 2); sLine(s, 7, 5, 8, 1, 1, 2); sRect(s, 1, 11, 6, 2, 1); for (let k = 0; k < 4; k++) sSet(s, 36 + (k % 2), 10 + Math.sin(8 * 0.9) * 4 + k - 2, 1); stamp(s, q.x - 19, q.y - 10, [KC[0], KC[1]], f); const ex = f ? q.x + 15 : q.x - 15; tail(f ? q.x - 18 : q.x + 18, q.y + 2, 10, f ? -1 : 1, KC[1][1]); }
      if ((q = pm(1))) { const s = spr(24, 26); for (let y = 10; y < 26; y++) { const hw = 3 + (y - 10) * 0.22; for (let x = Math.round(12 - hw); x <= 12 + hw; x++) sSet(s, x, y, 0); } sEll(s, 12, 10, 4, 2.4, 1); sRect(s, 11, 20, 3, 6, 2); for (const [x1, y1] of [[2, 1], [22, 1], [2, 19], [22, 19]]) sLine(s, 12, 10, x1, y1, 3, 2); stamp(s, q.x - 12, q.y - 13, [T4('#ffffff', '#f0ece0', '#c0b8a8', '#3a3430'), T4('#a8a8b0', '#6a6a78', '#4a4a58', '#1a1a20'), T4('#8a5a3a', '#6a3e24', '#4a2814', '#1a0e06'), T4('#f0e0c0', '#c8a878', '#9a7a50', '#3a2c18')]); }
      if ((q = pm(2))) { const s = spr(14, 16); for (let y = 0; y < 16; y++) { const hw = y < 6 ? y * 1.15 : (16 - y) * 0.68; for (let x = Math.round(7 - hw); x <= 7 + hw; x++) sSet(s, x, y, x < 7 === y < 6 ? 0 : 1); } stamp(s, q.x - 7, q.y - 12, [KC[2], KC[1]]); tail(q.x, q.y + 4, 8, 0, KC[0][1]); }
      if ((q = pm(3))) { const s = spr(14, 16); sRect(s, 1, 0, 12, 5, 0); sRect(s, 1, 10, 12, 5, 0); sRect(s, 2, 5, 1, 5, 1); sRect(s, 11, 5, 1, 5, 1); sRect(s, 6, 0, 2, 15, 1); stamp(s, q.x - 7, q.y - 11, [KC[4], T4('#e0c890', '#b89a60', '#8a6a3a', '#3a2c14')]); tail(q.x + 1, q.y + 5, 6, 0, KC[1][1]); }
      if ((q = pm(4))) { const s = spr(14, 12); for (let y = 0; y < 12; y++) { const hw = y * 0.58; for (let x = Math.round(7 - hw); x <= 7 + hw; x++) sSet(s, x, y, Math.floor(y / 3) % 2); } stamp(s, q.x - 7, q.y - 9, [KC[3], KC[1]]); tail(q.x, q.y + 3, 7, 0, KC[2][1]); }
      if ((q = pm(5))) { const s = spr(22, 10), f = q.x > 71; sEll(s, 11, 5, 3, 1.6, 0); for (let i = 0; i < 10; i++) { const u = i / 9; sEll(s, 11 - u * 10, 5 - Math.sin(u * 2.6) * 4, 1.2 - u * 0.6, 1, 0); sEll(s, 11 + u * 10, 5 - Math.sin(u * 2.6) * 4, 1.2 - u * 0.6, 1, 0); } sSet(s, 8, 5, 1); sSet(s, 7, 6, 1); stamp(s, q.x - 11, q.y - 5, [T4('#5a5a6a', '#34343e', '#20202a', '#0a0a10'), T4('#ffffff', '#e0e0e0', '#a0a0a0', 0)], f); }
      if ((q = pm(6))) { const RB = RP(['#e8403a', '#f8902a', '#f8d830', '#4ab84a', '#3a8ae0', '#8a5ad0']); for (let y = q.y - 9; y <= q.y + 9; y++) for (let x = q.x - 13; x <= q.x + 13; x++) { const d = Math.hypot((x + 0.5 - q.x) / 1.3, y + 0.5 - q.y - 9); const b = Math.floor((17 - d) / 1.6); if (b >= 0 && b < 6 && y < q.y + 8) sp(x, y, RB[b]); } }
      if ((q = pm(7))) { const s = spr(24, 16); sRect(s, 1, 4, 20, 9, 0); sRect(s, 15, 6, 7, 7, 0); sRect(s, 3, 6, 10, 4, 1); sRect(s, 16, 7, 4, 3, 1); pat(s, 0, 2, (x, y) => y === 10 || y === 11); sEll(s, 5, 13.5, 2.2, 2.2, 3); sEll(s, 17, 13.5, 2.2, 2.2, 3); for (let y = 0; y < 4; y++) sEll(s, 10, y + 0.5, 1.6 - y * 0.3, 0.8, y < 2 ? 2 : 4); stamp(s, q.x - 12, q.y - 8, [T4('#ffffff', '#f4f0f4', '#c8c0d0', '#3a3448'), T4('#c8f0ff', '#8ad0f0', '#4a98c0', '#1a3448'), T4('#ffc8e0', '#f890b8', '#c05a88', '#4a1a30'), T4('#5a5a64', '#2a2a30', '#18181c', '#000000'), T4('#f8e0a8', '#e0b870', '#a88040', '#4a3010')]); }
      if ((q = pm(8))) { const s = spr(20, 13); for (let y = 2; y < 11; y++) for (let x = 0; x < 18; x++) sSet(s, x + Math.round((10 - y) * 0.2), y, ((x >> 1) + (y >> 1)) % 2); sRect(s, 12, 0, 6, 5, 2); sRect(s, 13, -1, 4, 1, 2); stamp(s, q.x - 10, q.y - 6, [T4('#ff8a8a', '#e83a3a', '#a01e1e', '#3a0808'), T4('#ffffff', '#f8f0f0', '#d0c4c4', '#3a0808'), T4('#e8c080', '#c0904a', '#8a6028', '#3a2410')]); }
      if ((q = pm(9))) { disc(q.x, q.y + 2, 9, 4, P('#8ab0c0')); disc(q.x, q.y + 2, 8, 3.2, P(DK ? '#8a9ae0' : '#5ab0e8')); rect(q.x - 5, q.y + 2, 4, 1, P('#d8f0fa')); for (const [dx, c] of [[-4, '#ffffff'], [3, '#f8d040']]) { const s = spr(6, 5); sEll(s, 3, 3, 2.6, 1.6, 0); sEll(s, 1.5, 1.5, 1.3, 1.3, 0); stamp(s, q.x + dx - 3, q.y - 3, [T4(c, c, '#a8a090', '#3a3430')]); sp(q.x + dx - 3, q.y - 2, P('#f08a20')); } }
      if ((q = pm(10))) { const s = spr(22, 8); for (let i = 0; i < 22; i++) { const y = 2 + Math.round(Math.abs(i - 10.5) * 0.35); sSet(s, i, y, 0); sSet(s, i, y + 1, 0); sSet(s, i, y + 2, i > 4 && i < 17 ? 1 : 0); } stamp(s, q.x - 11, q.y - 4, [KC[4], KC[2]]); for (let k = 0; k < 7; k++) { sp(q.x - 10 + k, q.y + 2 + k, P('#4a4a5a')); sp(q.x + 10 - k, q.y + 2 + k, P('#4a4a5a')); } }
      if ((q = pm(11))) for (let k = 0; k < 3; k++) { const s = spr(9, 5); sLine(s, 0, 1, 3, 3, 0); sLine(s, 8, 1, 5, 3, 0); sEll(s, 4.5, 3, 1.8, 1.2, 0); stamp(s, q.x - 9 + k * 6, q.y - 5 + [2, 0, 5][k], [T4('#ffffff', '#f0f0f4', '#b8bcc8', '#4a4a58')]); }
    } else if (ALBUM === 'Fireworks Night') {
      bands(RP(DK ? ['#0e0620', '#180a30', '#24103e', '#30164a', '#40205a'] : ['#040818', '#081028', '#0e1838', '#182248', '#2a2a50']), 0, 54);
      const GLOW = P(DK ? '#7a3a8a' : '#a0502a');
      forR(36, 54, (x, y, i) => { SC[i] = mix(SC[i], GLOW, (y - 36) / 18 * 0.5); });
      COVER = RP(['#3a2a6a', '#24184a', '#120a2a']);
      starsIn(50, 44);
      // the town's roofs and chimneys against the glow, a dark field in front
      let x = 0; while (x < PW) { const w = 8 + Math.floor(R() * 10), top = 44 + Math.floor(R() * 6), ch = R() < 0.5; for (let i = 0; i < w; i++) for (let y = top + Math.round(Math.abs(i - w / 2) * 0.5); y < 58; y++) sp(x + i, y, P('#140c1a')); if (ch) rect(x + 2, top - 3, 2, 4, P('#140c1a')); if (R() < 0.6) rect(x + Math.floor(w / 2), top + 6, 2, 2, P('#f8d070')); x += w; }
      for (let y = 56; y < PH; y++) for (let xx = 0; xx < PW; xx++) sp(xx, y, P(y < 62 ? '#2a2034' : y < 70 ? '#221a2c' : '#1a1422'));
      const FW = [RP(['#fffae0', '#ffd040', '#f08020']), RP(['#ffffff', '#ff6a8a', '#c02a5a']), RP(['#f0fff0', '#6af07a', '#2a9a4a']), RP(['#ffffff', '#8ac8ff', '#3a6ae0']), RP(['#fff0ff', '#e08aff', '#9a3ae0'])];
      if ((q = pm(0))) { burst(q.x - 8, q.y - 1, 10, FW[0], 18); burst(q.x + 9, q.y + 2, 8, FW[1], 14); for (let k = 0; k < 10; k++) sp(q.x - 18 + R() * 36, q.y - 10 + R() * 20, P('#ffffff')); }
      if ((q = pm(1))) { const s = spr(24, 26); for (const [x1, y1, x2, y2] of [[3, 25, 20, 16], [21, 25, 4, 16], [6, 25, 14, 14], [18, 25, 10, 14], [12, 25, 12, 15]]) sLine(s, x1, y1, x2, y2, 0, 2); for (let k = 0; k < 7; k++) { const fx = 5 + k * 2.3, h = 7 + Math.sin(k * 1.9) * 4 + (k === 3 ? 5 : 0); for (let y = 0; y < h; y++) sEll(s, fx + Math.sin(y * 0.5 + k) * 0.8, 17 - y, 1.8 * (1 - y / h) + 0.4, 0.6, y > h * 0.55 ? 1 : 2); } stamp(s, q.x - 12, q.y - 13, [T4('#a87a50', '#7a5030', '#4a3018', '#1a0e06'), T4('#fffae0', '#ffe060', '#f8a030', 0), T4('#ffd060', '#f88a20', '#d04a10', 0)]); for (let k = 0; k < 6; k++) sp(q.x - 6 + R() * 12, q.y - 13 - R() * 6, P('#ffd040')); }
      if ((q = pm(2))) { const s = spr(8, 12); sRect(s, 2, 3, 4, 7, 0); for (let y = 0; y < 3; y++) sRect(s, 4 - y, y, 1 + y * 2 > 4 ? 4 : 1 + y, 1, 1); sRect(s, 3, 0, 2, 3, 1); sRect(s, 3, 10, 2, 2, 2); stamp(s, q.x - 4, q.y - 12, [T4('#ff9a8a', '#e83a3a', '#a01e1e', '#3a0808'), T4('#fffae0', '#ffd040', '#c08a10', '#3a2a08'), T4('#c8a070', '#9a7048', '#6a4a2e', '#2a1a0a')]); for (let y = 0; y < 12; y++) { sp(q.x + Math.round(Math.sin(y) * 1.2), q.y + y, y % 3 ? P('#ffd040') : P('#ffffff')); if (y % 2) sp(q.x + Math.round(Math.sin(y * 1.7) * 2.5), q.y + y + 1, P('#f08020')); } }
      if ((q = pm(3))) burst(q.x, q.y - 1, 7, FW[2], 14);
      if ((q = pm(4))) { const BC = [FW[1][1], FW[3][1], FW[0][1], FW[4][1]]; for (let k = 0; k < 4; k++) { const by = q.y - 8 + k * 5; disc(q.x + (k % 2 ? 2 : -2), by, 1.8, 1.8, BC[k]); sp(q.x + (k % 2 ? 2 : -2) - 1, by - 1, P('#ffffff')); for (let i = 1; i < 4; i++) sp(q.x + (k % 2 ? 2 : -2), by + 1 + i, mix(BC[k], P('#140c1a'), i / 4)); } }
      if ((q = pm(5))) { for (let i = 0; i < 18; i++) { const X = q.x + 8 - i, Y = q.y - 4 + Math.round(i * 0.45); sp(X, Y, mix(P('#ffffff'), P('#3a6ae0'), i / 18)); if (i > 3 && i % 2) sp(X, Y - 1, mix(P('#8ac8ff'), P('#182248'), i / 18)); } disc(q.x + 8, q.y - 4, 2, 2, P('#ffffff')); sp(q.x + 10, q.y - 6, P('#8ac8ff')); }
      if ((q = pm(6))) { const GC = RP(['#fff4b0', '#f8d040', '#c08a20', '#7a5010']); for (let k = 0; k < 11; k++) { const an = -Math.PI + k / 10 * Math.PI; for (let i = 0; i < 16; i++) { const t = i / 15, X = q.x + Math.cos(an) * 10 * Math.min(1, t * 1.6), Y = q.y - 6 + Math.sin(an) * 5 * Math.min(1, t * 1.6) + t * t * 12; if (i % 2 === 0 || i < 6) sp(X, Y, GC[Math.min(3, Math.floor(t * 4))]); } } disc(q.x, q.y - 6, 1.5, 1.5, P('#ffffff')); }
      if ((q = pm(7))) { const s = spr(24, 16); sRect(s, 2, 6, 18, 6, 0); sRect(s, 3, 0, 16, 2, 1); sRect(s, 3, 2, 1, 4, 2); sRect(s, 18, 2, 1, 4, 2); pat(s, 1, 4, x => x % 4 < 2); sEll(s, 11, 6, 4, 1.6, 3); sEll(s, 6, 13, 2.6, 2.6, 2); sEll(s, 16, 13, 2.6, 2.6, 2); sLine(s, 20, 9, 23, 7, 2); stamp(s, q.x - 12, q.y - 8, [T4('#4a8ad0', '#2a5aa0', '#1a3a70', '#081430'), T4('#ff8a8a', '#e83a3a', '#a01e1e', '#3a0808'), T4('#6a5040', '#4a3424', '#2a1c10', '#0a0604'), T4('#fff0a0', '#ffb030', '#e06a10', 0), T4('#ffffff', '#f0ece0', '#c0b8a8', '#3a0808')]); }
      if ((q = pm(8))) { const s = spr(20, 13); sRect(s, 0, 9, 20, 4, 2); for (const x of [4, 10, 16]) { sEll(s, x, 7, 2.8, 2.6, 0); sRect(s, x, 0, 1, 5, 1); } stamp(s, q.x - 10, q.y - 6, [T4('#ff9a9a', '#e0202a', '#a00a14', '#3a0408'), T4('#f0e0c0', '#d0b890', '#a08860', '#3a2c18'), T4('#c8a070', '#9a7048', '#6a4a2e', '#2a1a0a')]); for (const x of [3, 9, 15]) sp(q.x - 10 + x, q.y - 1, P('#ffffff')); }
      if ((q = pm(9))) { rect(q.x - 1, q.y - 1, 2, 9, P('#5a3a24')); for (let k = 0; k < 30; k++) { const an = k * 0.6, r = 0.8 + k * 0.2; sp(q.x + Math.cos(an) * r, q.y - 2 + Math.sin(an) * r * 0.9, k > 22 ? P('#ffffff') : k % 2 ? P('#ffd040') : P('#ff6a8a')); } for (let k = 0; k < 6; k++) sp(q.x + Math.cos(k) * 8, q.y - 2 + Math.sin(k) * 6, P('#ffe080')); }
      if ((q = pm(10))) { for (let i = 0; i < 16; i++) sp(q.x - 9 + i, q.y + 3 - Math.round(i * 0.35), mix(P('#3a3a6a'), P('#ffffff'), i / 16)); const sx = q.x + 7, sy = q.y - 3; for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) sp(sx + dx, sy + dy, Math.abs(dx) + Math.abs(dy) > 1 ? P('#fff0a0') : P('#ffffff')); }
      if ((q = pm(11))) for (let k = 0; k < 3; k++) { const s = spr(6, 7), lx = q.x - 9 + k * 7, ly = q.y - 5 + [3, 0, 4][k]; for (let y = 0; y < 6; y++) sRect(s, 3 - (1 + y * 0.35), y, 2 + y * 0.7, 1, 0); stamp(s, lx, ly, [T4('#fff8d0', '#ffd060', '#f09020', '#7a3a08')]); sp(lx + 2, ly + 6, P('#fff0a0')); }
    } else if (ALBUM === 'Cup Final') {
      bands(RP(DK ? ['#0a1030', '#121c44', '#1a2858'] : ['#4a9ae8', '#6ab0f0', '#94c8f4']), 0, 24);
      COVER = RP(['#e04a3a', '#a82a22', '#5a1410']);
      // the stand: a roof, tiers of the crowd in both teams' colours, the advertising boards, the pitch mown in stripes
      const CR = RP(['#e8403a', '#ffffff', '#3a6ae0', '#f8d040', '#f0c0a0', '#2a2a30']);
      // round 3: the crowd calm: each tier in blocks of the teams' colours (and a yellow block of scarves), two values each (a row
      // of heads a step lighter), the tiers' steps between
      const CRB = [RP(['#f07a70', '#f8a89e']), RP(['#6a8ae8', '#9ab2f2']), RP(['#f8d860', '#fcea9e'])], co = Math.floor(hn(1, 2, 3) * 18);
      for (let y = 20; y < 46; y++) for (let x = 0; x < PW; x++) { const tier = Math.floor((y - 20) / 4), bk = Math.floor((x + co + tier * 9) / 18), cb = CRB[bk % 5 === 4 ? 2 : bk % 2];
        sp(x, y, y < 23 ? P('#5a5a68') : y % 4 === 0 ? P('#6a6a84') : y % 4 === 1 && (x + tier) % 3 !== 2 ? cb[1] : cb[0]); }
      for (let x = 0; x < PW; x++) for (let y = 44; y < 48; y++) sp(x, y, y === 44 ? P('#202028') : P(['#e8403a', '#f8f0e0', '#3a6ae0'][Math.floor(x / 16) % 3]));
      const PG = RP(DK ? ['#4aa84a', '#3a9440'] : ['#6ac84a', '#56b440']);
      for (let y = 48; y < PH; y++) for (let x = 0; x < PW; x++) sp(x, y, Math.floor((x + (y - 48) * 0.4) / 10) % 2 ? PG[0] : PG[1]);
      for (let x = 0; x < PW; x++) sp(x, 50, P('#f8f8f0'));
      if (DK) forR(48, PH, (x, y, i) => { const d = Math.min(Math.hypot(x - 10, y - 48), Math.hypot(x - 132, y - 48)); if (d < 30) SC[i] = mix(SC[i], P('#ffffe0'), 0.18 * (1 - d / 30)); });
      if ((q = pm(0))) { const s = spr(34, 30); sEll(s, 17, 3, 9, 2.4, 1); for (let y = 3; y < 14; y++) { const hw = 9 - (y - 3) * 0.45; for (let x = Math.round(17 - hw); x <= 17 + hw; x++) sSet(s, x, y, 0); } for (const sx of [-1, 1]) for (let a = 0; a <= 12; a++) { const an = -Math.PI / 2 + a / 12 * Math.PI; sEll(s, 17 + sx * (9 + Math.cos(an) * 5), 7 + Math.sin(an) * 4, 0.9, 0.9, 0); } sRect(s, 15, 14, 4, 6, 0); sEll(s, 17, 20, 4, 1.4, 0); sRect(s, 10, 22, 14, 6, 2); sRect(s, 9, 27, 16, 2, 2); stamp(s, q.x - 17, q.y - 15, [T4('#fff6c0', '#f8c830', '#c08a10', '#4a3008'), T4('#ffffff', '#f8e8a0', '#d0a830', '#4a3008'), T4('#6a4a3a', '#4a3024', '#2e1c14', '#100804')]); rect(q.x - 3, q.y + 9, 6, 2, P('#f0c040')); for (const [dx, c] of [[-14, '#e8403a'], [12, '#3a6ae0']]) for (let y = 0; y < 9; y++) { sp(q.x + dx + Math.round(Math.sin(y * 0.8)), q.y - 6 + y, P(c)); sp(q.x + dx + 1 + Math.round(Math.sin(y * 0.8)), q.y - 6 + y, P(c)); } for (const [dx, dy] of [[-12, -13], [13, -11], [0, -14]]) { sp(q.x + dx, q.y + dy, P('#ffffff')); sp(q.x + dx - 1, q.y + dy, P('#fff0a0')); sp(q.x + dx + 1, q.y + dy, P('#fff0a0')); } }
      if ((q = pm(1))) { const s = spr(16, 14); sRect(s, 1, 0, 14, 7, 0); pat(s, 0, 1, (x, y) => x % 3 !== 0 && y % 3 !== 0 && x < 15 && y < 7); sRect(s, 7, 7, 2, 7, 2); stamp(s, q.x - 8, q.y - 7, [T4('#8a8a98', '#5a5a68', '#3a3a48', '#14141c'), T4('#ffffff', '#fffae0', '#f0e0a0', 0), T4('#8a8a98', '#5a5a68', '#3a3a48', '#14141c')]); if (DK) for (let y = q.y - 8; y < q.y; y++) for (let x = q.x - 10; x <= q.x + 10; x++) { const d = Math.hypot(x - q.x, (y - q.y + 4) * 1.6) / 12; if (d < 1) SC[y * PW + x] = mix(SC[y * PW + x], P('#fffae0'), 0.3 * (1 - d)); } }
      if ((q = pm(2))) { const s = spr(18, 34); sEll(s, 9, 5, 2.8, 3, 0); sRect(s, 6, 8, 6, 10, 1); sLine(s, 6, 9, 2, 2, 1, 2); sLine(s, 12, 9, 16, 2, 1, 2); sEll(s, 2, 1.5, 1.8, 1.8, 3); sEll(s, 16, 1.5, 1.8, 1.8, 3); sRect(s, 6, 18, 6, 4, 2); sRect(s, 6, 22, 2, 9, 4); sRect(s, 10, 22, 2, 9, 4); sRect(s, 5, 31, 3, 2, 2); sRect(s, 10, 31, 3, 2, 2); stamp(s, q.x - 9, q.y - 17, [T4('#ffd8b0', '#e8a878', '#b07a50', '#3a2414'), T4('#b8f07a', '#4ac04a', '#2a8a32', '#0e3014'), T4('#4a4a52', '#26262e', '#141418', '#000000'), T4('#ffffff', '#f8f0a0', '#e0c040', '#3a3008'), T4('#ffffff', '#4ac04a', '#2a8a32', '#0e3014')]); sp(q.x - 1, q.y - 12, P('#1a1a1a')); sp(q.x + 1, q.y - 12, P('#1a1a1a')); }
      if ((q = pm(3))) { const NET = P('#c8ccd4'); forR(q.y - 7, q.y + 9, (x, y, i, X, Y) => { if (x >= q.x - 13 && x <= q.x + 13 && ((X + Y) % 3 === 0 || (X - Y + 300) % 3 === 0)) SC[i] = mix(SC[i], NET, 0.6); }); rect(q.x - 14, q.y - 9, 29, 2, P('#ffffff')); rect(q.x - 14, q.y - 9, 2, 19, P('#ffffff')); rect(q.x + 13, q.y - 9, 2, 19, P('#ffffff')); rect(q.x - 14, q.y - 7, 29, 1, P('#a0a4b0')); rect(q.x - 12, q.y - 7, 1, 17, P('#a0a4b0')); rect(q.x - 14, q.y + 9, 29, 1, P('#f8f8f0')); }
      if ((q = pm(4))) { const s = spr(22, 13); sRect(s, 1, 1, 20, 9, 0); pat(s, 0, 1, (x, y) => y >= 2 && y <= 4 && x % 4 !== 0 && x > 1 && x < 20); pat(s, 0, 3, (x, y) => y === 7); sEll(s, 5, 10.5, 2.2, 2.2, 2); sEll(s, 16, 10.5, 2.2, 2.2, 2); stamp(s, q.x - 11, q.y - 6, [T4('#ff9a8a', '#e8403a', '#a82424', '#3a0a0a'), T4('#d0f0ff', '#8ad0f0', '#4a98c0', '#1a3448'), T4('#5a5a64', '#2a2a30', '#18181c', '#000000'), T4('#ffffff', '#f0f0f0', '#c0c0c0', '#3a0a0a')]); }
      if ((q = pm(5))) { const s = spr(16, 16); sEll(s, 8, 8, 7, 7, 0); pat(s, 0, 1, (x, y) => { const d = [[8, 8], [3, 4], [13, 4], [3, 12], [13, 12], [8, 14], [8, 2]].some(([a, b]) => Math.abs(x + 0.5 - a) + Math.abs(y + 0.5 - b) < (a === 8 && b === 8 ? 3 : 2)); return d; }); stamp(s, q.x - 8, q.y - 8, [T4('#ffffff', '#f4f4f4', '#c8c8d0', '#202028'), T4('#4a4a52', '#26262e', '#141418', '#000000')]); }
      if ((q = pm(6))) { const s = spr(16, 16); sEll(s, 7, 3, 2.4, 2.6, 0); sRect(s, 5, 6, 5, 5, 1); sLine(s, 9, 7, 12, 2, 1, 2); sRect(s, 11, 0, 3, 4, 3); sRect(s, 5, 11, 5, 2, 1); sRect(s, 5, 13, 2, 3, 2); sRect(s, 8, 13, 2, 3, 2); stamp(s, q.x - 8, q.y - 8, [T4('#ffd8b0', '#e8a878', '#b07a50', '#3a2414'), T4('#4a4a52', '#26262e', '#141418', '#000000'), T4('#ffffff', '#ececec', '#b8b8b8', '#000000'), T4('#fff8a0', '#f8e030', '#c0a010', '#3a3008')]); }
      if ((q = pm(7))) { for (let y = q.y - 7; y < q.y + 7; y++) sp(q.x - 4, y, P('#f8f8f0')); for (let y = 0; y < 5; y++) for (let x = 0; x < 7 - y; x++) sp(q.x - 3 + x + Math.round(Math.sin(y + x * 0.5) * 0.4), q.y - 7 + y, (x + y) % 3 ? P('#f8d040') : P('#e8403a')); for (let a = 0; a <= 8; a++) { const an = a / 8 * Math.PI / 2; sp(q.x - 4 + Math.cos(an) * 8, q.y + 7 - Math.sin(an) * 4, P('#ffffff')); } }
      if ((q = pm(8))) { for (let a = 0; a < 48; a++) { const an = a / 48 * Math.PI * 2; sp(q.x + Math.cos(an) * 10, q.y + Math.sin(an) * 4, P('#f8f8f0')); } disc(q.x, q.y, 1.5, 1.2, P('#ffffff')); for (let y = q.y - 6; y <= q.y + 6; y++) sp(q.x, y, P('#f8f8f0')); }
      if ((q = pm(9))) { const s = spr(12, 26); sEll(s, 6, 3, 2.4, 2.6, 0); sRect(s, 3, 6, 6, 8, 1); sRect(s, 2, 7, 1, 5, 0); sRect(s, 9, 7, 1, 5, 0); sRect(s, 3, 14, 6, 3, 2); sRect(s, 3, 17, 2, 6, 3); sRect(s, 7, 17, 2, 6, 3); sRect(s, 2, 23, 3, 2, 4); sRect(s, 7, 23, 3, 2, 4); sEll(s, 10, 23, 2, 2, 2); stamp(s, q.x - 6, q.y - 13, [T4('#d8a070', '#a8704a', '#784a2a', '#2a180a'), T4('#ff9a8a', '#e8403a', '#a82424', '#3a0a0a'), T4('#ffffff', '#f0f0f0', '#c0c0c0', '#2a2a30'), T4('#ff9a8a', '#e8403a', '#a82424', '#3a0a0a'), T4('#4a4a52', '#26262e', '#141418', '#000000')]); rect(q.x - 1, q.y - 6, 2, 3, P('#ffffff')); }
      if ((q = pm(10))) { const s = spr(18, 10); sEll(s, 9, 4, 8, 3.6, 0); pat(s, 0, 1, x => x % 6 < 2); sRect(s, 7, 7, 4, 2, 2); stamp(s, q.x - 9, q.y - 5, [T4('#ffffff', '#f0f0f4', '#c0c4d0', '#2a2c38'), T4('#ff9a8a', '#e8403a', '#a82424', '#3a0a0a'), T4('#5a5a64', '#3a3a44', '#24242c', '#0a0a10')]); }
    } else if (ALBUM === 'Spooky Hollow') {
      bands(RP(DK ? ['#100c2a', '#18163a', '#20244a', '#2a3a52'] : ['#0e0a24', '#1a1238', '#281a4a', '#3a2458']), 0, 48);   // round 3: Green Fog's sky is the set's night violet too; its fog, moon and ground stay green
      starsIn(40, 40);
      COVER = RP(['#7a3a9a', '#52206e', '#2a0e3e']);
      const HL = P(DK ? '#0a140c' : '#120a1a'), GD = RP(DK ? ['#2a3a24', '#22301e', '#1a2616'] : ['#2e2238', '#261c30', '#1e1628']);
      const a1 = R() * 6; for (let x = 0; x < PW; x++) { const yr = 42 + Math.round(4 * Math.sin(x * 0.05 + a1) + 2 * Math.sin(x * 0.17)); for (let y = yr; y < 52; y++) sp(x, y, HL); }
      for (let y = 50; y < PH; y++) for (let x = 0; x < PW; x++) sp(x, y, y < 58 ? GD[0] : y < 68 ? GD[1] : GD[2]);
      forR(47, PH, (x, y, i) => { for (const fy of [47, 58, 70]) { const w = 1 + Math.round(1 + Math.sin(x * 0.11 + fy)); if (y >= fy && y < fy + w) SC[i] = mix(SC[i], P(DK ? '#a0e0a0' : '#c8b8e0'), 0.35); } });
      for (let k = 0; k < 40; k++) { const x = Math.floor(R() * PW), y = 52 + Math.floor(R() * 28); sp(x, y, P(DK ? '#3a5030' : '#3e3048')); sp(x, y - 1, P(DK ? '#3a5030' : '#3e3048')); }
      if ((q = pm(0))) { const MC = DK ? RP(['#f0ffe0', '#c8e8b0', '#90b880']) : RP(['#fff0c8', '#f8c870', '#d89a48']); disc(q.x, q.y, 12.5, 12.5, MC[1]); disc(q.x - 3, q.y - 3, 7, 7, MC[0]); for (const [dx, dy, r] of [[4, -4, 2.5], [-5, 4, 2], [5, 6, 3], [-2, -7, 1.5]]) disc(q.x + dx, q.y + dy, r, r, MC[2]); for (let x = -16; x <= 16; x++) { const y = q.y + 6 + Math.round(Math.sin(x * 0.3) * 1.2); sp(q.x + x, y, P(DK ? '#2e5a30' : '#3a2458')); sp(q.x + x, y + 1, P(DK ? '#204226' : '#281a4a')); if (Math.abs(x) < 10) sp(q.x + x, y - 1, P(DK ? '#2e5a30' : '#3a2458')); } const s = spr(9, 5); sLine(s, 0, 0, 4, 3, 0); sLine(s, 8, 0, 4, 3, 0); sLine(s, 1, 2, 3, 3, 0); sLine(s, 7, 2, 5, 3, 0); sEll(s, 4, 3, 1.4, 1.4, 0); stamp(s, q.x + 4, q.y - 12, [T4('#1a1420', '#100c14', '#08060a', 0)]); }
      if ((q = pm(1))) for (let k = 0; k < 3; k++) { const s = spr(9, 5); sLine(s, 0, 0, 4, 3, 0); sLine(s, 8, 0, 4, 3, 0); sLine(s, 1, 2, 3, 3, 0); sLine(s, 7, 2, 5, 3, 0); sEll(s, 4, 3, 1.4, 1.4, 0); stamp(s, q.x - 9 + k * 6, q.y - 5 + [2, 0, 5][k], [T4('#3a3040', '#1a1420', '#100c14', '#000000')]); sp(q.x - 6 + k * 6, q.y - 3 + [2, 0, 5][k], P('#ff4a3a')); }
      if ((q = pm(2))) { const s = spr(18, 36); for (let y = 0; y < 9; y++) { const hw = y * 0.75; for (let x = Math.round(9 - hw); x <= 9 + hw; x++) sSet(s, x, y, 1); } sRect(s, 3, 9, 12, 27, 0); for (const x of [3, 7, 11]) sRect(s, x, 8, 2, 2, 0); pat(s, 0, 2, (x, y) => (y % 5 === 0) || ((x + (Math.floor(y / 5) % 2) * 3) % 6 === 0)); sRect(s, 7, 14, 4, 5, 3); sRect(s, 5, 25, 3, 4, 3); stamp(s, q.x - 9, q.y - 18, [T4('#8a8098', '#5e5670', '#3e3850', '#14101c'), T4('#5a3a6a', '#3a2248', '#24142e', '#0a0610'), T4('#6a6280', '#4a4460', '#302c42', '#14101c'), T4('#fffae0', '#ffe060', '#f0a020', 0)]); }
      if ((q = pm(3))) { const s = spr(30, 20); sRect(s, 3, 9, 24, 11, 0); for (let y = 0; y < 9; y++) { const hw = y * 0.9; for (let x = Math.round(9 - hw); x <= 9 + hw; x++) sSet(s, x, y + 1, 1); for (let x = Math.round(21 - hw); x <= 21 + hw; x++) sSet(s, x, y + 1, 1); } sRect(s, 13, 13, 4, 7, 2); for (const [x, y] of [[5, 11], [21, 11], [8, 4], [20, 5]]) sRect(s, x, y, 3, 3, 3); sRect(s, 24, 0, 2, 4, 1); stamp(s, q.x - 15, q.y - 10, [T4('#7a7088', '#544a64', '#383046', '#100c18'), T4('#4a3a5a', '#302440', '#1e162a', '#08060c'), T4('#3a2a1a', '#24180e', '#140c06', '#08060c'), T4('#fffae0', '#ffe060', '#f0a020', 0)]); }
      if ((q = pm(4))) { const s = spr(22, 14); sEll(s, 11, 7, 7, 4.5, 0); for (let x = 4; x < 18; x++) for (let y = 7; y < 14; y++) if (sGet(s, x, y) === 0 && y > 9) sSet(s, x, y, -1); for (const x of [5, 8, 14, 17]) sRect(s, x, 8, 1, 6, 0); sEll(s, 3.5, 5, 2.6, 2.4, 0); sSet(s, 2, 2, 0); sSet(s, 5, 2, 0); sLine(s, 18, 6, 21, 0, 0, 2); stamp(s, q.x - 11, q.y - 7, [T4('#3a3448', '#1c1824', '#100c16', '#000000')]); sp(q.x - 9, q.y - 2, P('#f0e040')); sp(q.x - 7, q.y - 2, P('#f0e040')); }
      if ((q = pm(5))) { const s = spr(18, 18); sEll(s, 9, 9, 7.5, 5.5, 0); sRect(s, 1, 4, 16, 2, 0); sEll(s, 9, 4.5, 7, 1.5, 1); sRect(s, 3, 14, 2, 3, 0); sRect(s, 13, 14, 2, 3, 0); stamp(s, q.x - 9, q.y - 9, [T4('#5a5a64', '#2a2a32', '#18181e', '#000000'), T4('#d8ffa0', '#7ae04a', '#3a9a2a', 0)]); for (const [dx, dy] of [[-3, -7], [2, -9], [4, -6]]) { disc(q.x + dx, q.y + dy, 1.2, 1.2, P('#a8f07a')); } for (let k = 0; k < 6; k++) sp(q.x - 4 + k * 2, q.y + 8 + (k % 2), P(k % 2 ? '#ffb030' : '#ff6a20')); }
      if ((q = pm(6))) { const s = spr(14, 16); sEll(s, 7, 6, 5.5, 6, 0); sRect(s, 1.5, 6, 11, 8, 0); for (let x = 1; x < 13; x++) if (Math.floor(x / 2) % 2) sSet(s, x, 14, 0); else sSet(s, x, 13, -1); sLine(s, 1, 8, -1, 11, 0); sLine(s, 12, 8, 14, 10, 0); stamp(s, q.x - 7, q.y - 8, [T4('#ffffff', '#f0f0f8', '#c0c4d8', '#4a4a68')]); for (const dx of [-3, 1]) { sp(q.x + dx, q.y - 4, P('#1a1a28')); sp(q.x + dx + 1, q.y - 4, P('#1a1a28')); sp(q.x + dx, q.y - 3, P('#1a1a28')); sp(q.x + dx + 1, q.y - 3, P('#1a1a28')); } rect(q.x - 1, q.y, 2, 2, P('#1a1a28')); }   // the ghost keeps the pick's own eyes and mouth, on the page and on its sticker
      if ((q = pm(7))) { const s = spr(16, 14); sEll(s, 8, 8, 7.5, 5.5, 0); pat(s, 0, 1, x => x === 5 || x === 10); sRect(s, 7, 1, 2, 3, 2); stamp(s, q.x - 8, q.y - 7, [T4('#ffb060', '#f07a1a', '#b84a0a', '#3a1404'), T4('#f8a050', '#d86a14', '#a04008', '#3a1404'), T4('#8ac050', '#4a8a2a', '#2a5a1a', '#0e2008')]); const FY = P('#ffe040'); for (const dx of [-4, 3]) { sp(q.x + dx, q.y - 1, FY); sp(q.x + dx + 1, q.y - 1, FY); sp(q.x + dx + (dx < 0 ? 1 : 0), q.y - 2, FY); } for (let i = -4; i <= 4; i++) sp(q.x + i, q.y + 3 - (Math.abs(i) === 4 ? 1 : 0), i % 2 ? FY : P('#f8a020')); }
      if ((q = pm(8))) { for (const [dx, h, w] of [[-8, 9, 6], [1, 7, 5], [8, 10, 5]]) { const s = spr(w + 2, h + 2); sEll(s, (w + 2) / 2, 3, w / 2, 2.6, 0); sRect(s, 1, 3, w, h - 2, 0); stamp(s, q.x + dx - (w + 2) / 2, q.y + 5 - h, [T4('#b8b0c8', '#8a8298', '#5e586e', '#1a1622')]); } rect(q.x + 12, q.y - 5, 1, 9, P('#5e586e')); rect(q.x + 10, q.y - 3, 5, 1, P('#5e586e')); }
      if ((q = pm(9))) { const s = spr(12, 26); sLine(s, 6, 25, 6, 8, 0, 3); sLine(s, 6, 12, 1, 4, 0, 1); sLine(s, 6, 10, 11, 2, 0, 1); sLine(s, 6, 8, 5, 0, 0, 1); sLine(s, 3, 8, 0, 9, 0); sLine(s, 9, 6, 11, 7, 0); sEll(s, 6, 25, 3, 1, 0); stamp(s, q.x - 6, q.y - 13, [T4('#5a4a4a', '#3a2e2e', '#241c1c', '#080606')]); }
      if ((q = pm(10))) { const s = spr(18, 10); sLine(s, 0, 7, 17, 5, 0); for (let k = 0; k < 4; k++) sLine(s, 15 + (k % 2), 4 + k, 18, 3 + k * 1.3, 2); sEll(s, 8, 4, 2, 2.6, 1); sLine(s, 6, 1, 10, 1, 1); sLine(s, 8, 1, 9, -2, 1); stamp(s, q.x - 9, q.y - 5, [T4('#8a6a4a', '#5a4430', '#3a2a1a', '#100a06'), T4('#3a3448', '#1c1824', '#100c16', '#000000'), T4('#e0c070', '#b08a40', '#7a5a20', '#2a1a08')]); }
    } else if (ALBUM === 'Pirate Cove') {
      bands(RP(DK ? ['#3a3a5a', '#5a5070', '#8a6a80', '#b88a88'] : ['#3ab0e8', '#5ac4f0', '#88d8f4', '#b8ecf8']), 0, 40);
      const SEA = RP(DK ? ['#2a4a6a', '#203c5a', '#183048'] : ['#2ac0c8', '#1aa0b8', '#1080a0']), SAND = RP(DK ? ['#b8a078', '#9a8460', '#7a684a'] : ['#f8e8a8', '#f0d890', '#dcc078']);
      COVER = RP(['#8a5a2a', '#5e3a18', '#341e0a']);
      for (let k = 0; k < 3; k++) { const x = 10 + R() * 122, y = 6 + R() * 22; for (let i = -7; i <= 7; i++) for (let j = -2; j <= 1; j++) if (i * i / 49 + j * j / 4 <= 1) sp(x + i, y + j, P(DK ? '#8a8098' : '#ffffff')); }
      for (let y = 38; y < 64; y++) for (let x = 0; x < PW; x++) sp(x, y, y < 44 ? SEA[0] : y < 54 ? SEA[1] : SEA[2]);
      for (let k = 0; k < 40; k++) rect(Math.floor(R() * PW), 39 + Math.floor(R() * 24), 2 + Math.floor(R() * 3), 1, P(DK ? '#6a8aa8' : '#c8f8f8'));
      const a1 = R() * 6; for (let x = 0; x < PW; x++) { const yt = 61 + Math.round(1.5 * Math.sin(x * 0.1 + a1)); sp(x, yt - 1, P('#ffffff')); for (let y = yt; y < PH; y++) sp(x, y, y < yt + 2 ? SAND[0] : y < 72 ? SAND[1] : SAND[2]); }
      for (let k = 0; k < 12; k++) { const x = Math.floor(R() * PW), y = 64 + Math.floor(R() * 16); sp(x, y, P(['#ffc0c8', '#ffffff', '#f0a070'][k % 3])); }
      if ((q = pm(0))) { const s = spr(34, 30); sRect(s, 3, 0, 2, 30, 1); sEll(s, 4, 0.5, 1.6, 1.2, 1); for (let x = 5; x < 32; x++) { const off = Math.round(Math.sin(x * 0.28) * 2); for (let y = 2; y < 21; y++) sSet(s, x, y + off, 0); } stamp(s, q.x - 17, q.y - 15, [T4('#3a3a44', '#1e1e26', '#121218', '#000000'), T4('#c89a68', '#8a6440', '#5a3e24', '#24180c')]); const W = P('#f4f0e8'), cx = q.x + 2, cy = q.y - 5; disc(cx, cy, 4.2, 3.8, W); rect(cx - 2, cy + 3, 5, 2, W); for (let i = -6; i <= 6; i++) { sp(cx + i, cy + 7 + Math.round(i * 0.5), W); sp(cx + i, cy + 7 - Math.round(i * 0.5), W); } }
      if ((q = pm(1))) { const s = spr(18, 12); sEll(s, 7, 6, 4, 2.6, 0); sEll(s, 3, 4.5, 2.4, 2.2, 0); sLine(s, 10, 6, 17, 9, 0, 2); sEll(s, 8, 3, 4, 1.6, 1); sEll(s, 8, 8.5, 3.6, 1.3, 2); sSet(s, 0, 5, 3); sSet(s, 1, 6, 3); stamp(s, q.x - 9, q.y - 6, [T4('#ff9a8a', '#e8302a', '#a81818', '#3a0606'), T4('#a0d8ff', '#3a8ae0', '#2250a0', '#0e1a48'), T4('#fff09a', '#f8c830', '#c08a10', '#4a3008'), T4('#f0e0c0', '#c8b088', '#8a7450', 0)], q.x > 71); }
      if ((q = pm(2))) { const s = spr(18, 36); for (let i = 0; i < 26; i++) sEll(s, 7 + Math.sin(i / 26 * 2.2) * 3, 35 - i, 1.6, 0.8, i % 3 === 0 ? 1 : 0); for (const [dx, dy] of [[-8, 4], [8, 3], [-6, -1], [7, -2], [-2, -3], [3, 7], [-5, 7]]) for (let i = 0; i <= 8; i++) { const u = i / 8; sEll(s, 10 + dx * u, 8 + dy * u - Math.sin(u * Math.PI) * 3 + (u > 0.6 ? (u - 0.6) * 4 : 0), 1.3 - u * 0.5, 1.3 - u * 0.5, 2); } sEll(s, 9, 10, 1.4, 1.4, 3); sEll(s, 11.5, 10.5, 1.4, 1.4, 3); stamp(s, q.x - 9, q.y - 18, [T4('#d8b080', '#a8804a', '#785a30', '#2a1a0a'), T4('#b89060', '#8a6438', '#5a4020', '#2a1a0a'), T4('#a8f07a', '#4ab84a', '#2a7a32', '#0e3014'), T4('#a87a50', '#7a5030', '#4a3018', '#1a0e06')]); }
      if ((q = pm(3))) { const s = spr(30, 22); for (let y = 15; y < 21; y++) { const hw = 13 - (y - 15) * 1.2; for (let x = Math.round(15 - hw); x <= 15 + hw; x++) sSet(s, x, y, 0); } sRect(s, 2, 13, 26, 2, 0); pat(s, 0, 3, (x, y) => y === 17); sRect(s, 10, 1, 1, 14, 1); sRect(s, 19, 3, 1, 12, 1); for (const [mx, top, h] of [[10, 3, 9], [19, 5, 8]]) for (let y = 0; y < h; y++) { const hw = 3.5 + Math.sin(y / h * Math.PI) * 1.5; for (let x = Math.round(mx - hw); x <= mx + hw; x++) sSet(s, x, top + y, 2); } sRect(s, 19, 0, 4, 3, 4); stamp(s, q.x - 15, q.y - 11, [T4('#b8885a', '#8a5e34', '#5a3a1e', '#1e1006'), T4('#7a5a3a', '#5a3e24', '#3a2814', '#1e1006'), T4('#ffffff', '#f4f0e4', '#c8c0a8', '#4a4436'), T4('#f0c040', '#c09020', '#8a6010', '#1e1006'), T4('#3a3a44', '#1e1e26', '#121218', '#000000')]); for (let x = -14; x <= 14; x += 3) sp(q.x + x, q.y + 10, P(DK ? '#6a8aa8' : '#c8f8f8')); }
      if ((q = pm(4))) { const s = spr(22, 10); for (let y = 2; y < 8; y++) { const hw = 10 - (y - 2) * 1.1; for (let x = Math.round(11 - hw); x <= 11 + hw; x++) sSet(s, x, y, y < 3 ? 1 : 0); } sLine(s, 4, 3, 18, 3, 1); sLine(s, 13, 1, 20, 8, 2, 1); stamp(s, q.x - 11, q.y - 5, [T4('#e8f0ff', '#a8c8e8', '#6a90b8', '#1a2a3a'), T4('#c89a68', '#8a6440', '#5a3e24', '#24180c'), T4('#d8b080', '#a8804a', '#785a30', '#2a1a0a')]); }
      if ((q = pm(5))) { const s = spr(18, 14); for (const [cx, r] of [[3, 2.6], [8, 3.4], [13.5, 2.8]]) sEll(s, cx, 9, r, r, 0); sEll(s, 16.5, 5, 2, 1.8, 0); sLine(s, 15, 8, 16, 6, 0, 2); for (let x = 0; x < 18; x++) for (let y = 10; y < 14; y++) sSet(s, x, y, -1); pat(s, 0, 1, (x, y) => y === 9 || y === 8 && x % 2); stamp(s, q.x - 9, q.y - 6, [T4('#9af0a0', '#3aa86a', '#22704a', '#0a301e'), T4('#f0f0a0', '#c8d070', '#909a48', '#0a301e')]); sp(q.x + 7, q.y - 2, P('#ff4a3a')); for (let x = -9; x <= 9; x += 2) sp(q.x + x, q.y + 4, P(DK ? '#6a8aa8' : '#c8f8f8')); }
      if ((q = pm(6))) { const s = spr(16, 8); sEll(s, 6, 4, 5, 2.6, 0); sRect(s, 10, 3, 4, 2, 0); sRect(s, 14, 2.5, 2, 3, 1); sRect(s, 4, 3, 4, 2, 2); stamp(s, q.x - 8, q.y - 3, [T4('#c8ffe8', '#7ad0b0', '#3a9a7a', '#0e3a2a'), T4('#c89a68', '#8a6440', '#5a3e24', '#24180c'), T4('#fffae8', '#f4ecd0', '#c8bca0', '#4a4030')], q.x > 71); }
      if ((q = pm(7))) { const s = spr(18, 16); sRect(s, 1, 7, 16, 8, 0); for (let y = 2; y < 7; y++) { const hw = 8 * Math.sqrt(1 - ((7 - y) / 5) ** 2); for (let x = Math.round(9 - hw); x <= 9 + hw; x++) sSet(s, x, y, 0); } pat(s, 0, 1, (x, y) => x === 4 || x === 13 || y === 7); sRect(s, 7, 8, 4, 3, 2); stamp(s, q.x - 9, q.y - 9, [T4('#c89a68', '#8a6440', '#5a3e24', '#24180c'), T4('#fff0a0', '#f0c040', '#b08020', '#3a2808'), T4('#fff6c0', '#f8d040', '#c09020', '#3a2808')]); for (let k = 0; k < 6; k++) { sp(q.x - 6 + k * 2.4, q.y - 7 - (k % 2), P('#fff0a0')); } sp(q.x - 2, q.y - 9, P('#ffffff')); }
      if ((q = pm(8))) { const XC = P('#d02a2a'), XD = P('#8a1a1a'); for (let i = -4; i <= 4; i++) { sp(q.x + i, q.y + Math.round(i * 0.5), XC); sp(q.x + i + 1, q.y + Math.round(i * 0.5), XD); sp(q.x + i, q.y - Math.round(i * 0.5), XC); sp(q.x + i + 1, q.y - Math.round(i * 0.5), XD); } const s = spr(8, 12); sRect(s, 3, 0, 2, 7, 1); sEll(s, 4, 9, 2.8, 2.6, 0); stamp(s, q.x + 5, q.y - 7, [T4('#e0e4ec', '#a0a8b8', '#6a7084', '#202430'), T4('#c89a68', '#8a6440', '#5a3e24', '#24180c')]); }
      if ((q = pm(9))) { const s = spr(12, 26); for (let y = 4; y < 22; y++) { const hw = 2.4 + (y - 4) * 0.12; for (let x = Math.round(6 - hw); x <= 6 + hw; x++) sSet(s, x, y, Math.floor(y / 4) % 2); } sRect(s, 3, 1, 6, 3, 2); sRect(s, 5, 0, 2, 1, 3); sEll(s, 6, 23.5, 6, 2.5, 3); stamp(s, q.x - 6, q.y - 13, [T4('#ffffff', '#f0ece4', '#c0b8a8', '#2a2420'), T4('#ff9a8a', '#e83a3a', '#a01e1e', '#2a0808'), T4('#fffae0', '#ffe060', '#e0a020', '#2a2420'), T4('#8a8a90', '#5a5a64', '#3a3a44', '#14141c')]); for (let i = 1; i < 6; i++) { sp(q.x - 4 - i * 1.6, q.y - 11 - i * 0.5, P('#fff4b0')); sp(q.x + 4 + i * 1.6, q.y - 11 - i * 0.5, P('#fff4b0')); } }
      if ((q = pm(10))) { const s = spr(18, 7); sEll(s, 9, 3.5, 2.4, 1.4, 0); for (let i = 0; i < 9; i++) { const u = i / 8; sSet(s, 9 - u * 9, 3 - Math.sin(u * 2.4) * 2.5 + u, 0); sSet(s, 9 + u * 9, 3 - Math.sin(u * 2.4) * 2.5 + u, 0); } sSet(s, 11, 3, 1); stamp(s, q.x - 9, q.y - 4, [T4('#ffffff', '#f0f0f4', '#b8bcc8', '#3a3a48'), T4('#fff09a', '#f8c830', '#c08a10', 0)], q.x > 71); }
    }
    if (!COVER) COVER = RP(['#8a4a3a', '#6a3428', '#3a1a12']);
      return { KS, QW, QH, QG, SC, vx, spR, pm, COVER, DK };
    };
    const msA = ms; let { KS, QW, QH, QG, SC, vx, spR, pm, COVER, DK } = PAINT(0.72); const msB = ms; ms = msA; const BIG = PAINT(1); ms = msB;
    if (!COVER) COVER = RP(['#8a4a3a', '#6a3428', '#3a1a12']);
    // the cute pass, round 2: no near-black anywhere. Every dark in the panorama is lifted onto the set's tinted outline ramp
    // (OKLCH L .27 at the darkest, its own hue kept, a neutral dark turned blue-violet), so night skies are deep blue-violet
    // and every outline is a deep shade of its own colour, never black
    const toOK = p => { const v = un(p).map(c2 => { c2 /= 255; return c2 <= 0.04045 ? c2 / 12.92 : ((c2 + 0.055) / 1.055) ** 2.4; });
      const l = Math.cbrt(0.4122214708 * v[0] + 0.5363325363 * v[1] + 0.0514459929 * v[2]), m = Math.cbrt(0.2119034982 * v[0] + 0.6806995451 * v[1] + 0.1073969566 * v[2]), s = Math.cbrt(0.0883024619 * v[0] + 0.2817188376 * v[1] + 0.6299787005 * v[2]);
      const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
      return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360]; };
    const LIFT = new Map(), lift = p => { let q2 = LIFT.get(p); if (q2 !== undefined) return q2; const [L, C, h] = toOK(p);
      q2 = L >= 0.44 ? p : OK(0.3 + L * 0.33, Math.min(0.13, Math.max(C * 0.9, 0.075 - L * 0.06)), C < 0.035 ? 285 : turn(h, 290, 0.15)); LIFT.set(p, q2); return q2; };
    for (let i = 0; i < SC.length; i++) SC[i] = lift(SC[i]);
    for (let i = 0; i < BIG.SC.length; i++) BIG.SC[i] = lift(BIG.SC[i]);
    COVER = COVER.map(lift);   // the album's cloth too: a night album is deep violet, not black

    // ---------- the page: which spaces, which numbers, which are stuck; each space where it falls at the new size ----------
    const slots = S0.slots, K = slots.length, BASE = S0.base;
    slots.forEach(m => { m.X = Math.round(m.x0 * KS); m.Y = Math.round(m.y0 * KS); m.W = Math.round((m.x0 + m.w) * KS) - m.X; m.H = Math.round((m.y0 + m.h) * KS) - m.Y; m.wob = -9; m.pulse = -9; m.pat = -9; });
    const hero = slots.find(m => m.hero);
    // the set's big sticker: where each hero's body is (a share of the sticker across and down)
    const MOUTH = P('#9a3456'), BLUSH = P('#ff9ec0'), CATCH = P('#ffffff');
    // ==================== pass 2, "way more diversely cute" (founder, 2026-11-19) ====================
    // a fourth art-only stream from the hash (like R2 and R3) for every cute choice below, so the earlier streams keep their draws
    let ms4 = (parseInt(c.hash.slice(34, 42), 16) ^ parseInt(c.hash.slice(10, 18), 16) ^ 0xc2b2ae35) >>> 0;
    const R4 = () => { ms4 = (ms4 + 0x6D2B79F5) >>> 0; let t = ms4; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < 6; i++) R4();
    const pick4 = a => a[Math.floor(R4() * a.length)];
    // ---------- the faces: sixteen resting faces, each eyes + a mouth + cheeks (now and then brows and an extra), drawn as pixel
    // art at three sizes: L (a face 24+ across: the open eye 3 x 4, eyes 7 apart), M (14-23: 2 x 3, 5 apart), S (2 x 2, 3 apart).
    // Bitmap letters: e the eye (in a mouth: the mouth's line), W white, i the iris, h heart pink, r the mouth's inside, T the
    // tongue, b blush, f a deeper blush, s a sweat drop. An eye entry is [rows, dy from the eyes' top row, mirrored on the right]
    const FX = { gap: { L: 7, M: 5, S: 3 }, eh: { L: 4, M: 3, S: 2 }, ew: { L: 3, M: 2, S: 2 } };
    const EYEB = {
      open: { L: [['eee', 'eWe', 'eee', 'eee']], M: [['We', 'ee', 'ee']], S: [['We', 'ee']] },
      round: { L: [['.ee.', 'eWee', 'eeee', 'eeWe', '.ee.'], -1], M: [['.e.', 'eWe', 'eee', '.e.']], S: [['We', 'ee', 'ee'], -1] },
      anime: { L: [['.ee.', 'eWee', 'eWie', 'eiWe', '.ee.'], -1], M: [['ee', 'We', 'ii']], S: [['We', 'ii']] },
      star: { L: [['..e..', '.eWe.', 'eeeee', '.eee.', '.e.e.'], -1], M: [['.e.', 'eWe', '.e.']], S: [['.e.', 'eWe', '.e.'], -1] },
      heart: { L: [['Wh.hh', 'hhhhh', '.hhh.', '..h..']], M: [['h.h', 'hhh', '.h.']], S: [['h.h', '.h.']] },
      arc: { L: [['...', '.e.', 'e.e', 'e.e']], M: [['...', '.e.', 'e.e']], S: [['.e.', 'e.e']] },
      line: { L: [['...', '...', '...', 'eee']], M: [['..', '..', 'ee']], S: [['..', 'ee']] },
      u: { L: [['...', '...', 'e.e', '.e.']], M: [['...', 'e.e', '.e.']], S: [['e.e', '.e.']] },
      gt: { L: [['e..', '.e.', '..e', '.e.', 'e..'], -1, 1], M: [['e.', '.e', 'e.'], 0, 1], S: [['e.', '.e', 'e.'], -1, 1] },
      side: { L: [['.ee', '.We', '.ee'], 1], M: [['.e', '.e'], 1], S: [['.e', '.e']] },
    };
    const MOUTHB = {
      smile: { L: ['e...e', '.eee.'], M: ['e.e', '.e.'], S: ['e.e', '.e.'] },
      w: { L: ['e.e.e', '.e.e.'], M: ['e.e.e', '.e.e.'], S: ['e..e', '.ee.'] },
      o: { L: ['.e.', 'e.e', 'e.e', '.e.'], M: ['.e.', 'e.e', '.e.'], S: ['e', 'e'] },
      D: { L: ['eeeee', 'errre', 'eTTTe', '.eee.'], M: ['eee', 'eTe', '.e.'], S: ['eee', '.T.'] },
      flat: { L: ['eee'], M: ['ee'], S: ['ee'] },
      wavy: { L: ['ee..e', '..ee.'], M: ['e..', '.ee'], S: ['e.', '.e'] },
      blep: { L: ['.eee.', '..TT.', '..TT.'], M: ['eee', '.TT'], S: ['ee', '.T'] },
      tiny: { L: ['ee'], M: ['e'], S: ['e'] },
      pucker: { L: ['.e.', 'e.e', '.e.'], M: ['.e.', 'e.e', '.e.'], S: ['e'] },
    };
    const CHEEKB = {
      oval: { L: ['bbb', 'bbb'], M: ['bb'], S: ['bb'] }, heart: { L: ['b.b', 'bbb', '.b.'], M: ['b.b', '.b.'], S: ['bb'] },
      freckle: { L: ['f.f', '.f.'], M: ['f.f'], S: ['f'] }, lines: { L: ['.f.f.f', 'f.f.f.'], M: ['.f.f', 'f.f.'], S: ['.f', 'f.'] },
      heavy: { L: ['bbbb', 'bbbb'], M: ['bbb', 'bbb'], S: ['bb', 'bb'] },
    };
    const BROWB = { flat: { L: ['eee'], M: ['ee'] }, up: { L: ['..e', 'ee.'], M: ['.e', 'e.'] }, down: { L: ['e..', '.ee'], M: ['e.', '.e'] } };
    const SWEATB = { L: ['.s.', 'sss', 'sWs', '.s.'], M: ['.s', 'ss', 'sW'], S: ['s', 's'] };
    // [eyes, mouth, brows, extra, cheeks]: the resting faces
    const FACES = { dot: ['open', 'smile'], happy: ['arc', 'smile'], anime: ['anime', 'smile'], starry: ['star', 'D'], hearts: ['heart', 'smile'],
      wink: ['wink', 'w'], sleepy: ['line', 'tiny'], cat: ['open', 'w'], grin: ['arc', 'D'], amazed: ['round', 'o'], determined: ['open', 'flat', 'down'],
      giggle: ['gt', 'w'], shy: ['side', 'wavy', 0, 'sweat', 'lines'], content: ['u', 'smile', 0, 0, 'heavy'], blep: ['open', 'blep'], whistle: ['line', 'pucker', 0, 'note'] };
    // reactions to a tap or the table's news, two or three of each: joy (happy, hearts, a grin), surprise (wow, stars)
    const REACT = { happy: ['arc', 'D'], heart: ['heart', 'smile'], star: ['star', 'o'], wow: ['round', 'o'], giggle: ['gt', 'w'], sleepy: ['line', 'tiny'] };
    const SEYES = new Set(['open', 'arc', 'line', 'u', 'gt', 'round', 'wink', 'winkshut']), SMOUTH = { D: 'smile', w: 'smile', blep: 'smile', pucker: 'o', wavy: 'flat' };
    const OPENE = new Set(['open', 'round', 'anime', 'star', 'heart', 'side', 'wink']);
    const HEARTC = P('#ff4f86'), TONGUE = P('#ff8aa6'), MIN = OK(0.44, 0.15, 18), SWEAT = P('#9ad8ff'), BLUSHH = P('#ff8ab4'), BLUSHL = P('#f06a98');
    const stamp = (set, rows, x0, y0, mir, col) => { const w = rows[0].length; for (let j = 0; j < rows.length; j++) for (let i = 0; i < w; i++) { const ch = rows[j][mir ? w - 1 - i : i]; if (ch !== '.') { const p = col(ch); if (p) set(x0 + i, y0 + j, p); } } };
    // one face: (cx, cy) the column between the eyes and the eyes' top row; F the wearer's face; st '' resting, 'blink' or a reaction
    const faceV = (set, cx, cy, sz, F, st) => {
      let ek = F.e, mk = F.m;
      if (st === 'blink') { if (OPENE.has(ek)) ek = ek === 'wink' ? 'winkshut' : 'line'; }
      else if (st && REACT[st]) [ek, mk] = REACT[st];
      // the small face (2 x 2 eyes) only draws what reads at that size: open, closed ^^, - -, > <, u u, a wink, a round o
      if (sz === 'S') { if (!SEYES.has(ek)) ek = 'open'; mk = SMOUTH[mk] || mk; }
      const hg = FX.gap[sz] >> 1, ew = FX.ew[sz], my = cy + FX.eh[sz], inL = cx - hg - 1, inR = cx + hg + 1, oL = inL - ew + 1, oR = inR + ew - 1;
      const col = ch => ch === 'e' ? F.ec : ch === 'W' ? CATCH : ch === 'i' ? F.ic : ch === 'h' ? HEARTC : ch === 'b' ? (F.ch === 'heavy' ? BLUSHH : BLUSH) : ch === 'f' ? BLUSHL : ch === 's' ? SWEAT : ch === 'r' ? MIN : ch === 'T' ? TONGUE : 0;
      const cb = F.ch && CHEEKB[F.ch] && CHEEKB[F.ch][sz];
      if (cb) { const w = cb[0].length, mir = F.ch !== 'lines', ins = w > 4 ? 1 : 0; stamp(set, cb, oL - w + 1 + ins, my, false, col); stamp(set, cb, oR - ins, my, mir, col); }
      const eyes = ek === 'wink' ? ['open', 'arc'] : ek === 'winkshut' ? ['line', 'arc'] : [ek, ek];
      let dyE = 0;
      for (let k = 0; k < 2; k++) { const b = EYEB[eyes[k]][sz], w = b[0][0].length; dyE = Math.min(dyE, b[1] || 0);
        stamp(set, b[0], k ? inR : inL - w + 1, cy + (b[1] || 0), (k === 1 && !!b[2]) !== (eyes[k] === 'side' && !!F.flip), col); }
      const bb = F.br && BROWB[F.br][sz];
      if (bb) { const w = bb[0].length, y0 = cy - 1 - bb.length + dyE; stamp(set, bb, inL - w + 1, y0, false, col); stamp(set, bb, inR, y0, true, col); }
      if (!F.noMouth) { const mb = MOUTHB[mk][sz], w = mb[0].length; stamp(set, mb, cx - (w >> 1) + (mk === 'pucker' ? 1 : 0), my + (sz === 'S' ? 1 : 0) + (F.mdy || 0), false, ch => ch === 'e' ? F.mc : col(ch)); }
      if (F.x === 'sweat' && sz !== 'S') stamp(set, SWEATB[sz], oR + (sz === 'L' ? 3 : 2), cy - 2, false, col);
    };
    const ECOLS = [OK(0.28, 0.075, 330), OK(0.3, 0.085, 268), OK(0.31, 0.06, 45), OK(0.31, 0.06, 200)];   // plum, navy, cocoa, deep teal
    const IRIS = [OK(0.64, 0.12, 205), OK(0.6, 0.14, 300), OK(0.65, 0.14, 350), OK(0.68, 0.13, 150), OK(0.72, 0.12, 65)];
    // a wearer's face, by name: its eye colour (now and then the wearer's own outline), iris, cheeks and brows from R4
    const mkFace = (name, own, mc) => { const f = FACES[name], ec = own && R4() < 0.4 ? own : pick4(ECOLS), ic = pick4(IRIS), ch = f[4] || pick4(['oval', 'oval', 'heart', 'freckle', 'lines', 'none']), br = f[2] || (R4() < 0.08 ? 'flat' : null);
      return { name, e: f[0], m: f[1], br, x: f[3] || null, ch, ec, ic, mc: mc || MOUTH, flip: R4() < 0.5 }; };

    // ---------- the cast: nine critters that fit a kid's sticker table, each a whole little animal with its own silhouette (a
    // head on a body, its own ears, tail, snout, shell), in two to four colour morphs, none the colours of a sticker's animal (no
    // black or grey cat, no sheepdog, no yellow duck, no striped bee). Built from rounded parts into a mask (1 fur, 2 pale muzzle
    // and belly, 3 inner ear, 4 paw and foot, 5 marking, 6 nose, 7 second marking, 8 the marking's shade), each part shaded on its
    // own (a soft shine top left of the head, a shade round its lower right) and outlined in the fur's own deep colour, with a line
    // where a part sits in front of another (the chin over the body, the body over the tail) ----------
    const SPECIES = ['guinea pig', 'puppy', 'fox cub', 'raccoon', 'hedgehog', 'ladybird', 'kitten', 'koala', 'hamster'];
    const MORPHS = {
      'hamster': [{ f: [0.87, 0.095, 74] }, { f: [0.95, 0.03, 78] }, { f: [0.89, 0.035, 298] }, { f: [0.85, 0.085, 48] }],
      'guinea pig': [{ f: [0.95, 0.025, 80], k: [0.8, 0.1, 55], k2: [0.66, 0.06, 45], pat: 'patch' }, { f: [0.82, 0.1, 58], pat: 'blaze' }, { f: [0.87, 0.03, 300], k: [0.96, 0.025, 85], pat: 'patch1' }],
      'puppy': [{ f: [0.93, 0.045, 80], k: [0.7, 0.08, 55] }, { f: [0.95, 0.03, 80], k: [0.6, 0.07, 45], k2: [0.6, 0.07, 45], spot: 1 }, { f: [0.86, 0.09, 66], k: [0.73, 0.11, 52] }],
      'fox cub': [{ f: [0.74, 0.15, 50], k2: [0.98, 0.01, 80], w: [0.54, 0.08, 40] }, { f: [0.95, 0.012, 250], k2: [0.84, 0.03, 260], w: [0.76, 0.035, 280] }, { f: [0.88, 0.07, 80], k2: [0.98, 0.01, 80], w: [0.68, 0.07, 55] }],
      'raccoon': [{ f: [0.82, 0.02, 275], k: [0.58, 0.035, 285], w: [0.62, 0.03, 285] }, { f: [0.83, 0.035, 65], k: [0.59, 0.045, 45], w: [0.64, 0.04, 45] }],
      'hedgehog': [{ f: [0.93, 0.04, 75], k: [0.62, 0.07, 55] }, { f: [0.96, 0.02, 85], k: [0.8, 0.06, 80] }, { f: [0.92, 0.045, 60], k: [0.68, 0.1, 40] }],
      'ladybird': [{ f: [0.96, 0.025, 80], k: [0.64, 0.19, 28], k2: [0.42, 0.09, 350], w: [0.52, 0.05, 300] }, { f: [0.96, 0.025, 80], k: [0.74, 0.15, 52], k2: [0.97, 0.02, 85], w: [0.52, 0.05, 300] }, { f: [0.97, 0.015, 80], k: [0.78, 0.12, 355], k2: [0.98, 0.01, 0], w: [0.56, 0.06, 330] }],
      'kitten': [{ f: [0.82, 0.1, 60], k: [0.7, 0.12, 50], pat: 'tabby' }, { f: [0.96, 0.02, 85] }, { f: [0.97, 0.01, 80], k: [0.78, 0.11, 55], k2: [0.58, 0.06, 45], pat: 'calico' }],
      'koala': [{ f: [0.8, 0.02, 262] }, { f: [0.83, 0.03, 62] }, { f: [0.85, 0.035, 305] }],
    };
    const ramp3 = v => [OK(Math.min(0.975, v[0] + 0.055), v[1] * 0.75, turn(v[2], 85, 0.2)), OK(v[0], v[1], v[2]), OK(v[0] - 0.1, Math.min(0.2, v[1] * 1.05 + 0.018), turn(v[2], 290, 0.14))];
    const olOf = v => OK(0.31, Math.max(0.055, Math.min(0.11, v[1] * 0.8)), turn(v[2], 290, 0.25));
    // a critter's palette: 1-3 fur, 4 outline, 5-6 pale, 7 inner ear, 8-9 paw, 10-12 marking, 13-14 second marking, 15-16 nose
    const critPal = (sp, M) => { const f = ramp3(M.f), k = ramp3(M.k || [M.f[0] - 0.13, M.f[1] * 1.15 + 0.02, M.f[2]]), k2 = ramp3(M.k2 || M.k || [M.f[0] - 0.13, M.f[1] * 1.15 + 0.02, M.f[2]]), pl = M.p || [0.975, 0.012, 85], w = M.w || [Math.min(0.96, M.f[0] + 0.03), M.f[1] * 0.8 + 0.01, M.f[2]], a = M.a || (['puppy', 'fox cub', 'raccoon', 'hedgehog', 'koala', 'guinea pig'].includes(sp) ? [0.4, 0.05, 330] : [0.7, 0.14, 5]);
      return [0, f[0], f[1], f[2], olOf(sp === 'ladybird' || sp === 'hedgehog' ? M.k : M.f), OK(pl[0], pl[1], pl[2]), OK(pl[0] - 0.07, pl[1] + 0.02, turn(pl[2], 290, 0.3)), P('#ffb4c8'),
        OK(w[0], w[1], w[2]), OK(w[0] - 0.08, w[1] * 1.1 + 0.01, turn(w[2], 290, 0.2)), k[0], k[1], k[2], k2[1], k2[2], OK(a[0], a[1], a[2]), OK(a[0] - 0.08, a[1], turn(a[2], 290, 0.2))]; };
    const CMW = 40, CMH = 34, CMC = 19, CMF = CMH - 3;   // the mask's box, its middle column and its feet row
    const SIDEV = new Set(['guinea pig', 'hedgehog']);   // seen from the side (three-quarter): a loaf, a spiky dome
    // shape: 'sit', 'squash' (a bounce landing or a giggle), 'puff' (proud), 'nap' (lying down, a loaf), 'stand' (up on its
    // feet, carrying); side: where the tail (or the body, seen from the side) goes
    const buildCrit = (sp, M, big, shape, side) => {
      const W = CMW, H = CMH, d = new Int8Array(W * H), pt = new Int16Array(W * H), C = CMC, cx = C + 0.5, FY = CMF, s = big ? 1 : 0.9, PR = [null];
      const inE = (x, y, ex, ey, ax, ay) => ((x + 0.5 - ex) / ax) ** 2 + ((y + 0.5 - ey) / ay) ** 2 <= 1;
      const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : d[y * W + x];
      const gp = (x, y) => x < 0 || y < 0 || x >= W || y >= H || !d[y * W + x] ? 0 : pt[y * W + x] ? PR[pt[y * W + x]][4] : 2;
      const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < W && y < H) d[y * W + x] = v; };
      const box = (ex, ey, ax, ay, fn) => { for (let y = Math.max(0, Math.floor(ey - ay - 1)); y <= Math.min(H - 1, Math.ceil(ey + ay + 1)); y++) for (let x = Math.max(0, Math.floor(ex - ax - 1)); x <= Math.min(W - 1, Math.ceil(ex + ax + 1)); x++) if (inE(x, y, ex, ey, ax, ay)) fn(x, y); };
      // a part (its own shading, its group for the inner lines: 1 body, 2 head, 3 ear, 4 tail, 5 foot, 6 spines, 7 shell), or a marking on parts already there
      const E = (ex, ey, ax, ay, v, g) => { const id = PR.push([ex, ey, ax, ay, g]) - 1; box(ex, ey, ax, ay, (x, y) => { d[y * W + x] = v; pt[y * W + x] = id; }); return id; };
      const e = (ex, ey, ax, ay, v, only) => box(ex, ey, ax, ay, (x, y) => { if (at(x, y) && (!only || only.includes(at(x, y)))) d[y * W + x] = v; });
      const tri = (ax, y0, h, slope, v) => { const id = PR.push([ax, y0 + h, 2 + h / slope, h, 3]) - 1; for (let j = 0; j < h; j++) { const hw = 1 + Math.floor(j / slope); for (let x = ax - hw; x < ax + hw; x++) if (x >= 0 && x < W && y0 + j >= 0) { d[(y0 + j) * W + x] = v; if (v === 1) pt[(y0 + j) * W + x] = id; } } };
      const ears = (dx, y0, h, slope, ih) => { const aL = Math.round(cx - dx), aR = 2 * C + 1 - aL; for (const ax of [aL, aR]) { tri(ax, y0, h, slope, 1); tri(ax, y0 + (slope === 1 ? 1 : 2), ih, slope, 3); } };
      const nap = shape === 'nap', sq = shape === 'squash', pf = shape === 'puff', stn = shape === 'stand';
      // the body and the head (front view): sitting, the head's lower rows over the body's upper ones
      let hrx = 7.4 * s, hry = 6.2 * s, brx = 5.4 * s + (pf ? 0.8 : 0) + (sq ? 0.8 : 0), bry = 4.3 * s + (pf ? 0.5 : 0) - (sq ? 0.7 : 0) + (stn ? 1.4 : 0);
      if (sq) { hrx += 0.5; hry -= 0.4; }
      if (sp === 'hamster') { brx += 1.4; bry += 0.4; } else if (sp === 'koala') { hrx += 0.4; brx += 0.6; }
      let by = FY - bry + 0.6, hy = by - bry - hry + 3.6, bx = cx;
      if (nap) { brx = 9.2 * s; bry = 3.6 * s; by = FY - bry + 0.8; bx = cx + side * 3.5; hy = FY - hry + 1.2; }
      if (sp === 'hamster' && !nap) hy += 1.2;
      const FE = Math.round(hy - 0.6), dec = [];
      let head = 0, PY = Math.round(by - bry * 0.55), noFeet = nap;
      const front = !SIDEV.has(sp) && sp !== 'ladybird';
      if (front) {
        // behind the body: the tail
        if (sp === 'fox cub') { const tx = bx + side * (brx + 2.4), ty = by - (nap ? 0.5 : 2); E(tx, ty, nap ? 4.6 : 3.1, nap ? 2.8 : 5.2, 1, 4); e(tx + (nap ? side * 2.2 : 0), ty - (nap ? 0 : 2.6), nap ? 2.6 : 3.2, 2.6, 7, [1]); }
        else if (sp === 'raccoon') { const tx = bx + side * (brx + 2.2), ty = by - (nap ? 0.5 : 2); E(tx, ty, nap ? 4.6 : 2.8, nap ? 2.6 : 5.2, 1, 4); box(tx, ty, nap ? 4.6 : 2.8, nap ? 2.6 : 5.2, (x, y) => { if (at(x, y) === 1 && (nap ? Math.floor((x + 0.5 - tx) * side / 2 + 4) % 2 : Math.floor((y + 0.5 - ty + 5.2) / 2) % 2) === 1) set(x, y, 5); }); }
        else if (sp === 'kitten') { const P0 = nap ? [[2, 1.6], [4.5, 0.9], [7, 0.9], [9, 1.6]] : [[1, 2.5], [2.6, 1.4], [3.6, -0.4], [4, -2.4], [3.6, -4.4], [2.6, -5.8]]; for (const [u, v] of P0) E(bx + side * (brx - 0.4 + u), (nap ? FY - 1.2 : by) + v - (nap ? 0 : 0), 1.25, 1.25, 1, 4); }
        else if (sp === 'puppy') E(bx + side * (brx + 0.6), by - 2.6, 1.3, 2.4, 1, 4);
        E(bx, by, brx, bry, 1, 1);
        e(bx, by + bry * 0.3, brx * 0.6, bry * 0.72, sp === 'fox cub' ? 7 : 2, [1]);
        if (sp === 'kitten' && M.pat === 'calico') e(bx + side * brx * 0.5, by - bry * 0.2, brx * 0.45, bry * 0.6, 7, [1]);
        if (!noFeet) for (const k of [-1, 1]) E(cx + k * 2.7 * s, FY - 0.3, 2.1, 1.3, 4, 5);
        // the head's back pieces, then the head
        if (sp === 'kitten') ears(hrx - 3.6, Math.round(hy - hry) - 3, 5, 1, 3);
        else if (sp === 'fox cub') ears(hrx - 3.4, Math.round(hy - hry) - 4, 7, 2, 4);
        else if (sp === 'raccoon' || sp === 'hamster') for (const k of [-1, 1]) { E(cx + k * (hrx - 2.6), hy - hry + 1.5, 2.6, 2.6, 1, 3); e(cx + k * (hrx - 2.6), hy - hry + 1.7, 1.3, 1.3, sp === 'raccoon' ? 2 : 3); }
        else if (sp === 'koala') for (const k of [-1, 1]) { E(cx + k * (hrx - 0.6), hy - hry + 2.4, 3.6, 3.3, 1, 3); e(cx + k * (hrx - 0.3), hy - hry + 2.6, 2.0, 1.8, 2); }
        if (sp === 'hamster') for (const k of [-1, 1]) E(cx + k * (hrx - 1.4), hy + 2, 2.8, 2.4, 1, 2);
        if (sp === 'fox cub') for (const k of [-1, 1]) E(cx + k * (hrx - 1.8), hy + 2.4, 2.8, 2.2, 1, 2);
        head = E(cx, hy, hrx, hry, 1, 2);
        if (sp === 'fox cub') for (const k of [-1, 1]) e(cx + k * 4.2, hy + 2.6, 3.4, 2.3, 7, [1]);
        else if (sp === 'puppy') { e(cx, hy + 2.7, 3.4, 2.2, 2, [1]); if (M.spot) e(cx - 3.2, FE + 1.5, 2.6, 2.5, 7, [1]); }
        else if (sp === 'kitten') { e(cx, hy + 2.6, 2.6, 1.7, 2, [1]); if (M.pat === 'calico') e(cx - hrx * 0.55, hy - hry * 0.5, hrx * 0.5, hry * 0.45, 5, [1]);
          if (M.pat === 'tabby') { const T0 = Math.round(hy - hry) + 1; for (const [x, y] of [[C, T0], [C, T0 + 1], [C - 2, T0 + 1], [C - 2, T0 + 2], [C + 2, T0 + 1], [C + 2, T0 + 2]]) if (at(x, y) === 1) set(x, y, 5);
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) === 1 && PR[pt[y * W + x]][4] === 1 && Math.abs(x + 0.5 - bx) > brx * 0.55 && (y + Math.round(bx)) % 3 === 0) set(x, y, 5); } }
        else if (sp === 'raccoon') { for (const k of [-1, 1]) e(cx + k * 3.4, FE + 1.6, 3.7, 2.3, 5, [1]); e(cx, hy + 2.8, 3, 2.2, 2, [1, 5]); }
        else if (sp === 'hamster') e(cx, hy + 3.2, 4.2, 2.4, 2, [1]);
        else if (sp === 'koala') for (const [x, y] of [[C - 1, FE + 1], [C, FE + 1], [C + 1, FE + 1], [C - 1, FE + 2], [C, FE + 2], [C + 1, FE + 2], [C, FE + 3]]) set(x, y, 6);
        if (sp === 'puppy') for (const k of [-1, 1]) E(cx + k * (hrx - 0.4), hy - 0.6, 2.3, 4.3, 5, 3);   // the floppy ears, over the head's sides
      } else if (sp === 'ladybird') {   // a dome shell over a pale face, six short legs, two antennae
        const shy = FY - (nap ? 6 : 7.5), srx = 8.6 * s + (pf ? 0.6 : 0) + (sq ? 0.6 : 0), sry = (nap ? 6 : 7.2) * s;
        for (const k of [-1, 1]) for (const j of [0, 1, 2]) dec.push(...[[0, 0], [1, 0]].map(([i]) => [k < 0 ? C - Math.round(srx) - 1 + i - (j === 1 ? 1 : 0) : C + Math.round(srx) - i + (j === 1 ? 1 : 0), FY - 4 + j * 2 - (nap ? 0 : 1), 4]));
        E(cx, shy, srx, sry, 5, 7); for (let y = 0; y < H; y++) if (at(C, y) === 5) set(C, y, 8);
        for (const [dx, fy] of [[3, -0.6], [Math.round(srx) - 3, -0.05]]) for (const k of [-1, 1]) { const sx0 = k < 0 ? C - dx - 1 : C + dx, sy0 = Math.round(shy + fy * sry); for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (at(sx0 + i, sy0 + j) === 5) set(sx0 + i, sy0 + j, 7); }
        hy = FY - 4.4 + (nap ? 0.6 : 0); head = E(cx, hy, 5.6 * s, 4.4 * s, 1, 2); hrx = 5.6 * s; hry = 4.4 * s;
        PY = FY - 3; noFeet = true;
      } else if (sp === 'guinea pig') {   // a loaf from the side: the body behind, the head at the front, a petal ear
        const lb = nap ? 0.6 : 0; E(cx + side * 6.6, FY - 5.2 + lb, 9.4 * s + (pf ? 0.6 : 0), 5.6 * s - lb, 1, 1);
        if (M.pat === 'patch') { e(cx + side * 9, FY - 6.5, 4.4, 4, 5, [1]); e(cx + side * 2.6, FY - 3, 3, 3, 7, [1]); }
        if (M.pat === 'patch1') e(cx + side * 8, FY - 7, 5, 4, 5, [1]);
        if (!nap) for (const k of [0.6, 9.4]) E(cx + side * k, FY - 0.3, 1.9, 1.2, 4, 5);
        hy = FY - 6.4 + lb; head = E(cx, hy, 6.8 * s, 5.8 * s, 1, 2); hrx = 6.8 * s; hry = 5.8 * s;
        e(cx, hy + 3, 3.6, 2.2, 2, [1]); if (M.pat === 'blaze') for (let y = 0; y < hy + 2; y++) for (let x = C - 1; x <= C + 1; x++) if (at(x, y) === 1) set(x, y, 2);
        if (M.pat === 'patch') e(cx - side * 3.4, hy - 2.6, 3.4, 3, 5, [1]);
        E(cx + side * 4.6, hy - hry + 1.2, 2.4, 1.6, M.k ? 5 : 3, 3);
        PY = FY - 4;
      } else {   // the hedgehog from the side: a spiky dome behind, the pale face in front, its snout pointing forward, a round ear where the spines start
        const lb = nap ? 1 : 0, dx0 = cx + side * 4.4, dy0 = FY - 6.4 + lb, drx = 9.6 * s + (pf ? 0.6 : 0), dry = 7.2 * s - lb;
        const sid = PR.push([dx0, dy0, drx, dry, 6]) - 1;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + 0.5 - dx0) / (drx + 0.6), v = (y + 0.5 - dy0) / (dry + 0.6), rr = Math.hypot(u, v), th = Math.atan2(v, u * side), k = (th + Math.PI) / Math.PI * 8, tw = Math.abs(k - Math.round(k)) * 2;
          if (y + 0.5 < FY - 1 && rr <= 1 + 0.3 * (1 - tw) - 0.1 && th < 0.9) { d[y * W + x] = 5; pt[y * W + x] = sid; } }
        if (!nap) for (const k of [-1.4, 8.6]) E(cx + side * k, FY - 0.3, 1.9, 1.2, 4, 5);
        hy = FY - 5.2 + lb; hrx = 6 * s; hry = 5 * s;
        E(cx - side * 5.6, hy + 2.4, 3.2, 2, 1, 2);   // the snout
        head = E(cx, hy, hrx, hry, 1, 2);
        E(cx + side * 3.6, hy - hry + 0.8, 1.8, 1.8, 1, 3); e(cx + side * 3.6, hy - hry + 1, 0.9, 0.9, 3);
        const nx = Math.round(cx - side * 8.4); for (const [i, j] of [[0, 0], [side, 0], [0, 1], [side, 1]]) set(nx + i - (side > 0 ? 0 : 0), Math.round(hy + 1.6) + j, 6);
        PY = FY - 4;
      }
      let T = 0; while (T < H && !at(C, T)) T++;
      if (sp === 'ladybird') for (const k of [-1, 1]) for (const [x, y] of [[C - 2, T - 1], [C - 3, T - 2], [C - 5, T - 4], [C - 4, T - 4], [C - 5, T - 3], [C - 4, T - 3]]) dec.push([k < 0 ? x : 2 * C - x, y, 4]);
      // shade each part on its own ellipse, outline the whole, and draw a line where a part sits in front of one behind it
      const pix = new Uint8Array(W * H), sep = sp === 'puppy', HP = PR[head];
      let x0 = W, x1 = 0, y0 = H, y1 = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const v = d[y * W + x]; let q = 0;
        if (!v) { if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) q = 4; }
        else { const pr = PR[pt[y * W + x]] || HP, rn = ((x + 0.5 - pr[0]) / pr[2]) ** 2 + ((y + 0.5 - pr[1]) / pr[3]) ** 2, shine = pr === HP && inE(x, y, HP[0] - HP[2] * 0.42, HP[1] - HP[3] * 0.62, Math.max(1.6, HP[2] * 0.26), 1.15), rim = rn > 0.55 && (x + 0.5 > pr[0] + pr[2] * 0.25 || y + 0.5 > pr[1] + pr[3] * 0.4);
          const g = pr[4], inner = g !== 5 && [[x, y + 1], [x, y - 1], [x - 1, y], [x + 1, y]].some(([X, Y]) => { const g2 = gp(X, Y); return g2 && g2 !== g && g2 !== 5 && pt[Y * W + X] < pt[y * W + x] && !(g === 3 && g2 === 2) && !(g === 6 && g2 === 2); });
          if (inner) q = 4;
          else if (v === 1) q = shine ? 1 : rim ? 3 : 2;
          else if (v === 5) q = sep && (at(x - 1, y) === 1 || at(x + 1, y) === 1) ? 12 : shine ? 10 : rim ? 12 : 11;
          else if (v === 7) q = rim ? 14 : 13;
          else if (v === 2) q = at(x, y + 1) !== 2 || (rim && x + 0.5 > pr[0]) ? 6 : 5;
          else if (v === 3) q = 7; else if (v === 4) q = at(x, y - 1) === 4 ? 9 : 8; else if (v === 6) q = at(x, y + 1) === 6 ? 15 : 16; else if (v === 8) q = 12; else q = 4; }
        pix[y * W + x] = q; if (q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      }
      for (const [x, y] of dec) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); }
      // PY: the paws' top row (on the belly); NK: the neck's row (a scarf)
      return { pix, dec, C, FE, FY, T, rx: hrx, ry: hry, cy: hy, x0, x1, y0, y1, PY, NK: Math.round(hy + hry) - 1, side: SIDEV.has(sp) };
    };
    // ---------- this mint's cute choices (all from R4). Pass 3, "cute without trying too hard": about half the mints have a
    // critter (none ~50%, one ~40%, two ~10%), doing something calm a small animal does at a table (sitting, napping, watching
    // the packet, nibbling, peeking over the album, up on its feet sniffing); a pair naps together, sits side by side or touches
    // noses. Faces mostly plain dots or shut; the shiny, starry and heart eyes now and then. An accessory one critter in twelve;
    // a charm (one small motif) on about a quarter of the mints, the napper's z otherwise ----------
    const nCrit = (r => r < 0.5 ? 0 : r < 0.9 ? 1 : 2)(R4());
    const wpick4 = a => { let r = R4() * a.reduce((s2, x) => s2 + x[1], 0); for (const [v, w] of a) if ((r -= w) < 0) return v; return a[a.length - 1][0]; };
    const CUTE = { n: nCrit, sp: [], mo: [], face: [], acc: [], mood: null, inter: null, motif: R4() < 0.24 ? pick4(['hearts', 'notes', 'stars', 'petals', 'flowers']) : null, tailSide: R4() < 0.5 ? -1 : 1 };
    for (let k = 0; k < nCrit; k++) { let s; do s = pick4(SPECIES); while (CUTE.sp.includes(s)); CUTE.sp.push(s); CUTE.mo.push(Math.floor(R4() * MORPHS[s].length)); }
    if (nCrit) CUTE.mood = nCrit === 2 ? wpick4([['sleepy', 4], ['sit', 3], ['watch', 3]]) : wpick4([['sit', 24], ['sleepy', 18], ['watch', 18], ['nibble', 16], ['shy', 11], ['sniff', 11]]);
    if (nCrit === 2) CUTE.inter = CUTE.mood === 'sleepy' ? 'snuggle' : CUTE.mood === 'watch' ? 'beside' : wpick4([['beside', 2], ['boop', 1]]);
    // awake faces: mostly dots, ^^ or a soft u u; the rest now and then
    const CALMF = [['dot', 26], ['happy', 16], ['content', 13], ['cat', 9], ['sleepy', 4], ['amazed', 6], ['wink', 5], ['shy', 4], ['blep', 4], ['anime', 3], ['giggle', 3], ['hearts', 2], ['starry', 1]];
    for (let k = 0; k < nCrit; k++) CUTE.face.push(k === 0 && CUTE.mood === 'sleepy' ? 'sleepy' : k === 1 && CUTE.inter === 'snuggle' ? 'content' : (() => { let n; do n = wpick4(CALMF); while (CUTE.face.includes(n)); return n; })());
    const ACCS = { 'hamster': ['bow', 'flower', 'scarf'], 'guinea pig': ['bow', 'flower', 'scarf'], 'puppy': ['bow', 'scarf'], 'fox cub': ['scarf', 'flower'], 'raccoon': ['bow', 'scarf'], 'hedgehog': ['scarf', 'flower'], 'ladybird': ['bow', 'flower'],
      'kitten': ['bow', 'scarf', 'flower'], 'koala': ['bow', 'scarf', 'flower'] };
    for (let k = 0; k < nCrit; k++) CUTE.acc.push(R4() < 0.08 ? pick4(ACCS[CUTE.sp[k]]) : null);
    // (every cute choice is in CUTE from here on)
    // the critters, ready to place: masks for each shape, palette, face, accessory (and its colour: pastel, never gold or a tier's),
    // tails away from the packet for one, outward for a pair; w: its widest box
    const CMOUTH = OK(0.45, 0.12, 5), ACOL = [[0.8, 0.11, 355], [0.84, 0.09, 165], [0.8, 0.08, 235], [0.77, 0.09, 300], [0.78, 0.12, 30]];
    const CR = CUTE.sp.map((sp, k) => {
      const M = MORPHS[sp][CUTE.mo[k]], pal = critPal(sp, M), side = CUTE.n === 1 ? (PKL ? 1 : -1) : (k === 0) === PKL ? -1 : 1, shapes = {};
      for (const s of ['sit', 'nap', 'stand']) shapes[s] = buildCrit(sp, M, k === 0, s, side);
      const F = mkFace(CUTE.face[k], pal[4], CMOUTH); if (sp === 'koala') F.mdy = 2;
      const ac = ACOL[Math.floor(R4() * ACOL.length)], acc = CUTE.acc[k] ? [OK(Math.min(0.95, ac[0] + 0.08), ac[1] * 0.7, ac[2]), OK(ac[0], ac[1], ac[2]), OK(ac[0] - 0.12, ac[1] * 1.1, turn(ac[2], 290, 0.2)), OK(0.34, 0.08, turn(ac[2], 290, 0.25))] : null;
      const xs = Object.values(shapes), x0 = Math.min(...xs.map(b => b.x0)), x1 = Math.max(...xs.map(b => b.x1));
      return { k, sp, M, pal, shapes, F, acc: CUTE.acc[k], AC: acc, x0, w: x1 - x0 + 1, feel: '', feelT: -9, hopT: -9, nf: k };
    });
    const HFV = (() => { if (!hero) return null; const x = hero.x, y = hero.y;   // the subject's middle, in the roll's box, on each hero's body (facing its way)
      switch (ALBUM) {
        case 'Thunder Lizard Gulch': return [x + 3, 30];   // the mountain's slope, beside the lava
        case 'Wonders of the Air': return [x + (x > 71 ? -2.5 : 1.5), y - 2.5];   // the airship's white middle
        case 'Moon Colony': return [x - 1, y - 3];   // the ringed giant, over its ring
        case 'The Flower Show': return [x, y - 5];   // the sunflower's middle
        case 'Safari Plains': return [x, y + 10];   // the baobab's trunk
        case 'Dogs in the Park': return [x, y - 8];   // the bandstand's roof
        case 'Under the Sea': return [x + (x < 71 ? 9 : -9), y - 1];   // the whale's head
        case 'Kite Day': return [x + (x > 71 ? 11 : -12), y - 1];   // the dragon's head
        case 'Fireworks Night': return [x - 8, y - 1];   // the big burst's heart
        case 'Cup Final': return [x, y - 7];   // the cup
        case 'Spooky Hollow': return [x - 2, y - 1];   // the moon
        default: return [x + 2, y - 5];   // the jolly roger's skull
      } })();
    // pass 3 (founder: "the little faces dont need to go on everything"): no sticker wears a face. The big sticker is centred on
    // its subject (HF: the spot where its face used to sit, kept for the crops); the stickers that picture an animal keep only the
    // eyes the panorama itself draws (as in the founder's pick)
    const BW = BIG.QW, BH = BIG.QH, BSC = BIG.SC;
    const HF = hero ? [Math.round(HFV[0]) - hero.x0, Math.round(HFV[1]) - 3 - hero.y0] : null;   // the subject's middle, in the sticker
    // a packet: five stickers, shinies rarer, and now and then a gold foil (the block's, from the packet's seed)
    const packetOf = n => RD.packetOf(S0.ps, slots, n);
    let swaps = S0.swaps;
    const smalls = slots.filter(m => m.W <= 16 && m.H <= 17);
    let swapTop = (smalls.length ? smalls : slots)[Math.floor(R() * (smalls.length || K))];
    const first = S0.first;
    const PLANE = S0.PLANE, LIVING = S0.LIVING;
    // prints' tiers, lowest first: [name colour, the dimmed ground of its frame]
    const TIER = { Common: ['#ffffff', '#8f8a9e'], Core: ['#4cc9f0', '#2a7898'], Chase: ['#ffd23f', '#a37f1a'], Legend: ['#ff6ad5', '#a33a8a'], Unique: ['#1afe49', '#1afe49'] };
    // the colour tier (the re-tier, docs/RETIER-07.md): worked out by the roll block's ctOf when asked, so a sticker stuck in or
    // upgraded later takes its own. No draws here.
    const ctOf = (m, gold) => RD.ctOf(S0, m, gold);
    // the guest from Weightless: a swap left on the table, its astronaut drifting on a scrap of starry sky
    const GUEST = S0.GUEST;
    const guestM = GUEST ? { name: 'The Astronaut from Weightless', W: 12, H: 15, tb: { w: 12, h: 15, ox: 0, oy: 0 }, guest: true, no: 0, px: (() => { const W = 12, H = 15, px = new Uint32Array(W * H), sky = [P('#1a2458'), P('#243070'), P('#ffffff'), P('#a8b8e8')], suit = [P('#ffffff'), P('#d8dce8'), P('#9aa0b8')], visor = [P('#f0c040'), P('#a07818'), P('#fff4b0')], ol = P('#3a3e66');
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) px[j * W + i] = ((i * 7 + j * 13) % 29 === 0) ? sky[2] : ((i * 5 + j * 3) % 37 === 0) ? sky[3] : j < 8 ? sky[0] : sky[1];
      const dot = (x, y, cc) => { if (x >= 0 && y >= 0 && x < W && y < H) px[y * W + x] = cc; };
      const MAP = ['..oooo..', '.oLLLLo.', 'oLVVVMMo', 'oLVWVMMo', 'oLVVVMDo', '.oMMMMo.', 'oLLMMMDo', 'oLLMMMDo', '.oLMoMDo', '.oLo.oDo', '..o...o.'];
      for (let j = 0; j < MAP.length; j++) for (let i = 0; i < 8; i++) { const ch = MAP[j][i]; if (ch !== '.') dot(2 + i, 2 + j, ch === 'o' ? ol : ch === 'L' ? suit[0] : ch === 'M' ? suit[1] : ch === 'D' ? suit[2] : ch === 'V' ? visor[0] : visor[2]); }
      return px; })() } : null;
    // ---------- traits: the rolled ones ----------
    for (const [k, v] of ProtoRolls.shown(c)) c.trait(k, v);
    c.trait('Edition', leg ? 'Legendary \u00b7 ' + leg.name : 'Standard');
    let legCfg = null;
    if (leg) {
      const LR = leg.R;
      if (leg.id === 0) {
        legCfg = {
          spec: c.trait('Foil Spectrum', LR.pick(['Prismatic Rainbow', 'Sunset Aurora', 'Glacier Opal', 'Golden Prism'])),
          pat: c.trait('Foil Pattern', LR.pick(['Cracked Ice', 'Starburst Wave', 'Cosmos Dots'])),
          fin: c.trait('Foil Finish', LR.pick(['Silver Bevel', 'Gold Emboss', 'Holo Frame'])),
        };
      } else if (leg.id === 1) {
        legCfg = {
          terrain: c.trait('Lunar Terrain', LR.pick(['Mare Tranquillitatis', 'Tycho Highlands', 'Darkside Basalt', 'Eclipse Rim'])),
          phase: c.trait('Earthrise Phase', LR.pick(['Crescent Rise', 'Gibbous Zenith', 'Half Earthshine'])),
          feat: c.trait('Starlight Feature', LR.pick(['Meteor Shower', 'Crater Rays', 'Orbital Beacon'])),
        };
      } else {
        legCfg = {
          scheme: c.trait('Neon Scheme', LR.pick(['Cyber Magenta', 'Electric Mint', 'Laser Sunset', 'Ultraviolet Gold'])),
          grid: c.trait('Desk Grid', LR.pick(['Synth Grid', 'Starfield Desk', 'Rain Streaks'])),
          fx: c.trait('Glow Effect', LR.pick(['Neon Pulse', 'Firefly Spores', 'Scanline CRT'])),
        };
      }
    }

    // ---------- the camera, flat (pixel art is never warped or sheared): from the chair, a strip of wall with the lamp's shade
    // at the top (its height per mint), or one in four standing over it (no wall); the album a little to one side ----------
    const TD = R3() < 0.25, HW = TD ? 0 : 10 + Math.floor(R3() * 5);
    const ABOVE = STAGE === 'Album Above', AWD = QW + 12, AHT = QH + 19;
    const AX0 = 2 + Math.floor(R3() * (G - AWD - 3)), AX1 = AX0 + AWD - 1;
    const AY0 = ABOVE ? HW + 2 + Math.floor(R3() * 2) : G - 2 - Math.floor(R3() * 2) - AHT + 1, AY1 = AY0 + AHT - 1;
    const PTOP = AY0 + 1, PBX = AX0 + 6, PBY = AY0 + 10, PBOT = PBY + QH + 5, GX = PBX + QG;   // the paper's top row, the picture box, the paper's last row, the fold
    // the strip of table beside the album: the packet at one end, the hamster beside it, the swaps at the other, the loose
    // stickers between
    const SY0 = ABOVE ? AY1 + 4 : HW + 2, SY1 = ABOVE ? G - 2 : AY0 - 4;
    const PKW = 18, PKH = Math.min(24, SY1 - SY0 - 1), PKX = PKL ? 4 + Math.floor(R3() * 2) : G - PKW - 4 - Math.floor(R3() * 2), PKY = Math.round((SY0 + SY1) / 2 - PKH / 2);
    // pass 2: the critters (none, one or two) sit on the album's near edge beside the packet, the lead nearest it, a pair a game's
    // width apart; the swaps wad on the table at their side; the loose stickers spread over the rest of the strip
    const CGAP = CR.length > 1 ? { beside: 2, boop: 0, snuggle: 0 }[CUTE.inter] : 0, CW = CR.reduce((s, k) => s + k.w, 0) + CGAP, CRX = PKL ? PKX + PKW + 1 : PKX - 1 - CW;
    const FEET = ABOVE ? AY1 + 15 : AY0;
    { let x = CRX; for (const cr of PKL ? CR : CR.slice().reverse()) { cr.peek = cr.k === 0 && CUTE.mood === 'shy' && !ABOVE && !['hedgehog', 'guinea pig', 'ladybird'].includes(cr.sp); cr.ox = x - cr.x0; cr.oy = FEET - CMF + (cr.peek ? 5 : 0); x += cr.w + CGAP; } }
    const SWX = PKL ? CRX + CW + 10 : CRX - 10, SWY = Math.round((SY0 + SY1) / 2) + (ABOVE ? 1 : -1);
    const LA = PKL ? SWX + 11 : 5, LB = PKL ? G - 5 : SWX - 11;   // round 3: 5 px in from the frame (T4)
    const lampX = R() < 0.5 ? AX0 + 16 + Math.floor(R() * 26) : AX1 - 16 - Math.floor(R() * 26), lampY = AY0 + 26;
    // round 3: a sticker is drawn from the stickers' own picture (scale 1), so a stuck one is bigger than its space (1.4 times
    // across): centred on its space, as big as the page lets it be. It stays on its own page (clear of the fold, the page edges
    // and the page numbers) and 3 px clear of the stickers already in and 2 px clear of the spaces still empty: it slides away
    // from one while its space's middle stays under it, else that side is trimmed (never below its space's size). A crop is
    // { w, h, ox, oy } in the sticker's picture; m.pg adds where it sits on the page
    const GXL = GX - 5, GXR = GX + 5, PGN = [[AX0 + 4, PBOT - 7, 13, 8], [AX1 - 16, PBOT - 7, 13, 8]];
    function pgPlace(m) {
      const left = m.X + m.W / 2 < QG, xa = left ? AX0 + 4 : GXR, xb = left ? GXL : AX1 - 4, ya = PBY - 3, yb = PBY + QH + 2;
      const scx = PBX + m.X + m.W / 2, scy = PBY + m.Y + m.H / 2, mw = Math.min(m.w, m.W), mh = Math.min(m.h, m.H);
      let w = m.w, h = m.h, ox = 0, oy = 0;
      if (w > xb - xa + 1) { const e = w - (xb - xa + 1); ox += e >> 1; w -= e; }
      if (h > yb - ya + 1) { const e = h - (yb - ya + 1); oy += e >> 1; h -= e; }
      let x = Math.max(xa, Math.min(xb - w + 1, Math.round(scx - w / 2))), y = Math.max(ya, Math.min(yb - h + 1, Math.round(scy - h / 2)));
      const obs = [];
      for (const o of slots) if (o !== m) { if (o.stuck && o.pg) obs.push([o.pg.x, o.pg.y, o.pg.w, o.pg.h, 3]); else obs.push([PBX + o.X, PBY + o.Y, o.W, o.H, o.stuck ? 3 : 2]); }   // one not placed yet keeps its own space
      for (const r of PGN) obs.push([r[0], r[1], r[2], r[3], 1]);
      const hits = (X, Y, W2, H2, o) => X < o[0] + o[2] + o[4] && X + W2 + o[4] > o[0] && Y < o[1] + o[3] + o[4] && Y + H2 + o[4] > o[1];
      const free = (X, Y) => X >= xa && X + w - 1 <= xb && Y >= ya && Y + h - 1 <= yb && scx >= X + 2 && scx <= X + w - 2 && scy >= Y + 2 && scy <= Y + h - 2 && !obs.some(o => hits(X, Y, w, h, o));
      for (let it = 0; it < 40; it++) {
        const o = obs.find(q => hits(x, y, w, h, q)); if (!o) break;
        const pR = x + w + o[4] - o[0], pL = o[0] + o[2] + o[4] - x, pD = y + h + o[4] - o[1], pU = o[1] + o[3] + o[4] - y;
        const ax = [[Math.min(pR, pL), 0, pR <= pL], [Math.min(pD, pU), 1, pD <= pU]].sort((a2, b2) => a2[0] - b2[0]);
        let done = false;
        for (const [pen, axis, far] of ax) {
          const nx = axis ? x : far ? x - pen : x + pen, ny = axis ? (far ? y - pen : y + pen) : y;
          if (free(nx, ny)) { x = nx; y = ny; done = true; break; }
        }
        if (!done) for (const [pen, axis, far] of ax) {
          if (axis === 0 && w - pen >= mw) { if (!far) { x += pen; ox += pen; } w -= pen; done = true; break; }
          if (axis === 1 && h - pen >= mh) { if (!far) { y += pen; oy += pen; } h -= pen; done = true; break; }
        }
        if (!done) {   // no room either way: trimmed as far as its space allows on the nearer side, it overlaps that one a little
          const [pen, axis, far] = ax[0], k = Math.min(pen, axis ? h - mh : w - mw);
          if (k > 0) { if (axis === 0) { if (!far) { x += k; ox += k; } w -= k; } else { if (!far) { y += k; oy += k; } h -= k; } }
          obs.splice(obs.indexOf(o), 1);
        }
      }
      return { x, y, w, h, ox, oy };
    }
    // the same sticker loose on the table, on the swaps wad or in the packet's window: a crop of at most mw x mh round its
    // subject (the big sticker round its face)
    const cropOf = (m, mw, mh) => { const w = Math.min(m.w, mw), h = Math.min(m.h, mh), fx = m === hero ? HF[0] : m.w / 2, fy = m === hero ? HF[1] + 3 : m.h / 2;
      return { w, h, ox: Math.max(0, Math.min(m.w - w, Math.round(fx - w / 2))), oy: Math.max(0, Math.min(m.h - h, Math.round(fy - h / 2))) }; };
    const TBH = Math.min(22, SY1 - SY0 - 3);
    for (const m of slots) { m.tb = cropOf(m, 22, TBH); m.sw = cropOf(m, 16, 16); m.pg = null; }
    slots.filter(m => m.stuck).sort((p, q2) => (q2 === hero) - (p === hero) || q2.w * q2.h - p.w * p.h).forEach(m => { m.pg = pgPlace(m); });
    const PGO = slots.slice().sort((p, q2) => (p === hero) - (q2 === hero));   // drawn in this order: the big sticker on top

    // ---------- the still parts: table, album, pale print, empty spaces ----------
    const BASEB = new Uint32Array(G * G);
    const bset = (x, y, p) => { if (x >= 0 && y >= 0 && x < G && y < G) BASEB[y * G + x] = p; };
    const brect = (x, y, w, h, p) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) bset(x + i, y + j, p); };
    const nz = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
    const ts = Math.floor(R() * 999);
    if (TABLE === 'Pine Desk') {
      // the wood, per mint: pine, honey oak, pale birch, a darker walnut or a painted-over sage; planks 11 to 17 deep, calm grain
      const WOODS = [['#e8bc80', '#dcae72', '#f4cc92', '#b8844e', '#cc9a60'], ['#dca26a', '#cf945e', '#e8b47c', '#a46a40', '#b87e50'], ['#f0dcb0', '#e6cea0', '#faeac4', '#c0a070', '#d4b484'], ['#c08a62', '#b07a54', '#cc9a70', '#80523a', '#946246'], ['#d8d6b0', '#cccaa2', '#e4e2c0', '#9c9a78', '#b4b28c']];
      const W = RP(WOODS[R2() < 0.34 ? 0 : 1 + Math.floor(R2() * 4)]), PLK = 11 + Math.floor(R2() * 7);
      // round 3: calm boards in two values: the plank, and its seams (long ones between the planks, a butt joint in each, staggered)
      const SEAM = mix(W[0], W[3], 0.45), jo = Math.floor(R2() * 40);
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const pl = Math.floor(y / PLK), v = y % PLK; BASEB[y * G + x] = v === 0 || (x + jo + pl * 53) % 97 === 0 ? SEAM : W[0]; }
    } else if (TABLE === 'Rag Rug') {
      const RUG = [RP(['#f0b498', '#e09a80', '#b47460']), RP(['#f6e0aa', '#e8ca8e', '#bca068']), RP(['#b8cce0', '#9cb4ce', '#7a90ac']), RP(['#cad6a6', '#b0be8a', '#8a9868']), RP(['#f0c8c8', '#deb0b4', '#b48a90'])];
      const ord = shuffle([0, 1, 2, 3, 4]).slice(0, 3), cx = 30 + R() * 65, cy = ABOVE ? 190 : -60, OAT = P('#e4d4b8'), RUGM = RUG.map(r => r.map(p => mix(p, OAT, 0.3)));
      // round 3: a braided oval rug in two close values of one colour, in even bands
      const RR = RUGM[ord[0]];
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const d = Math.hypot((x + 0.5 - cx) / 1.5, y + 0.5 - cy); BASEB[y * G + x] = Math.floor(d / 5) % 2 ? RR[1] : RR[0]; }
    } else if (TABLE === 'Patchwork Quilt') {
      const FAB = [['#fcd4ce', '#f4c2bc'], ['#d0e4f4', '#c0d8ec'], ['#fcecc4', '#f4e0b0'], ['#d8ecc4', '#c8e0b4'], ['#e8dcf4', '#dccce8'], ['#fcf4e6', '#f2e6d4']].map(RP);
      const Q = 16, qx = Math.floor(R() * Q), qy = Math.floor(R() * Q), F2 = FAB[Math.floor(R() * 6)];   // round 2: one fabric in two close values, calm
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const u = (x + qx) % Q, v = (y + qy) % Q, col = Math.floor((x + qx) / Q), row = Math.floor((y + qy) / Q);
        BASEB[y * G + x] = u === 0 || v === 0 ? F2[1] : F2[(col + row) % 2 === 0 || nz(col, row, ts) < 0.3 ? 0 : 1];
      }
    } else {
      // oilcloth: a soft ground, a faint diagonal weave and a printed flower every 12, whole or not at all
      const OIL = [['#fbf4e2', '#f0e8d2', '#f06a7a', '#5aae7a', '#ffd25a', '#6a9ae0'], ['#e6f6ea', '#d8ecde', '#f07a96', '#5aa07a', '#fffaea', '#f0a05a'], ['#e8f0fc', '#d8e4f4', '#6a8ae0', '#6aae8a', '#ffe08a', '#f07a7a'], ['#fff4d0', '#f4e6bc', '#f06a5a', '#7aae5a', '#ffffff', '#b07ad0']];
      const O = RP(OIL[R2() < 0.4 ? 0 : 1 + Math.floor(R2() * 3)]), ox = Math.floor(R() * 12), FL2 = mix(O[0], O[2], 0.22);
      // round 3: calm: the ground and one soft tint, a little four-petal flower every 12, rows offset
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const u = (x + ox) % 12, v = y % 12, row = Math.floor(y / 12), dx = u - (row % 2 ? 3 : 9), dy = v - 6;
        BASEB[y * G + x] = (Math.abs(dx) + Math.abs(dy) === 1) || (dx === 0 && dy === 0) ? FL2 : O[0];
      }
    }
    // the album's format (art only): a hardback with a ribbon, a ring binder, a scrapbook of sugar paper tied with cord, a stapled
    // annual with a printed band, a spiral-bound book; dealt (card * 2 + 3) mod 5 at mint, else from make's stream
    const FORMATS = ['Hardback', 'Ring Binder', 'Scrapbook', 'Stapled Annual', 'Spiral-Bound'], fq = R(), sq = R();
    const FMT = FORMATS[S0.deal && S0.deal.card != null ? (S0.deal.card * 2 + 3) % 5 : Math.floor(fq * 5)];
    const SUGAR = [['#b4c0dc', '#9aa8c8'], ['#ecbcb8', '#d8a4a0'], ['#e6d09e', '#d0b884'], ['#b8d8b4', '#9cc29a'], ['#ccbadc', '#b4a0c8']][Math.floor(sq * 5)];
    const CV = FMT === 'Scrapbook' ? RP(['#c8a078', '#a87e56', '#7a5434']) : FMT === 'Stapled Annual' ? RP(['#ffffff', '#ece8e0', '#c0b8a8']) : COVER;
    const CVO = mul(CV[2], 0.72, [0.96, 0.92, 1.06]);   // the cover's outline: its own colour, deeper
    const SHADE = (p, f) => mul(p, f || 0.66, [0.92, 0.9, 1.06]);   // shadow: mixed toward the room's lilac, never grey
    // a rounded box: corners cut by a pixel, a one-pixel outline round it
    const rbox = (x0, y0, x1, y1, fill, ol, set) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const ex = x === x0 || x === x1, ey = y === y0 || y === y1; if (ex && ey) continue; set(x, y, ex || ey || ((x === x0 + 1 || x === x1 - 1) && (y === y0 + 1 || y === y1 - 1)) ? ol : fill(x, y)); } };
    // its shadow on the table, then the cover, the paper, the page edges
    rbox(AX0 + 2, AY0 + 2, AX1 + 2, AY1 + 2, (x, y) => SHADE(BASEB[y * G + x]), null, (x, y, p) => { if (x >= 0 && y >= 0 && x < G && y < G) BASEB[y * G + x] = p || SHADE(BASEB[y * G + x]); });
    rbox(AX0, AY0, AX1, AY1, (x, y) => x === AX0 + 1 || y === AY0 + 1 ? CV[0] : x === AX1 - 1 || y === AY1 - 1 ? CV[2] : CV[1], CVO, bset);
    const aged = COND === 'Crisp' ? 0 : 1;
    const PAPER = P(FMT === 'Scrapbook' ? SUGAR[0] : FMT === 'Hardback' ? (aged ? '#f6ecd4' : '#fcf4e2') : FMT === 'Stapled Annual' ? (aged ? '#f8f4ea' : '#fffdf8') : (aged ? '#f4f0e4' : '#fcfaf2'));
    const PAPER2 = FMT === 'Scrapbook' ? P(SUGAR[1]) : FMT === 'Hardback' ? P(aged ? '#e8dcc0' : '#eee4cc') : mix(PAPER, P('#c4bcc8'), 0.45), EDGEC = FMT === 'Hardback' ? P('#ddd0b4') : mix(PAPER, P('#b4aab8'), 0.4);
    brect(AX0 + 2, PTOP, AWD - 4, PBOT - PTOP + 1, PAPER);
    for (let x = AX0 + 2; x <= AX1 - 2; x++) for (let k = 0; k < 2; k++) bset(x, PBOT + 1 + k, k === 1 ? mul(EDGEC, 0.8, [1, 1, 1.03]) : (x % 4 === 1 ? PAPER2 : mix(EDGEC, PAPER, 0.5)));   // the edges of the pages
    // the pale print of the panorama (a night picture printed a little stronger)
    const NIGHTP = ['Moon Colony', 'Fireworks Night', 'Spooky Hollow'].includes(ALBUM) || (DK && (ALBUM === 'Under the Sea' || ALBUM === 'Cup Final'));
    // round 3: a night picture is printed deep blue-violet (276's after-hours night: OKLCH hue about 282, mid-dark, never grey-mauve
    // or teal); its dull colours turn to that hue, its bright accents keep theirs. Green Fog keeps its greens (the print's name)
    const NMAP = new Map(), night = p => { let q2 = NMAP.get(p); if (q2 !== undefined) return q2; const [L, C, h] = toOK(p);
      let f = Math.max(0, Math.min(1, 1 - C / 0.15)) * (L < 0.75 ? 0.85 : 0.4); if (PRINT === 'Green Fog' && h > 110 && h < 200) f *= 0.2;
      q2 = OK(Math.min(0.9, 0.2 + L * 0.66), Math.max(C * 0.9, L < 0.7 ? 0.075 : 0.03), turn(h, 282, f)); NMAP.set(p, q2); return q2; };
    for (let y = 0; y < QH; y++) for (let x = 0; x < QW; x++) BASEB[(PBY + y) * G + PBX + x] = NIGHTP ? night(SC[y * QW + x]) : mix(SC[y * QW + x], PAPER, 0.56);
    brect(PBX - 1, PBY - 1, QW + 2, 1, PAPER2); brect(PBX - 1, PBY + QH, QW + 2, 1, PAPER2);
    // every space: a flat pale card, a one-colour dashed edge, its number on a clean patch (the stickers cover the
    // ones you have)
    const SPACE = FMT === 'Hardback' ? P(aged ? '#efe4cc' : '#f6eedc') : mix(PAPER, P(aged ? '#f8f0e0' : '#ffffff'), 0.4), DASH = FMT === 'Hardback' ? P('#bcb094') : mix(PAPER, P('#7a6e7c'), 0.4), INK = P('#f0506a');
    let buf;
    const dashes = (m, col, ph) => { const x0 = PBX + m.X, y0 = PBY + m.Y, set = (x, y) => { buf[y * G + x] = col; }; for (let i = 0; i < m.W; i++) if ((i + ph) % 3 !== 2) { set(x0 + i, y0); set(x0 + m.W - 1 - i, y0 + m.H - 1); } for (let j = 0; j < m.H; j++) if ((j + ph) % 3 !== 2) { set(x0 + m.W - 1, y0 + j); set(x0, y0 + m.H - 1 - j); } };
    const numW = m => micro.width(String(m.no));
    // round 3: an empty space is quiet, so the stickers in carry the page: a flat card only a little paler than the print under it
    // (on a night page a little lighter violet), its dashed edge one soft step deeper, its number small and soft
    for (const m of slots) {
      const x0 = PBX + m.X, y0 = PBY + m.Y; let r = 0, g = 0, b = 0, n = 0;
      for (let j = 0; j < m.H; j++) for (let i = 0; i < m.W; i++) { const v = un(BASEB[(y0 + j) * G + x0 + i]); r += v[0]; g += v[1]; b += v[2]; n++; }
      const avg = pk(Math.round(r / n), Math.round(g / n), Math.round(b / n)), sp2 = NIGHTP ? mix(avg, P('#c8c0f0'), 0.3) : mix(avg, P('#ffffff'), 0.55);
      m.space = sp2; m.dash = mix(sp2, P(NIGHTP ? '#3a3070' : '#8a7a9a'), NIGHTP ? 0.35 : 0.25); m.ink = mix(sp2, P(NIGHTP ? '#2e2660' : '#7a6a88'), NIGHTP ? 0.5 : 0.45);
      for (let j = 0; j < m.H; j++) for (let i = 0; i < m.W; i++) bset(x0 + i, y0 + j, sp2);
      for (let i = 0; i < m.W; i++) if (i % 3 !== 2) { bset(x0 + i, y0, m.dash); bset(x0 + i, y0 + m.H - 1, m.dash); }
      for (let j = 0; j < m.H; j++) if (j % 3 !== 2) { bset(x0, y0 + j, m.dash); bset(x0 + m.W - 1, y0 + j, m.dash); }
    }
    const pgNo = 2 + 2 * Math.floor((BASE - 1) / 12);
    // the format's binding, over the fold: rings, a wire coil, two staples and a printed band, cord ties, a ribbon
    { const MET = RP(['#ffffff', '#d4d8e6', '#9aa0b4', '#4a4e66']), OUT = ABOVE ? AY1 + 1 : AY0 - 1, dir = ABOVE ? 1 : -1;
      if (FMT === 'Ring Binder') for (const ry of [PBY + 8, PBY + Math.round(QH / 2), PBY + QH - 9]) {
        const RM = ['.oo..', 'oWLo.', 'oL.Do', 'oL.Do', 'oL.Do', 'oLDDo', '.ooo.'];
        for (let j = 0; j < RM.length; j++) for (let i = 0; i < 5; i++) { const ch = RM[j][i]; if (ch !== '.') bset(GX - 2 + i, ry - 3 + j, ch === 'o' ? MET[3] : ch === 'W' ? MET[0] : ch === 'L' ? MET[1] : MET[2]); }
      }
      const underCoil = y => slots.some(m => PBX + m.X <= GX + 3 && PBX + m.X + m.W - 1 >= GX - 3 && y >= PBY + m.Y - 2 && y <= PBY + m.Y + m.H + 1);
      if (FMT === 'Spiral-Bound') for (let y = PBY - 1; y < PBOT - 3; y += 6) if (!underCoil(y) && !underCoil(y + 3)) { const CL = ['.ooooo.', 'oWWLLLo', 'oLLLLDo', '.ooooo.']; for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) { const ch = CL[j][i]; if (ch !== '.') bset(GX - 3 + i, y + j, ch === 'o' ? MET[3] : ch === 'W' ? MET[0] : ch === 'L' ? MET[1] : MET[2]); } }   // chunky wire loops, 4 tall, one every 6
      if (FMT === 'Stapled Annual') { brect(AX0 + 2, PTOP, AWD - 4, 7, mix(COVER[0], P('#ffffff'), 0.78)); brect(AX0 + 2, PTOP + 7, AWD - 4, 1, COVER[0]);   // the printed band: the set's pastel card, outlined in the cover's colour
        for (const sy of [PBY + 14, PBY + QH - 18]) { brect(GX, sy, 1, 5, MET[1]); bset(GX, sy, MET[0]); bset(GX + 1, sy + 4, MET[3]); } }
      // (round 3: the scrapbook's cord and the hardback's ribbon, which stuck out beside the hamster, are gone)
    }
    // the light: the hanging lamp, warm, one key light and one ambient. Every pixel is ambient + key x its share of the key; the
    // share is stepped and dithered (4x4 Bayer) between neighbouring steps, so the pool has no hard ring and no blend through grey
    const LIR = new Float32Array(G * G), LIG = new Float32Array(G * G), LIB = new Float32Array(G * G);
    const lw = R2(), PR = 78 + R2() * 26, AMB = [0.79, 0.8, 0.9], KEY = [0.27, 0.2 + 0.04 * lw, 0.06 + 0.06 * lw], NST = 8;
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      // round 3 (T2): the lamp's light is a flat pool on the table, a warm core inside a softer ring, each edge a thin ordered
      // dither two pixels wide; never a stepped wash
      const r = Math.hypot(x - lampX, (y - lampY) * 0.9), step = (R0, v) => r < R0 - 1 ? v : r > R0 + 1 ? 0 : bay(x, y) < (R0 + 1 - r) / 2 ? v : 0;
      const q = Math.max(step(PR * 0.88, 0.5), step(PR * 0.56, 1));
      let L = 1;
      if (y >= PTOP && y <= PBOT && x > AX0 + 1 && x < AX1 - 1) { const g = x - GX; L *= g === -2 ? 0.9 : g === -1 ? 0.8 : g === 0 ? 0.74 : g === 1 ? 0.86 : 1; }   // the fold's shadow
      const i = y * G + x; LIR[i] = (AMB[0] + KEY[0] * q) * L; LIG[i] = (AMB[1] + KEY[1] * q) * L; LIB[i] = (AMB[2] + KEY[2] * q) * L;
    }
    // the album's wear, laid over everything it touches: [index, colour, how much of it (0: all)]
    const OVER = [], ov = (x, y, p, al) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < G && y < G) OVER.push([y * G + x, p, al || 0]); };
    const CURL = [];
    if (COND === 'Dog-Eared') {
      // a page corner turned right over, 10 to 16 across: the page under it, the flap's back lit at the fold, its shadow
      const D = 10 + Math.floor(R3() * 7), cn = R3(), sx = cn < 0.45 || cn >= 0.8 ? 1 : -1, top = cn >= 0.8, cx = sx > 0 ? AX1 - 2 : AX0 + 2, cy = top ? PTOP : PBOT, sy = top ? -1 : 1;
      const UNDER = mix(PAPER, P('#b8a8b0'), 0.3), BACK = [mix(PAPER, P('#ffffff'), 0.5), mix(PAPER, P('#ffffff'), 0.15), mix(PAPER, P('#b0a0a8'), 0.25)], FOLD = mix(PAPER, P('#7a6478'), 0.55);
      for (let j = 0; j <= D; j++) for (let i = 0; i <= D; i++) {
        const s = i + j, X = cx - sx * i, Y = cy - sy * j;
        if (i === D || j === D) { if (s > D - 1) ov(X, Y, P('#5a4060'), 0.3); continue; }
        if (s < D - 1) ov(X, Y, UNDER);
        else if (s === D - 1 || i === D - 1 || j === D - 1) ov(X, Y, FOLD);
        else { const u = (s - D) / (D - 1); ov(X, Y, u < 0.3 ? BACK[0] : u < 0.7 ? BACK[1] : BACK[2]); }
      }
      const got = slots.filter(m => m.stuck); for (let k = 0; k < Math.min(2, got.length); k++) CURL.push({ m: got[Math.floor(R3() * got.length)], cx: R3() < 0.5 ? 0 : 1, cy: R3() < 0.6 ? 1 : 0 });
    }
    // a clear spot on the page for a mark of w x h (clear of every space, the stickers in and the marks already made), from R3
    const MARKS = [], clearSpot = (w, h) => { for (let k = 0; k < 40; k++) { const x = PBX + 2 + Math.floor(R3() * (QW - w - 4)), y = PBY + 2 + Math.floor(R3() * (QH - h - 4));
      if (Math.abs(x + w / 2 - GX) < w / 2 + 5) continue;
      const rs = slots.map(m => m.stuck && m.pg ? [m.pg.x, m.pg.y, m.pg.w, m.pg.h] : [PBX + m.X, PBY + m.Y, m.W, m.H]).concat(MARKS);
      if (rs.some(q2 => x < q2[0] + q2[2] + 2 && x + w + 2 > q2[0] && y < q2[1] + q2[3] + 2 && y + h + 2 > q2[1])) continue;
      MARKS.push([x, y, w, h]); return [x, y]; } return null; };
    if (COND === 'Tea-Ringed') {
      // round 3: one clean tea ring in a clear part of the page (a flat 1 px circle, broken where the cup lifted), no cup on the album
      R(); R(); R();
      const r = 5 + Math.floor(R3() * 2), at = clearSpot(2 * r + 1, 2 * r + 1) || [PBX + 4, PBY + QH - 2 * r - 5], cx = at[0] + r, cy = at[1] + r, gap = R3() * 6.28;
      const RING = NIGHTP ? P('#c89a78') : mix(PAPER, P('#c08850'), 0.62);
      let px2 = r, py2 = 0, er = 1 - r; const pts = [];
      while (px2 >= py2) { for (const [u, v] of [[px2, py2], [py2, px2], [-py2, px2], [-px2, py2], [-px2, -py2], [-py2, -px2], [py2, -px2], [px2, -py2]]) pts.push([u, v]); py2++; if (er < 0) er += 2 * py2 + 1; else { px2--; er += 2 * (py2 - px2) + 1; } }
      for (const [u, v] of pts) { const ga = Math.abs(((Math.atan2(v, u) - gap + 9.42) % 6.28) - 3.14); if (ga > 0.5) bset(cx + u, cy + v, RING); }
    }
    if (COND === 'Felt-Tipped') {
      // round 3: a felt pen got at it, but neatly: a star, and up to two more of a heart, a tick or a ring round a space still
      // wanted, each a small clean pixel mark in the one pen, in a clear part of the page (a sticker stuck later goes over them)
      R(); R(); const col = P(['#f04a7a', '#3a7af0', '#2aaa5a'][Math.floor(R() * 3)]);
      const SPR = { star: ['....x....', '...xxx...', 'xxxxxxxxx', '.xxxxxxx.', '..xxxxx..', '.xxxxxxx.', '.xxx.xxx.', 'xx.....xx'], heart: ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'], tick: ['.....xx', '....xx.', 'xx.xx..', '.xxx...', '..x....'] };
      const mark = k => { const sp3 = SPR[k], at = clearSpot(sp3[0].length, sp3.length); if (!at) return; for (let j = 0; j < sp3.length; j++) for (let i = 0; i < sp3[j].length; i++) if (sp3[j][i] === 'x') bset(at[0] + i, at[1] + j, col); };
      mark('star');
      const empty = slots.filter(m => !m.stuck), nd = Math.floor(R3() * 3);
      for (let k = 0; k < nd; k++) {
        const d = ['ring', 'heart', 'tick', 'heart'][Math.floor(R3() * 4)];
        if (d === 'ring' && empty.length) { const m = empty[Math.floor(R3() * empty.length)], x0 = PBX + m.X - 2, y0 = PBY + m.Y - 2, x1 = PBX + m.X + m.W + 1, y1 = PBY + m.Y + m.H + 1;
          if (slots.some(o => o.stuck && o.pg && x0 <= o.pg.x + o.pg.w && x1 >= o.pg.x - 1 && y0 <= o.pg.y + o.pg.h && y1 >= o.pg.y - 1)) continue;
          for (let x = x0 + 2; x <= x1 - 2; x++) { bset(x, y0, col); bset(x, y1, col); } for (let y = y0 + 2; y <= y1 - 2; y++) { bset(x0, y, col); bset(x1, y, col); }
          for (const [cx2, cy2, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) bset(cx2 + sx, cy2 + sy, col);   // its corners rounded a step
          MARKS.push([x0, y0, x1 - x0 + 1, y1 - y0 + 1]); }
        else if (d !== 'ring') mark(d);
      }
    }

    // ---------- the wall (from the chair): papered, its colour a lit OKLCH ramp per mint, one of four papers, a skirting board,
    // now and then a little framed picture away from the lamp, and the lamp's shade hanging in front ----------
    const img = new ImageData(G, G), scr = new Uint32Array(img.data.buffer); buf = new Uint32Array(G * G);
    const WALLB = new Uint32Array(G * Math.max(1, HW)), OLDH = [85, 160, 15, 265], wi = Math.floor(R2() * 6), wh = wi < 4 ? OLDH[wi] + (R2() - 0.5) * 36 : R2() * 360;
    const wC = 0.03 + R2() * 0.04, wL = 0.8 + R2() * 0.07, wpat = Math.floor(R2() * 4);
    const WR = [OK(wL - 0.08, wC * 0.8, turn(wh, 290, 0.3)), OK(wL - 0.04, wC, turn(wh, 290, 0.12)), OK(wL, wC, wh)];   // shade, pattern, ground
    const lx = lampX, SKIRT = RP(['#c89a76', '#a87a5a', '#7a5040']);
    // the wall takes the same flat pool (round 3)
    const wallLit = (sx, sy, p) => { const r = Math.hypot(sx - lx, (sy - 6) * 1.4), st = (R0, v) => r < R0 - 1 ? v : r > R0 + 1 ? 0 : bay(sx, sy) < (R0 + 1 - r) / 2 ? v : 0, q = Math.max(st(50, 0.45), st(26, 0.9)); return mul(p, 1, [AMB[0] * 0.95 + KEY[0] * q, AMB[1] * 0.95 + KEY[1] * q, AMB[2] * 0.95 + KEY[2] * q]); };
    if (HW) {
      for (let sy = 0; sy < HW; sy++) for (let sx = 0; sx < G; sx++) {
        let p = WR[2];
        if (wpat === 0) { if ((sx + Math.floor(sy / 3) * 3) % 10 === 0) p = WR[1]; }
        else if (wpat === 1) { if (sx % 8 < 3) p = WR[1]; }
        else if (wpat === 2) { const gx = (sx + (Math.floor(sy / 6) % 2) * 4) % 8, gy = sy % 6; if ((gx === 0 && gy >= 2 && gy <= 4) || (gy === 3 && (gx === 7 || gx === 1))) p = WR[1]; }
        else if ((sx + sy) % 8 === 0 || (sx - sy + 1000) % 8 === 0) p = WR[1];
        if (sy === 0) p = WR[0];   // the cove under the ceiling
        if (sy >= HW - 3) p = SKIRT[sy === HW - 3 ? 0 : sy === HW - 2 ? 1 : 2];
        WALLB[sy * G + sx] = wallLit(sx, sy, p);
      }
      // a little framed picture (two in three), away from the lamp: the album's own sky over its ground, a sun, a heart now and then
      if (R3() < 0.66) {
        const fw = 11 + Math.floor(R3() * 4), fh = HW - 5, fx = lx < 62 ? lx + 16 + Math.floor(R3() * Math.max(1, 108 - lx - 16 - fw)) : 3 + Math.floor(R3() * Math.max(1, lx - 18 - fw)), fy = 1;
        const FR = RP(R3() < 0.5 ? ['#e8c890', '#c09060', '#7a5434'] : ['#f4d0dc', '#d098b0', '#8a5070']), MATC = P('#fff8ec'), skyC = SC[2 * QW + (QW >> 1)], grC = SC[(QH - 3) * QW + (QW >> 1)], heart = R3() < 0.4;
        for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) { const X = fx + i, Y = fy + j; if (X < 0 || X >= G) continue; const e = i === 0 || j === 0 || i === fw - 1 || j === fh - 1;
          if (e && (i === 0 || i === fw - 1) && (j === 0 || j === fh - 1)) continue;
          let p = e ? FR[i === 0 || j === 0 ? 1 : 2] : i === 1 || j === 1 || i === fw - 2 || j === fh - 2 ? MATC : j - 2 < (fh - 4) * 0.6 ? skyC : grC;
          if (!e && heart && j === 3 && (i === fw - 5 || i === fw - 3)) p = P('#ff6a9a'); if (!e && heart && j === 4 && i >= fw - 5 && i <= fw - 3) p = P('#ff6a9a');
          if (!e && !heart && j === 3 && i === 3) p = P('#fff4b0');
          WALLB[Y * G + X] = wallLit(X, Y, p); }
        for (let i = 1; i < fw; i++) if (fx + i < G && fx + i >= 0) WALLB[(fy + fh) * G + fx + i] = wallLit(fx + i, fy + fh, WR[0]);
      }
      // the lamp: a cord from the ceiling, a chubby enamel dome (its colour per mint: green, red, cream, navy or brass), outlined in
      // its own deep colour, the bulb glowing under it and its warm glow on the wall
      const SHADES = [[165, 0.5, 0.08], [25, 0.56, 0.13], [85, 0.86, 0.05], [270, 0.46, 0.09], [80, 0.66, 0.11]], sd = SHADES[R2() < 0.4 ? 0 : 1 + Math.floor(R2() * 4)];
      const SH = [OK(sd[1], sd[2], sd[0]), OK(Math.min(0.94, sd[1] + 0.12), sd[2] * 1.1, turn(sd[0], 80, 0.3)), OK(Math.max(0.3, sd[1] - 0.12), sd[2] * 0.8, turn(sd[0], 290, 0.3)), OK(0.3, Math.max(0.05, sd[2] * 0.8), turn(sd[0], 290, 0.3))];
      const top = Math.max(0, HW - 11), HWS = [2, 4, 5, 6, 6];
      for (let y = 0; y < top; y++) WALLB[y * G + lx] = SH[3];
      for (let j = 0; j < HWS.length; j++) { const w = HWS[j]; for (let i = -w - 1; i <= w + 1; i++) { const X = lx + i, Y = top + j; if (X < 0 || X >= G || Y < 0) continue; const o = Math.abs(i) === w + 1 || (j === 0 && Math.abs(i) <= w); WALLB[Y * G + X] = o ? SH[3] : (i < -w / 2 && j > 0) || (j === 1 && i < w - 1) ? SH[1] : i > w / 2 ? SH[2] : SH[0]; } }
      for (let i = -7; i <= 7; i++) { const X = lx + i; if (X >= 0 && X < G) WALLB[(top + 5) * G + X] = Math.abs(i) === 7 ? SH[3] : SH[2]; }
      for (let i = -3; i <= 3; i++) { const X = lx + i; if (X >= 0 && X < G) WALLB[(top + 6) * G + X] = Math.abs(i) === 3 ? P('#ffe0a0') : P('#fffbe8'); }
      for (let y = top + 7; y < HW - 3; y++) for (let x = lx - 20; x <= lx + 20; x++) { if (x < 0 || x >= G) continue; const d = Math.hypot(x - lx, (y - top - 6) * 1.6), k = d < 9 ? 0.26 : d < 11 && bay(x, y) < (11 - d) / 2 ? 0.26 : d < 17 ? 0.12 : d < 19 && bay(x, y) < (19 - d) / 2 ? 0.12 : 0; if (k) { const q = un(WALLB[y * G + x]); WALLB[y * G + x] = pk(Math.min(255, q[0] + 255 * k) | 0, Math.min(255, q[1] + 220 * k) | 0, Math.min(255, q[2] + 150 * k) | 0); } }   // the bulb's glow: two flat steps, a thin dithered rim
    }
    // Pre-lit static table + wall cache (shared by Standard draw() and Legendary renderers)
    const BASE_LIT = new Uint32Array(G * G);
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const i = y * G + x;
      if (y < HW) BASE_LIT[i] = WALLB[i];
      else { const p = BASEB[i]; BASE_LIT[i] = pk(Math.min(255, (p & 255) * LIR[i] + 0.5 | 0), Math.min(255, ((p >>> 8) & 255) * LIG[i] + 0.5 | 0), Math.min(255, ((p >>> 16) & 255) * LIB[i] + 0.5 | 0)); }
    }
    // ---------- Legendary editions (1/400 total; zero overhead and zero pixel change on Standard) ----------
    const LEG_RT = (() => {
      if (!leg) return null;
      const LR = leg.R;
      const N = G * G;
      const REG = new Uint8Array(N);   // 0: table/wall, 1: album cover, 2: album paper
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (x >= AX0 + 2 && x <= AX1 - 2 && y >= PTOP && y <= PBOT) REG[i] = 2;
        else if (x >= AX0 && x <= AX1 && y >= AY0 && y <= AY1) REG[i] = 1;
      }
      const luma = new Uint8Array(N), work = new Uint32Array(N), glow = new Uint8Array(N);
      const pings = [];
      const mixI = (p, q, a) => {   // fast integer blend a in [0..256]
        const ia = 256 - a;
        const r = (((p & 255) * ia + (q & 255) * a) >> 8);
        const g = ((((p >>> 8) & 255) * ia + ((q >>> 8) & 255) * a) >> 8);
        const b = ((((p >>> 16) & 255) * ia + ((q >>> 16) & 255) * a) >> 8);
        return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      };
      const addRGB = (p, dr, dg, db) => {
        const r = Math.min(255, (p & 255) + dr);
        const g = Math.min(255, ((p >>> 8) & 255) + dg);
        const b = Math.min(255, ((p >>> 16) & 255) + db);
        return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      };
      const safeP = p => (p & 0xffffff) === 0x49fe1a ? ((p & 0xff000000) | 0x49fd1a) >>> 0 : p;
      const pset = (x, y, col) => { if (x >= 0 && y >= 0 && x < G && y < G) buf[y * G + x] = safeP(col); };
      const star4 = (cx, cy, core, arm, big) => {
        pset(cx, cy, core);
        pset(cx - 1, cy, arm); pset(cx + 1, cy, arm); pset(cx, cy - 1, arm); pset(cx, cy + 1, arm);
        if (big) { pset(cx - 2, cy, arm); pset(cx + 2, cy, arm); pset(cx, cy - 2, arm); pset(cx, cy + 2, arm); }
      };

      // ===== LEGENDARY 0: HOLOGRAPHIC FOIL =====
      if (leg.id === 0) {
        const SPECS = {
          'Prismatic Rainbow': { mat: RP(['#0d0b22', '#151234', '#221d4e', '#322b6e']), hues: [200, 178, 86, 345, 290, 230], ink: P('#161030'), hi: P('#f8f6ff'), txt: '#1a1236', num: '#382a68', bg: '#0d0b22' },
          'Sunset Aurora':     { mat: RP(['#18091a', '#28102a', '#3e1a40', '#582856']), hues: [42, 18, 348, 312, 275, 58],   ink: P('#260c20'), hi: P('#fff6ec'), txt: '#2c1026', num: '#62244c', bg: '#18091a' },
          'Glacier Opal':      { mat: RP(['#081322', '#102238', '#1a3454', '#284a70']), hues: [195, 215, 245, 175, 162, 205], ink: P('#0c1e32'), hi: P('#f2fbff'), txt: '#0e2238', num: '#285276', bg: '#081322' },
          'Golden Prism':      { mat: RP(['#16100a', '#261b10', '#3a2a18', '#543e24']), hues: [78, 56, 36, 16, 90, 64],      ink: P('#24180a'), hi: P('#fffbf0'), txt: '#281a0a', num: '#5e421c', bg: '#16100a' },
        };
        const SP = SPECS[legCfg.spec];
        const SPEC = new Uint32Array(256);
        const hLen = SP.hues.length;
        for (let i = 0; i < 256; i++) {
          const u = i / 256 * hLen, idx = Math.floor(u) % hLen, f = u - Math.floor(u);
          const h0 = SP.hues[idx], h1 = SP.hues[(idx + 1) % hLen];
          const h = turn(h0, h1, f);
          const L = 0.72 + 0.1 * Math.sin(i / 256 * Math.PI * 4);
          SPEC[i] = safeP(OK(L, 0.145, h));
        }
        const SPEC_DK = new Uint32Array(256);
        for (let i = 0; i < 256; i++) SPEC_DK[i] = mixI(SPEC[i], SP.ink, 148);
        const BEVEL = legCfg.fin === 'Gold Emboss' ? RP(['#fff4c2', '#e8be52', '#a87c24', '#4e340c'])
          : legCfg.fin === 'Silver Bevel' ? RP(['#f4f8ff', '#bccae0', '#7a8ca8', '#2a344c'])
          : null;
        // Precompute spatial diffraction phase field
        const PHASE = new Uint8Array(N);
        if (legCfg.pat === 'Cracked Ice') {
          const pts = [];
          for (let k = 0; k < 28; k++) pts.push([LR.range(4, G - 4), LR.range(4, G - 4), LR.int(0, 255), LR.range(-2.2, 2.2), LR.range(-2.2, 2.2)]);
          for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
            let best = 1e9, bi = 0;
            for (let k = 0; k < pts.length; k++) { const dx = x - pts[k][0], dy = y - pts[k][1], d = dx * dx + dy * dy; if (d < best) { best = d; bi = k; } }
            const pt = pts[bi];
            PHASE[y * G + x] = (pt[2] + Math.round((x - pt[0]) * pt[3] + (y - pt[1]) * pt[4]) * 3) & 255;
          }
        } else if (legCfg.pat === 'Starburst Wave') {
          const cx = AX0 + AWD / 2, cy = AY0 + AHT / 2;
          for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
            const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), an = Math.atan2(dy, dx);
            PHASE[y * G + x] = Math.round(r * 4.5 + Math.sin(an * 6) * 18 + (x + y) * 1.4) & 255;
          }
        } else {   // Cosmos Dots
          const orbs = [];
          for (let k = 0; k < 22; k++) orbs.push([LR.range(6, G - 6), LR.range(6, G - 6), LR.range(5, 13), LR.int(0, 255)]);
          for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
            let ph = (x * 2 + y * 3) & 255;
            for (let k = 0; k < orbs.length; k++) { const d = Math.hypot(x - orbs[k][0], y - orbs[k][1]); if (d < orbs[k][2]) ph = (orbs[k][3] + Math.round(d * 10)) & 255; }
            PHASE[y * G + x] = ph;
          }
        }
        const SPARKS = [];
        for (let k = 0; k < 16; k++) {
          const onAlb = k < 10;
          const sx = onAlb ? LR.int(AX0 + 3, AX1 - 3) : LR.int(6, G - 7);
          const sy = onAlb ? LR.int(AY0 + 3, AY1 - 3) : LR.int(Math.max(6, HW + 2), G - 7);
          SPARKS.push([sx, sy, LR.range(0, 6.28), LR.range(1.6, 3.2), LR.bool(0.35)]);
        }
        return {
          pings, textInk: SP.txt, numInk: SP.num, bg: SP.bg,
          apply(t) {
            const sh = Math.floor(t * 22) & 255, wsh = Math.floor(t * 14) & 63;
            for (let i = 0; i < N; i++) { const p = buf[i]; luma[i] = ((p & 255) * 77 + ((p >>> 8) & 255) * 150 + ((p >>> 16) & 255) * 29) >> 8; }
            for (let y = 0; y < G; y++) {
              const row = y * G, ym = y > 0 ? row - G : row;
              for (let x = 0; x < G; x++) {
                const i = row + x, p = buf[i], rg = REG[i];
                const ph = (PHASE[i] + sh + ((x * 2 + y) >> 1)) & 255;
                const hc = SPEC[ph], hdk = SPEC_DK[ph];
                if (rg === 0 && y >= HW && p === BASE_LIT[i]) {
                  const inSh = x >= AX0 + 1 && x <= AX1 + 2 && y >= AY0 + 1 && y <= AY1 + 2;
                  const gd = (x % 8 === 0 && y % 8 === 0) ? 2 : ((x + y) & 7) === 0 ? 1 : 0;
                  let o = inSh ? SP.mat[0] : SP.mat[gd ? 2 : (((x ^ y) & 1) ? 1 : 0)];
                  if (!inSh && gd === 2) o = mixI(o, hc, 90);
                  else if (!inSh && ((x + y + wsh) & 31) < 2) o = mixI(o, hc, 42);
                  work[i] = safeP(o);
                  continue;
                }
                const Y = luma[i];
                if (rg === 1) {
                  const bevel = x === AX0 || y === AY0 || x === AX1 || y === AY1;
                  const bvCol = BEVEL ? BEVEL[bevel ? 3 : (x === AX0 + 1 || y === AY0 + 1 ? 0 : 1)] : (bevel ? SP.ink : hc);
                  let o = bevel ? bvCol : mixI(hdk, hc, Math.min(255, Y + 30));
                  if (!bevel && ((x + y + wsh) & 15) < 2) o = mixI(o, SP.hi, 140);
                  work[i] = safeP(o);
                  continue;
                }
                if (y < HW) {
                  const ed = Math.abs(Y - luma[x > 0 ? i - 1 : i]) + Math.abs(Y - luma[ym + x]);
                  let o = Y > 215 ? SP.hi : Y > 155 ? mixI(SP.mat[3], hc, 110) : Y > 95 ? SP.mat[2] : SP.mat[0];
                  if (ed > 34) o = Y > 140 ? mixI(hc, SP.hi, 120) : SP.ink;
                  work[i] = safeP(o);
                  continue;
                }
                const isPaper = rg === 2 && p === BASE_LIT[i];
                const diag = (x + y + wsh) & 31;
                const gleam = diag < 2 || (diag === 2 && bay(x, y) < 0.5);
                let o;
                if (isPaper) {
                  const b = Y > 175 ? mixI(hc, SP.hi, 136) : Y > 115 ? mixI(hc, SP.hi, 72) : mixI(hdk, hc, 136);
                  o = mixI(p, b, 168);
                  if (gleam) o = mixI(o, SP.hi, 112);
                } else {
                  const ed = Math.abs(Y - luma[x > 0 ? i - 1 : i]) + Math.abs(Y - luma[ym + x]);
                  const r = p & 255, g = (p >>> 8) & 255, b2 = (p >>> 16) & 255;
                  const sat = Math.max(r, g, b2) - Math.min(r, g, b2);
                  if (ed > 50 && Y < 115) o = SP.ink;
                  else if (ed > 48 && Y >= 150) o = mixI(hc, SP.hi, 155);
                  else {
                    const foilMix = sat < 28 ? 144 : 108;
                    const foilTone = Y < 88 ? hdk : Y > 205 ? mixI(hc, SP.hi, 136) : hc;
                    o = mixI(p, foilTone, foilMix);
                    if (gleam && Y > 90) o = mixI(o, SP.hi, 128);
                  }
                }
                work[i] = safeP(o);
              }
            }
            buf.set(work);
            // Collector's crisp 1px outer metallic frame + corner bevel accents (never slices stickers)
            for (let i = 0; i < G; i++) {
              const f0 = BEVEL ? BEVEL[i < G / 2 ? 0 : 1] : SPEC[(sh + i * 3) & 255];
              const f1 = BEVEL ? BEVEL[3] : SPEC_DK[(sh + i * 2) & 255];
              pset(i, 0, f0); pset(i, G - 1, f1); pset(0, i, f0); pset(G - 1, i, f1);
            }
            const cHi = BEVEL ? BEVEL[0] : SP.hi, cMid = BEVEL ? BEVEL[1] : SPEC[sh];
            for (const [cx, cy, sx, sy] of [[2, 2, 1, 1], [G - 3, 2, -1, 1], [2, G - 3, 1, -1], [G - 3, G - 3, -1, -1]]) {
              pset(cx, cy, SP.hi); pset(cx + sx, cy, cHi); pset(cx, cy + sy, cHi); pset(cx + sx * 2, cy, cMid); pset(cx, cy + sy * 2, cMid);
            }
            // Animated twinkling foil star glints
            for (let k = 0; k < SPARKS.length; k++) {
              const [sx, sy, ph0, spd, big] = SPARKS[k];
              const v = Math.sin(t * spd + ph0);
              if (v > 0.35) star4(sx, sy, SP.hi, SPEC[(sh + k * 23) & 255], big && v > 0.78);
            }
            // Interactive tap prism bursts
            for (let i = pings.length - 1; i >= 0; i--) {
              const u = (t - pings[i].t0) / 0.5;
              if (u >= 1) { pings.splice(i, 1); continue; }
              const rad = Math.round(2 + u * 10), col = SPEC[(sh + i * 50) & 255];
              for (let a2 = 0; a2 < 8; a2++) { const an = a2 * 0.7854; pset(Math.round(pings[i].x + Math.cos(an) * rad), Math.round(pings[i].y + Math.sin(an) * rad), a2 % 2 ? SP.hi : col); }
            }
          },
        };
      }

      // ===== LEGENDARY 1: EARTHRISE ALBUM =====
      if (leg.id === 1) {
        const TERRAINS = {
          'Mare Tranquillitatis': {
            sky: RP(['#050814', '#090f24', '#0e1630']),
            reg: RP(['#0e1528', '#22304e', '#485c7c', '#8498b8', '#c8d8ec', '#f2f8ff']),
            shd: P('#060a18'), ink: P('#090e20'), rim: P('#f4f9ff'), mid: P('#5c7094'),
            sea: RP(['#143c82', '#2668c4', '#4aa0f4']), land: RP(['#2c745a', '#74b47a']),
            atmo: P('#8ce8ff'), accent: P('#ffd86e'), slot: P('#0b1226'), dash: P('#84bce6'),
            txt: '#eef6ff', num: '#a0e8ff', numDk: '#0b1226', bg: '#050814',
          },
          'Tycho Highlands': {
            sky: RP(['#060916', '#0b1026', '#121936']),
            reg: RP(['#12182c', '#2a3452', '#586684', '#9ca8c2', '#dce4f2', '#fafcff']),
            shd: P('#080b1a'), ink: P('#0c1024'), rim: P('#fff2c4'), mid: P('#707e9e'),
            sea: RP(['#124678', '#227cb2', '#4cc0e4']), land: RP(['#4e865a', '#9ec280']),
            atmo: P('#a2f4fa'), accent: P('#ffe27a'), slot: P('#0d1328'), dash: P('#e0d4a4'),
            txt: '#fff8e2', num: '#ffe898', numDk: '#0c1024', bg: '#060916',
          },
          'Darkside Basalt': {
            sky: RP(['#040612', '#070b20', '#0c1430']),
            reg: RP(['#0a0f22', '#182444', '#304470', '#607cb4', '#9ebae8', '#e0f0ff']),
            shd: P('#050816'), ink: P('#070c1e'), rim: P('#9ce8ff'), mid: P('#3e5488'),
            sea: RP(['#18348a', '#2e5ed6', '#5ea0ff']), land: RP(['#246a70', '#58a89e']),
            atmo: P('#7ae2ff'), accent: P('#84ecff'), slot: P('#090f24'), dash: P('#72b4f2'),
            txt: '#dcf2ff', num: '#8ce2ff', numDk: '#070c1e', bg: '#040612',
          },
          'Eclipse Rim': {
            sky: RP(['#080614', '#100c24', '#181234']),
            reg: RP(['#141024', '#2e2444', '#56466c', '#947ca4', '#d4bed8', '#fff0e8']),
            shd: P('#0a0818'), ink: P('#0e0b20'), rim: P('#ffc678'), mid: P('#6e5c84'),
            sea: RP(['#18387c', '#2e62be', '#5898e6']), land: RP(['#625c3a', '#b29456']),
            atmo: P('#9cdeff'), accent: P('#ffaa52'), slot: P('#0f0c22'), dash: P('#e6a874'),
            txt: '#ffebd0', num: '#ffc87a', numDk: '#0e0b20', bg: '#080614',
          },
        };
        const LT = TERRAINS[legCfg.terrain];
        const sunDir = legCfg.phase === 'Gibbous Zenith' ? 1 : -1;   // -1: raking from left, +1: raking from right
        const earthRot = LR.range(0, 6.28);
        const hSeed = LR.range(0, 6.28);
        const rimRGB = un(LT.rim), atmoRGB = un(LT.atmo);

        // Slot mask for crisp dark lunar-chart empty sticker boxes
        const SLOT_MASK = new Uint8Array(N);   // 1: interior, 2: dashed border
        for (const m of slots) {
          const x0 = PBX + m.X, y0 = PBY + m.Y, x1 = x0 + m.W - 1, y1 = y0 + m.H - 1;
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            if (x < 0 || y < 0 || x >= G || y >= G) continue;
            const onEdge = x === x0 || x === x1 || y === y0 || y === y1;
            SLOT_MASK[y * G + x] = onEdge ? 2 : 1;
          }
        }

        // Helper: crisp pixel-art Earthrise orb onto any Uint32Array target
        const paintEarth = (dst, ecx, ecy, er, yMax) => {
          const lx = legCfg.phase === 'Crescent Rise' ? -0.84 * sunDir : legCfg.phase === 'Half Earthshine' ? -0.92 * sunDir : -0.52 * sunDir;
          const ly = legCfg.phase === 'Gibbous Zenith' ? -0.28 : -0.34;
          const lz = legCfg.phase === 'Crescent Rise' ? 0.42 : legCfg.phase === 'Half Earthshine' ? 0.32 : 0.80;
          const len = Math.hypot(lx, ly, lz);
          const slx = lx / len, sly = ly / len, slz = lz / len;
          const y0 = Math.max(0, Math.floor(ecy - er - 2)), y1 = Math.min(yMax - 1, Math.ceil(ecy + er + 2));
          const x0 = Math.max(0, Math.floor(ecx - er - 2)), x1 = Math.min(G - 1, Math.ceil(ecx + er + 2));
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const dx = x - ecx, dy = y - ecy, d = Math.hypot(dx, dy);
            if (d > er + 1.05) continue;
            const nx = dx / Math.max(1, er), ny = dy / Math.max(1, er);
            if (d > er - 0.15) {
              // Crisp 1px glowing cyan atmospheric limb on the sunlit crescent
              const rimDot = nx * slx + ny * sly;
              if (rimDot > -0.12) dst[y * G + x] = rimDot > 0.35 ? LT.atmo : LT.sea[1];
              continue;
            }
            const nz2 = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
            const ndotl = nx * slx + ny * sly + nz2 * slz;
            const lit = ndotl + (bay(x, y) - 0.5) * 0.14;
            let col;
            if (lit < 0.03) {
              // Dark night hemisphere of Earth (distinct from black space)
              col = LT.sky[2];
              if (lit > -0.06 && bay(x, y) < 0.45) col = LT.sea[0];
              else if (legCfg.phase !== 'Gibbous Zenith' && ((x * 19 + y * 37) % 53 === 0) && nz2 > 0.45) col = LT.accent;
            } else {
              const lon = Math.atan2(nx, nz2) + earthRot;
              const land = Math.sin(lon * 2.2 + Math.sin(ny * 3.1) * 1.15) + Math.cos(ny * 2.9 - lon * 1.5) * 0.62;
              const cloud = Math.sin(lon * 3.6 + ny * 5.4 + earthRot * 1.6) + Math.cos(lon * 1.9 - ny * 6.2) * 0.68;
              if (cloud > 0.98) col = lit > 0.45 ? LT.reg[5] : LT.atmo;
              else if (land > 0.44) col = lit > 0.48 ? LT.land[1] : LT.land[0];
              else col = lit > 0.62 ? LT.sea[2] : lit > 0.26 ? LT.sea[1] : LT.sea[0];
              if (d > er - 1.35 && lit > 0.22) col = LT.atmo;
            }
            dst[y * G + x] = safeP(col);
          }
        };

        // Helper: paint crisp concave moonlit crater onto regolith buffer
        const paintCrater = (dst, cx, cy, rx, ry, yMin, yMax, withRays) => {
          const pad = withRays ? Math.ceil(rx * 2.2) : Math.ceil(rx * 1.45);
          const x0 = Math.max(0, Math.floor(cx - pad)), x1 = Math.min(G - 1, Math.ceil(cx + pad));
          const yy0 = Math.max(yMin, Math.floor(cy - pad)), yy1 = Math.min(yMax - 1, Math.ceil(cy + pad));
          for (let y = yy0; y <= yy1; y++) for (let x = x0; x <= x1; x++) {
            const dx = x - cx, dy = y - cy;
            const ux = dx / rx, uy = dy / ry, u = Math.hypot(ux, uy);
            if (u < 1.0) {
              // Concave crater bowl: near rim casts deep shadow; far inner wall catches raking starlight!
              const sx = (dx + sunDir * rx * 0.48) / rx, sy = (dy + ry * 0.22) / ry;
              const inSh = sx * sx + sy * sy > 0.92;
              let col;
              if (inSh) col = u > 0.78 ? LT.shd : LT.reg[0];
              else if (u > 0.72 && dx * (-sunDir) > -rx * 0.15) col = u > 0.86 ? LT.rim : LT.reg[4];
              else if (u > 0.52 && dx * (-sunDir) > rx * 0.1) col = LT.reg[3];
              else col = (bay(x, y) < 0.35) ? LT.reg[1] : LT.reg[2];
              dst[y * G + x] = safeP(col);
            } else if (u < 1.28) {
              // Raised outer crater lip: sunlit on sun-facing side, dark cast shadow on far side
              const facing = dx * sunDir < 0 || (dy < 0 && Math.abs(dx) < rx * 0.65);
              if (facing) dst[y * G + x] = safeP(u < 1.14 ? LT.reg[4] : LT.reg[3]);
              else dst[y * G + x] = safeP(u < 1.15 ? LT.shd : LT.reg[0]);
            } else if (u < 1.65 && dx * (-sunDir) > rx * 0.45 && Math.abs(dy) < ry * 1.15) {
              // Crisp raking cast shadow extending away from the sun
              if (u < 1.46 || bay(x, y) < 0.45) dst[y * G + x] = safeP(LT.shd);
            } else if (withRays && u < 2.25) {
              // Crisp radial bright ejecta rays
              const an = Math.atan2(dy, dx);
              const spoke = Math.cos(an * 7 + hSeed);
              if (spoke > 0.82 && bay(x, y) < (2.25 - u) * 0.75) dst[y * G + x] = safeP(LT.reg[3]);
            }
          }
        };

        // Precompute World Backdrop (MOON_BG: deep space sky + Earthrise + lunar horizon + cratered regolith)
        const MOON_BG = new Uint32Array(N);
        const HOR_Y = !ABOVE ? Math.max(HW + 8, Math.min(AY0 - 12, Math.round(AY0 * 0.56))) : (HW >= 9 ? HW : 0);
        const horAt = x => {
          if (HOR_Y <= 0) return 0;
          const ridge = Math.sin(x * 0.085 + hSeed) * 2.6 + Math.sin(x * 0.23 + hSeed * 1.9) * 1.5 + Math.cos(x * 0.41 + hSeed) * 0.7;
          return Math.max(4, Math.round(HOR_Y + ridge));
        };
        const HOR = new Int16Array(G);
        for (let x = 0; x < G; x++) HOR[x] = horAt(x);

        // Fill deep space sky & lunar regolith plain
        for (let y = 0; y < G; y++) {
          for (let x = 0; x < G; x++) {
            const i = y * G + x, hy = HOR[x];
            if (y < hy) {
              const u = (hy - y) / Math.max(1, hy);
              MOON_BG[i] = u > 0.55 ? LT.sky[0] : (u > 0.2 || bay(x, y) > 0.45) ? LT.sky[0] : LT.sky[1];
            } else {
              // Crisp stepped raking-lit lunar regolith with subtle topographical contour waves
              const dHor = y - hy;
              const wave = Math.sin(x * 0.09 + y * 0.04 + hSeed) * 0.55 + Math.sin(x * 0.21 - y * 0.14 + hSeed * 2) * 0.35;
              const raking = ((x / G) - 0.5) * (-sunDir) * 0.42;
              const v = wave + raking + (bay(x, y) - 0.5) * 0.42;
              let col;
              if (hy > 0 && dHor === 0) col = LT.rim;   // Razor-sharp sunlit lunar horizon edge!
              else if (hy > 0 && dHor === 1) col = (HOR[Math.max(0, x - sunDir)] >= hy) ? LT.reg[4] : LT.reg[2];
              else if (hy > 0 && dHor < 4) col = v > 0.15 ? LT.reg[3] : LT.reg[1];
              else col = v > 0.62 ? LT.reg[3] : v > -0.15 ? LT.reg[2] : v > -0.68 ? LT.reg[1] : LT.reg[0];
              MOON_BG[i] = safeP(col);
            }
          }
        }

        // Paint Earthrise in world sky when visible
        if (HOR_Y >= 9) {
          const er = !ABOVE ? (legCfg.phase === 'Crescent Rise' ? 11 : 10) : Math.min(9, HOR_Y - 1);
          const ex = !ABOVE
            ? (PKL ? Math.min(G - er - 8, Math.max(48, Math.round(G * 0.68))) : Math.max(er + 8, Math.min(76, Math.round(G * 0.32))))
            : (PKL ? G - 24 : 24);
          const ey = !ABOVE ? Math.max(er + 1, HOR[ex] - Math.round(er * 0.55)) : HOR[ex] - 1;
          paintEarth(MOON_BG, ex, ey, er, HOR[ex]);
          // Re-stamp crisp lunar horizon ridge silhouette in front of lower Earth limb so Earth truly RISES behind the Moon!
          for (let x = Math.max(0, ex - er - 3); x <= Math.min(G - 1, ex + er + 3); x++) {
            const hy = HOR[x];
            if (hy > 0 && hy < G) {
              MOON_BG[hy * G + x] = LT.rim;
              if (hy + 1 < G) MOON_BG[(hy + 1) * G + x] = LT.reg[3];
            }
          }
        }

        // Paint crisp lunar craters on the regolith table surface
        const CRATERS = [];
        const stripY0 = ABOVE ? AY1 + 4 : Math.max(HOR_Y + 4, 18);
        const stripY1 = ABOVE ? G - 5 : AY0 - 3;
        const cCount = legCfg.feat === 'Crater Rays' ? 8 : 6;
        for (let k = 0; k < cCount; k++) {
          const rx = k === 0 ? LR.int(9, 13) : k < 3 ? LR.int(5, 8) : LR.int(3, 5);
          const ry = Math.max(2, Math.round(rx * 0.48));
          const cx = LR.int(8, G - 9);
          const cy = stripY1 > stripY0 + 6 ? LR.int(stripY0, stripY1) : LR.int(Math.max(HOR_Y + 5, 10), G - 6);
          CRATERS.push([cx, cy, rx, ry]);
          paintCrater(MOON_BG, cx, cy, rx, ry, Math.max(HOR_Y + 2, 0), G, legCfg.feat === 'Crater Rays' && k < 3);
        }
        // Crisp angular lunar boulders with razor-sharp raking shadows
        for (let k = 0; k < 14; k++) {
          const bx = LR.int(4, G - 5), by = LR.int(Math.max(HOR_Y + 3, 4), G - 4);
          if (REG[by * G + bx] !== 0) continue;
          const bw = LR.int(2, 3);
          for (let s2 = 1; s2 <= bw + 2; s2++) {
            const sx = bx - sunDir * s2;
            if (sx >= 0 && sx < G) MOON_BG[by * G + sx] = LT.shd;
          }
          MOON_BG[by * G + bx] = LT.reg[1];
          if (by > 0) MOON_BG[(by - 1) * G + bx] = LT.rim;
          if (bx + sunDir >= 0 && bx + sunDir < G) MOON_BG[by * G + bx + sunDir] = LT.reg[4];
        }

        // Precompute Album Lunar Panorama (MOON_PANO: guaranteed iconic Earthrise + lunar crater horizon inside the open spread!)
        const MOON_PANO = new Uint32Array(N);
        const pHorBase = PBY + Math.round(QH * 0.47);
        const PHOR = new Int16Array(G);
        for (let x = PBX; x < PBX + QW; x++) {
          const rx = x - PBX;
          const rdg = Math.sin(rx * 0.11 + hSeed + 1.3) * 2.8 + Math.sin(rx * 0.27 + hSeed * 2.4) * 1.4;
          PHOR[x] = Math.max(PBY + 10, Math.min(PBY + QH - 12, Math.round(pHorBase + rdg)));
        }
        for (let y = PBY; y < PBY + QH; y++) {
          for (let x = PBX; x < PBX + QW; x++) {
            const i = y * G + x, hy = PHOR[x];
            if (y < hy) {
              const u = (hy - y) / Math.max(1, hy - PBY);
              MOON_PANO[i] = u > 0.45 ? LT.sky[0] : (u > 0.18 || bay(x, y) > 0.5) ? LT.sky[0] : LT.sky[1];
            } else {
              const dHor = y - hy;
              const wave = Math.sin(x * 0.12 + y * 0.06 + hSeed) * 0.5 + Math.cos(x * 0.25 - y * 0.15) * 0.35;
              const v = wave + ((x - PBX) / QW - 0.5) * (-sunDir) * 0.35 + (bay(x, y) - 0.5) * 0.35;
              MOON_PANO[i] = dHor === 0 ? LT.rim : dHor === 1 ? LT.reg[3] : (v > 0.4 ? LT.reg[3] : v > -0.25 ? LT.reg[2] : LT.reg[1]);
            }
          }
        }
        // Album-spread Earthrise in the cleanest unobstructed upper-page sky pocket!
        const OCC = new Uint8Array(N);
        for (let i = 0; i < N; i++) if (SLOT_MASK[i]) OCC[i] = 1;
        for (const m of slots) if (m.stuck && m.pg) {
          for (let y = Math.max(0, m.pg.y - 2); y <= Math.min(G - 1, m.pg.y + m.pg.h + 1); y++)
            for (let x = Math.max(0, m.pg.x - 2); x <= Math.min(G - 1, m.pg.x + m.pg.w + 1); x++) OCC[y * G + x] = 1;
        }
        const pEr = legCfg.phase === 'Crescent Rise' ? 9 : 8;
        let bestScore = -1, pEx = PBX + Math.round(QW * 0.72), pEy = PBY + pEr + 2;
        for (let cx = PBX + pEr + 3; cx <= PBX + QW - pEr - 3; cx += 2) {
          if (Math.abs(cx - GX) < pEr + 3) continue;
          const cy = Math.max(PBY + pEr + 1, Math.min(PHOR[cx] - 2, PHOR[cx] - Math.round(pEr * 0.52)));
          let freePx = 0;
          for (let dy = -pEr; dy <= pEr; dy++) for (let dx = -pEr; dx <= pEr; dx++) {
            if (dx * dx + dy * dy > pEr * pEr) continue;
            const xx = cx + dx, yy = cy + dy;
            if (xx >= PBX && xx < PBX + QW && yy >= PBY && yy < PHOR[xx] && !OCC[yy * G + xx]) freePx++;
          }
          if (freePx > bestScore) { bestScore = freePx; pEx = cx; pEy = cy; }
        }
        paintEarth(MOON_PANO, pEx, pEy, pEr, PHOR[pEx]);
        for (let x = Math.max(PBX, pEx - pEr - 2); x <= Math.min(PBX + QW - 1, pEx + pEr + 2); x++) {
          const hy = PHOR[x];
          if (hy >= PBY && hy < PBY + QH) {
            MOON_PANO[hy * G + x] = LT.rim;
            if (hy + 1 < PBY + QH) MOON_PANO[(hy + 1) * G + x] = LT.reg[3];
          }
        }
        // 4 crisp craters on the album's lunar regolith half
        for (let k = 0; k < 4; k++) {
          const crx = k === 0 ? 8 : LR.int(4, 6), cry = Math.max(2, Math.round(crx * 0.45));
          const ccx = PBX + 8 + Math.round((k + 0.5) * (QW - 16) / 4) + LR.int(-3, 3);
          const ccy = Math.min(PBY + QH - cry - 2, Math.max(PHOR[ccx] + cry + 2, pHorBase + 5 + LR.int(0, Math.max(2, PBY + QH - pHorBase - 11))));
          paintCrater(MOON_PANO, ccx, ccy, crx, cry, PBY, PBY + QH, legCfg.feat === 'Crater Rays' && k < 2);
        }

        // Crisp pinhole stars for both world sky and album lunar sky
        const SKY_STARS = [];
        for (let k = 0; k < 44; k++) {
          const sx = LR.int(3, G - 4), sy = LR.int(2, Math.max(4, HOR_Y - 2));
          if (HOR_Y > 0 && sy < HOR[sx] - 1 && MOON_BG[sy * G + sx] === LT.sky[0]) {
            SKY_STARS.push([sx, sy, LR.range(0, 6.28), LR.bool(0.28), true]);
          }
        }
        for (let k = 0; k < 38; k++) {
          const sx = LR.int(PBX + 2, PBX + QW - 3), sy = LR.int(PBY + 2, Math.max(PBY + 4, pHorBase - 2));
          if (sy < PHOR[sx] - 1 && MOON_PANO[sy * G + sx] === LT.sky[0]) {
            SKY_STARS.push([sx, sy, LR.range(0, 6.28), LR.bool(0.26), false]);
          }
        }
        // Shooting stars (Meteor Shower) / Lunar dust motes (Crater Rays) / Beacon site (Orbital Beacon)
        const METEORS = [];
        for (let k = 0; k < 4; k++) {
          const inW = k < 2 && HOR_Y >= 10;
          const mx = inW ? LR.range(16, G - 16) : LR.range(PBX + 14, PBX + QW - 14);
          const my = inW ? LR.range(2, Math.max(4, HOR_Y - 5)) : LR.range(PBY + 3, Math.max(PBY + 6, pHorBase - 7));
          METEORS.push([mx, my, k * 0.55 + LR.range(0, 0.4), LR.range(1.9, 2.6), inW]);
        }
        const DUST = [];
        for (let k = 0; k < 16; k++) DUST.push([LR.range(6, G - 6), LR.range(Math.max(HOR_Y + 2, 12), G - 6), LR.range(0, 6.28), LR.range(1.6, 3.4)]);
        const beaconX = pEx > GX ? Math.max(PBX + 10, GX - 16) : Math.min(PBX + QW - 11, GX + 16);
        const beaconY = PHOR[beaconX] - 1;

        // Pre-bake static lunar background + cover + paper spread (only dynamic foreground runs per frame!)
        const STATIC_E = new Uint32Array(N), baseLumaE = new Uint8Array(N);
        for (let i = 0; i < N; i++) { const p = BASE_LIT[i]; baseLumaE[i] = ((p & 255) * 77 + ((p >>> 8) & 255) * 150 + ((p >>> 16) & 255) * 29) >> 8; }
        const shX0E = AX0 - sunDir * 2, shX1E = AX1 - sunDir * 2, shY0E = AY0 + 1, shY1E = AY1 + 2;
        for (let y = 0; y < G; y++) {
          const row = y * G, ym = y > 0 ? row - G : row;
          for (let x = 0; x < G; x++) {
            const i = row + x, Y = baseLumaE[i], rg = REG[i];
            if (rg === 0) {
              let o = MOON_BG[i];
              if (y >= HOR[x] && x >= shX0E && x <= shX1E && y >= shY0E && y <= shY1E) o = LT.shd;
              STATIC_E[i] = safeP(o);
            } else if (rg === 1) {
              const sunEdge = (sunDir < 0 && x === AX0) || (sunDir > 0 && x === AX1) || y === AY0;
              const shdEdge = (sunDir < 0 && x === AX1) || (sunDir > 0 && x === AX0) || y === AY1;
              const innerSun = (sunDir < 0 && x === AX0 + 1) || (sunDir > 0 && x === AX1 - 1) || y === AY0 + 1;
              STATIC_E[i] = sunEdge ? LT.rim : shdEdge ? LT.shd : innerSun ? LT.reg[3] : LT.reg[1];
            } else {
              const sm = SLOT_MASK[i];
              if (sm === 2) STATIC_E[i] = ((x + y) % 3 !== 2) ? LT.dash : LT.slot;
              else if (sm === 1) STATIC_E[i] = LT.slot;
              else if (x >= PBX && x < PBX + QW && y >= PBY && y < PBY + QH) {
                const edY = Math.abs(Y - baseLumaE[x > 0 ? i - 1 : i]) + Math.abs(Y - baseLumaE[ym + x]);
                if (Math.abs(x - GX) <= 3 && edY > 36) STATIC_E[i] = Y > 150 ? LT.rim : LT.reg[2];
                else {
                  let o = MOON_PANO[i];
                  if (y > PHOR[x] + 1) { if (edY > 28) o = Y > 140 ? LT.reg[4] : LT.reg[0]; else if (Y < 85 && o === LT.reg[2]) o = LT.reg[1]; }
                  const gdx = x - GX;
                  if (gdx === 0) o = LT.shd;
                  else if (gdx === -1 || gdx === 1) o = mixI(o, LT.shd, 118);
                  STATIC_E[i] = safeP(o);
                }
              } else {
                STATIC_E[i] = ((y === PBY - 1 || y === PBY + QH) && x >= PBX - 1 && x <= PBX + QW) ? LT.reg[3] : x === GX ? LT.shd : LT.sky[2];
              }
            }
          }
        }
        return {
          pings, textInk: LT.txt, numInk: LT.num,
          numInkAt: (x, y) => {
            const p = buf[y * G + x];
            const Y2 = ((p & 255) * 77 + ((p >>> 8) & 255) * 150 + ((p >>> 16) & 255) * 29) >> 8;
            return Y2 > 145 ? LT.numDk : LT.num;
          },
          bg: LT.bg,
          apply(t) {
            for (let i = 0; i < N; i++) { const p = buf[i]; luma[i] = ((p & 255) * 77 + ((p >>> 8) & 255) * 150 + ((p >>> 16) & 255) * 29) >> 8; }
            for (let y = 0; y < G; y++) {
              const row = y * G, ym = y > 0 ? row - G : row, yp = y < G - 1 ? row + G : row;
              for (let x = 0; x < G; x++) {
                const i = row + x, p = buf[i], rg = REG[i];
                if (rg === 1 || (rg === 0 && (y < HW || p === BASE_LIT[i])) || (rg === 2 && p === BASE_LIT[i])) {
                  work[i] = STATIC_E[i];
                  continue;
                }
                const Y = luma[i];
                const xSun = x + sunDir >= 0 && x + sunDir < G ? x + sunDir : x;
                const xOpp = x - sunDir >= 0 && x - sunDir < G ? x - sunDir : x;
                const iSun = row + xSun, iOpp = row + xOpp;
                const r = p & 255, g = (p >>> 8) & 255, b = (p >>> 16) & 255;
                const sat = Math.max(r, g, b) - Math.min(r, g, b);
                const sunBg = buf[iSun] === BASE_LIT[iSun] || buf[ym + x] === BASE_LIT[ym + x];
                const oppBg = buf[iOpp] === BASE_LIT[iOpp] || buf[yp + x] === BASE_LIT[yp + x];
                const slope = (Y - luma[iOpp]) + ((Y - luma[yp + x]) >> 1);
                let o;
                if (sunBg && Y > 88) {
                  o = LT.rim;
                } else if (oppBg && Y < 185) {
                  o = LT.shd;
                } else if (Y < 56) {
                  o = LT.ink;
                } else if (slope > 42 && Y > 118) {
                  o = mixI(p, LT.rim, 165);
                } else if (Y > 218 && sat < 34) {
                  o = slope < -18 ? LT.reg[3] : LT.reg[5];
                } else if (sat < 32) {
                  const Yd = Y + (bay(x, y) - 0.5) * 28;
                  o = Yd < 82 ? LT.reg[0] : Yd < 126 ? LT.reg[1] : Yd < 168 ? LT.reg[2] : Yd < 208 ? LT.reg[3] : LT.reg[4];
                } else {
                  if (Y < 102) o = mixI(p, LT.shd, 132);
                  else if (Y > 178) o = mixI(p, LT.rim, 88);
                  else o = mixI(p, LT.mid, 54);
                  if (slope < -34) o = mixI(o, LT.shd, 108);
                }
                work[i] = safeP(o);
              }
            }
            buf.set(work);

            // Animated twinkling stars in deep space sky (world + album sky, only on unobstructed space pixels)
            for (let k = 0; k < SKY_STARS.length; k++) {
              const [sx, sy, ph0, big, inWorld] = SKY_STARS[k];
              const idx = sy * G + sx;
              if (inWorld ? (REG[idx] !== 0 || buf[idx] !== LT.sky[0]) : (REG[idx] !== 2 || buf[idx] !== LT.sky[0])) continue;
              const tw = Math.sin(t * 2.4 + ph0);
              if (big && tw > 0.62) star4(sx, sy, LT.rim, LT.atmo, false);
              else pset(sx, sy, tw > 0.1 ? LT.reg[5] : LT.reg[3]);
            }

            // Starlight Feature animation
            if (legCfg.feat === 'Meteor Shower') {
              for (let k = 0; k < METEORS.length; k++) {
                const [mx0, my0, ph0, period, inWorld] = METEORS[k];
                const u = ((t + ph0) % period) / 1.35;
                if (u >= 1) continue;
                const hx = Math.round(mx0 - sunDir * u * 22);
                const hy = Math.round(my0 + u * 8);
                for (let j = 0; j < 6; j++) {
                  const px = hx + sunDir * j * 2, py = hy - Math.round(j * 0.72);
                  if (px < 2 || px >= G - 2 || py < 2 || py >= G - 2) continue;
                  const idx = py * G + px;
                  const okSky = inWorld ? (REG[idx] === 0 && py < HOR[px] - 1) : (REG[idx] === 2 && px >= PBX && px < PBX + QW && py >= PBY && py < PHOR[px] - 1 && buf[idx] === LT.sky[0]);
                  if (okSky) pset(px, py, j === 0 ? LT.rim : j < 3 ? LT.atmo : LT.sea[1]);
                }
              }
            } else if (legCfg.feat === 'Crater Rays') {
              // Subtle sunlit lunar dust motes drifting across the regolith plain
              for (let k = 0; k < DUST.length; k++) {
                const [dx0, dy0, ph0, spd] = DUST[k];
                const px = 3 + (((Math.round(dx0 - sunDir * t * spd) % (G - 6)) + (G - 6)) % (G - 6));
                const py = Math.max(3, Math.min(G - 4, Math.round(dy0 + Math.sin(t * 1.4 + ph0) * 1.5)));
                if (REG[py * G + px] === 0 && py >= HOR[px] && Math.sin(t * 3.1 + ph0) > 0.15) pset(px, py, LT.rim);
              }
            } else {   // Orbital Beacon: crisp tiny lander silhouette on the lunar horizon + pulsing amber telemetry pip
              const okBeacon = beaconY >= PBY + 4 && beaconY < PBY + QH - 2 && buf[beaconY * G + beaconX] === LT.sky[0];
              if (okBeacon) {
                pset(beaconX - 1, beaconY, LT.reg[3]); pset(beaconX + 1, beaconY, LT.reg[3]);
                pset(beaconX, beaconY - 1, LT.reg[4]); pset(beaconX, beaconY - 2, LT.rim);
                if (Math.sin(t * 4.5) > 0.1) pset(beaconX, beaconY - 3, LT.accent);
              }
            }

            // Crisp 1px deep-space outer border + subtle lunar-camera corner calibration ticks
            for (let i = 0; i < G; i++) {
              pset(i, 0, LT.shd); pset(i, G - 1, LT.shd); pset(0, i, LT.shd); pset(G - 1, i, LT.shd);
            }
            const tickC = legCfg.feat === 'Orbital Beacon' ? LT.accent : LT.atmo;
            for (const [cx, cy, sx, sy] of [[2, 2, 1, 1], [G - 3, 2, -1, 1], [2, G - 3, 1, -1], [G - 3, G - 3, -1, -1]]) {
              pset(cx, cy, LT.rim); pset(cx + sx, cy, tickC); pset(cx, cy + sy, tickC);
              pset(cx + sx * 2, cy, LT.reg[3]); pset(cx, cy + sy * 2, LT.reg[3]);
            }

            // Interactive tap lunar dust & starlight shockwave ring
            for (let i = pings.length - 1; i >= 0; i--) {
              const u = (t - pings[i].t0) / 0.55;
              if (u >= 1) { pings.splice(i, 1); continue; }
              const rad = Math.round(2 + u * 10);
              for (let a2 = 0; a2 < 12; a2++) {
                const an = a2 * 0.5236;
                pset(Math.round(pings[i].x + Math.cos(an) * rad), Math.round(pings[i].y + Math.sin(an) * rad), u < 0.45 ? LT.rim : LT.atmo);
              }
            }
          },
        };
      }

      // ===== LEGENDARY 2: MIDNIGHT NEON =====
      const NEONS = {
        'Cyber Magenta':    { dk: RP(['#060718', '#0d0f2e', '#171a48', '#262968']), pri: RP(['#581042', '#a81e70', '#e83496', '#ff6ec0', '#ffe8f6']), sec: RP(['#0c3650', '#166e94', '#26b8d8', '#68ecff', '#e8fcff']), txt: '#78f0ff', num: '#ff7ec8', bg: '#060718' },
        'Electric Mint':    { dk: RP(['#050c18', '#0a182c', '#122a46', '#1e4066']), pri: RP(['#0c4842', '#148a7a', '#24d4b4', '#72fae0', '#e8fff8']), sec: RP(['#582218', '#a84028', '#ec683c', '#ff9e6e', '#fff0e4']), txt: '#7efce2', num: '#ffa072', bg: '#050c18' },
        'Laser Sunset':     { dk: RP(['#0c061a', '#180c32', '#28144e', '#3c2070']), pri: RP(['#5c300c', '#a85a14', '#ec9424', '#ffc85c', '#fff4d4']), sec: RP(['#5a1230', '#a82254', '#ec3876', '#ff78a8', '#ffe8f2']), txt: '#ffd068', num: '#ff80ae', bg: '#0c061a' },
        'Ultraviolet Gold': { dk: RP(['#07081e', '#101238', '#1c2058', '#2c327c']), pri: RP(['#381668', '#6e2cc0', '#a854ff', '#d096ff', '#f6ecff']), sec: RP(['#56400e', '#a07a18', '#e6b830', '#ffe26a', '#fff8d8']), txt: '#ffe474', num: '#d49eff', bg: '#07081e' },
      };
      const NS = NEONS[legCfg.scheme];
      const priRGB = un(NS.pri[2]), secRGB = un(NS.sec[2]);
      const STARS = [], SPORES = [];
      for (let k = 0; k < 46; k++) STARS.push([LR.int(3, G - 4), LR.int(3, G - 4), LR.range(0, 6.28), LR.bool(0.45)]);
      for (let k = 0; k < 14; k++) SPORES.push([LR.range(8, G - 8), LR.range(10, G - 8), LR.range(3.5, 7.5), LR.range(0, 6.28), LR.bool(0.5)]);
      const RAINS = [];
      for (let k = 0; k < 24; k++) RAINS.push([LR.int(0, G - 1), LR.int(0, G - 1), LR.int(4, 9), LR.range(12, 24)]);
      // Pre-bake static midnight neon desk, wall, cover & paper
      const STATIC_N = new Uint32Array(N), STATIC_G = new Uint8Array(N), baseLumaN = new Uint8Array(N);
      for (let i = 0; i < N; i++) { const p = i < HW * G ? WALLB[i] : BASE_LIT[i]; baseLumaN[i] = ((p & 255) * 77 + ((p >>> 8) & 255) * 150 + ((p >>> 16) & 255) * 29) >> 8; }
      for (let y = 0; y < G; y++) {
        const row = y * G, ym = y > 0 ? row - G : row;
        for (let x = 0; x < G; x++) {
          const i = row + x, p = y < HW ? WALLB[i] : BASE_LIT[i], Y = baseLumaN[i], rg = REG[i];
          if (y < HW) {
            const edY = Math.abs(Y - baseLumaN[x > 0 ? i - 1 : i]) + Math.abs(Y - baseLumaN[ym + x]);
            if (Y > 220) { STATIC_N[i] = NS.sec[4]; STATIC_G[i] = 2; }
            else if (edY > 36) { STATIC_N[i] = NS.sec[2]; STATIC_G[i] = 2; }
            else STATIC_N[i] = NS.dk[Y > 110 ? 1 : 0];
          } else if (rg === 0) {
            let o = NS.dk[0];
            if (legCfg.grid === 'Synth Grid') {
              const gx = x % 10 === 0, gy = (y - HW) % 10 === 0;
              if (gx && gy) { o = NS.sec[2]; STATIC_G[i] = 2; }
              else if (gx || gy) o = mixI(NS.dk[1], NS.pri[0], 115);
              else if (y === HW) { o = NS.pri[2]; STATIC_G[i] = 1; }
            } else {
              const dAlb = Math.min(Math.abs(y - AY0), Math.abs(y - AY1));
              o = dAlb < 6 && x >= AX0 - 4 && x <= AX1 + 4 ? NS.dk[1] : NS.dk[0];
            }
            STATIC_N[i] = safeP(o);
          } else if (rg === 1) {
            const outer = x === AX0 || x === AX1 || y === AY0 || y === AY1;
            const inner = x === AX0 + 1 || x === AX1 - 1 || y === AY0 + 1 || y === AY1 - 1;
            if (outer) { STATIC_N[i] = NS.pri[3]; STATIC_G[i] = 1; }
            else if (inner) STATIC_N[i] = NS.pri[1];
            else STATIC_N[i] = NS.dk[2];
          } else {
            const r = p & 255, g = (p >>> 8) & 255, b = (p >>> 16) & 255;
            const pL = BASE_LIT[x > 0 ? i - 1 : i], pU = BASE_LIT[ym + x];
            const edY = Math.abs(Y - baseLumaN[x > 0 ? i - 1 : i]) + Math.abs(Y - baseLumaN[ym + x]);
            const edC = Math.abs(r - (pL & 255)) + Math.abs(g - ((pL >>> 8) & 255)) + Math.abs(b - ((pL >>> 16) & 255))
              + Math.abs(r - (pU & 255)) + Math.abs(g - ((pU >>> 8) & 255)) + Math.abs(b - ((pU >>> 16) & 255));
            const warm = r + (g >> 1) >= b + (b >> 1);
            STATIC_N[i] = safeP((edY > 28 || edC > 78) ? (warm ? NS.pri[1] : NS.sec[1]) : (Y > 175 ? NS.dk[2] : NS.dk[1]));
          }
        }
      }
      return {
        pings, textInk: NS.txt, numInk: NS.num, bg: NS.bg,
        apply(t) {
          const pulse = 0.75 + 0.25 * Math.sin(t * 3.2);
          for (let i = 0; i < N; i++) { const p = buf[i]; luma[i] = ((p & 255) * 77 + ((p >>> 8) & 255) * 150 + ((p >>> 16) & 255) * 29) >> 8; }
          for (let y = 0; y < G; y++) {
            const row = y * G, ym = y > 0 ? row - G : row;
            for (let x = 0; x < G; x++) {
              const i = row + x, p = buf[i], rg = REG[i];
              if (y < HW || rg === 1 || p === BASE_LIT[i]) {
                work[i] = STATIC_N[i]; glow[i] = STATIC_G[i];
                continue;
              }
              glow[i] = 0;
              const Y = luma[i];
              const r = p & 255, g = (p >>> 8) & 255, b = (p >>> 16) & 255;
              const pL = buf[x > 0 ? i - 1 : i], pU = buf[ym + x];
              const edY = Math.abs(Y - luma[x > 0 ? i - 1 : i]) + Math.abs(Y - luma[ym + x]);
              const edC = Math.abs(r - (pL & 255)) + Math.abs(g - ((pL >>> 8) & 255)) + Math.abs(b - ((pL >>> 16) & 255))
                + Math.abs(r - (pU & 255)) + Math.abs(g - ((pU >>> 8) & 255)) + Math.abs(b - ((pU >>> 16) & 255));
              const warm = r + (g >> 1) >= b + (b >> 1);
              const nr = warm ? NS.pri : NS.sec;
              const gid = warm ? 1 : 2;
              const sat = Math.max(r, g, b) - Math.min(r, g, b);
              if (edY > 44 || edC > 130) {
                work[i] = safeP(nr[Y > 145 ? 3 : 2]);
                glow[i] = gid;
              } else if (Y > 218) {
                work[i] = safeP(nr[4]); glow[i] = gid;
              } else if (sat > 42 || Y > 145) {
                const base = nr[Y > 175 ? 3 : Y > 115 ? 2 : 1];
                work[i] = safeP(mixI(base, p, 92));
                if (Y > 185) glow[i] = gid;
              } else {
                work[i] = safeP(NS.dk[Y > 85 ? 2 : 0]);
              }
            }
          }
          // Fast crisp 1px stepped 4-neighbor additive pixel light-spill from neon emitters
          const pScale = 0.22 * pulse;
          const pR = (priRGB[0] * pScale) | 0, pG = (priRGB[1] * pScale) | 0, pB = (priRGB[2] * pScale) | 0;
          const sR = (secRGB[0] * pScale) | 0, sG = (secRGB[1] * pScale) | 0, sB = (secRGB[2] * pScale) | 0;
          for (let y = 1; y < G - 1; y++) {
            const row = y * G;
            for (let x = 1; x < G - 1; x++) {
              const i = row + x;
              if (glow[i]) continue;
              const nb = glow[i - 1] || glow[i + 1] || glow[i - G] || glow[i + G];
              if (nb === 1) work[i] = safeP(addRGB(work[i], pR, pG, pB));
              else if (nb === 2) work[i] = safeP(addRGB(work[i], sR, sG, sB));
            }
          }
          buf.set(work);
          // Backdrop animated atmosphere: Starfield Desk or Rain Streaks
          if (legCfg.grid === 'Starfield Desk') {
            for (let k = 0; k < STARS.length; k++) {
              const [sx, sy, ph0, sec] = STARS[k];
              const idx = sy * G + sx;
              if (REG[idx] !== 0) continue;
              const v = Math.sin(t * 2.6 + ph0);
              if (v > -0.2) pset(sx, sy, sec ? NS.sec[v > 0.65 ? 4 : 2] : NS.pri[v > 0.65 ? 4 : 2]);
            }
          } else if (legCfg.grid === 'Rain Streaks') {
            for (let k = 0; k < RAINS.length; k++) {
              const [rx0, ry0, len, spd] = RAINS[k];
              const yHead = (ry0 + Math.floor(t * spd)) % G;
              const xHead = ((rx0 - Math.floor(t * spd * 0.35)) % G + G) % G;
              for (let j = 0; j < len; j++) {
                const xx = (xHead + (j >> 1)) % G, yy = (yHead - j + G) % G;
                if (REG[yy * G + xx] === 0 && buf[yy * G + xx] === NS.dk[0]) pset(xx, yy, j === 0 ? NS.sec[3] : NS.sec[1]);
              }
            }
          }
          // Glow Effect: Neon Pulse perimeter spark / Firefly Spores / Scanline CRT
          if (legCfg.fx === 'Neon Pulse') {
            const per = 2 * (AWD + AHT - 2);
            for (let s2 = 0; s2 < 2; s2++) {
              const pos = (Math.floor(t * 48) + s2 * (per >> 1)) % per;
              let px2 = AX0, py2 = AY0;
              if (pos < AWD) { px2 = AX0 + pos; py2 = AY0; }
              else if (pos < AWD + AHT - 1) { px2 = AX1; py2 = AY0 + (pos - AWD + 1); }
              else if (pos < 2 * AWD + AHT - 2) { px2 = AX1 - (pos - AWD - AHT + 2); py2 = AY1; }
              else { px2 = AX0; py2 = AY1 - (pos - 2 * AWD - AHT + 3); }
              star4(px2, py2, NS.pri[4], s2 ? NS.sec[3] : NS.pri[3], false);
            }
          } else if (legCfg.fx === 'Firefly Spores') {
            for (let k = 0; k < SPORES.length; k++) {
              const [bx, by, spd, ph0, sec] = SPORES[k];
              const px2 = Math.max(3, Math.min(G - 4, Math.round(bx + Math.sin(t * 1.4 + ph0) * 5)));
              const py2 = 4 + (((Math.round(by - t * spd) % (G - 8)) + (G - 8)) % (G - 8));
              const nr = sec ? NS.sec : NS.pri;
              pset(px2, py2, nr[4]);
              if (Math.sin(t * 4 + ph0) > 0) { pset(px2 - 1, py2, nr[1]); pset(px2 + 1, py2, nr[1]); pset(px2, py2 - 1, nr[1]); pset(px2, py2 + 1, nr[1]); }
            }
          } else {   // Scanline CRT
            const sweepY = Math.floor(t * 28) % G;
            for (let y = 0; y < G; y++) {
              const row = y * G;
              if ((y & 1) === 1) {
                for (let x = 0; x < G; x++) if (!glow[row + x]) buf[row + x] = mixI(buf[row + x], NS.dk[0], 54);
              } else if (y === sweepY) {
                for (let x = 0; x < G; x++) buf[row + x] = safeP(addRGB(buf[row + x], 16, 18, 24));
              }
            }
          }
          // Crisp neon corner L-brackets
          const bCol = NS.sec[3], bDim = NS.pri[2];
          for (let k = 0; k < 7; k++) {
            pset(2 + k, 2, k < 3 ? bCol : bDim); pset(2, 2 + k, k < 3 ? bCol : bDim);
            pset(G - 3 - k, 2, k < 3 ? bCol : bDim); pset(G - 3, 2 + k, k < 3 ? bCol : bDim);
            pset(2 + k, G - 3, k < 3 ? bCol : bDim); pset(2, G - 3 - k, k < 3 ? bCol : bDim);
            pset(G - 3 - k, G - 3, k < 3 ? bCol : bDim); pset(G - 3, G - 3 - k, k < 3 ? bCol : bDim);
          }
          // Interactive tap expanding neon rings
          for (let i = pings.length - 1; i >= 0; i--) {
            const u = (t - pings[i].t0) / 0.5;
            if (u >= 1) { pings.splice(i, 1); continue; }
            const rad = Math.round(2 + u * 11), col = u < 0.45 ? NS.sec[4] : NS.pri[3];
            for (let a2 = 0; a2 < 12; a2++) { const an = a2 * 0.5236; pset(Math.round(pings[i].x + Math.cos(an) * rad), Math.round(pings[i].y + Math.sin(an) * rad), col); }
          }
        },
      };
    })();
    const art = document.createElement('canvas'); art.width = G; art.height = G; const a = art.getContext('2d');
    const RAIN = RP(['#ff9ac8', '#ffe07a', '#a8ff9a', '#8ae6ff', '#c4a0ff']);
    const WHITEP = P('#fffaf0'), SILVER = P('#e8eef8'), GOLDB = P('#f0c040'), GOLDS = RP(['#fff6c0', '#f0c040', '#b8841c', '#6a4210']), STKO = P('#c8bcd0');
    const put = (x, y, p) => { if (x >= 0 && y >= 0 && x < G && y < G) buf[y * G + x] = p; };
    const dim = (x, y, f) => { if (x >= 0 && y >= 0 && x < G && y < G) buf[y * G + x] = SHADE(buf[y * G + x], f); };
    // a sticker: rounded white border, cast shadow (further when lifted), shiny foil sweep, a glint
    function drawSticker(m, ax, ay, t, lift, shine, big, glint, cr) {
      const w = cr.w, h = cr.h, sh = lift ? 2 : 1, gr = big ? 2 : 1;
      for (let j = -gr; j < h + gr; j++) for (let i = -gr; i < w + gr; i++) { if ((i === -gr || i === w + gr - 1) && (j === -gr || j === h + gr - 1)) continue; dim(ax + i + sh, ay + j + sh); }
      const border = shine === 'Gold' ? GOLDB : shine ? SILVER : WHITEP;
      for (let j = -gr; j < h + gr; j++) for (let i = -gr; i < w + gr; i++) {
        const X = ax + i, Y = ay + j;
        if ((i === -gr || i === w + gr - 1) && (j === -gr || j === h + gr - 1)) continue;
        if (i < 0 || j < 0 || i >= w || j >= h) { let p = shine && ((i + j + Math.floor(t * 8)) % 6 === 0) ? WHITEP : border; if (shine === 'Gold' && (i >= w || j >= h)) p = GOLDS[2]; else if (!shine && (i >= w || j >= h)) p = STKO; put(X, Y, p); continue; }
        let p = m.px ? m.px[(cr.oy + j) * m.W + cr.ox + i] : BSC[(m.y0 + cr.oy + j) * BW + m.x0 + cr.ox + i];
        if (shine) { const b = ((i - j + Math.floor(t * 18)) % 22 + 22) % 22; if (b < 4) p = mix(p, shine === 'Gold' ? GOLDS[0] : RAIN[b], 0.45); }
        if (i + j === 0) p = mix(p, WHITEP, 0.35);
        if (glint != null) { const g = i + j - glint; if (g >= 0 && g < 2) p = mix(p, WHITEP, 0.6); }
        put(X, Y, p);
      }
    }
    // play state
    let packetState = 'torn', packetNo = 0, ripT = -9, sparkT = -9, glintT = -9, pkWob = -9, pkDrop = -9, wadT = -9, hover = null, hoverTier = 'Common', tagT = -9, tagTxt = '', swapIdx = 0, grab = null, lastT = 0;
    const fly = [], confetti = [], puffs = [];
    const plane = { st: 'wait', next: 7, n: 0, x: 0, y: 0, fx: 0, fy: 0, tx: 0, ty: 0, t0: 0, m: null, dir: 1 };
    // '... and More by Paper Plane' shows from the start: the first plane has already landed on the table with its swap
    if (PLANE) { const need = slots.filter(m => !m.stuck); if (need.length) { plane.m = need[Math.floor(R3() * need.length)]; plane.st = 'landed'; plane.n = 1; plane.dir = R3() < 0.5 ? 1 : -1; plane.x = Math.round((LA + LB) / 2 + plane.dir * 6); plane.y = Math.round((SY0 + SY1) / 2); } }
    // the first packet's five lie over the strip between the hamster and the swaps, alternately high and low
    const restOf = (m, i, jx, jy) => { const span = Math.max(0, LB - LA - m.W), top = i % 2 === 0; return [LA + Math.max(0, Math.min(span, Math.round(i / 4 * span + (jx - 0.5) * 4))), Math.max(SY0, Math.min(SY1 - m.H, top ? SY0 + 1 + Math.round(jy * 3) : SY1 - m.H - Math.round(jy * 3)))]; };
    // round 3: the five of a packet lie fanned out over the strip like a hand of cards, each a little over the one before (the
    // last whole), stepped up and down a pixel or two
    const layoutLoose = list => { const n = list.length, ws = list.map(p => p.m.tb.w), wl = ws[n - 1], span = LB - LA, wmax = Math.max(...ws);
      const step = n > 1 ? Math.max(4, Math.min(wmax + 3, (span - wl) / (n - 1))) : 0, x0 = LA + Math.max(0, (span - step * (n - 1) - wl) / 2), cy = (SY0 + SY1) / 2;
      return list.map((p, i) => [Math.round(Math.min(LB - ws[i], x0 + i * step)), Math.max(SY0, Math.min(SY1 - p.m.tb.h, Math.round(cy - p.m.tb.h / 2 + [0, -2, 1, -1, 2][i % 5] + (p.jy - 0.5) * 2)))]); };
    const mkLoose = (p, i, spill, at) => { const [x, y] = at; return { m: p.m, gold: p.gold, x, y, h: 0, vh: 0, state: spill == null ? 'table' : 'spill', t0: spill == null ? 0 : spill + i * 0.09, sx: PKX + 9 - Math.floor(p.m.tb.w / 2), sy: PKY + 4 - Math.floor(p.m.tb.h / 2) }; };
    const FP = layoutLoose(first), loose = first.map((p, i) => mkLoose(p, i, null, FP[i]));
    const shineOf = l => l.gold ? 'Gold' : l.m.shine;
    const allStuck = () => slots.every(m => m.stuck);
    // the packet's foil takes its colour from the album's print, all gold when it held a gold foil, a rainbow sweep for a shiny
    const PGOLD = first.some(l => l.gold), PSHINE = !PGOLD && first.some(l => l.m.shine);
    const FOIL = (() => { if (PGOLD) return RP(['#fff2a8', '#f0c040', '#b07a18', '#6a4008']); let h = 0; for (const ch of PRINT) h = (h * 31 + ch.charCodeAt(0)) % 360; h = (h + R3() * 40) % 360; return [OK(0.86, 0.09, turn(h, 80, 0.2)), OK(0.7, 0.14, h), OK(0.52, 0.12, turn(h, 290, 0.25)), OK(0.3, 0.08, turn(h, 290, 0.3))]; })();
    function drawPacket(t) {
      if (packetState === 'gone') return;
      const sealed = packetState === 'sealed', w = PKW, h = PKH;
      const u = (t - pkWob) / 0.45, wob = u < 1 ? Math.round(Math.sin(u * 22) * 2 * (1 - u)) : 0;
      const du = (t - pkDrop) / 0.35, drop = du < 1 ? -Math.round((1 - du) * (1 - du) * 20) : 0;
      const x0 = PKX + wob, y0 = PKY + drop, [C0, C1, C2, CO] = FOIL, top = sealed ? 0 : 4;
      const cr = (i, j) => Math.min(i, w - 1 - i) + Math.min(j - top, h - 1 - j);   // round 2: corners rounded, radius 3
      for (let j = top; j < h; j++) for (let i = 0; i < w; i++) if (cr(i, j) >= 2) dim(x0 + i + 2, PKY + j + 2);
      for (let j = top; j < h; j++) for (let i = 0; i < w; i++) {
        const ex = i === 0 || i === w - 1, ey = j === top || j === h - 1, rc = cr(i, j);
        if (rc < 2 || (!sealed && j === top && i % 3 === 1)) continue;   // the round corners, the torn edge
        let p = ex || ey || rc === 2 ? CO : i < 3 ? C0 : i > w - 4 ? C2 : C1;
        if (p !== CO && ((sealed && j < 4) || j > h - 4)) p = i % 2 ? C0 : C2;      // the crimped seals, ridged
        if (p !== CO && j >= 6 && j <= 7) p = j === 6 ? P('#fff4d0') : GOLDS[1];   // a gold band
        if (p !== CO) { const b = ((i - Math.floor(j * 0.5) + Math.floor(t * 4)) % 18 + 18) % 18; if (b < 2) p = mix(p, WHITEP, 0.5); else if (PSHINE && b < 5) p = mix(p, RAIN[(b + Math.floor(j / 3)) % 5], 0.4); }
        put(x0 + i, y0 + j, p);
      }
      const hm = hero || slots[0];                                    // a window showing the set's hero (and its face)
      if (hm) for (let j = 0; j < 11; j++) for (let i = 0; i < 14; i++) {
        const X = x0 + 2 + i, Y = y0 + 9 + j;
        if (Y >= y0 + h - 3) break;
        if (i === 0 || j === 0 || i === 13 || j === 10) { put(X, Y, j === 0 || i === 0 ? C2 : C0); continue; }
        const sx = hm.x0 + (hm === hero ? HF[0] : hm.w >> 1) - 6 + i, sy = hm.y0 + (hm === hero ? HF[1] + 3 : hm.h >> 1) - 5 + j;
        put(X, Y, sx >= 0 && sy >= 0 && sx < BW && sy < BH ? BSC[sy * BW + sx] : C1);
      }
      if (sealed && du >= 1 && Math.floor(t * 2) % 2 === 0) for (let i = 0; i < 3; i++) put(x0 + w / 2 - 1 + i, y0 - 3, WHITEP);   // a little nudge to open it
      if (!sealed) {                                                  // the torn-off strip, flown off and lying beside it
        const su = Math.min(1, (t - ripT) / 0.5), sx0 = x0 + 1, sy0 = y0, sx1 = PKX + (PKL ? 2 : -2), sy1 = Math.max(SY0 - 1, PKY - 4);
        const bx = Math.round(sx0 + (sx1 - sx0) * su), by = Math.round(sy0 + (sy1 - sy0) * su - Math.sin(su * Math.PI) * 10);
        for (let i = 0; i < 15; i++) { const X = bx + i; dim(X + 1, by + 2); put(X, by, i % 2 ? C0 : C2); put(X, by + 1, C1); }
        for (let i = 0; i < 15; i++) { put(bx + i, by - 1, CO); put(bx + i, by + 2, CO); } for (const ex of [bx - 1, bx + 15]) { put(ex, by, CO); put(ex, by + 1, CO); }
      }
    }
    // ---------- the critters, drawn (pass 3: "cute without trying too hard"). Each takes the lamp's light flat (its spot's tint,
    // never dimmer than full light). The lead does one calm thing all mint (sits, naps, watches the packet, nibbles, peeks over
    // the album, stands up sniffing); a pair naps together, sits side by side or touches noses now and then. They blink, beam or
    // gasp at the table's news and nod off when left alone. Nothing held up, no waving ----------
    let lastPoke = 0;
    const PAWB = { rest: ['.ooo', 'oppp', 'oqqq'] };
    const JOY = ['happy', 'giggle', 'happy'], WOW = ['wow'];
    // the table's news: joy (a tap, a sticker in, a swap) or wow (a packet torn, a plane, a knock); who: just that one
    const critFeel = (t, kind, who, hop) => { for (const cr of CR) { if (who && cr !== who) continue; const L = kind === 'wow' ? WOW : JOY; cr.feel = L[cr.nf++ % L.length]; cr.feelT = t; if (who || hop) cr.hopT = t; } };
    const tintOf = cr => { const b = cr.shapes.sit; let r = 0, g = 0, bl = 0, n = 0; for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) { const X = cr.ox + x, Y = cr.oy + y; if (X < 0 || Y < 0 || X >= G || Y >= G) continue; const k = Y * G + X; r += LIR[k]; g += LIG[k]; bl += LIB[k]; n++; }
      const v = [r, g, bl].map(q => q / Math.max(1, n)), hm = Math.max(...v), up = Math.max(1.03, Math.min(1.12, hm)) / hm; return v.map(q => q * up); };
    function drawCrit(cr, t, g) {
      if (!cr.put) { const tn = tintOf(cr), TC = new Map(); cr.put = (x, y, p) => { let q = TC.get(p); if (q === undefined) { const v = un(p); q = pk(Math.min(255, v[0] * tn[0] + 0.5 | 0), Math.min(255, v[1] * tn[1] + 0.5 | 0), Math.min(255, v[2] * tn[2] + 0.5 | 0)); TC.set(p, q); } put(x, y, q); }; }
      const inter = CR.length > 1 ? CUTE.inter : null, mood = cr.k === 0 ? CUTE.mood : inter === 'snuggle' ? 'sleepy' : 'calm', ph = t + cr.k * 1.37;
      const hu = (t - cr.hopT) / 0.5, hop = hu >= 0 && hu < 1 ? Math.round(Math.sin(hu * Math.PI) * 4) : 0;
      let shape = 'sit', dx = 0, dy = 0, paws = 'rest', st = '';
      const toward = CR.length > 1 ? (cr === g.left ? 1 : -1) : PKL ? -1 : 1;   // the packet's way (a pair: each other's)
      if (mood === 'sleepy') { shape = 'nap'; paws = null; }
      else if (mood === 'watch') { if ((ph * 0.23) % 1 < 0.35) dx = toward; }   // leans in now and then, watching
      else if (mood === 'nibble') { paws = (ph * 0.3) % 1 < 0.45 ? (Math.floor(t * 6) % 2 ? 'mouth' : 'mouth2') : 'rest'; }   // bursts of nibbling, paws to its mouth
      else if (mood === 'sniff') { shape = 'stand'; if ((ph * 0.4) % 1 < 0.3 && Math.floor(t * 8) % 2) dy = -1; }   // up on its feet, nose going
      else if (mood === 'shy' && cr.peek) paws = 'edge';
      if (mood !== 'sleepy' && mood !== 'sniff' && !hop && dy === 0 && Math.sin(ph * 2.4) > 0.6) dy = 1;   // breathing
      if (g.boop) { dx += cr === g.left ? 1 : -1; st = 'happy'; }
      if (t - cr.feelT < (cr.feel === 'wow' || cr.feel === 'star' ? 0.8 : 1.2)) st = cr.feel;
      else if (!st && t - lastPoke > 24 && hu >= 1 && mood !== 'sleepy') st = 'sleepy';
      if (!st && (t + cr.k * 1.1 + 1.3) % 3.4 < 0.1) st = 'blink';
      const b = cr.shapes[shape], x0 = cr.ox + dx, y0 = cr.oy - hop + dy, PL = cr.pal, clip = cr.peek ? AY0 : G, C = b.C, FE = b.FE, T = b.T, PY = b.PY, NK = b.NK, frontV = !b.side && cr.sp !== 'ladybird';
      const tp = (x, y, p) => { if (y < clip) cr.put(x, y, p); };
      cr.at = [x0, y0, b];
      if (!cr.peek) { const sb = cr.shapes.sit; for (let i = sb.x0 + 3; i <= sb.x1 - 3; i++) { dim(cr.ox + i, cr.oy + CMF + 1); if (i > sb.x0 + 5 && i < sb.x1 - 5) dim(cr.ox + i, cr.oy + CMF + 2); } }
      for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) { const q = b.pix[y * CMW + x]; if (q) tp(x0 + x, y0 + y, PL[q]); }
      for (const [x, y, q] of b.dec) tp(x0 + x, y0 + y, PL[q]);
      const A = cr.AC;
      if (cr.acc === 'scarf') { for (let x = b.x0; x <= b.x1; x++) for (const [j, k] of [[NK, 1], [NK + 1, 2]]) { const q = b.pix[j * CMW + x]; if (q) tp(x0 + x, y0 + j, q === 4 ? A[3] : k === 1 && (x - C) % 3 === 0 ? A[0] : A[k]); }
        stamp(tp, ['ab', 'ab', 'bb', 'oo'], x0 + C + 3, y0 + NK + 2, false, ch => ch === 'a' ? A[1] : ch === 'b' ? A[2] : A[3]); }
      // the face, then the nose or the beak
      faceV(tp, x0 + C, y0 + FE, 'M', cr.F, st);
      const cx = x0 + C, cyN = y0 + FE + 2;
      if (cr.sp === 'puppy') { for (let i = -1; i <= 1; i++) tp(cx + i, cyN, PL[15]); tp(cx, cyN + 1, PL[15]); }
      else if (!['ladybird', 'koala', 'hedgehog'].includes(cr.sp)) tp(cx, cyN, PL[15]);   // (the koala's and the hedgehog's are in their masks)
      // paws: on the belly when resting (the side-on loaf and dome and the ladybird rest on their feet and legs)
      const pawCol = ch => ch === 'o' ? PL[4] : ch === 'p' ? PL[cr.sp === 'ladybird' ? 8 : 1] : PL[cr.sp === 'ladybird' ? 9 : 2];   // the fur's own light, outlined
      const paw = (kind, x, y, right) => stamp(tp, PAWB[kind], x0 + x, y0 + y, right, pawCol), rx = Math.ceil(b.rx);
      if (paws === 'rest') { if (frontV) { paw('rest', C - 5, PY, false); paw('rest', C + 2, PY, true); } }
      else if (paws === 'mouth' || paws === 'mouth2') { const my2 = FE + (paws === 'mouth' ? 2 : 3); paw('rest', C - 4, my2, false); paw('rest', C + 1, my2, true); }
      else if (paws === 'edge') for (const s of [-1, 1]) stamp(cr.put, PAWB.rest, x0 + (s < 0 ? C - 6 : C + 3), AY0 - 1, s > 0, pawCol);
      // head things
      if (cr.acc === 'bow') stamp(tp, ['b...b', 'bbkbb', 'b...b'], x0 + C - 8, y0 + T, false, ch => ch === 'b' ? A[1] : A[3]);
      else if (cr.acc === 'flower') stamp(tp, ['.p.', 'pyp', '.p.'], x0 + C + 4, y0 + T, false, ch => ch === 'p' ? A[1] : P('#ffe07a'));
      if (shape === 'nap' && cr.k === 0 && !CUTE.motif) { const u = (t * 0.45) % 1; if (u < 0.8) stamp(put, ['zzz', '.z.', 'zzz'], Math.min(G - 8, x0 + b.x1 - 1 + Math.floor(u * 3)), y0 + b.y0 - 2 - Math.floor(u * 5), false, () => P('#8a7aa8')); }   // one small z drifting up: the napper's charm
    }
    function drawCritters(t) {
      const inter = CR.length > 1 ? CUTE.inter : null, srt = CR.slice().sort((p, q) => p.ox - q.ox), g = { boop: inter === 'boop' && t % 5.2 > 4.4, left: srt[0] };
      for (const cr of CR) drawCrit(cr, t, g);
    }
    // the charm: on about a quarter of the mints one small motif (a heart, a note, a sky-blue star, a petal or a little flower;
    // never confetti, the page-complete burst's) drifting by the lead critter's head, or by the big sticker when there is none.
    // A napping lead's z is its charm instead (never both)
    const MOTB = { hearts: ['h.h', 'hhh', '.h.'], notes: ['.nn', '.n.', '.n.', 'nn.', 'nn.'], stars: ['.s.', 'sWs', '.s.'], petals: ['.pp', 'ppp', 'pp.'], flowers: ['.f.', 'fyf', '.f.'] };
    const MOTC = { h: P('#ff6a9a'), n: OK(0.56, 0.13, 300), s: P('#86c8ff'), W: WHITEP, p: P('#ffa8c8'), f: P('#c4a4ff'), y: P('#ffe07a') };   // the stars sky blue: never the living sticker's gold ones
    let CHM = null;
    function drawCharms(t) {
      const kind = CUTE.motif; if (!kind) return;
      const bm = MOTB[kind], w = bm[0].length, h = bm.length;
      if (!CHM) { let ax, ay, dir = PKL ? 1 : -1;
        if (CR.length) { const L0 = CR[0], b = L0.shapes.sit; ax = L0.ox + b.C; ay = L0.oy + b.y0 + (L0.peek ? 5 : 0); }
        else if (hero && hero.stuck && hero.pg) { ax = hero.pg.x + hero.pg.w; ay = hero.pg.y + 4; dir = ax > G / 2 ? -1 : 1; }
        else { ax = PBX + Math.round(QW * 0.75); ay = PBY + 6; }
        CHM = [Math.max(4, Math.min(G - 4 - w, ax + dir * 12 - (w >> 1))), Math.max(Math.max(4, HW + 2), Math.min(G - 4 - h, ay - 1 - h))]; }
      const [x, y] = CHM, u = (t * 0.4) % 1; if (u > 0.8) return; const r = Math.floor(u * 4);
      stamp(put, kind === 'stars' && r % 2 ? ['..s..', '..s..', 'ssWss', '..s..', '..s..'] : bm, kind === 'stars' && r % 2 ? x - 1 : x + (kind === 'petals' ? r % 2 : 0), (kind === 'stars' && r % 2 ? y - 1 : y) + (kind === 'petals' ? r - 1 : kind === 'stars' || kind === 'flowers' ? 0 : -r), false, ch => MOTC[ch]);
    }
    // a sticker lifting at one corner (Dog-Eared): its paper back, the page under it, a shadow
    function drawCurls() {
      for (const c2 of CURL) { const m = c2.m; if (!m.stuck || !m.pg) continue;
        const X0 = m.pg.x + (c2.cx ? m.pg.w : -1), Y0 = m.pg.y + (c2.cy ? m.pg.h : -1), dx = c2.cx ? -1 : 1, dy = c2.cy ? -1 : 1, D = 4;
        for (let j = 0; j <= D; j++) for (let i = 0; i <= D; i++) { const s2 = i + j, X = X0 + dx * i, Y = Y0 + dy * j;
          if (i === D || j === D) { if (s2 > D - 1 && s2 < 2 * D) dim(X, Y, 0.75); continue; }
          put(X, Y, s2 < D - 1 ? P('#ece4d8') : s2 === D - 1 || i === D - 1 || j === D - 1 ? P('#c0b4b0') : P('#fbf6ee')); }
      }
    }
    const SPK = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const twinkle = (x, y, col, big) => { put(x, y, WHITEP); for (const [dx, dy] of SPK) put(x + dx, y + dy, col); if (big) for (const [dx, dy] of SPK) put(x + dx * 2, y + dy * 2, col); };
    function draw(t) {
      buf.set(BASEB);
      // empty spaces you poked: the dashes march in pink ink
      for (const m of slots) if (!m.stuck && t - m.pulse < 0.9) dashes(m, INK, Math.floor(t * 12));
      // stuck stickers (the living one keeps still, as in the pick: its smoke, cloud or stars do the living)
      for (const m of PGO) if (m.stuck && m.pg) {
        const g2 = m.pg, wu = (t - m.wob) / 0.35, dx = wu < 1 ? Math.round(Math.sin(wu * 25) * 1.6 * (1 - wu)) : 0;
        let gl = null; const gw = (t - m.wob) / 0.5; if (gw < 1) gl = gw * (g2.w + g2.h + 4) - 2;
        const gg = (t - glintT) * 200 - g2.x; if (gl == null && gg >= -2 && gg < g2.w + g2.h + 2) gl = gg - 2;
        drawSticker(m, g2.x + dx, g2.y, t, false, m.shine, t - m.pat < 0.12, gl, g2);
        if (FMT === 'Scrapbook') { const x0 = g2.x + dx - 1, y0 = g2.y - 1, x1 = x0 + g2.w + 1, y1 = y0 + g2.h + 1, CK = P('#4a3a48'); for (let k = 0; k < 3; k++) for (let j = 0; j < 3 - k; j++) { put(x0 + k, y0 + j, CK); put(x1 - k, y0 + j, CK); put(x0 + k, y1 - j, CK); put(x1 - k, y1 - j, CK); } }
      }
      for (const o of OVER) buf[o[0]] = o[2] ? mix(buf[o[0]], o[1], o[2]) : o[1];
      drawCurls();
      // a finished page earns a rosette
      if (allStuck()) {
        const ru = (t - sparkT) / 0.25, rr = ru < 1 ? 7 - Math.round(ru * 2) : 5, rx = AX1 - 6, ry = PBOT - 4;
        for (const s of [-1, 1]) for (let j = 3; j < 11; j++) { const x = rx + s * (1 + Math.floor((j - 3) / 2)); put(x, ry + j, j > 8 ? P('#a02a3a') : P('#e04a5a')); put(x + s, ry + j, j > 8 ? P('#a02a3a') : P('#e04a5a')); }
        for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) { const d = Math.hypot(i, j); if (d > rr + 0.4) continue; put(rx + i, ry + j, d > rr - 0.6 ? GOLDS[3] : d > rr - 1.6 ? ((Math.round(Math.atan2(j, i) * 4) % 2) ? GOLDS[1] : GOLDS[2]) : (i + j < -1 ? GOLDS[0] : GOLDS[1])); }
        twinkle(rx, ry, GOLDS[0]);
      }
      // the swaps: a rubber-banded wad, its top sticker showing
      if (swaps > 0 && swapTop) {
        const SWC = swapTop.sw;
        const wu = (t - wadT) / 0.4, hop = wu < 1 ? -Math.round(Math.sin(wu * Math.PI) * 4) : 0;
        const fat = swaps >= 20, n = fat ? 7 + Math.min(4, Math.floor((swaps - 20) / 3)) : Math.min(6, Math.ceil(swaps / 2)), T = fat ? n - 1 : 0, sx = SWX - Math.floor(SWC.w / 2), sy = Math.max(SY0 + 1, SWY - Math.floor((SWC.h + T) / 2)) + hop;
        const ofx = k => fat ? 0 : (PKL ? -k : k), ofy = k => fat ? k : k;
        if (fat) for (let j = 0; j < SWC.h + T + 3; j++) for (let i = 0; i < SWC.w + 3; i++) dim(sx + i, sy + 2 + j);
        for (let k = n - 1; k >= 1; k--) { const e = fat && k % 2 ? P('#e8dcd0') : P('#fcf6ec'); for (let j = 0; j < SWC.h + 2; j++) for (let i = 0; i < SWC.w + 2; i++) { const X = sx - 1 + i + ofx(k), Y = sy - 1 + j + ofy(k); if ((i === 0 || i === SWC.w + 1) && (j === 0 || j === SWC.h + 1)) continue; put(X, Y, j === SWC.h + 1 ? STKO : e); } }
        drawSticker(swapTop, sx, sy, t, hop < 0, swapTop.shine, false, null, SWC);
        const bx = sx + Math.floor(SWC.w * 0.62); for (let j = -1; j <= SWC.h + (fat ? T : n - 1); j++) { put(bx, sy + j, P('#f0607a')); put(bx + 1, sy + j, P('#b03a5a')); }
        if (fat) for (let i = -1; i <= SWC.w; i++) { const Y = sy + Math.floor(SWC.h * 0.3); put(sx + i, Y, P('#f0607a')); put(sx + i, Y + 1, P('#b03a5a')); }
      }
      drawPacket(t);
      // loose stickers on the table (still spilling, sitting, hopping)
      if (guestM) { const [gx, gy] = restOf(guestM, 2, 0.5, 0.5); guestM.at = [gx, gy]; drawSticker(guestM, gx, gy, t, false, 'Shiny', false, null, guestM.tb); }
      for (const l of loose) {
        if (l.state === 'spill') { const u = (t - l.t0) / 0.42; if (u < 0) continue; const e = Math.min(1, u); drawSticker(l.m, Math.round(l.sx + (l.x - l.sx) * e), Math.round(l.sy + (l.y - l.sy) * e - Math.sin(e * Math.PI) * 12), t, true, shineOf(l), false, null, l.m.tb); }
        else if (l.state === 'table') drawSticker(l.m, l.x, Math.round(l.y + l.h), t, l.h < -1, shineOf(l), false, null, l.m.tb);
      }
      for (const f of fly) { const u = Math.min(1, (t - f.t0) / f.dur), e = u * u * (3 - 2 * u); drawSticker(f.l.m, Math.round(f.x0 + (f.x1 - f.x0) * e), Math.round(f.y0 + (f.y1 - f.y0) * e - Math.sin(u * Math.PI) * f.arc), t, true, shineOf(f.l), false, null, f.l.m.tb); }
      if (grab) drawSticker(grab.l.m, Math.round(grab.l.x), Math.round(grab.l.y) - 2, t, true, shineOf(grab.l), false, null, grab.l.m.tb);
      // the living sticker: smoke from the mountain, cloud from the airship, stars round the ringed giant
      if (LIVING && hero.stuck && hero.pg) {
        const LIVK = { 'Thunder Lizard Gulch': 'smoke', 'Spooky Hollow': 'smoke', 'Under the Sea': 'smoke', 'Wonders of the Air': 'trail', 'Kite Day': 'trail', 'Pirate Cove': 'trail' }[ALBUM] || 'stars';
        const hx0 = hero.pg.x, hy0 = hero.pg.y, cx = hx0 + Math.floor(hero.pg.w / 2);
        for (let k = 0; k < 6; k++) {
          const u = (t * 0.32 + k / 6) % 1;
          if (LIVK === 'smoke') { const X = Math.round(cx + 2 + u * 12 + Math.sin(u * 9 + k) * 2), Y = Math.round(hy0 + 2 - u * 20), r = 1 + Math.round(u * 2), col = u < 0.15 ? P('#ffb030') : P('#d8d0e0'); for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r + 0.5) put(X + xx, Y + yy, col); }
          else if (LIVK === 'trail') { const X = Math.round(hx0 - 2 - u * 22), Y = Math.round(hy0 + hero.pg.h / 2 + Math.sin(u * 6 + k) * 2), r = 1 + Math.round(u); for (let yy = -r; yy <= r; yy++) for (let xx = -r - 1; xx <= r + 1; xx++) if (xx * xx * 0.6 + yy * yy <= r * r + 0.3) put(X + xx, Y + yy, mix(buf[Math.max(0, Math.min(G * G - 1, (Y + yy) * G + X + xx))], WHITEP, 0.75)); }
          else if (k < 4) { const an = t * 0.9 + k * 1.57, X = Math.round(cx + Math.cos(an) * (hero.pg.w / 2 + 4)), Y = Math.round(hy0 + hero.pg.h / 2 + Math.sin(an) * (hero.pg.h / 2 + 3)); twinkle(X, Y, P('#ffe07a')); }
        }
      }
      if (plane.st === 'fly' || plane.st === 'landed') {
        // a paper dart: white sheet, a crease down its middle, its shadow on the table
        const px = Math.round(plane.x), py = Math.round(plane.y), d = plane.dir, low = plane.st === 'landed' ? 0 : Math.max(0, Math.round(plane.lift || 0));
        for (let k = -5; k <= 5; k++) dim(px + k, py + 3 + Math.round(low * 0.3), 0.75);
        const DART = ['oo.........', 'oWWoo......', 'oWWWWWoo...', 'oLLLLLLLLoo', 'oLLLLoo....', 'ooo........'];
        for (let j = 0; j < DART.length; j++) for (let i = 0; i < 11; i++) { const ch = DART[j][i]; if (ch === '.') continue; put(px - 5 * d + i * d, py - 3 - low + j, ch === 'o' ? P('#8a86a4') : ch === 'W' ? WHITEP : P('#dcdcea')); }
        if (plane.st === 'landed' && plane.m) { const m = plane.m; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const sx = m.x0 + (m.w >> 1) - 2 + i, sy = m.y0 + (m.h >> 1) - 1 + j; put(px - 3 * d + i * d, py - 1 + j, BSC[sy * BW + sx]); } }
      }
      // dust puffs where things land
      for (const p of puffs) { const u = (t - p.t0) / 0.3; if (u >= 1) continue; const r = 2 + Math.round(u * 4); for (let k = 0; k < 8; k++) { const an = k * 0.785 + p.a; put(Math.round(p.x + Math.cos(an) * r), Math.round(p.y + Math.sin(an) * r * 0.6), WHITEP); } }
      // the lamp's light over the whole table (skip unchanged static BASEB pixels via pre-lit BASEB_LIT!)
      for (let i = HW * G; i < G * G; i++) {
        const p = buf[i];
        if (p === BASEB[i]) { buf[i] = BASE_LIT[i]; continue; }
        buf[i] = pk(Math.min(255, (p & 255) * LIR[i] + 0.5 | 0), Math.min(255, ((p >>> 8) & 255) * LIG[i] + 0.5 | 0), Math.min(255, ((p >>> 16) & 255) * LIB[i] + 0.5 | 0));
      }
      drawCritters(t);   // the critters take the lamp's light flat (one factor, no dither), so their fur and faces stay clean; then the charms
      if (HW) buf.set(WALLB.subarray(0, HW * G), 0);
      drawCharms(t);
      // a page finished: sparkles over the spread, confetti tumbling down
      if (t - sparkT < 1.8) { const u = (t - sparkT) / 1.8; for (let k = 0; k < 12; k++) { const x = Math.round(PBX + 4 + nz(k, 1, 3) * (QW - 8)), y = Math.round(PBY + 4 + nz(k, 2, 3) * (QH - 8) - u * 8); if (((k + Math.floor(t * 10)) % 3) === 0) twinkle(x, y, RAIN[k % 5]); } }
      for (const q of confetti) { const x = Math.round(q.x), y = Math.round(q.y); put(x, y, q.c); if (Math.floor(q.y / 3) % 2) put(x + 1, y, q.c); else put(x, y + 1, mul(q.c, 0.8, [1, 1, 1])); }
      if (LEG_RT) LEG_RT.apply(t);
      scr.set(buf);
      a.putImageData(img, 0, 0);
      // the page's printed words, at the typeface's own size; printed ink takes the light where it lies
      { const lf = (x, y) => { const i = Math.max(0, Math.min(G - 1, Math.round(y))) * G + Math.max(0, Math.min(G - 1, Math.round(x))); return Math.min(1, (LIR[i] + LIG[i] + LIB[i]) / 3); };
        const ink = (q, k) => { const v = un(P(q)); return 'rgb(' + Math.round(v[0] * k) + ',' + Math.round(v[1] * k) + ',' + Math.round(v[2] * k) + ')'; };
        const TI2 = FMT === 'Scrapbook' ? '#3a2a3a' : '#6a5068', TI = FMT === 'Stapled Annual' ? '#3c2c52' : TI2, ty = PTOP + 5, tx = AX0 + 5;
        const nos = BASE + '-' + (BASE + K - 1), wide = tiny.width(ALBUM), nosL = 'Nos. ' + nos, nosT = tx + wide + 6 <= AX1 - 4 - tiny.width(nosL) ? nosL : nos;
        a.fillStyle = LEG_RT ? LEG_RT.textInk : ink(TI, FMT === 'Stapled Annual' ? 0.98 : 0.95 * lf(tx + 10, ty)); tiny.draw(a, ALBUM, tx, ty);
        a.fillStyle = LEG_RT ? LEG_RT.textInk : ink(TI, FMT === 'Stapled Annual' ? 0.98 : 0.95 * lf(AX1 - 14, ty)); tiny.draw(a, nosT, AX1 - 4, ty, { align: 'right' });
        a.fillStyle = LEG_RT ? LEG_RT.textInk : ink(TI2, 0.95 * lf(AX0 + 8, PBOT)); byt.draw(a, String(pgNo), AX0 + 5, PBOT - 1); a.fillStyle = LEG_RT ? LEG_RT.textInk : ink(TI2, 0.95 * lf(AX1 - 8, PBOT)); byt.draw(a, String(pgNo + 1), AX1 - 4, PBOT - 1, { align: 'right' });
        for (const m of slots) if (!m.stuck) { const cx = PBX + m.X + Math.floor(m.W / 2), cy = PBY + m.Y + Math.floor(m.H / 2); if (LEG_RT) a.fillStyle = LEG_RT.numInkAt ? LEG_RT.numInkAt(cx, cy) : LEG_RT.numInk; else { const v = un(m.ink), k = 0.95 * lf(cx, cy); a.fillStyle = 'rgb(' + Math.round(v[0] * k) + ',' + Math.round(v[1] * k) + ',' + Math.round(v[2] * k) + ')'; } micro.draw(a, String(m.no), PBX + m.X + Math.floor((m.W - numW(m)) / 2), cy + 2); } }
      const tag = hover || (t - tagT < 1.6 ? tagTxt : '');
      if (tag) { const tt = hover ? hoverTier : 'Common', tc = TIER[tt][0], w = tiny.width(tag) + 9, x0 = Math.max(4, Math.min(G - w - 4, Math.round(62 - w / 2))), y0 = ABOVE ? AY1 - 17 : AY0 + 9;   // the set's plaque (on the page, clear of the hamster): a pastel card, a 1 px lilac outline, a tier tab, dark-lilac words
        a.fillStyle = '#6a5a86'; a.fillRect(x0, y0 - 1, w, 11); a.fillRect(x0 - 1, y0, w + 2, 9); a.fillStyle = '#efe8f8'; a.fillRect(x0, y0, w, 9); a.fillStyle = tc; a.fillRect(x0, y0, 3, 9); a.fillStyle = '#6a5a86'; a.fillRect(x0 + 3, y0, 1, 9);
        if (tt === 'Legend') { a.fillStyle = '#ffffff'; for (const [gx, gy] of [[x0 - 2, y0 - 2], [x0 + w + 1, y0 - 2], [x0 - 2, y0 + 10], [x0 + w + 1, y0 + 10]]) a.fillRect(gx, gy, 1, 1); } a.fillStyle = '#3c2c52'; tiny.draw(a, tag, x0 + 6, y0 + 7); }
      ctx.imageSmoothingEnabled = false;
      const kk = Math.max(1, Math.floor(S / G)), dd = kk * G, o = Math.floor((S - dd) / 2);
      if (o > 0) { ctx.fillStyle = LEG_RT ? LEG_RT.bg : '#1c1426'; ctx.fillRect(0, 0, S, S); }
      ctx.drawImage(art, 0, 0, G, G, o, o, dd, dd);
    }
    draw(0);

    // ---------- play ----------
    const toArt = (u, v) => { const kk = Math.max(1, Math.floor(S / G)), dd = kk * G, o = Math.floor((S - dd) / 2); return [(u * S - o) / kk, (v * S - o) / kk]; };
    const label = m => 'No. ' + m.no + ' ' + m.name + (m.shine ? ' (' + m.shine.toLowerCase() + ')' : '');
    const looseAt = (x, y) => { for (let i = loose.length - 1; i >= 0; i--) { const l = loose[i]; if (l.state !== 'table') continue; if (x >= l.x - 2 && x <= l.x + l.m.tb.w + 1 && y >= l.y - 2 && y <= l.y + l.m.tb.h + 1) return l; } return null; };
    const slotAt = (x, y, pad) => { for (let i = PGO.length - 1; i >= 0; i--) { const m = PGO[i], g = m.pg; if (m.stuck && g && x >= g.x - pad && x < g.x + g.w + pad && y >= g.y - pad && y < g.y + g.h + pad) return m; }
      return slots.find(m => !m.stuck && x >= PBX + m.X - pad && x < PBX + m.X + m.W + pad && y >= PBY + m.Y - pad && y < PBY + m.Y + m.H + pad); };
    const inAlbum = (x, y) => x >= AX0 && x <= AX1 && y >= AY0 && y <= AY1;
    const onSwaps = (x, y) => swaps > 0 && swapTop && Math.abs(x - SWX) <= swapTop.sw.w / 2 + 5 && Math.abs(y - SWY) <= swapTop.sw.h / 2 + 5;
    const onPacket = (x, y) => x >= PKX - 4 && x <= PKX + PKW + 3 && y >= PKY - 5 && y <= PKY + PKH + 2;
    const critAt = (x, y) => CR.find(cr => { const b = cr.shapes.sit; return x >= cr.ox + b.x0 - 1 && x <= cr.ox + b.x1 + 1 && y >= cr.oy + b.y0 - 1 && y <= Math.min(cr.peek ? AY0 + 1 : G, cr.oy + b.y1 + 1); });
    const say = (t, s) => { tagT = t; tagTxt = s; };
    const send = (l, kind, t, x0, y0, x1, y1) => { l.state = 'fly'; const d = Math.hypot(x1 - x0, y1 - y0); fly.push({ l, kind, t0: t, x0, y0, x1, y1, dur: Math.min(0.55, 0.22 + d / 320), arc: Math.min(12, 3 + d / 8) }); };
    const toSwaps = l => [SWX - Math.floor(l.m.tb.w / 2), SWY - Math.floor(l.m.tb.h / 2)];
    // what a loose sticker does when tapped or let go: needed ones go to their space, gold foils upgrade, doubles go to swaps
    const settle = (l, t, x, y) => {
      if (!l.m.stuck && !fly.some(f => f.kind === 'slot' && f.l.m === l.m)) { const g = pgPlace(l.m); send(l, 'slot', t, x, y, g.x, g.y); c.sound.hit('noise', 0.18, { dur: 0.08, cutoff: 7000 }); }
      else if (l.gold && l.m.shine !== 'Gold' && !fly.some(f => f.kind === 'gold' && f.l.m === l.m)) { send(l, 'gold', t, x, y, l.m.pg.x, l.m.pg.y); c.sound.hit('noise', 0.18, { dur: 0.08, cutoff: 9000 }); }
      else { const [sx, sy] = toSwaps(l); send(l, 'swaps', t, x, y, sx, sy); c.sound.hit('blip', 0.22, { freq: 520 }); }
    };
    const hopNear = (x, y, r, power) => { for (const l of loose) if (l.state === 'table') { const d = Math.hypot(l.x + l.m.tb.w / 2 - x, l.y + l.m.tb.h / 2 - y); if (d < r) l.vh = Math.min(l.vh, -power * (1 - d / r) - 30); } };
    const puff = (x, y, t) => { puffs.push({ x, y, t0: t, a: (x * 0.37 + y) % 1 }); if (puffs.length > 12) puffs.shift(); };
    return (t) => {
      const dt = Math.max(0, Math.min(0.05, t - lastT)); lastT = t;
      const inp = c.input;
      hover = null;
      if (inp.inside && !grab) {
        const [x, y] = toArt(inp.x, inp.y), l = looseAt(x, y), m = l ? null : slotAt(x, y, 0);
        if (guestM && guestM.at && x >= guestM.at[0] && x < guestM.at[0] + guestM.W && y >= guestM.at[1] && y < guestM.at[1] + guestM.H) { hover = guestM.name; hoverTier = ctOf(guestM); }
        else if (l) { hover = label(l.m) + (l.gold ? ', gold foil' : '') + (l.m.stuck ? (l.gold && l.m.shine !== 'Gold' ? ': upgrade!' : ': got') : ': need'); hoverTier = ctOf(l.m, l.gold); }
        else if (m) { hover = label(m) + (m.stuck ? '' : ': empty'); hoverTier = m.stuck ? ctOf(m) : 'Common'; }
        else if (onSwaps(x, y)) hover = swaps === 1 ? 'One swap' : swaps + ' swaps';
        else if (packetState === 'sealed' && onPacket(x, y)) hover = 'A new packet: tap to tear';
      }
      for (const tp of inp.taps()) {
        const [x, y] = toArt(tp.x, tp.y); lastPoke = t;
        if (LEG_RT) { LEG_RT.pings.push({ x, y, t0: t }); if (LEG_RT.pings.length > 6) LEG_RT.pings.shift(); }
        if (plane.st === 'landed' && Math.abs(x - plane.x) < 8 && Math.abs(y - plane.y) < 6) {
          const m = plane.m; plane.st = 'wait'; plane.next = t + 16;
          if (m && !m.stuck) { loose.push({ m, gold: false, x: Math.round(plane.x - m.tb.w / 2), y: Math.max(SY0, Math.min(SY1 - m.tb.h, Math.round(plane.y - m.tb.h / 2))), h: 0, vh: -100, state: 'table', t0: 0, sx: 0, sy: 0 }); say(t, 'A swap by paper plane: No. ' + m.no); }
          puff(plane.x, plane.y, t); c.sound.hit('noise', 0.12, { dur: 0.1, cutoff: 4000 }); c.sound.note(84, { dur: 0.12, vel: 0.1, wave: 'sine', at: 0.05 }); continue;
        }
        const l = looseAt(x, y);
        if (l && !grab) { grab = { l, dx: x - l.x, dy: y - l.y, ox: l.x, oy: l.y, sx: x, sy: y, moved: false }; l.state = 'drag'; l.h = 0; l.vh = 0; c.sound.hit('click', 0.15); continue; }
        if (packetState === 'sealed' && onPacket(x, y)) {
          packetState = 'torn'; ripT = t; packetNo++; critFeel(t, 'wow');
          loose.length = 0; const np = packetOf(packetNo), pp = layoutLoose(np); np.forEach((p, i) => loose.push(mkLoose(p, i, t + 0.12, pp[i])));
          c.sound.hit('noise', 0.45, { dur: 0.18, cutoff: 5000 }); c.sound.hit('hat', 0.4, { at: 0.08 });
          continue;
        }
        if (packetState === 'torn' && onPacket(x, y)) { pkWob = t; hopNear(PKX + 9, PKY + 12, 46, 110); c.sound.hit('noise', 0.2, { dur: 0.1, cutoff: 3000 }); continue; }
        const cru = critAt(x, y);
        if (cru) { critFeel(t, 'joy', cru); c.sound.note(88, { dur: 0.08, vel: 0.14, wave: 'sine' }); c.sound.note(93, { dur: 0.1, vel: 0.12, wave: 'sine', at: 0.07 }); continue; }
        if (onSwaps(x, y)) {
          wadT = t; swapIdx++; const got = slots.filter(m => m.stuck); if (got.length) swapTop = got[(swapIdx * 7 + 3) % got.length];
          say(t, (swaps === 1 ? 'One swap' : swaps + ' swaps') + ': No. ' + swapTop.no + ' on top'); for (let k = 0; k < 3; k++) c.sound.hit('hat', 0.25, { at: k * 0.04 }); continue;
        }
        const m = slotAt(x, y, 1);
        if (m && m.stuck) { m.wob = t; say(t, label(m)); c.sound.hit('blip', 0.16, { freq: m.shine ? 1320 : 990 }); if (m.shine) c.sound.note(88 + (m.no % 5), { dur: 0.2, vel: 0.12, wave: 'sine' }); continue; }
        if (m) { m.pulse = t; say(t, label(m) + ': need'); for (const q of loose) if (q.state === 'table' && q.m === m) q.vh = -130; c.sound.note(64 + (m.no % 7), { dur: 0.12, vel: 0.15, wave: 'triangle' }); continue; }
        if (inAlbum(x, y)) { glintT = t; puff(x, y, t); c.sound.hit('noise', 0.12, { dur: 0.06, cutoff: 2500 }); continue; }
        if (x >= 0 && y >= HW && x < G && y < G) {           // the table: a knock that makes everything near it jump
          puff(x, y, t); hopNear(x, y, 36, 150); if (Math.hypot(x - SWX, y - SWY) < 24) wadT = t; if (Math.hypot(x - PKX - 9, y - PKY - 12) < 24) pkWob = t; for (const cr of CR) if (Math.hypot(x - cr.ox - CMC, y - cr.oy - CMF + 9) < 26) critFeel(t, 'wow', cr);
          c.sound.hit('kick', 0.12); c.sound.hit('click', 0.25);
        }
      }
      // dragging: the sticker follows the finger; letting go decides where it goes
      if (grab) {
        const l = grab.l, [px, py] = toArt(inp.x, inp.y);
        if (inp.down) {
          l.x = Math.round(Math.max(-3, Math.min(G - l.m.tb.w + 3, px - grab.dx))); l.y = Math.round(Math.max(-3, Math.min(G - l.m.tb.h + 3, py - grab.dy)));
          if (Math.hypot(px - grab.sx, py - grab.sy) > 2) grab.moved = true;
          const m = slotAt(l.x + l.m.tb.w / 2, l.y + l.m.tb.h / 2, 0); hover = m ? (m === l.m ? (m.stuck ? 'Got it: let go for the swaps' : 'Let go to stick No. ' + m.no) : 'Not this space') : null;
        } else {
          const moved = grab.moved, ox = grab.ox, oy = grab.oy; grab = null; l.state = 'table';
          const cx = l.x + l.m.tb.w / 2, cy = l.y + l.m.tb.h / 2, lx2 = Math.round(l.x), ly = Math.round(l.y);
          if (!moved) { l.x = ox; l.y = oy; settle(l, t, ox, oy); }
          else {
            const m = slotAt(cx, cy, 3);
            if (m && m !== l.m) { l.m.pulse = t; say(t, 'Not that space: No. ' + l.m.no + ' is in pink'); c.sound.hit('blip', 0.22, { freq: 240 }); send(l, 'back', t, lx2, ly, ox, oy); }
            else if (m || inAlbum(cx, cy)) settle(l, t, lx2, ly);
            else if (onSwaps(cx, cy)) { const [sx, sy] = toSwaps(l); send(l, 'swaps', t, lx2, ly, sx, sy); c.sound.hit('blip', 0.22, { freq: 520 }); }
            else { l.x = Math.max(1, Math.min(G - 1 - l.m.tb.w, lx2)); l.y = Math.max(SY0, Math.min(SY1 - l.m.tb.h, ly)); if (packetState !== 'gone' && l.x + l.m.tb.w > PKX - 2 && l.x < PKX + PKW + 2) l.x = PKL ? PKX + PKW + 3 : PKX - l.m.tb.w - 3; l.vh = -50; puff(l.x + l.m.tb.w / 2, l.y + l.m.tb.h, t); c.sound.hit('click', 0.2); }
          }
        }
      }
      // flights land
      for (let i = fly.length - 1; i >= 0; i--) {
        const f = fly[i]; if (t - f.t0 < f.dur) continue;
        fly.splice(i, 1); const l = f.l, m = l.m;
        if (f.kind === 'slot' || f.kind === 'gold') {
          l.state = 'done'; const wasNew = !m.stuck; if (!m.pg) m.pg = pgPlace(m); m.stuck = true; m.pat = t; puff(PBX + m.X + m.W / 2, PBY + m.Y + m.H / 2, t);
          if (f.kind === 'gold' || l.gold) { m.shine = 'Gold'; m.wob = t; say(t, 'Gold foil! ' + label(m)); [79, 83, 86, 91].forEach((n, j) => c.sound.note(n, { dur: 0.4, vel: 0.18, wave: 'sine', at: j * 0.05 })); }
          else say(t, 'Stuck: ' + label(m));
          critFeel(t, 'joy');
          c.sound.hit('click', 0.4); c.sound.note(72 + (m.no % 7) * 2, { dur: 0.22, vel: 0.3, wave: 'triangle' }); if (m.shine) c.sound.note(91, { dur: 0.3, vel: 0.15, wave: 'sine', at: 0.06 });
          if (wasNew && allStuck()) {
            sparkT = t; critFeel(t, 'joy', null, true); say(t, 'Page complete!'); [72, 76, 79, 84, 88].forEach((n, j) => c.sound.note(n, { dur: 0.35, vel: 0.25, wave: 'triangle', at: 0.1 + j * 0.09 }));
            for (let k = 0; k < 30; k++) confetti.push({ x: 4 + nz(k, 5, t) * 116, y: HW - 4 - nz(k, 6, t) * 24, vx: (nz(k, 7, t) - 0.5) * 24, vy: 8 + nz(k, 8, t) * 24, c: RAIN[k % 5] });
            if (confetti.length > 50) confetti.splice(0, confetti.length - 50);
          }
        } else if (f.kind === 'swaps') { l.state = 'done'; swaps++; wadT = t; swapTop = m; say(t, 'Got it: on the swaps pile'); critFeel(t, 'joy'); c.sound.hit('click', 0.2); }
        else { l.state = 'table'; l.x = f.x1; l.y = f.y1; l.vh = -60; c.sound.hit('click', 0.12); }
      }
      // now and then, while there are gaps, a paper plane brings a swap from next door
      if (PLANE) {
        if (plane.st === 'wait' && t > plane.next && !grab) {
          const need = slots.filter(m => !m.stuck && !loose.some(l => l.m === m && l.state !== 'done') && !fly.some(f => f.l.m === m));
          if (need.length) { plane.m = need[(plane.n * 7 + 3) % need.length]; plane.n++; plane.st = 'fly'; plane.t0 = t; plane.dir = (plane.n % 2) ? 1 : -1; plane.fx = plane.dir > 0 ? -12 : G + 12; plane.fy = SY0 - 20; plane.tx = Math.round((LA + LB) / 2 + plane.dir * 8); plane.ty = Math.round((SY0 + SY1) / 2); }
          else plane.next = t + 10;
        }
        if (plane.st === 'fly') { const u = Math.min(1, (t - plane.t0) / 2.4), e = u * u * (3 - 2 * u); plane.x = plane.fx + (plane.tx - plane.fx) * e; plane.y = plane.fy + (plane.ty - plane.fy) * e + Math.sin(u * Math.PI * 2) * 5; plane.lift = (1 - u) * 12; if (u >= 1) { plane.st = 'landed'; puff(plane.x, plane.y + 2, t); critFeel(t, 'wow'); } }
      }
      // spilling stickers land; bounces settle
      for (const l of loose) {
        if (l.state === 'spill' && t - l.t0 >= 0.42) { l.state = 'table'; l.h = 0; l.vh = -45; puff(l.x + l.m.tb.w / 2, l.y + l.m.tb.h, t); c.sound.hit('click', 0.1); }
        if (l.state === 'table' && (l.h < 0 || l.vh !== 0)) { l.vh += 800 * dt; l.h += l.vh * dt; if (l.h >= 0) { l.h = 0; l.vh = l.vh > 80 ? -l.vh * 0.35 : 0; } }
      }
      for (let i = confetti.length - 1; i >= 0; i--) { const q = confetti[i]; q.vy = Math.min(50, q.vy + 32 * dt); q.vx *= 0.99; q.x += (q.vx + Math.sin(t * 5 + i) * 10) * dt; q.y += q.vy * dt; if (q.y > G + 2) confetti.splice(i, 1); }
      for (let i = puffs.length - 1; i >= 0; i--) if (t - puffs[i].t0 > 0.3) puffs.splice(i, 1);
      // the packet is empty: a fresh one drops in
      if (packetState === 'torn' && !grab && !fly.length && loose.every(l => l.state === 'done')) { packetState = 'sealed'; loose.length = 0; pkDrop = t; }
      draw(t);
    };
  },
});

})((window.PrintsRtReal && window.PrintsRtReal['drop05']) || (window.__protoMain && window.Proto));

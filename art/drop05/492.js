// Pencil Stub: from collections-replacements/lab/loot2/pieces/492.js (import-daily-issue.mjs), wrapped to get the runtime as Proto
;(function (Proto) {
if (!Proto) return;
// Pencil Stub: one pencil, used down to a stub, lying on the paper it has been working on, its
// maker's name still stamped in foil along its side. Pick it up and draw; it goes blunt as you
// go and the line goes soft or hard, as its grade says. Sharpen it and the shavings curl off;
// turn it round and rub out with the eraser. Use it all up and there is always another.
// ==== roll (pure: tables and roll; tools/build-rolls.cjs copies this block into rolls.js) ====
ProtoRolls.add(492, ((Math) => {
  // the pencil: [name, weight] (a paint's colour rides along for the art), its maker, line, lead, point, end and foil
  // eight everyday kinds, even (dealt at mint, (card * 3 + 2) % 8), and the rare gilt presentation pencil at its old chance
  const KINDS = [['Hexagonal', 15 / 8], ['Round', 15 / 8], ['Triangular', 15 / 8], ['Carpenter\'s Flat', 15 / 8], ['Coloured', 15 / 8], ['Golf', 15 / 8], ['Jumbo', 15 / 8], ['Chinagraph', 15 / 8], ['Gilt Presentation', 0.6]];
  // the presentation pencil: all gold leaf, or a lacquer ringed and stamped in gold (each 1 in 4)
  const GILTS = [['Gold Leaf', 1, '#d8a830'], ['Black and Gold', 1, '#22222a'], ['Green and Gold', 1, '#1e4a30'], ['Maroon and Gold', 1, '#5a1a24']];
  // eleven paints, even (dealt at mint, (card * 4 + 1) % 11); on a coloured pencil or a chinagraph it is the lead's colour too
  const PAINTS = [['Chrome Yellow', 1, '#e8b818'], ['Bottle Green', 1, '#2a6a3a'], ['Pillar Red', 1, '#b8302a'], ['Gloss Black', 1, '#26262e'], ['Red and Black Stripes', 1, '#b8302a'], ['Bare Cedar', 1, '#c89060'], ['Sky Blue', 1, '#5a8ac8'], ['Navy Blue', 1, '#24346a'], ['Burnt Orange', 1, '#d0662a'], ['Silver', 1, '#b4b8c0'], ['Candy Pink', 1, '#e07aa4']];
  const MAKERS = ['Ashwell', 'Kestrel', 'Brightwater', 'Old Mill', 'Fennick & Co.', 'Northern Star', 'Linden', 'The Excelsior'];
  const LINES = ['Drawing', 'Office', 'School', 'Draughtsman', 'Copying', 'No. 9'];
  const LEADS = [['HB', 9], ['2B', 6], ['B', 4], ['H', 3], ['4B', 3], ['2H', 2], ['6B', 1.5], ['4H', 1]];
  const POINTS = [['Sharp', 5], ['Blunt', 5], ['Broken Lead', 2], ['Knife-Sharpened', 2]];
  const ENDS_FLAT = [['Plain Cut', 3], ['Chewed', 2]], ENDS = [['Pink Eraser', 6], ['Worn Eraser', 4], ['Chewed', 3], ['Plain Cut', 3]], ENDS_WAX = [['Paper Wrapped', 3], ['Pull-String Loose', 2]];
  // which kinds take which ends and leads, and how each reads in Paint
  const ENDS_OF = k => k === 'Chinagraph' ? ENDS_WAX : k === 'Carpenter\'s Flat' || k === 'Coloured' || k === 'Golf' ? ENDS_FLAT : ENDS;
  const LEAD_OF = k => k === 'Carpenter\'s Flat' ? 'Carpenter\'s' : k === 'Coloured' ? 'Colour' : k === 'Chinagraph' ? 'Wax' : null;
  const SFX = { 'Round': ', round', 'Carpenter\'s Flat': ', flat', 'Triangular': ', triangular', 'Coloured': ', coloured lead', 'Golf': ', golf', 'Jumbo': ', jumbo', 'Chinagraph': ', wax' };
  // the desk itself (art only, the last draw; dealt at mint, (card * 2 + 5) % 7)
  const TABLES = ['Oak Desk', 'Kitchen Oilcloth', 'Cutting Mat', 'Leather Writing Desk', 'School Desk', 'Pine Workbench', 'Formica Table'];
  const STAMPS = [['Gold', 7], ['Silver', 3], ['Black', 1.5]];
  // the paper, now and then a BLU3PRINTS drafting sheet (its colours stay with the art), what it was last used for, the light
  const PAPERS = [['Lined Exercise Book', 6], ['Squared Paper', 4], ['Cartridge Paper', 4], ['Brown Wrapping Paper', 2], ['Back of an Envelope', 2]];
  const BLUS = [['STANDARD', '#eeeeee', '#009be1'], ['STANDARD', '#eeeeee', '#009be1'], ['SKY', '#009be1', '#ffffff'], ['ELECTRIC', '#ffe023', '#3c3e18'], ['PARCHMENT', '#dfc6a9', '#2a1807'], ['PINK', '#e3a0be', '#111111'], ['RUSTED', '#fe8d00', '#081c2a']];
  const USES = [['Sums', 5], ['A Shopping List', 4], ['A Sketch of a Teapot', 3], ['A Crossword', 3], ['Measurements for a Shelf', 3], ['A Letter, Unfinished', 2], ['Noughts and Crosses', 2]];
  const LIGHTS = [['Lamp on the Left', 3], ['Lamp on the Right', 3], ['By the Window', 2.4], ['After Dark', 1.6]];
  const LEDGER_USE = 'Totting Up a Column (a Guest from Ledger Page)';
  // the odds and ends on the desk round the sheet: [sprite, weight, tier, [[name, palette], ...]] (the sprites stay with the art)
  const DESK_THINGS = [
    ['eraser', 4, 'Common', [['Pink Eraser', 'a=#e89aa8,b=#f8c8d0,c=#b86a78'], ['White Eraser', 'a=#ece8e0,b=#ffffff,c=#b8b4a8'], ['Red and Blue Eraser', 'a=#c83a3a,b=#3a5ac8,c=#8a2a2a'], ['Putty Rubber', 'a=#8a8a90,b=#a8a8b0,c=#5a5a60']]],
    ['sharp', 4, 'Common', [['Brass Sharpener', 'd=#c89838,w=#e8e8f0,k=#2a2014'], ['Red Sharpener', 'd=#c8302a,w=#e8e8f0,k=#2a1010'], ['Silver Sharpener', 'd=#b8bcc4,w=#ffffff,k=#2a2a30'], ['Wooden Sharpener', 'd=#a8743a,w=#e8e8f0,k=#3a2410']]],
    ['ruler', 4, 'Common', [['Wooden Ruler', 'a=#d8b070,k=#5a3a1a'], ['Steel Rule', 'a=#c8ccd4,k=#4a4e58'], ['Clear Ruler', 'a=#d8e8e8,k=#6a7a8a'], ['Yellow Folding Rule', 'a=#e8c030,k=#3a2a10']]],
    ['clips', 3, 'Common', [['Paper Clips', 's=#b8bcc4'], ['Brass Paper Clips', 's=#d8a840'], ['Coloured Paper Clips', 's=#d84a6a'], ['Black Paper Clips', 's=#2a2a30']]],
    ['pins', 3, 'Common', [['Drawing Pins', 'a=#c8ccd4,b=#ffffff'], ['Brass Drawing Pins', 'a=#d8a840,b=#fff0a0'], ['Red Drawing Pins', 'a=#c8302a,b=#ff9a8a'], ['Green Drawing Pins', 'a=#2a8a4a,b=#8ae09a']]],
    ['bulldog', 2, 'Common', [['Bulldog Clip', 'k=#2a2a30,w=#c8ccd4'], ['Brass Bulldog Clip', 'k=#a87a28,w=#e8d8a0'], ['Red Bulldog Clip', 'k=#a82a2a,w=#c8ccd4']]],
    ['ink', 3, 'Common', [['Bottle of Blue-Black Ink', 'k=#1a1a20,a=#1a2a5a,b=#6a8ac8'], ['Bottle of Green Ink', 'k=#1a1a20,a=#1a5a2a,b=#6ac87a'], ['Bottle of Red Ink', 'k=#1a1a20,a=#8a1a1a,b=#e86a6a'], ['Bottle of Indian Ink', 'k=#1a1a20,a=#101014,b=#5a5a64']]],
    ['fpen', 3, 'Common', [['Black Fountain Pen', 'a=#1e1e24,g=#d8a840,s=#c8ccd4'], ['Marbled Fountain Pen', 'a=#7a4a2a,g=#d8a840,s=#c8ccd4'], ['Green Fountain Pen', 'a=#2a5a3a,g=#d8a840,s=#c8ccd4'], ['Red Fountain Pen', 'a=#9a2a2a,g=#c8ccd4,s=#c8ccd4']]],
    ['dip', 2, 'Common', [['Dip Pen', 'n=#8a5a2a,s=#c8ccd4'], ['Dip Pen with a Brass Nib', 'n=#3a2a1a,s=#d8a840'], ['Dip Pen with a Silver Nib', 'n=#2a2a30,s=#e8eaf0']]],
    ['comp', 2, 'Common', [['Brass Compasses', 's=#d8a840'], ['Steel Compasses', 's=#b8bcc4'], ['Black Compasses', 's=#3a3a40']]],
    ['protr', 2, 'Common', [['Clear Protractor', 'a=#c8dce0,b=#6a7a8a'], ['Brass Protractor', 'a=#d8a840,b=#7a5a1a'], ['Green Protractor', 'a=#8ac8a0,b=#2a6a3a']]],
    ['square', 2, 'Common', [['Clear Set Square', 'a=#c8dce0'], ['Wooden Set Square', 'a=#c89050'], ['Green Set Square', 'a=#8ac8a0']]],
    ['crayons', 3, 'Common', [['Wax Crayons', 'r=#d83a3a,b=#3a6ad8,y=#e8c830,k=#2a2a2a'], ['Pastel Sticks', 'r=#f0a0b0,b=#a0c0f0,y=#f0e0a0,k=#c8c0b0'], ['Coloured Pencils', 'r=#c83a2a,b=#2a8a4a,y=#7a3ab8,k=#e8c890'], ['Oil Pastels', 'r=#e86a3a,b=#3ab0a8,y=#c8e83a,k=#2a2a2a']]],
    ['chalk', 2, 'Common', [['Stick of Chalk', 'w=#f4f2ec,b=#c8c4b8'], ['Blue Chalk', 'w=#8ab0e0,b=#5a80b0'], ['Pink Chalk', 'w=#f0b0c0,b=#c08090'], ['Yellow Chalk', 'w=#f0e080,b=#c8b850']]],
    ['pad', 2, 'Common', [['Ink Pad', 'k=#2a2a30,a=#3a3a8a'], ['Red Ink Pad', 'k=#2a2a30,a=#a82a2a'], ['Green Ink Pad', 'k=#2a2a30,a=#2a7a3a']]],
    ['stamps', 2, 'Common', [['Postage Stamps', 'p=#f4f0e4,r=#c83a3a,b=#3a5ac8'], ['Green Postage Stamps', 'p=#f4f0e4,r=#3a8a4a,b=#e8c830'], ['Airmail Stamps', 'p=#f4f0e4,r=#3a5ac8,b=#c83a3a']]],
    ['env', 3, 'Common', [['Envelope', 'w=#f0ead8,b=#c8c0a8'], ['Airmail Envelope', 'w=#f0f0f4,b=#c83a3a'], ['Brown Envelope', 'w=#c8a070,b=#9a7448'], ['Blue Envelope', 'w=#c8d8f0,b=#8aa0c8']]],
    ['string', 2, 'Common', [['Ball of String', 'n=#c8a878'], ['Ball of Red String', 'n=#c84a3a'], ['Ball of Green String', 'n=#5a8a4a']]],
    ['bands', 2, 'Common', [['Elastic Bands', 'r=#b8703a'], ['Red Elastic Bands', 'r=#c8302a'], ['Blue Elastic Bands', 'r=#3a5ac8']]],
    ['wax', 2, 'Common', [['Stick of Sealing Wax', 'r=#a81a1a,b=#e86a5a'], ['Green Sealing Wax', 'r=#1a6a2a,b=#6ac87a'], ['Blue Sealing Wax', 'r=#1a3a8a,b=#6a8ae8']]],
    ['lens', 2, 'Common', [['Magnifying Glass', 's=#c8ccd4,n=#5a3a1a'], ['Brass Magnifying Glass', 's=#d8a840,n=#2a1a10'], ['Folding Lens', 's=#2a2a30,n=#2a2a30']]],
    ['tape', 2, 'Common', [['Tape Measure', 'y=#e8c030,k=#2a2a2a'], ['Cloth Tape Measure', 'y=#f0e8d0,k=#5a5a5a'], ['Steel Tape Measure', 'y=#b8bcc4,k=#2a2a30']]],
    ['coins', 2, 'Common', [['A Few Coppers', 'c=#c87a3a,d=#7a3a1a'], ['Some Silver', 'c=#c8ccd4,d=#6a6e78'], ['A Threepenny Bit', 'c=#d8a840,d=#7a5a1a']]],
    ['key', 2, 'Common', [['Drawer Key', 'g=#d8a840'], ['Iron Key', 'g=#5a5652'], ['Tiny Silver Key', 'g=#c8ccd4']]],
    ['tin', 2, 'Common', [['Tin of Pencil Leads', 's=#b8bcc4,a=#c83a3a'], ['Tin of Drawing Pins', 's=#b8bcc4,a=#3a6ac8'], ['Tin of Mints', 's=#b8bcc4,a=#3a9a5a'], ['Tin of Toffees', 's=#d8a840,a=#c8302a']]],
    ['paste', 2, 'Common', [['Pot of Paste', 'w=#f0ece0,n=#8a5a2a'], ['Gum Pot', 'w=#c8e0e8,n=#8a5a2a'], ['Bottle of Glue', 'w=#e8e4d8,n=#c8302a']]],
    ['scissors', 2, 'Common', [['Scissors', 's=#c8ccd4,k=#1e1e24'], ['Red-Handled Scissors', 's=#c8ccd4,k=#c8302a'], ['Green-Handled Scissors', 's=#c8ccd4,k=#2a7a3a']]],
    ['core', 1.5, 'Common', [['Apple Core', 'n=#5a3a1a,a=#f0e8c0,y=#d8c890'], ['Pear Core', 'n=#5a3a1a,a=#f0f0c8,y=#c8c890'], ['Apple, Half Eaten', 'n=#5a3a1a,a=#c8302a,y=#f0e8c0']]],
    ['cup', 3, 'Common', [['Cup of Tea, Gone Cold', 'w=#f4f0e8,n=#a8703a'], ['Mug of Cocoa', 'w=#3a6ac8,n=#5a3020'], ['Cup of Coffee', 'w=#e8e8ec,n=#3a2010'], ['Mug of Tea', 'w=#3a5ac8,n=#a8703a']]],
    ['biscuit', 2, 'Common', [['Digestive', 'b=#c8964a,a=#a8763a'], ['Ginger Nut', 'b=#a8601a,a=#7a4410'], ['Custard Cream', 'b=#e8c070,a=#fff0c0'], ['Bourbon Biscuit', 'b=#4a2410,a=#7a4a2a']]],
    ['specs', 2, 'Common', [['Reading Glasses', 's=#2a2a30'], ['Wire Spectacles', 's=#c8a040'], ['Tortoiseshell Glasses', 's=#8a4a1a']]],
    ['watch', 2, 'Common', [['Wristwatch', 'n=#5a3a1a,s=#c8ccd4,w=#f4f0e8,k=#1a1a1a'], ['Steel Wristwatch', 'n=#8a8e98,s=#c8ccd4,w=#f4f0e8,k=#1a1a1a'], ['Wristwatch on a Red Strap', 'n=#a82a2a,s=#c8ccd4,w=#f4f0e8,k=#1a1a1a']]],
    ['candle', 1.5, 'Common', [['Candle Stub', 'w=#f0ead8,f=#ffd060'], ['Red Candle Stub', 'w=#c83a3a,f=#ffd060'], ['Blue Candle Stub', 'w=#5a7ac8,f=#ffd060']]],
    ['conker', 1.5, 'Common', [['Conker', 'n=#7a2e10,w=#c8a888']]],
    ['dart', 2, 'Common', [['Paper Dart', 'w=#f4f2ec'], ['Blue Paper Dart', 'w=#a8c0e8'], ['Paper Dart from a Bus Timetable', 'w=#e8e0b0']]],
    ['wrapper', 2, 'Common', [['Gold Sweet Wrapper', 'a=#d8a840'], ['Red Sweet Wrapper', 'a=#c8302a'], ['Green Sweet Wrapper', 'a=#3a9a4a'], ['Purple Sweet Wrapper', 'a=#7a3ab8']]],
    ['quill', 2, 'Common', [['Goose Quill', 'w=#f4f2ec,n=#c8c0a8'], ['Grey Quill', 'w=#a8a8b0,n=#6a6a72'], ['Jay Feather', 'w=#5a8ae0,n=#2a2a30']]],
    ['ticket', 2, 'Common', [['Bus Ticket', 'a=#a8d8a0,k=#2a4a2a'], ['Cinema Ticket', 'a=#e87a6a,k=#4a1a1a'], ['Raffle Ticket', 'a=#f0b0c8,k=#4a2a3a'], ['Cloakroom Ticket', 'a=#f0e08a,k=#4a3a1a']]],
    ['matches', 2, 'Common', [['Box of Matches', 'r=#c8302a,w=#f0e8d0'], ['Blue Box of Matches', 'r=#2a4aa8,w=#f0e8d0'], ['Yellow Box of Matches', 'r=#e8b818,w=#2a2a30']]],
    ['button', 2, 'Common', [['Brass Button', 'a=#d8a840,b=#7a5a1a'], ['Shirt Button', 'a=#f0ece0,b=#a8a498'], ['Red Button', 'a=#c8302a,b=#7a1a1a'], ['Horn Button', 'a=#6a4a2a,b=#3a2414']]],
    ['marble', 2, 'Common', [['Blue Glass Marble', 'b=#3a5ac8,w=#e0e8ff,t=#1ad0a0'], ['Green Glass Marble', 'b=#2a8a4a,w=#e0ffe8,t=#e8c830'], ['Amber Marble', 'b=#c8801a,w=#fff0c0,t=#7a3a10']]],
    ['prop', 0, 'Core', [['Silver Propelling Pencil', 's=#c8ccd4,k=#2a2a30']]], ['pwatch', 0, 'Core', [['Pocket Watch', 'g=#d8a840,w=#fffaf0,k=#1a1a1a']]], ['well', 0, 'Core', [['Brass Inkwell', 'g=#d8a840,k=#101014']]],
    ['colours', 0, 'Chase', [['Tin of Twenty-Four Colours', 's=#c8ccd4,r=#c8302a,o=#e88a20,g=#e8d030,y=#5ab03a,b=#3a6ad8,v=#7a3ab8,p=#e86aa8,n=#7a4a2a']]], ['knife', 0, 'Chase', [['Silver Paperknife', 's=#d8dce4']]],
    ['box', 0, 'Legend', [["Grandfather's Mahogany Pencil Box", 'n=#5a2410,r=#c8302a,y=#e8b818,b=#3a6ac8,g=#2a8a4a,k=#1e1e24']]], ['gold', 0, 'Legend', [['A Gold Propelling Pencil', 'g=#e8b830,k=#7a5a10']]],
  ];
  // (once, as the tables are read: never per roll) the common kinds' weights: every common name about as likely as the next;
  // the rarer kinds a set share of all picks
  for (const e of DESK_THINGS) if (e[2] === 'Common') e[1] = 0.4 + 0.6 * e[3].length;
  { let cw = 0; for (const e of DESK_THINGS) if (e[2] === 'Common') cw += e[1]; const share = { Core: 0.03, Chase: 0.0075, Legend: 0.0012 }, nk = {}; for (const e of DESK_THINGS) if (e[2] !== 'Common') nk[e[2]] = (nk[e[2]] || 0) + 1; for (const e of DESK_THINGS) if (e[2] !== 'Common') e[1] = cw * share[e[2]] / nk[e[2]]; }
  const NDESK = [[2, 3], [3, 5], [4, 4], [5, 2]];
  const RANK = { Common: 0, Core: 1, Chase: 2, Legend: 3 }, CTN = ['Common', 'Core', 'Chase', 'Legend'];
  // the colour tier (the re-tier, docs/RETIER-07.md): ln(the likeliest name's chance / its own) + the paper's odds + the
  // light's odds; cuts 1.38 / 1.65 / 2.2 give Core, Chase and Legend, never below the old tier
  const PWT = { 'Lined Exercise Book': 6, 'Squared Paper': 4, 'Cartridge Paper': 4, 'Brown Wrapping Paper': 2, 'Back of an Envelope': 2 }, p0 = 6 / 18 * 0.94 * 0.9855;
  const LWT = { 'Lamp on the Left': 3, 'Lamp on the Right': 3, 'By the Window': 2.4, 'After Dark': 1.6 };
  let pnMax = 0; for (const e of DESK_THINGS) pnMax = Math.max(pnMax, e[1] / e[3].length);
  const OWN = {}; for (const e of DESK_THINGS) OWN[e[0]] = Math.log(pnMax / (e[1] / e[3].length));
  // the Grade (new in Loot II's roll-first pass, docs/LOOT2-07.md): the best thing on the desk, by the colour it shows in
  const GRADES = ['Odds and Ends', 'A Tidy Desk', 'A Fine Desk', 'A Collector\'s Desk'];
  // natural(r, fix): how the desk turns out, as it always has, on the stream r. The few things the art read straight from
  // the hash (the BLU3PRINTS sheet and its colours, the Filaments strand, the snail, the mouse, the Ledger Page) are read
  // from r the same way, 16 or 24 bits at a time, so each keeps its exact chance. fix.LEDGER may hand in the Ledger Page;
  // fix.deal (the site's, at mint) rides along for the variety pass.
  function natural(r, fix) {
    fix = fix || {};
    const W = l => { let t = 0; for (const e of l) t += e[1]; let x = r() * t; for (const e of l) { x -= e[1]; if (x < 0) return e; } return l[l.length - 1]; };
    const P = l => l[Math.floor(r() * l.length)];
    const q16 = () => Math.floor(r() * 65536) / 65536;
    const dl = fix.deal && fix.deal.card != null ? fix.deal.card : null;
    let KIND = W(KINDS)[0]; if (dl != null && KIND !== 'Gilt Presentation') KIND = KINDS[(dl * 3 + 2) % 8][0];
    const flat = KIND === 'Carpenter\'s Flat', gilt = KIND === 'Gilt Presentation';
    let paint = gilt ? GILTS[Math.floor(r() * 4)] : W(PAINTS); if (dl != null && !gilt) paint = PAINTS[(dl * 4 + 1) % 11];
    const MAKER = P(MAKERS), LINE = P(LINES);
    const GRADE = LEAD_OF(KIND) || W(LEADS)[0];
    const LEN0 = KIND === 'Golf' ? 24 + Math.floor(Math.pow(r(), 1.3) * 12) : 26 + Math.floor(Math.pow(r(), 1.3) * 50);   // body length: shorter is more worn (a golf pencil is short)
    const POINT = W(POINTS)[0];
    const END = W(ENDS_OF(KIND))[0];
    const STAMP = gilt ? (paint[0] === 'Gold Leaf' ? 'Black' : 'Gold') : W(STAMPS)[0];
    let PAPER = W(PAPERS)[0];
    const blu = q16() < 0.06 ? Math.floor(q16() * BLUS.length) : -1;
    if (blu >= 0) PAPER = 'BLU3PRINTS Sheet';
    let USE = W(USES)[0];
    if (q16() < 0.05) USE = 'A Filaments Strand';
    const LIGHT = W(LIGHTS)[0];
    const snail = q16() < 0.06;
    if (snail && USE !== 'A Filaments Strand') USE = 'A Snail, Doodled';
    const MOUSE = q16() < 0.025;
    const nDesk = W(NDESK)[0], desk = [];
    for (let i = 0; i < nDesk; i++) { let k, tries = 0; do { k = W(DESK_THINGS); } while (desk.some(d => d.key === k[0]) && ++tries < 9); const v = P(k[3]); desk.push({ key: k[0], name: v[0], pal: v[1], tier: k[2], ct: k[2] }); }
    desk.sort((a, b) => RANK[b.tier] - RANK[a.tier]);
    // the guest from Ledger Page: the sheet is a page out of the merchant's ledger (1.45%)
    const LEDGER = fix.LEDGER != null ? fix.LEDGER : Math.floor(r() * 16777216) / 16777216 < 0.0145;
    if (LEDGER) { PAPER = 'Ledger Page'; USE = LEDGER_USE; }
    const pencil = gilt ? 'Presentation Pencil' : LEN0 < 36 ? 'Down to the Stub' : POINT === 'Broken Lead' ? 'Snapped' : END === 'Chewed' ? 'Thought Hard With' : 'Well Used';
    const pOdds = PAPER === 'Ledger Page' ? Math.log(p0 / 0.0145) : PAPER === 'BLU3PRINTS Sheet' ? Math.log(p0 / (0.06 * 0.9855)) : Math.log(6 / PWT[PAPER]);
    const lOdds = Math.log(3 / LWT[LIGHT]);
    let best = 0;
    for (const d of desk) { const s = OWN[d.key] + pOdds + lOdds, t = Math.max(RANK[d.tier], s >= 2.2 ? 3 : s >= 1.65 ? 2 : s >= 1.38 ? 1 : 0); d.ct = CTN[t]; if (t > best) best = t; }
    const rows = [
      ['Grade', GRADES[best]],
      ['Pencil', pencil],
      ['Maker', MAKER + ' ' + LINE + ' ' + GRADE + ', ' + STAMP.toLowerCase() + ' foil'],
      ['On the Desk', desk.map(d => d.name).join(', ')],
      ['Paint', paint[0] + (SFX[KIND] || '')],
      ['Point and End', POINT + ', ' + END.toLowerCase()],
      ['Last Used For', USE],
      ['Desk', LIGHT + (MOUSE ? ', a Mouse at Home' : '')],
    ];
    const TABLE = TABLES[dl != null ? (dl * 2 + 5) % 7 : Math.floor(r() * 7)];
    rows.push(['Table', TABLE]);
    // each thing's colour tier, one row a part (a name with a comma, "Cup of Tea, Gone Cold", is two parts)
    const tg = new Set();
    for (const d of desk) for (const p of d.name.split(', ')) if (!tg.has(p)) { tg.add(p); rows.push(['__tier|On the Desk|' + p, d.ct]); }
    return { rows, KIND, paint, MAKER, LINE, GRADE, LEN0, POINT, END, STAMP, PAPER, blu, USE, LIGHT, MOUSE, desk, LEDGER, TABLE, deal: fix.deal || null };
  }
  // Grade and Last Used For count, and both hang on the Ledger Page (it names the use and lifts every colour): one joint
  // table (tools/roll-measure.cjs, 1,000,000 calls of natural)
  const JOINT = {"Odds and Ends|Sums":117884,"Odds and Ends|A Shopping List":94511,"Odds and Ends|Measurements for a Shelf":70975,"Odds and Ends|A Sketch of a Teapot":70949,"Odds and Ends|A Crossword":70745,"A Tidy Desk|Sums":49572,"Odds and Ends|A Letter, Unfinished":47809,"Odds and Ends|Noughts and Crosses":47289,"A Tidy Desk|A Shopping List":39837,"Odds and Ends|A Snail, Doodled":33067,"A Tidy Desk|Measurements for a Shelf":30123,"A Tidy Desk|A Crossword":29881,"A Tidy Desk|A Sketch of a Teapot":29553,"Odds and Ends|A Filaments Strand":29384,"A Fine Desk|Sums":26017,"A Fine Desk|A Shopping List":21027,"A Tidy Desk|A Letter, Unfinished":19906,"A Tidy Desk|Noughts and Crosses":19800,"A Fine Desk|A Crossword":15938,"A Fine Desk|Measurements for a Shelf":15764,"A Fine Desk|A Sketch of a Teapot":15726,"A Collector's Desk|Totting Up a Column (a Guest from Ledger Page)":14575,"A Tidy Desk|A Snail, Doodled":13864,"A Tidy Desk|A Filaments Strand":12298,"A Fine Desk|Noughts and Crosses":10623,"A Fine Desk|A Letter, Unfinished":10607,"A Fine Desk|A Snail, Doodled":7340,"A Fine Desk|A Filaments Strand":6495,"A Collector's Desk|Sums":5801,"A Collector's Desk|A Shopping List":4617,"A Collector's Desk|A Crossword":3464,"A Collector's Desk|Measurements for a Shelf":3458,"A Collector's Desk|A Sketch of a Teapot":3443,"A Collector's Desk|A Letter, Unfinished":2336,"A Collector's Desk|Noughts and Crosses":2255,"A Collector's Desk|A Snail, Doodled":1637,"A Collector's Desk|A Filaments Strand":1430};
  // the Ledger Page is a root pick (1.45%, nothing before it moves its chance): the cell says whether it's there
  const fixOf = ([, use]) => ({ LEDGER: use === LEDGER_USE });
  // the look traits' exact chances, from the tables (products of independent picks)
  const tot = l => l.reduce((a, e) => a + e[1], 0), KT = tot(KINDS);
  const add = (o, k, w) => { o[k] = (o[k] || 0) + w; };
  const stub = Math.pow(0.2, 1 / 1.3);   // the chance LEN0 < 36: Math.pow(r, 1.3) * 50 < 10
  const PENCIL_V = {}, MAKER_V = {}, PAINT_V = {}, PE_V = {}, DESK_V = {};
  for (const [kind, kw] of KINDS) {
    const pk = kw / KT, flat = kind === 'Carpenter\'s Flat', gilt = kind === 'Gilt Presentation';
    const ends = ENDS_OF(kind), ET = tot(ends), PT = tot(POINTS), ce = ends.find(e => e[0] === 'Chewed'), chewed = ce ? ce[1] / ET : 0, broken = 2 / PT;
    if (gilt) add(PENCIL_V, 'Presentation Pencil', pk);
    else if (kind === 'Golf') add(PENCIL_V, 'Down to the Stub', pk);
    else { add(PENCIL_V, 'Down to the Stub', pk * stub); add(PENCIL_V, 'Snapped', pk * (1 - stub) * broken); add(PENCIL_V, 'Thought Hard With', pk * (1 - stub) * (1 - broken) * chewed); add(PENCIL_V, 'Well Used', pk * (1 - stub) * (1 - broken) * (1 - chewed)); }
    const leads = LEAD_OF(kind) ? [[LEAD_OF(kind), 1]] : LEADS, LT = tot(leads), stamps = gilt ? [['Black', 1], ['Gold', 3]] : STAMPS, ST = tot(stamps);
    for (const m of MAKERS) for (const ln of LINES) for (const [g, gw] of leads) for (const [s, sw] of stamps) add(MAKER_V, m + ' ' + ln + ' ' + g + ', ' + s.toLowerCase() + ' foil', pk / MAKERS.length / LINES.length * gw / LT * sw / ST);
    const sfx = SFX[kind] || '';
    if (gilt) for (const g of GILTS) add(PAINT_V, g[0] + sfx, pk / GILTS.length); else { const T = tot(PAINTS); for (const [p, w] of PAINTS) add(PAINT_V, p + sfx, pk * w / T); }
    for (const [p, w] of POINTS) for (const [e, w2] of ends) add(PE_V, p + ', ' + e.toLowerCase(), pk * w / PT * w2 / ET);
  }
  { const T = tot(LIGHTS), mouse = 1639 / 65536; for (const [l, w] of LIGHTS) { add(DESK_V, l, w / T * (1 - mouse)); add(DESK_V, l + ', a Mouse at Home', w / T * mouse); } }
  const traits = {
    'Grade': { look: true, joint: 'g1', values: ProtoRolls.marginal(JOINT, 0) },
    'Pencil': { values: PENCIL_V },
    'Maker': { look: true, values: MAKER_V },
    'On the Desk': { list: true },
    'Paint': { look: true, values: PAINT_V },
    'Point and End': { look: true, values: PE_V },
    'Last Used For': { joint: 'g1', values: ProtoRolls.marginal(JOINT, 1) },
    'Desk': { look: true, values: DESK_V },
    'Table': { look: true, values: Object.fromEntries(TABLES.map(t => [t, 1])) },
  };
  // deal (the site's, at mint: { card, of }) rides in fix, so __pick keeps it; the lab deals nothing
  return { traits, natural, BLUS, roll: (hash, deal) => ProtoRolls.byCell(hash, { natural, joint: JOINT, keys: ['Grade', 'Last Used For'], fixOf: deal && deal.card != null ? cell => Object.assign(fixOf(cell), { deal: { card: deal.card, of: deal.of } }) : fixOf }) };
})(Math));
// ==== end roll ====
Proto.add({
  num: 492,
  name: 'Pencil Stub', countTraits: ["Pencil", "Last Used For"],
  fam: 'Minimal IV',
  grid: 125,
  recipe: 'One pencil per token, worn down and lying on the sheet it was last used on, seen down the desk at a slant under a jointed desk lamp (or by a window in the day, or late at night with only the lamp): its maker and the name stamped in gold or silver foil on its side, its paint (yellow, green, red, black, striped, sky blue or bare cedar), its shape (hexagonal, round, rarely a carpenter’s flat pencil or a gilt one), its grade (4H to 6B), how much is left, its point and its end, the shavings, the paper (now and then a BLU3PRINTS drafting sheet) and what it was last used for (rarely a fat Filaments strand, or a doodled snail that has come alive). Round the sheet lie two to five of the desk\'s odds and ends out of over forty kinds, each drawn: erasers, sharpeners, rulers, paper clips, drawing pins, a bulldog clip, bottles of ink, fountain and dip pens, compasses, a protractor, a set square, crayons, chalk, an ink pad, stamps, envelopes, string, elastic bands, sealing wax, a magnifying glass, a tape measure, coppers, a key, tins, a paste pot, scissors, an apple core, a cup of tea gone cold, a biscuit, reading glasses, a wristwatch, a candle stub, a conker, a paper dart, sweet wrappers, a quill, tickets, matches, buttons, marbles. Rarer desks have a silver propelling pencil, a pocket watch or a brass inkwell, then a tin of twenty-four colours or a silver paperknife, and once in a long while Grandfather\'s mahogany pencil box or a gold propelling pencil; the name of what you point at shows in its tier colour. Now and then the sheet is a page out of Ledger Page, ruled in columns, totted up in green and red. Very rarely a mouse lives behind the pencil pot.',
  interactive: 'Drag on the paper to draw; every line stays where you drew it. Drag from the eraser end to rub out. Tap the point to sharpen it, tap the pencil to roll it. Use it right down and a new one rolls in. Point at (or tap) a thing on the desk to read it.',
  music: true,
  seed: 0,
  make(c) {
    const S = c.size, X = c.ctx, G = 125;
    // ---- an xorwow-style generator, seeded from the hash ----
    const w = []; for (let i = 0; i < 5; i++) w.push(parseInt(c.hash.slice(2 + i * 12, 10 + i * 12), 16) >>> 0 || 0x2463534 + i);
    let dctr = 6615241;
    const R = () => { let t = w[4]; const s = w[0]; w[4] = w[3]; w[3] = w[2]; w[2] = w[1]; w[1] = s; t ^= t >>> 2; t ^= t << 1; t ^= s ^ (s << 4); w[0] = t >>> 0; dctr = (dctr + 362437) >>> 0; return ((t + dctr) >>> 0) / 4294967296; };
    for (let i = 0; i < 30; i++) R();
    const W = l => { let t = 0; for (const e of l) t += e[1]; let r = R() * t; for (const e of l) { r -= e[1]; if (r < 0) return e; } return l[l.length - 1]; };
    const P = l => l[Math.floor(R() * l.length)];
    const hx = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
    const rgb = a => `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})`;
    const sc = (a, k) => [Math.min(255, a[0] * k), Math.min(255, a[1] * k), Math.min(255, a[2] * k)];
    const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    const hs = (x, y) => { let v = Math.imul((x | 0) * 0x27d4eb2d ^ (y | 0) * 0x6c8e9cf5, 0x85ebca6b) >>> 0; v ^= v >>> 13; v = Math.imul(v, 0xc2b2ae35) >>> 0; return ((v >>> 8) & 1023) / 1024; };

    // ---- the pencil, its paper, what it was last used for and the desk's odds and ends: rolled first (the roll block
    // above); the art draws what it's handed and keeps its own stream for everything else ----
    const RS = ProtoRolls.state(c, 492), BLUS = ProtoRolls.def(492).BLUS;
    const KIND = RS.KIND, PAINT = RS.paint, MAKER = RS.MAKER, LINE = RS.LINE, GRADE = RS.GRADE;
    // round-bodied kinds roll freely; a coloured pencil and a chinagraph lay down their own colour
    const ROUND = KIND === 'Round' || KIND === 'Coloured' || KIND === 'Jumbo' || KIND === 'Chinagraph', WAXY = KIND === 'Coloured' || KIND === 'Chinagraph';
    const soft = { HB: 0.5, '2B': 0.65, B: 0.58, H: 0.38, '4B': 0.8, '2H': 0.28, '6B': 0.95, '4H': 0.18, 'Carpenter\'s': 0.55, Colour: 0.62, Wax: 0.9 }[GRADE];
    const LEN0 = RS.LEN0;   // body length: shorter is more worn
    const POINT = RS.POINT, END = RS.END, STAMP = RS.STAMP;
    // the BLU3PRINTS sheet's number is read from the hash (the art's: it names no trait)
    const hq = k => parseInt(c.hash.slice(2 + k * 4, 6 + k * 4), 16) / 65536;
    let PAPER = RS.PAPER;
    const BLU = RS.blu >= 0 ? BLUS[RS.blu] : null;
    let USE = RS.USE;
    const LIE = ROUND ? W([['Across the Page', 5], ['Along a Line', 3], ['Down the Margin', 3]])[0] : W([['Across the Page', 5], ['Along a Line', 4], ['Down the Margin', 3]])[0];
    const LIGHT = RS.LIGHT;
    const side = LIGHT === 'Lamp on the Left' ? -1 : LIGHT === 'Lamp on the Right' ? 1 : (R() < 0.5 ? -1 : 1);
    const lampOn = LIGHT !== 'By the Window';
    const MOUSE = RS.MOUSE;
    // prints' tiers, lowest first: [name colour, the dimmed ground of its frame]
    const TIER = { Common: ['#ffffff', '#8f8a9e'], Core: ['#4cc9f0', '#2a7898'], Chase: ['#ffd23f', '#a37f1a'], Legend: ['#ff6ad5', '#a33a8a'], Unique: ['#1afe49', '#1afe49'] };
    const RANK = { Common: 0, Core: 1, Chase: 2, Legend: 3 };
    // the odds and ends on the desk round the sheet: [sprite, weight, tier, [[name, palette], ...]]; a palette maps the sprite's letters to colours
    const DS = {
      eraser: ['.aaaaab', 'aaaaaab', 'cccccc.'], sharp: ['ddddd', 'dwwkd', 'ddddd'], ruler: ['aaaaaaaaaaaa', 'akakakakakaa'], clips: ['.sss..sss.', 's...ss...s', '.sss..sss.'], pins: ['.a...a..', 'ab..ab..', '....a...', '...ab...'],
      bulldog: ['kkkkk', 'kwwwk', '.k.k.'], ink: ['.kk.', 'kaak', 'aaaa', 'aaab', 'aaaa'], fpen: ['aaaaaaagss.', 'aaaaaaags..'], dip: ['nnnnnnnnnss'], comp: ['....s', '...s.', '..ss.', '.s..s', 's...s'], protr: ['..aaaa..', '.a.bb.a.', 'a......a', 'aaaaaaaa'],
      square: ['a......', 'aa.....', 'a.a....', 'a..a...', 'aaaaa..'], crayons: ['rrrrrk', 'bbbbbk', 'yyyyyk'], chalk: ['wwwwwwb', 'wwwwwwb'], pad: ['kkkkkkk', 'kaaaaak', 'kaaaaak', 'kkkkkkk'], stamps: ['ppppp.', 'prrrpp', 'prbrpp', 'ppppp.'],
      env: ['wwwwwwww', 'wbwwwwbw', 'wwbwwbww', 'wwwwwwww'], string: ['.nnn.', 'nn.nn', 'n.n.n', 'nn.nn', '.nnn.'], bands: ['.rrr.', 'r...r', '.rrr.'], wax: ['rrrrrrrb', 'rrrrrrrb'], lens: ['.sss...', 's...s..', 's...s..', '.sss...', '....nn.', '.....nn'],
      tape: ['.yy.yyyyy', 'yyyyykyky', '.yy......'], coins: ['.cc.cc', 'cdccdc', '.cc.cc'], key: ['gg.....', 'g.ggggg', 'gg..g.g'], tin: ['ssssss', 'saaaas', 'ssssss'], paste: ['...n', '.wwn', 'wwww', 'wnnw', 'wwww'], scissors: ['s...s', '.s.s.', '..s..', '.k.k.', 'k...k'],
      core: ['.n.', 'aaa', '.y.', 'aaa'], cup: ['.wwwww..', 'wwnnnwww', 'wwnnnw.w', '.wwwww..'], biscuit: ['.bbb.', 'bbabb', 'babbb', '.bbb.'], specs: ['.ss..ss.', 's..ss..s', '.ss..ss.'], watch: ['..nn..', '.swws.', '.swks.', '..nn..'], candle: ['.f.', 'www', 'www'], conker: ['.nn.', 'nnnn', 'nwnn', '.nn.'],
      dart: ['w.....', 'wwww..', 'wwwwww', 'wwww..', 'w.....'], wrapper: ['a.aaa.a', 'aaaaaaa', 'a.aaa.a'], quill: ['......w', '....ww.', '..ww...', 'nw.....'], ticket: ['aaaaaa', 'akaaka', 'aaaaaa'], matches: ['rrrrr', 'rwwwr', 'rrrrr'], button: ['.aa.', 'abab', 'aaaa', '.aa.'], marble: ['.bb.', 'bwbb', 'bbtb', '.bb.'],
      prop: ['sssssssssk'], pwatch: ['.ggg.', 'gwwwg', 'gwkwg', 'gwwwg', '.ggg.'], well: ['.gg.', 'gkkg', 'gggg'], colours: ['ssssssssss', 'srogybvpns', 'ssssssssss'], knife: ['sssssssss.', '.ssssssss'], box: ['nnnnnnnnnnnn', 'nrryybbggkkn', 'nnnnnnnnnnnn'], gold: ['ggggggggggk']
    };
    // the odds and ends, as rolled (each in its old tier, which sets the order, and its colour tier ct, which the art shows)
    const deskThings = RS.desk.map(d => { const pal = {}; for (const kv of d.pal.split(',')) { const [a, b] = kv.split('='); pal[a] = hx(b); } return { key: d.key, name: d.name, pal, tier: d.tier, ct: d.ct }; });
    let deskTag = null, deskTagT = -9;
    const deskAt = (ax, ay) => deskThings.find(d => d.at && ax >= d.at[0] - 2 && ax < d.at[0] + d.at[2] + 2 && ay >= d.at[1] - 2 && ay < d.at[1] + d.at[3] + 2);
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
    const leg = legOf(c, 'Pencil Stub', ['Nebula Graphite', 'Quicksilver Stub', 'Holodeck Stylus']);
    c.trait('Edition', leg ? 'Legendary \u00b7 ' + leg.name : 'Standard');
    for (const [k, v] of ProtoRolls.shown(c)) c.trait(k, v);
    let legCfg = null;
    if (leg) {
      const LR2 = leg.R;
      if (leg.id === 0) {
        const nebula = LR2.pick(['Carina Crimson', 'Orion Cyan', 'Helix Violet', 'Supernova Gold']);
        const world = LR2.pick(['Tilted Gas Giant', 'Twin-Moon Giant', 'Eclipse Ringworld']);
        const sky = LR2.pick(['Constellation Web', 'Comet Tail', 'Meteor Shower']);
        c.trait('Nebula', nebula); c.trait('Ringed World', world); c.trait('Starfield', sky);
        legCfg = { nebula, world, sky };
      } else if (leg.id === 1) {
        const alloy = LR2.pick(['Mirror Quicksilver', 'Titanium Cobalt', 'Bismuth Chrome', 'Tungsten Gold']);
        const flow = LR2.pick(['Beaded Droplets', 'Molten Ribbon', 'Splatter Arc']);
        const finish = LR2.pick(['Brushed Obsidian', 'Machined Hex-Plate', 'Ripple Pool']);
        c.trait('Alloy', alloy); c.trait('Mercury Flow', flow); c.trait('Surface', finish);
        legCfg = { alloy, flow, finish };
      } else {
        const spec = LR2.pick(['Cyan & Gold', 'Gold & Aqua', 'Plasma Ice', 'Solar Prism']);
        const proj = LR2.pick(['Wireframe Core', 'Voxel Slices', 'Hardlight Solid']);
        const deck = LR2.pick(['Twin Lens Array', 'Central Emitter Pod', 'Telemetry Grid']);
        c.trait('Spectrum', spec); c.trait('Projection', proj); c.trait('Deck Mode', deck);
        legCfg = { spec, proj, deck };
      }
    }

    // ---- the camera: looking down the desk at a slant, so the sheet narrows away from you ----
    const T = { tiny: c.type.face('tiny'), micro: c.type.face('micro'), bytes: c.type.face('bytesized'), silk: c.type.face('silk') };
    // each print has its own camera: higher or lower over the desk (the horizon), more or less wall, panned a little,
    // and the sheet lies at its own angle (squared up on a Ledger Page or a BLU3PRINTS sheet, whose ruling it keeps)
    const YH = -122 - Math.round(R() * 70), DEPTH = 150, CXs = G / 2 + Math.round((R() - 0.5) * 12);
    const wallY = 11 + R() * 7, ZT = (G - YH) / (wallY + 0.5 - YH);
    const zOf = y => (G - YH) / (y + 0.5 - YH), yOfZ = z => YH + (G - YH) / z - 0.5, xOf = (X, z) => CXs + X / z - 0.5;
    const yWall = Math.round(yOfZ(ZT));
    const ptY = Math.max(yWall + 5, 16 + R() * 8), PZT = (G - YH) / (ptY + 0.5 - YH), PW = 55 + R() * 9, PXC = (R() - 0.5) * 12;
    const TH = (PAPER === 'Ledger Page' || BLU) ? 0 : (R() < 0.5 ? -1 : 1) * (0.05 + R() * 0.15), cT = Math.cos(TH), sT = Math.sin(TH), PD0 = Math.min(PZT * DEPTH, zOf(yWall + 7) * DEPTH - PW * Math.abs(sT));   // its raised far corner stays clear of the back of the desk
    const paperAt = (x, y) => { if (y < yWall || y >= G + 2) return null; const z = zOf(y), dX = (x + 0.5 - CXs) * z - PXC, dD = PD0 - z * DEPTH, u = dX * cT + dD * sT + PW, q = dD * cT - dX * sT; if (u < 0 || u > 2 * PW || q < 0) return null; return [u, q]; };
    // the sheet's edges row by row (scanned, as it may lie skewed); above its top the first row's
    const PLc = [], PRc = [];
    for (let y = 0; y <= G + 1; y++) { let l = null, r = null; for (let x = -70; x < G + 70; x++) if (paperAt(x, y)) { if (l === null) l = x; r = x; } PLc[y] = l; PRc[y] = r; }
    { let k = 0; while (k <= G + 1 && PLc[k] === null) k++; for (let y = 0; y < k; y++) { PLc[y] = PLc[k]; PRc[y] = PRc[k]; } }
    const rowOf = y => Math.max(0, Math.min(G + 1, Math.round(y)));
    const paperL = y => PLc[rowOf(y)], paperR = y => PRc[rowOf(y)];
    // the top the sheet is wholly below (its nearer far corner)
    const paperTop = Math.ceil(yOfZ((PD0 - PW * Math.abs(sT)) / DEPTH));
    // the nearest thing: the corner of a closed sketchbook at the bottom edge
    const nearSide = R() < 0.5 ? -1 : 1, NW = 22 + Math.round(R() * 14), NH = 12 + Math.round(R() * 5);
    const nearIn = (x, y) => y >= G - NH - 1 && (nearSide < 0 ? x < NW + 1 : x >= G - NW - 1);
    const onPaper = (x, y) => !!paperAt(x, y) && !nearIn(x, y);
    const PCOL = { 'Lined Exercise Book': ['#f4f0e4', '#9ab4d4'], 'Squared Paper': ['#f2f2ec', '#b4c4d8'], 'Cartridge Paper': ['#f6f2e8', null], 'Brown Wrapping Paper': ['#c8a47c', null], 'Back of an Envelope': ['#ece4d4', null], 'Ledger Page': ['#f0e6c8', '#9ab0c8'], 'BLU3PRINTS Sheet': BLU ? [BLU[1], BLU[2]] : null }[PAPER];
    const pc = hx(PCOL[0]), lc = PCOL[1] ? hx(PCOL[1]) : null;
    let DESK = P([['#6a4224', '#7c5030', '#583418'], ['#4a3a34', '#58463e', '#3a2c26'], ['#8a6a46', '#9a7a54', '#745634']]).map(hx);
    // the desk itself (the roll's Table): its top, and a colour where it has one; DESK becomes its own three tones (the shadows use them)
    const TABLE = RS.TABLE || 'Oak Desk';
    const TC = hx(P({ 'Kitchen Oilcloth': ['#b83a34', '#3a5aa8', '#3a8a4a', '#d8a020'], 'Formica Table': ['#a8d8c0', '#f0dc98', '#a8c8e8', '#f0b8c0'], 'Leather Writing Desk': ['#6a2a24', '#2a4a34', '#26304a'], 'Cutting Mat': ['#2e6a4e', '#2a4a82', '#4a4e56', '#26262a'] }[TABLE] || ['#000000']));
    const OILW = [234, 230, 220];
    if (TABLE === 'Kitchen Oilcloth') DESK = [OILW, TC, sc(TC, 0.55)];
    else if (TABLE === 'Cutting Mat') DESK = [TC, mix(TC, [230, 240, 236], 0.55), sc(TC, 0.6)];
    else if (TABLE === 'Leather Writing Desk') DESK = [[74, 50, 36], [92, 64, 46], [52, 34, 24]];
    else if (TABLE === 'School Desk') DESK = [[198, 156, 104], [214, 176, 122], [150, 112, 70]];
    else if (TABLE === 'Pine Workbench') DESK = [[220, 186, 134], [234, 204, 156], [176, 140, 92]];
    else if (TABLE === 'Formica Table') DESK = [TC, sc(TC, 1.08), sc(TC, 0.72)];
    const WALL = P([['#c8bca4', '#b4a890'], ['#8aa094', '#7a9084'], ['#a88a7a', '#987a6a'], ['#7a8aa4', '#6a7a94']]).map(hx);
    const ENAMEL = P([['#2a6a4a', '#5a9a72'], ['#2a2a32', '#5a5a66'], ['#d8ccb0', '#f4ead4'], ['#a83a2a', '#d86a4a']]).map(hx);
    const POT = P([['#3a5a9a', '#6a8ac8'], ['#b8643a', '#e0905a'], ['#e8e4d8', '#fffcf0'], ['#4a7a5a', '#7aaa84']]).map(hx);
    // the light: a desk lamp's warm pool, or the window by day, over a room-wide fill
    const AMB = { 'Lamp on the Left': [0.64, 0.66, 0.73], 'Lamp on the Right': [0.64, 0.66, 0.73], 'By the Window': [0.9, 0.94, 1.02], 'After Dark': [0.25, 0.28, 0.41] }[LIGHT];
    const AMBUP = LIGHT === 'After Dark' ? 0.05 : lampOn ? 0.13 : 0;   // how much the fill was raised, so the motes keep to the lamp's pool
    const LI = LIGHT === 'After Dark' ? 3.2 : 1.8, LR = LIGHT === 'After Dark' ? 60 : 70, LCOL = [1.0, 0.88, 0.7];
    // the lamp: at the back of the desk or brought forward beside the sheet, nearer the corner or further in, its arm
    // raised high or bent low; the pencil pot opposite, somewhere along the back; the window wherever the wall has room
    let lampZ = ZT - 0.045 - (R() < 0.45 && LIE !== 'Down the Margin' ? 0.05 + R() * 0.13 : 0), lby = Math.round(yOfZ(lampZ));
    // brought forward only where the desk beside the sheet has room for its foot
    if (lampZ < ZT - 0.05 && (side < 0 ? Math.min(paperL(lby), paperL(lby + 3)) < 19 : Math.max(paperR(lby), paperR(lby + 3)) > G - 20)) { lampZ = ZT - 0.045; lby = Math.round(yOfZ(lampZ)); }
    const lbx = side < 0 ? Math.max(9, Math.min(Math.min(paperL(lby), paperL(lby + 3)) - 9, 12 + Math.round(R() * 12))) : Math.min(G - 10, Math.max(Math.max(paperR(lby), paperR(lby + 3)) + 9, G - 13 - Math.round(R() * 12)));
    const lampBase = [lbx, lby], shadeS = [lampBase[0] - side * (17 + Math.round(R() * 8)), Math.max(8, lby - 9 - Math.round(R() * 6))];
    const zL = lampZ - 0.075, LXw = (shadeS[0] + 0.5 - CXs) * zL, LD = zL * DEPTH, LH = 40;
    const potX = side < 0 ? G - 25 - Math.round(R() * 18) : 12 + Math.round(R() * 18), potY = Math.round(yOfZ(ZT - 0.035));
    const winA = Math.round(R() * 14), winW = 36 + Math.round(R() * 10);
    const winX = side < 0 ? [G - 13 - winA - winW, G - 13 - winA] : [12 + winA, 12 + winA + winW];
    const lightAt = (X, D, h) => {
      let r = AMB[0], g = AMB[1], b = AMB[2];
      if (lampOn) { const dx = X - LXw, dz = D - LD, dy = LH - h, d2 = dx * dx + dz * dz + dy * dy, q = LR * LR / (LR * LR + d2), f = LI * (Math.abs(dy) / Math.sqrt(d2) * 0.7 + 0.3) * q * q; r += f * LCOL[0]; g += f * LCOL[1]; b += f * LCOL[2]; }
      if (LIGHT === 'By the Window') { const wx = ((winX[0] + winX[1]) / 2 - CXs) * 1.6, f = 0.22 * Math.exp(-(((X - wx) / 46) ** 2)) * Math.max(0, 1 - Math.abs(D - 230) / 120); r += f * 0.85; g += f * 0.93; b += f * 1.05; }
      return [r, g, b];
    };
    const TM = v => v < 200 ? v : 200 + (v - 200) / (1 + (v - 200) / 55);
    const lit = (col, L) => [TM(col[0] * L[0]), TM(col[1] * L[1]), TM(col[2] * L[2])];
    const lampK = (x, y) => { const z = zOf(Math.max(yWall, y)), L = lightAt((x + 0.5 - CXs) * z, z * DEPTH, 0); return (L[0] + L[1] + L[2]) / 3; };
    const LPX = lampOn ? shadeS[0] : (winX[0] + winX[1]) / 2, LPY = lampOn ? shadeS[1] - 30 : -60, LX = side;
    const bg = document.createElement('canvas'); bg.width = bg.height = G;
    {
      const B = bg.getContext('2d', leg ? { willReadFrequently: true } : undefined), bim = B.createImageData(G, G), BD = bim.data;
      const cross = (a0, a1, step, off) => Math.floor((a0 - off) / step) !== Math.floor((a1 - off) / step);
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        let col, L = null;
        if (y < yWall) {
          // the wall behind the desk, with a window in some rooms
          const h = (yWall - y) * 1.4, X = (x + 0.5 - CXs) * ZT;
          col = (x + Math.floor(y / 3)) % 11 === 0 ? WALL[1] : WALL[0];
          if (y === yWall - 1) col = sc(WALL[1], 0.8);
          if (LIGHT === 'By the Window' || LIGHT === 'After Dark') {
            if (x >= winX[0] && x <= winX[1] && y <= yWall - 4) {
              const fr = x === winX[0] || x === winX[1] || y === yWall - 4 || x === Math.round((winX[0] + winX[1]) / 2) || y === 6;
              if (fr) col = [232, 226, 212];
              else if (LIGHT === 'By the Window') { col = mix([168, 204, 236], [214, 232, 246], y / (yWall - 4)); if (Math.abs(x - winX[0] - 12) + Math.abs(y - 3) * 2 < 6) col = [246, 248, 252]; L = [1, 1, 1]; }
              else { col = mix([16, 22, 48], [30, 40, 78], y / (yWall - 4)); const dm = Math.hypot(x - winX[0] - 30, (y - 3) * 1.2); if (dm < 2.6) col = [240, 238, 220]; else if (hs(x, y) > 0.94) col = [190, 200, 230]; L = [1, 1, 1]; }
            }
            if (x >= winX[0] - 1 && x <= winX[1] + 1 && y === yWall - 3) col = [246, 240, 228];
          }
          if (!L) L = lightAt(X, ZT * DEPTH, h);
        } else {
          const z = zOf(y), X = (x + 0.5 - CXs) * z, D = z * DEPTH, p = paperAt(x, y);
          L = lightAt(X, D, 0);
          if (p) {
            const [u, q] = p, pR = paperAt(x + 1, y), pD = paperAt(x, y + 1);
            const uR = pR ? pR[0] : u + z, qD = pD ? pD[1] : q + 1;
            col = pc;
            if (lc && PAPER === 'Lined Exercise Book' && q > 8 && cross(q, qD, 7, 3)) col = lc;
            if (lc && PAPER === 'Lined Exercise Book' && (cross(u, uR, 200, 14) || cross(u, uR, 200, 15.5))) col = cross(u, uR, 200, 14) ? [226, 150, 150] : mix(pc, [226, 150, 150], 0.45);
            if (lc && PAPER === 'Squared Paper' && (cross(u, uR, 6, 2) || cross(q, qD, 6, 2))) col = mix(pc, lc, 0.55);
            if (PAPER === 'Ledger Page') { if (q < 9) col = mix(pc, [150, 190, 150], 0.35); else if (cross(q, qD, 7, 2)) col = lc; for (const cu of [16, 2 * PW * 0.62, 2 * PW * 0.62 + 2, 2 * PW * 0.81, 2 * PW * 0.81 + 2]) if (cross(u, uR, 1000, cu)) col = [200, 90, 90]; }
            if (BLU) { if (cross(u, uR, 30, 4) || cross(q, qD, 30, 4)) col = mix(pc, lc, 0.3); else if (cross(u, uR, 6, 4) || cross(q, qD, 6, 4)) col = mix(pc, lc, 0.13); if (cross(u, uR, 1000, 3) || cross(q, qD, 1000, 3) || cross(u, uR, 1000, 2 * PW - 4)) col = mix(pc, lc, 0.75); }
            if (PAPER === 'Back of an Envelope') { const fy = 22 + Math.abs(u - PW) * 0.45; if (q < fy && qD >= fy) col = sc(pc, 0.9); else if (q < fy) col = sc(col, 0.97); }
            if (PAPER === 'Brown Wrapping Paper' && (Math.floor(q / 2) * 3 + Math.floor(u / 9)) % 23 === 0) col = sc(pc, 0.93);
            if (!paperAt(x - 1, y) || !paperAt(x + 1, y) || !paperAt(x, y - 1)) col = sc(col, 0.9);
          } else {
            // the desk: planks running away from you, grain wandering along them (an oak desk, the walnut round a leather top,
            // a pine workbench's wide boards); or an oilcloth's checks, a cutting mat's grid, a school desk's boards running
            // across with its pen groove and inkwell, a formica top's speckle
            const Xr = (x + 1.5 - CXs) * z, Dn = zOf(y + 1) * DEPTH, ax = Math.abs(X);
            const planks = (wd, pal) => { const pl = Math.floor((X + 400) / wd), u2 = (X + 400) - pl * wd; let c2 = pal[0]; const g2 = Math.sin(u2 * 0.9 + Math.sin(D * 0.08 + pl * 2.1) * 1.8 + pl); if (g2 > 0.93) c2 = pal[1]; else if (g2 < -0.95) c2 = pal[2]; if (Math.floor((Xr + 400) / wd) !== pl) c2 = pal[2]; return c2; };
            if (TABLE === 'Kitchen Oilcloth') { const a2 = Math.floor((X + 400) / 11) & 1, b2 = Math.floor(D / 11) & 1; col = a2 && b2 ? TC : a2 || b2 ? mix(OILW, TC, 0.45) : OILW; }
            else if (TABLE === 'Cutting Mat') { col = DESK[0]; if (cross(X, Xr, 10, 0) || cross(D, Dn, 10, 0)) col = mix(DESK[0], DESK[1], 0.45); if (cross(X, Xr, 50, 0) || cross(D, Dn, 50, 0)) col = DESK[1]; }
            else if (TABLE === 'Leather Writing Desk') {
              if (ax < 74 && D < 236) { col = sc(TC, 0.94 + hs(Math.floor(X / 3) + 99, Math.floor(D / 3)) * 0.12); if ((cross(X, Xr, 1000, 69) || cross(X, Xr, 1000, -69)) && D < 231 || cross(D, Dn, 1000, 231) && ax < 69) col = [206, 166, 74]; }
              else col = planks(17, [[74, 50, 36], [92, 64, 46], [52, 34, 24]]);
            }
            else if (TABLE === 'School Desk') {
              const pl = Math.floor(D / 15), g2 = Math.sin(X * 0.21 + Math.sin(X * 0.05 + pl * 1.7) * 2 + pl * 3);
              col = g2 > 0.9 ? DESK[1] : g2 < -0.93 ? DESK[2] : DESK[0]; if (Math.floor(Dn / 15) !== pl) col = DESK[2];
              if (D > 227 && D < 232) col = D < 229 ? sc(DESK[2], 0.6) : sc(DESK[0], 0.8);
              const iw = ((X + side * 70) / 6) ** 2 + ((D - 220) / 4.5) ** 2; if (iw < 1) col = iw < 0.55 ? [30, 26, 24] : [176, 140, 64];
            }
            else if (TABLE === 'Pine Workbench') { col = planks(26, DESK); const pl = Math.floor((X + 400) / 26), kd = ((X + 400 - pl * 26 - 13) / 3.2) ** 2 + ((D - 168 - (pl * 37) % 60) / 2.2) ** 2; if (kd < 1) col = kd < 0.4 ? [120, 80, 44] : [168, 124, 76]; if (hs(x, y) > 0.985) col = [246, 226, 190]; }
            else if (TABLE === 'Formica Table') { const h2 = hs(x * 3 + 7, y * 7 + 3); col = h2 > 0.93 ? DESK[2] : h2 < 0.05 ? [250, 250, 246] : DESK[0]; }
            else col = planks(17, DESK);
            // the sheet sits a hair above the wood: a soft shadow along its edges, away from the light
            const away = lampOn ? -side : 1;
            if (paperAt(x - away, y - 1) || paperAt(x - away * 2, y - 2)) col = sc(col, 0.72);
          }
        }
        const cc = lit(col, L);
        const i = (y * G + x) * 4; BD[i] = cc[0]; BD[i + 1] = cc[1]; BD[i + 2] = cc[2]; BD[i + 3] = 255;
      }
      const glow = (cx, cy, R0, col, k0) => { for (let y = Math.floor(cy - R0); y <= cy + R0; y++) for (let x = Math.floor(cx - R0); x <= cx + R0; x++) { const d = Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 1.15) / R0; if (d >= 1 || x < 0 || y < 0 || x >= G || y >= G) continue; const i = (y * G + x) * 4, k = k0 * (1 - d) * (1 - d); BD[i] = Math.min(255, BD[i] + col[0] * k); BD[i + 1] = Math.min(255, BD[i + 1] + col[1] * k); BD[i + 2] = Math.min(255, BD[i + 2] + col[2] * k); } };
      if (lampOn) glow(shadeS[0] - side * 2, shadeS[1] + 3, 20, [255, 214, 140], LIGHT === 'After Dark' ? 0.5 : 0.3);
      B.putImageData(bim, 0, 0);
      const px = (x, y, col) => { if (x < 0 || y < 0 || x >= G || y >= G) return; B.fillStyle = rgb(col); B.fillRect(x, y, 1, 1); };
      // the pencil pot, opposite the lamp, four pencils standing in it
      const potL = lightAt((potX + 6 - CXs) * (ZT - 0.035), (ZT - 0.035) * DEPTH, 8);
      const potPencils = [[2, -16, hx('#e8b818')], [5, -19, hx('#2a6a3a')], [8, -14, hx('#b8302a')], [10, -17, hx('#5a8ac8')]];
      for (const [ox, top, pcol] of potPencils) for (let y = potY + top; y < potY - 8; y++) for (let k = 0; k < 2; k++) { const tip = y < potY + top + 3, col = tip ? (y === potY + top ? [60, 60, 66] : [222, 178, 124]) : sc(pcol, k ? 0.72 : 1.1); if (!(tip && k && y === potY + top)) px(potX + ox + k, y, lit(col, potL)); }
      for (let y = potY - 11; y <= potY; y++) for (let x = 0; x < 13; x++) { const u = x / 12, k = 0.65 + 0.55 * Math.sin(u * 3.14) * (side < 0 ? 1 - u * 0.4 : 0.6 + u * 0.4); let col = sc(POT[0], k); if (x === (side < 0 ? 3 : 9) && y < potY - 1 && y > potY - 10) col = POT[1]; if (y === potY - 11) col = sc(POT[1], 0.9); if (y === potY) col = sc(POT[0], 0.55); px(potX + x, y, lit(col, potL)); }
      for (let x = 1; x < 12; x++) px(potX + x, potY - 10, lit(sc(POT[0], 0.35), potL));
      for (let x = -1; x < 15; x++) px(potX + x + (side < 0 ? -1 : 1), potY + 1, lit(sc(DESK[2], 0.55), potL));
      // the desk lamp: a weighted foot, two arms and a spring, the shade tipped toward the paper
      const [bx, by] = lampBase, [sxs, sys] = shadeS, EN = ENAMEL, lampL = lightAt((bx - CXs) * lampZ, lampZ * DEPTH, 10);
      const line = (x0, y0, x1, y1, col, w2) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); px(x, y, col); if (w2) px(x + 1, y, sc(col, 0.7)); } };
      for (let x = -9; x <= 9; x++) px(bx + x + side, by + 2, lit(sc(DESK[2], 0.5), lampL));
      for (let y = -2; y <= 1; y++) for (let x = -7; x <= 7; x++) { const d = x * x / 49 + (y + 0.5) * (y + 0.5) / 4; if (d > 1) continue; px(bx + x, by + y, lit(y < 0 ? (x * side > 3 ? EN[0] : EN[1]) : sc(EN[0], 0.6), lampL)); }
      const elbow = [bx + side * 3, Math.max(2, sys - 12)];
      line(bx, by - 2, elbow[0], elbow[1], lit(sc(EN[0], 0.85), lampL), true);
      line(elbow[0], elbow[1], sxs + side * 3, sys - 6, lit(sc(EN[0], 0.95), lampL), true);
      line(bx - side * 2, by - 3, elbow[0] - side * 2, elbow[1] + 5, lit([176, 176, 182], lampL), false);
      px(elbow[0], elbow[1], lit(EN[1], lampL)); px(elbow[0] + 1, elbow[1], lit(EN[0], lampL));
      for (let j = 0; j < 9; j++) { const w = 3 + Math.round(j * 1.25), cx = sxs + side * Math.round(3 - j * 0.45); for (let x = 0; x < w; x++) { const xx = cx - (w >> 1) + x, edge = x === 0 || x === w - 1; px(xx, sys - 7 + j, lit(edge ? sc(EN[0], 0.6) : (side < 0 ? x > w * 0.6 : x < w * 0.4) ? EN[1] : EN[0], lampL)); } }
      // the mouth of the shade: the bulb if it is on, a dark hollow if not
      for (let x = -6; x <= 6; x++) px(sxs - side * 2 + x, sys + 2, lampOn ? (Math.abs(x) < 4 ? [255, 250, 232] : [255, 226, 160]) : sc(EN[0], 0.35));
      for (let x = -4; x <= 4; x++) px(sxs - side * 2 + x, sys + 3, lampOn ? [255, 242, 204] : sc(EN[0], 0.3));
      // the odds and ends: laid in the margins round the sheet (or just onto its edge), lit where they lie
      { const taken = [[potX - 4, potY - 22, 22, 26], [lampBase[0] - 10, lampBase[1] - 6, 22, 10], [Math.min(lampBase[0], shadeS[0]) - 9, 0, Math.abs(lampBase[0] - shadeS[0]) + 18, lampBase[1] - 4], [nearSide < 0 ? 0 : G - NW - 2, G - NH - 3, NW + 2, NH + 3]];
        const free = (x, y, w, h) => x >= 1 && y > yWall + 2 && x + w <= G - 1 && y + h <= G - 2 && !taken.some(([a, b, c2, d]) => x < a + c2 + 1 && x + w + 1 > a && y < b + d + 1 && y + h + 1 > b);
        let slot = 0;
        for (const d of deskThings) {
          const sp = DS[d.key], w = sp[0].length * 2, h = sp.length * 2; d.at = null;
          for (let tr = 0; tr < 40 && !d.at; tr++, slot++) { const y = Math.round(paperTop + 4 + ((slot * 37) % 9) * 7 + (slot % 3)), left = slot % 2 === 0; const over = tr > 12 && y > paperTop + 40 ? Math.round(w * (tr > 26 ? 0.7 : 0.45)) : 0, x = left ? paperL(y) - w - 2 + over : paperR(y) + 3 - over; if (free(x, y, w, h)) { d.at = [x, y, w, h]; taken.push(d.at); } }
          // no room in the margins: it lies on the sheet itself, near the bottom corner, so everything listed is seen
          if (!d.at) { const k = deskThings.indexOf(d), y = G - NH - h - 6 - (k % 2) * (h + 2), x = k % 2 ? paperR(y) - w - 6 : paperL(y) + 6; d.at = [Math.max(1, Math.min(G - w - 1, x)), y, w, h]; taken.push(d.at); }
          const [x0, y0] = d.at, L = lightAt((x0 + w / 2 - CXs) * zOf(y0), zOf(y0) * DEPTH, 1);
          for (let x = 0; x < w + 1; x++) px(x0 + x + (lampOn ? -side : 1), y0 + h, lit(sc(DESK[2], 0.5), L));
          sp.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const ch = row[i]; if (ch === '.') continue; const col = d.pal[ch] || [40, 40, 44]; for (let q = 0; q < 4; q++) { const dx = q & 1, dy = q >> 1, yy = j * 2 + dy; px(x0 + i * 2 + dx, y0 + yy, lit(yy === 0 ? sc(col, 1.15) : yy === h - 1 ? sc(col, 0.78) : dx + dy === 0 ? sc(col, 1.06) : col, L)); } } });
        } }
      if (BLU) {
        const bnm = 'NO ' + (1 + Math.floor(hq(12) * 99)), bw = Math.max(46, T.tiny.width('BLU3PRINTS') + 7, T.bytes.width(BLU[0]) + T.bytes.width(bnm) + 11), bh = 15, bx2 = Math.min(paperR(G - 8), G - 6) - bw - 4, by2 = G - 6 - bh - (nearSide > 0 ? NH : 0), ink = rgb(sc(lc, lampK(bx2, by2)));
        B.fillStyle = rgb(sc(pc, lampK(bx2, by2))); B.fillRect(bx2, by2, bw, bh); B.fillStyle = ink; B.fillRect(bx2, by2, bw, 1); B.fillRect(bx2, by2, 1, bh); B.fillRect(bx2, by2 + 8, bw, 1);
        T.tiny.draw(B, 'BLU3PRINTS', bx2 + 3, by2 + 6); T.bytes.draw(B, BLU[0], bx2 + 3, by2 + 13); T.bytes.draw(B, bnm, bx2 + bw - 3, by2 + 13, { align: 'right' });
      }
    }
    // the sketchbook corner in front of everything, drawn once
    const nearCv = document.createElement('canvas'); nearCv.width = nearCv.height = G;
    {
      const NG = nearCv.getContext('2d', leg ? { willReadFrequently: true } : undefined), cloth = P([[[52, 74, 108], [96, 122, 160]], [[110, 46, 40], [160, 86, 70]], [[40, 72, 54], [80, 118, 90]]]);
      const L = lightAt(nearSide < 0 ? -60 : 60, 150, 6);
      const dot = (x, y, col) => { NG.fillStyle = rgb(lit(col, L)); NG.fillRect(x, y, 1, 1); };
      NG.fillStyle = 'rgba(30,20,10,0.28)'; for (let k = 0; k < NW + 2; k++) { NG.fillRect(nearSide < 0 ? k : G - 1 - k, G - NH - 1, 1, 1); NG.fillRect(nearSide < 0 ? k : G - 1 - k, G - NH - 2, 1, 1); }
      for (let y = G - NH; y < G; y++) for (let k = 0; k < NW; k++) {
        const x = nearSide < 0 ? k : G - 1 - k, edge = k === NW - 1, top = y === G - NH;
        let col = cloth[0];
        if (top) col = cloth[1]; else if (y === G - NH + 1) col = mix(cloth[0], cloth[1], 0.5);
        if (y >= G - 4) col = (y % 2) ? [236, 228, 208] : [196, 188, 168];
        if (k >= NW - 7 && y < G - 4 && (k - (NW - 7)) + (y - (G - NH)) < 9) col = (y === G - NH) ? [236, 208, 128] : [190, 160, 90];
        if (edge) col = sc(col, 0.62);
        dot(x, y, col);
      }
    }

    // ---- where things lie ----
    const H = { 'Carpenter\'s Flat': 15, 'Jumbo': 16, 'Golf': 11, 'Chinagraph': 13 }[KIND] || 12;   // the pencil's visible width
    let ANG, CX, CY;
    const textBox = { x: 18, y: 16 };
    const midAt = y => (paperL(y) + paperR(y)) / 2, pLt = y => Math.max(paperL(y), paperL(y + 30));
    if (LIE === 'Across the Page') { ANG = (R() < 0.5 ? -1 : 1) * (0.28 + R() * 0.22); CY = 82 + R() * 12; CX = midAt(CY) + (R() - 0.5) * 16; textBox.y = paperTop + 6 + Math.floor(R() * 5); textBox.x = pLt(textBox.y) + 8 + Math.floor(R() * 8); }
    else if (LIE === 'Along a Line') { ANG = R() < 0.82 ? 0 : Math.PI; CY = 80 + Math.floor(R() * 4) * 6; CX = midAt(CY) + (R() - 0.5) * 18; textBox.y = paperTop + 7 + Math.floor(R() * 7); textBox.x = pLt(textBox.y) + 9 + Math.floor(R() * 6); }
    else { const left = R() < 0.5; ANG = (left ? 1 : -1) * (Math.PI / 2 - 0.12 - R() * 0.3); CY = G / 2 + 14 + (R() - 0.5) * 10; CX = left ? paperL(CY) + 18 + R() * 6 : paperR(CY) - 13 - R() * 5; textBox.y = paperTop + 8 + Math.floor(R() * 8); textBox.x = left ? pLt(textBox.y) + 34 : pLt(textBox.y) + 8; }
    // lying across or along the sheet, the pencil keeps below the writing (as far as the sheet allows)
    if (LIE !== 'Down the Margin') { const need = textBox.y + 31 + H / 2 + Math.abs(Math.sin(ANG)) * (LEN0 + 25) * 0.36, cy2 = Math.max(CY, Math.min(G - 20, need)); if (need > G - 20 && LIE === 'Across the Page' && ANG > 0 && textBox.x < midAt(textBox.y)) ANG = -ANG; CX += midAt(cy2) - midAt(CY); CY = cy2; }

    // ---- what it was last used for, in graphite on its own layer ----
    const gray = Math.round(120 - soft * 70), graphite = WAXY ? hx(PAINT[2]) : [gray, gray, gray + 8];
    // which of its six versions the last use was (the words, the sums): dealt (card * 5 + 2) % 6, so the same use on nearby cards reads differently; else from the hash's tail
    const UV = RS.deal && RS.deal.card != null ? (RS.deal.card * 5 + 2) % 6 : parseInt(c.hash.slice(-4), 16) % 6;
    const drawn = document.createElement('canvas'); drawn.width = drawn.height = G; const DG = drawn.getContext('2d', leg ? { willReadFrequently: true } : undefined);
    {
      DG.fillStyle = rgb(graphite);
      let z = 7; const jr = () => { z = (Math.imul(z, 1103515245) + 12345) >>> 0; return z / 4294967296; };
      const tx = textBox.x, ty = textBox.y, f = T.tiny;
      const scribble = (str, x, y) => { const lay = f.layout(str); for (const ch of lay) f.draw(DG, ch.ch, x + ch.x, y + Math.round((jr() - 0.5) * 1.4)); };
      const room = Math.min(paperR(ty), paperR(ty + 30)) - 6 - tx;
      if (USE === 'Totting Up a Column (a Guest from Ledger Page)') {
        const c1 = paperL(ty + 8), cIn = xOf(PXC - PW + 2 * PW * 0.62 + 3, zOf(ty + 10)), cOut = xOf(PXC - PW + 2 * PW * 0.81 + 3, zOf(ty + 10));
        const rows = [['lamp oil', '', '1 2'], ['eggs sold', '2 6', ''], ['string', '', '4'], ['a goose', '9 0', '']];
        rows.forEach(([w, a, b], k) => { const y = ty + 6 + k * 8; scribble(w, Math.max(c1 + 6, tx - 4), y); if (a) { DG.fillStyle = 'rgb(40,130,60)'; f.draw(DG, a, Math.round(cIn), y); } if (b) { DG.fillStyle = 'rgb(190,50,50)'; f.draw(DG, b, Math.round(cOut), y); } DG.fillStyle = rgb(graphite); });
        DG.fillRect(Math.round(cIn), ty + 35, 14, 1); scribble('11 6', Math.round(cIn), ty + 42);
      }
      else if (USE === 'Sums') { const sm = [['12 + 9 = 21', '7 x 8 = 54', '56!'], ['34 - 17 = 17', '6 x 9 = 52', '54!'], ['9 x 9 = 81', '11 x 12 = 122', '132!'], ['108 / 4 = 27', '15 + 28 = 33', '43!'], ['17 + 25 = 32', '8 x 7 = 54', '42!'], ['99 - 45 = 44', '3 x 13 = 39', '54!']][UV]; const wd = s2 => { const l = f.layout(s2); return l.length ? l[l.length - 1].x + 6 : 0; }; scribble(sm[0], tx, ty + 6); scribble(sm[1], tx, ty + 14); DG.fillRect(tx, ty + 17, 40, 1); if (wd(sm[1]) + 4 + wd(sm[2]) <= room) scribble(sm[2], tx + wd(sm[1]) + 4, ty + 14); else scribble(sm[2], tx + 26, ty + 25); }
      else if (USE === 'A Shopping List') { const sl = [['eggs', 'string', 'lamp oil'], ['flour', 'soap', 'matches'], ['bread', 'tea', 'stamps'], ['milk', 'candles', 'a lemon'], ['nails', 'glue', 'wire'], ['oats', 'jam', 'laces']][UV]; scribble(sl[0], tx, ty + 6); scribble(sl[1], tx, ty + 14); scribble(sl[2], tx, ty + 22); DG.fillRect(tx, ty + 3, 16, 1); }
      else if (USE === 'A Sketch of a Teapot') { const cx = tx + 16, cy = ty + 14; for (let a = 0; a < 6.3; a += 0.06) DG.fillRect(Math.round(cx + Math.cos(a) * 13), Math.round(cy + Math.sin(a) * 9), 1, 1); for (let i = 0; i < 11; i++) DG.fillRect(cx + 12 + i, cy - 1 - Math.round(i * 0.8), 1, 1); for (let a = 1.6; a < 4.7; a += 0.12) DG.fillRect(Math.round(cx - 13 + Math.cos(a) * 5), Math.round(cy + Math.sin(a) * 5), 1, 1); DG.fillRect(cx - 4, cy - 10, 8, 1); DG.fillRect(cx - 1, cy - 12, 2, 2); for (let i = 0; i < 5; i++) DG.fillRect(cx - 8 + i * 3, cy + 3, 1, 1); const hs2 = LX < 0 ? 1 : -1; for (let k = 0; k < 6; k++) for (let i = 0; i < 6; i++) { const hx0 = cx + hs2 * (1 + k * 3 + i), hy0 = cy + 8 - i; const ex = (hx0 - cx) / 12, ey = (hy0 - cy) / 8; if (ex * ex + ey * ey < 0.78 && hy0 > cy) DG.fillRect(hx0, hy0, 1, 1); } }
      else if (USE === 'A Crossword') { for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { const x0 = tx + i * 6, y0 = ty + j * 6; DG.fillRect(x0, y0, 6, 1); DG.fillRect(x0, y0, 1, 6); if ((i * 3 + j * 2) % 7 === 0) DG.fillRect(x0 + 1, y0 + 1, 5, 5); } DG.fillRect(tx, ty + 30, 43, 1); DG.fillRect(tx + 42, ty, 1, 31); const cw = ['CAT', 'OWL', 'INK', 'SUN', 'FOX', 'TEA'][UV]; T.bytes.draw(DG, cw[0], tx + 2, ty + 5); T.bytes.draw(DG, cw[1], tx + 8, ty + 5); T.bytes.draw(DG, cw[2], tx + 14, ty + 5); }
      else if (USE === 'Measurements for a Shelf') { DG.fillRect(tx, ty + 12, 52, 1); DG.fillRect(tx, ty + 9, 1, 7); DG.fillRect(tx + 51, ty + 9, 1, 7); for (let i = 0; i < 3; i++) { DG.fillRect(tx + 1 + i, ty + 11 - i, 1, 1); DG.fillRect(tx + 1 + i, ty + 13 + i, 1, 1); DG.fillRect(tx + 50 - i, ty + 11 - i, 1, 1); DG.fillRect(tx + 50 - i, ty + 13 + i, 1, 1); } const ms = [['3 ft 2', 'pine?'], ['2 ft 9', 'oak?'], ['4 ft 1', 'deal?'], ['1 ft 11', 'birch?'], ['5 ft 0', 'ash?'], ['2 ft 4', 'beech?']][UV]; scribble(ms[0], tx + 16, ty + 7); scribble(ms[1], tx + 4, ty + 22); }
      else if (USE === 'A Filaments Strand') {
        // one fat pixel strand in the manner of the founder's Filaments (2021): a thick line that flows, loops back and crosses itself, pressed hard at the edge and lighter down its middle
        let q = (parseInt(c.hash.slice(50, 58), 16) | 1) >>> 0; const qr = () => { q ^= q << 13; q ^= q >>> 17; q ^= q << 5; return (q >>> 0) / 4294967296; };
        const bw = Math.min(room, 72), bh = 38, ccx = tx + bw / 2, ccy = ty + bh / 2, pts = [];
        let x = tx + 8 + qr() * 10, y = ty + 8 + qr() * (bh - 16), a = (qr() - 0.5) * 1.2; const w1 = 0.03 + qr() * 0.025, w2 = qr() * 6, amp = 0.05 + qr() * 0.035;
        for (let i = 0; i < 260; i++) {
          a += Math.sin(i * w1 + w2) * amp;
          const ox = (x - ccx) / (bw / 2 - 6), oy = (y - ccy) / (bh / 2 - 5);
          if (ox * ox + oy * oy > 1) { const want = Math.atan2(ccy - y, ccx - x); let d = want - a; d = Math.atan2(Math.sin(d), Math.cos(d)); a += d * 0.09; }
          x += Math.cos(a) * 0.6; y += Math.sin(a) * 0.6; pts.push([x, y]);
        }
        const disc = (fat, col) => { DG.fillStyle = rgb(col); const r = Math.ceil(fat); for (const [px, py] of pts) for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= fat * fat + 0.3) DG.fillRect(Math.round(px) + xx, Math.round(py) + yy, 1, 1); };
        disc(2.3, sc(graphite, 0.6)); disc(1.2, graphite); disc(0.4, mix(graphite, pc, 0.35));
        DG.fillStyle = rgb(graphite);
      }
      else if (USE === 'A Snail, Doodled') { scribble('my snail', tx, ty + 6); scribble('(he moves)', tx + 2, ty + 14); }
      else if (USE === 'A Letter, Unfinished') { const lt = [['Dear Ida,', 'I have been', 'meaning to'], ['Dear Tom,', 'Thank you for', 'the socks'], ['Dear Aunt May,', 'The weather', 'here is'], ['Dear Sir,', 'I write to', 'complain'], ['Dearest Bea,', 'I miss our', 'walks by'], ['Dear Mr Pike,', 'Your parcel', 'came today']][UV]; scribble(lt[0], tx, ty + 6); scribble(lt[1], tx, ty + 14); scribble(lt[2], tx, ty + 22); }
      else { const ox = tx + 4, oy = ty; for (const xx of [ox + 9, ox + 18]) DG.fillRect(xx, oy, 1, 27); for (const yy of [oy + 9, oy + 18]) DG.fillRect(ox, yy, 27, 1); for (let i = 0; i < 6; i++) { DG.fillRect(ox + 1 + i, oy + 1 + i, 1, 1); DG.fillRect(ox + 6 - i, oy + 1 + i, 1, 1); DG.fillRect(ox + 20 + i, oy + 19 + i, 1, 1); DG.fillRect(ox + 25 - i, oy + 19 + i, 1, 1); } for (let a = 0; a < 6.3; a += 0.3) DG.fillRect(Math.round(ox + 13.5 + Math.cos(a) * 3), Math.round(oy + 13.5 + Math.sin(a) * 3), 1, 1); }
      // on a sheet lying askew the writing follows its ruling: each column stepped up or down by the lines' slope there
      if (TH) {
        const cx0 = tx + 22, z0 = zOf(ty + 12), X0 = (cx0 + 0.5 - CXs) * z0, D0 = z0 * DEPTH, X1 = X0 + 12 * cT, D1 = D0 - 12 * sT;
        const x1 = xOf(X1, D1 / DEPTH), y1 = yOfZ(D1 / DEPTH), slope = (y1 - (ty + 12)) / ((x1 - cx0) || 1);
        const tmp = document.createElement('canvas'); tmp.width = tmp.height = G; tmp.getContext('2d').drawImage(drawn, 0, 0); DG.clearRect(0, 0, G, G); DG.imageSmoothingEnabled = false;
        for (let x = 0; x < G; x++) DG.drawImage(tmp, x, 0, 1, G, x, Math.round(slope * (x - cx0)), 1, G);
      }
    }

    // ---- graphite the player lays down: a coverage value per paper pixel, drawn as solid tones (no alpha
    // stacking, so a line reads as one even line however fast or slow it was drawn, and a hard grade is
    // pale but whole). Each stroke marks a pixel once; going over a line again darkens it, up to the grade's limit.
    const paperPx = bg.getContext('2d').getImageData(0, 0, G, G).data;
    const cov = new Float32Array(G * G), pre = new Uint8Array(G * G), stk = new Uint16Array(G * G);
    { const d0 = DG.getImageData(0, 0, G, G).data; for (let i = 0; i < G * G; i++) if (d0[i * 4 + 3] > 0) pre[i] = 1; }
    let strokeId = 1;
    const DEP = 0.5 + soft * 0.42, CAP = 0.66 + soft * 0.34, ink = sc(graphite, 0.78 - soft * 0.12);
    const toneAt = (i, q) => { const p = [paperPx[i * 4], paperPx[i * 4 + 1], paperPx[i * 4 + 2]]; return mix(p, ink, q); };
    function lay(x, y, k) {
      if (x < 0 || y < 0 || x >= G || y >= G || !onPaper(x, y)) return;
      const i = y * G + x; if (pre[i] || stk[i] === strokeId) return; stk[i] = strokeId;
      cov[i] = Math.min(CAP, cov[i] + DEP * k);
      const q = Math.ceil(cov[i] * 6 - 0.001) / 6;
      DG.fillStyle = rgb(toneAt(i, q)); DG.fillRect(x, y, 1, 1);
    }
    function lift(x, y) {
      if (x < 0 || y < 0 || x >= G || y >= G) return false;
      const i = y * G + x; if (stk[i] === strokeId) return false; stk[i] = strokeId;
      if (pre[i]) { pre[i] = 0; cov[i] = 0.3; } else if (cov[i] > 0) cov[i] = cov[i] > 0.4 ? cov[i] * 0.3 : 0; else return false;
      const q = Math.ceil(cov[i] * 6 - 0.001) / 6;
      if (q <= 0) DG.clearRect(x, y, 1, 1); else { DG.fillStyle = rgb(toneAt(i, q)); DG.fillRect(x, y, 1, 1); }
      return true;
    }
    // a whole-pixel line from one sample to the next, every pixel on the way (no gaps, however fast the hand)
    function walk(x0, y0, x1, y1, fn) {
      let x = Math.round(x0), y = Math.round(y0); const xe = Math.round(x1), ye = Math.round(y1);
      const dx = Math.abs(xe - x), dy = -Math.abs(ye - y), sx = x < xe ? 1 : -1, sy = y < ye ? 1 : -1; let e = dx + dy, n = 0;
      for (;;) { fn(x, y); if ((x === xe && y === ye) || ++n > 400) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x += sx; } if (e2 <= dx) { e += dx; y += sy; } }
    }

    // ---- the pencil: an analytic prism, sampled at its pose ----
    const body = hx(PAINT[2]), body0col = body, wood = [222, 178, 124], woodD = [180, 134, 86], lead = WAXY ? sc(graphite, 0.95) : sc(graphite, 0.62);
    const WRAP = [236, 232, 220], STRING = [176, 54, 42];   // a chinagraph's paper wrap and its pull string
    const ferr = KIND === 'Gilt Presentation' ? [236, 196, 84] : W([['brass', 1], ['silver', 2]])[0] === 'brass' ? [214, 176, 92] : [196, 198, 196];
    const stampCol = STAMP === 'Gold' ? [246, 214, 104] : STAMP === 'Silver' ? [236, 240, 244] : [24, 24, 28];
    // the stamp is cut back a whole word at a time: maker, line and grade if they fit, else the shorter forms, at worst just the grade (or the line, on a carpenter's pencil)
    const mkW = { 'The Excelsior': 'EXCELSIOR', 'Fennick & Co.': 'FENNICK', 'Old Mill': 'OLD MILL', 'Northern Star': 'NORTHERN STAR' }[MAKER] || MAKER.toUpperCase(), mk1 = mkW.split(' ')[0];
    const lnW = LINE.toUpperCase().replace('.', ''), grW = GRADE === 'Colour' ? '' : GRADE.toUpperCase();
    const labels = [mkW + ' ' + lnW + ' ' + grW, mkW + ' ' + lnW, mk1 + ' ' + lnW, mkW + ' ' + grW, mk1 + ' ' + grW, mkW, mk1, grW, lnW].map(s2 => s2.trim()).filter(Boolean);
    const pen = { x: CX, y: CY, ang: ANG, phi: ROUND ? 0 : 0, vr: 0, len: LEN0, sharp: POINT === 'Blunt' ? 0.35 : POINT === 'Broken Lead' ? -1 : 1, knife: POINT === 'Knife-Sharpened', E: END === 'Pink Eraser' ? 7 : END === 'Worn Eraser' ? 4 : 0, lift: 0 };
    const F = (END === 'Pink Eraser' || END === 'Worn Eraser') ? 9 : 0;
    const coneLen = () => pen.knife ? 18 : 15;
    const total = () => pen.E + F + pen.len + coneLen();
    // light across the pencil: which way the lamp falls on its section
    const lightAcross = () => { const nx = -Math.sin(pen.ang), ny = Math.cos(pen.ang); const lx = (LPX - pen.x), ly = (LPY - pen.y), ll = Math.hypot(lx, ly) || 1; return Math.max(-0.95, Math.min(0.95, (nx * lx + ny * ly) / ll)); };
    function shadeSection(rn) {
      // rn: -1..1 across; returns [k, faceIndex or -1, inBand] for this pencil's section and roll
      const lam = Math.asin(lightAcross()) * 0.9;
      if (ROUND || KIND === 'Gilt Presentation' && false) { if (Math.abs(rn) > 1) return null; const n = Math.asin(rn); const d = Math.cos(n - lam); const k = 0.5 + 0.62 * Math.max(0, d); return [Math.floor(k * 7) / 7 + (d > 0.985 ? 0.3 : 0), Math.abs(n - pen.phi % 6.283) < 0.5 ? 0 : -1]; }
      if (KIND === 'Triangular') {
        // a three-faced prism rolled by phi (rounded edges catch the light)
        const R3 = 1.155; let best = null;
        for (let j = 0; j < 3; j++) { const a0 = pen.phi + Math.PI / 3 + j * 2 * Math.PI / 3, a1 = a0 + 2 * Math.PI / 3, nrm = a0 + Math.PI / 3; if (Math.cos(nrm) <= 0.02) continue; const s0 = Math.sin(a0) * R3, s1 = Math.sin(a1) * R3, lo = Math.min(s0, s1), hi = Math.max(s0, s1); if (rn >= lo - 0.001 && rn <= hi + 0.001) { const d = Math.cos(nrm - lam), k = 0.5 + 0.6 * Math.max(0, d), edge = Math.min(rn - lo, hi - rn) < 0.14; best = [k + (edge && d > 0.3 ? 0.26 : 0) + (d > 0.97 ? 0.12 : 0), j === 2 && Math.cos(nrm) > 0.7 ? 0 : -1]; } }
        return best;
      }
      if (KIND === 'Carpenter\'s Flat') { if (Math.abs(rn) > 1) return null; const n = rn < -0.82 ? -1.1 : rn > 0.82 ? 1.1 : 0; const d = Math.cos(n - lam); return [0.5 + 0.6 * Math.max(0, d) + (rn > -0.82 && rn < -0.7 ? 0.18 : 0), n === 0 ? 0 : -1]; }
      // a hexagon rolled by phi: find the visible face under rn
      const R6 = 1 / 0.98;
      let best = null;
      for (let j = 0; j < 6; j++) {
        const a0 = pen.phi + Math.PI / 6 + j * Math.PI / 3, a1 = a0 + Math.PI / 3, nrm = a0 + Math.PI / 6;
        if (Math.cos(nrm) <= 0.02) continue;
        const s0 = Math.sin(a0) * R6, s1 = Math.sin(a1) * R6, lo = Math.min(s0, s1), hi = Math.max(s0, s1);
        if (rn >= lo - 0.001 && rn <= hi + 0.001) { const d = Math.cos(nrm - lam); const k = 0.5 + 0.6 * Math.max(0, d); const edge = Math.min(rn - lo, hi - rn) < 0.09; best = [k + (edge && d > 0.4 ? 0.22 : 0) + (d > 0.97 ? 0.12 : 0), j === 5 && Math.cos(nrm) > 0.7 ? 0 : -1]; }
      }
      return best;
    }
    function pencilColor(s, r) {
      // s: along from the end; r: across in pixels. null outside.
      const half = H / 2, rn = r / half;
      const E = pen.E, tot = total(), bodyEnd = E + F + pen.len, cone = coneLen();
      if (s < -0.5 || s > tot + 0.5) return null;
      if (s < E) {   // eraser: rounded corners, worn
        const cr = Math.max(0, 2.5 - s), rr = Math.abs(r) + cr * 0.6; if (rr > half * 0.92) return null;
        const k = 0.6 + 0.5 * (1 - (rn + 1) / 2) * 0.9; return sc([232, 132, 146], k + (s < 1 ? -0.08 : 0));
      }
      if (s < E + F) { const ss = s - E; if (Math.abs(rn) > 1.04) return null; const sh = shadeSection(rn); if (!sh) return null; const band = ss < 1.5 || ss > F - 1.5 ? 0.82 : (Math.floor(ss) % 3 === 0 ? 0.72 : 1); return sc(ferr, sh[0] * band * 1.05); }
      if (s < bodyEnd) {
        const sh = shadeSection(rn); if (!sh) return null;
        let col = body;
        if (PAINT[0] === 'Red and Black Stripes' && Math.floor((s - E - F) / 4) % 2) col = [34, 32, 38];
        if (PAINT[0] === 'Bare Cedar') col = (Math.sin(s * 0.6 + r * 0.4) > 0.86) ? sc(body, 0.9) : body;
        if (KIND === 'Gilt Presentation' && PAINT[0] !== 'Gold Leaf') { const u3 = s - E - F, v3 = bodyEnd - s; if (u3 < 2.5 && u3 > 1 || v3 < 3.5 && v3 > 2) col = [236, 196, 84]; }
        if (KIND === 'Chinagraph') { col = ((s * 0.9 + rn * 5) % 10 + 10) % 10 < 1.1 ? sc(WRAP, 0.8) : WRAP; if (Math.abs(rn - 0.5) < 0.14) col = STRING; if (s < 1.2) return sc(Math.abs(r) < H * 0.27 ? lead : WRAP, 0.8); if (END === 'Pull-String Loose' && s < 5 && Math.abs(rn - 0.5) < 0.3) col = STRING; }
        if (END === 'Chewed' && s < E + F + 4 && hs(Math.floor(s), Math.floor(r + 9)) < 0.4 - s * 0.08) col = wood;
        if (END === 'Plain Cut' && s < 1.2) { col = Math.hypot(r, 0) < 1.6 ? lead : wood; return sc(col, 0.85); }
        return sc(col, sh[0]);
      }
      // the sharpened cone: wood, scalloped where the paint was cut, then the lead
      if (KIND === 'Chinagraph') {
        // no wood: the paper peeled back in a ragged ring, then the wax core, rounded off at its tip
        const cs = s - bodyEnd, f = cs / cone;
        if (cs < 3) { const rad2 = half * (0.95 - cs * 0.08); if (Math.abs(r) > rad2) return null; if (Math.abs(r) > half * 0.55) return sc(WRAP, 0.72 + (hs(Math.floor(s * 3), Math.floor(r + 9)) < 0.3 ? -0.1 : 0.06)); }
        if (pen.sharp < 0 && f > 0.8) return null;
        const rad = half * 0.55 * (f > 0.72 ? Math.max(0.15, 1 - (f - 0.72) * (pen.sharp > 0.5 ? 3.2 : 1.8)) : 1);
        if (Math.abs(r) > rad + 0.2) return null;
        return sc(lead, 0.72 + 0.45 * (1 - (r / Math.max(0.5, rad) + 1) / 2));
      }
      const cs = s - bodyEnd, f = cs / cone, rad = half * (1 - f * 0.92);
      if (Math.abs(r) > rad + 0.2) return null;
      const scal = ROUND ? 1.2 : 2.2 + Math.abs(Math.sin(rn * 3.1)) * 1.6;
      const leadStart = pen.sharp < 0 ? 1 : 0.68 - (1 - Math.max(0, pen.sharp)) * 0.12;
      if (pen.sharp < 0 && f > 0.86) return null;   // snapped off
      if (f > leadStart) { if (pen.sharp < 0.5 && f > 0.94) return null; const k = 0.7 + 0.5 * (1 - (r / Math.max(0.5, rad) + 1) / 2); return sc(lead, k + (r < -rad * 0.3 && r > -rad * 0.8 ? 0.45 : 0)); }
      if (cs < scal) return sc(body, 0.85 + 0.2 * (1 - (rn + 1) / 2));
      const grain = Math.sin(cs * (pen.knife ? 1.1 : 0.7) + r * 1.3) > 0.82;
      const k = 0.72 + 0.4 * (1 - (r / rad + 1) / 2) + (pen.knife && Math.floor(cs / 3) % 2 ? -0.08 : 0);
      return sc(grain ? woodD : wood, k);
    }
    const pcv = document.createElement('canvas'); pcv.width = pcv.height = G; const PG = pcv.getContext('2d', leg ? { willReadFrequently: true } : undefined);
    const pim = PG.createImageData(G, G), PD = pim.data, PM = new Uint8Array(G * G);
    const pmBox = [0, 0, G - 1, G - 1];
    let poseKey = '';
    function renderPencil() {
      const key = [pen.x.toFixed(1), pen.y.toFixed(1), pen.ang.toFixed(3), pen.phi.toFixed(2), pen.len, pen.E, pen.sharp.toFixed(2)].join(',');
      if (key === poseKey) return; poseKey = key;
      PD.fill(0); PM.fill(0);
      const ca = Math.cos(pen.ang), sa = Math.sin(pen.ang), tot = total();
      const ox = pen.x - ca * tot / 2, oy = pen.y - sa * tot / 2;   // the end's centre
      const ex = [ox, ox + ca * tot], ey = [oy, oy + sa * tot];
      const x0 = Math.max(0, Math.floor(Math.min(...ex) - H)), x1 = Math.min(G - 1, Math.ceil(Math.max(...ex) + H)), y0 = Math.max(0, Math.floor(Math.min(...ey) - H)), y1 = Math.min(G - 1, Math.ceil(Math.max(...ey) + H));
      pmBox[0] = Math.max(0, x0 - 1); pmBox[1] = Math.max(0, y0 - 1); pmBox[2] = Math.min(G - 1, x1 + 1); pmBox[3] = Math.min(G - 1, y1 + 1);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - ox, dy = y + 0.5 - oy, s = dx * ca + dy * sa, r = -dx * sa + dy * ca;
        if (Math.abs(r) > H / 2 + 0.6) continue;
        const col = pencilColor(s, r); if (!col) continue;
        const i = (y * G + x) * 4; PD[i] = col[0]; PD[i + 1] = col[1]; PD[i + 2] = col[2]; PD[i + 3] = 255; PM[y * G + x] = 1;
      }
      // the outline, in the paint's own darkest colour, lighter toward the lamp
      const oc = sc(body, 0.32), outl = [];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (PM[y * G + x]) continue; if ((x > 0 && PM[y * G + x - 1]) || (x < G - 1 && PM[y * G + x + 1]) || (y > 0 && PM[(y - 1) * G + x]) || (y < G - 1 && PM[(y + 1) * G + x])) outl.push(y * G + x); }
      for (const i of outl) { PD[i * 4] = oc[0]; PD[i * 4 + 1] = oc[1]; PD[i * 4 + 2] = oc[2]; PD[i * 4 + 3] = 255; PM[i] = 2; }
      PG.putImageData(pim, 0, 0);
      // the foil stamp: upright letters stepped along the body, on the face turned up
      const sh0 = shadeSection(0);
      if (pen.len > 18 && sh0 && sh0[1] === 0 || (ROUND && pen.len > 18 && Math.cos(pen.phi) > 0.8)) {
        const f = T.silk, start = pen.E + F + 4, avail = pen.len - 7;
        const step = ch => { const b = f.bitmap(ch), wq = (b ? b.adv : 3); const dc = Math.abs(ca), ds = Math.abs(sa); return Math.min(dc > 0.05 ? wq / dc : 99, ds > 0.05 ? 7 / ds : 99); };
        let d = 0; PG.fillStyle = rgb(stampCol);
        const wid = s2 => { let w2 = 0; for (const ch of s2) w2 += step(ch); return w2; }, label = labels.find(s2 => wid(s2) <= avail) || '';
        const placed = []; for (const ch of label) { const st2 = step(ch); if (d + st2 > avail) break; placed.push([ch, d, st2]); d += st2; }
        const rev = Math.abs(ca) >= Math.abs(sa) ? ca < 0 : sa < 0, used = d;
        for (const [ch, d0, st2] of placed) {
          const dd = rev ? used - d0 - st2 : d0;
          const b = f.bitmap(ch);
          if (b && ch !== ' ') { const cxp = ox + ca * (start + dd + st2 / 2), cyp = oy + sa * (start + dd + st2 / 2); const gx = Math.round(cxp - b.w / 2), gy = Math.round(cyp - 2.5); b.rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '1') { const px = gx + i, py = gy + j - (b.h - 3 > 0 ? 0 : 0); const ddx = px + 0.5 - ox, ddy = py + 0.5 - oy, rr = -ddx * sa + ddy * ca; if (Math.abs(rr) < Math.max(H * 0.22, 3.1) && PM[py * G + px] === 1) PG.fillRect(px, py, 1, 1); } }); }
        }
      }
    }
    // shavings and crumbs, with a little life of their own
    const bits = [];
    function addShaving(x, y, k) { bits.push({ kind: 'shave', x, y, vx: (k - 0.5) * 30, vy: 10 + k * 20, a: k * 6, r: 3.4 + k * 1.8, t: -9, life: 1e9 }); if (bits.filter(b => b.kind === 'shave').length > 12) bits.splice(bits.findIndex(b => b.kind === 'shave'), 1); }
    for (let i = 0; i < 2 + Math.floor(R() * 3); i++) { const ca = Math.cos(ANG), sa = Math.sin(ANG), tot = total(); addShaving(Math.round(CX + ca * (tot / 2 + 8) + (R() - 0.5) * 14), Math.round(CY + sa * (tot / 2 + 8) + 8 + R() * 8), R()); bits[bits.length - 1].vx = bits[bits.length - 1].vy = 0; }
    for (const b of bits) { b.x = Math.max(4, Math.min(G - 4, b.x)); b.y = Math.max(4, Math.min(G - 4, b.y)); }
    function drawBits(t) {
      for (const b of bits) {
        if (b.t > 0 && t - b.t < 0.6) { const dt2 = Math.min(0.05, t - (b.lt || b.t)); b.lt = t; b.x += b.vx * dt2; b.y += b.vy * dt2; b.vx *= Math.exp(-5 * dt2); b.vy *= Math.exp(-5 * dt2); b.a += dt2 * 8; }
        if (b.kind === 'shave') {
          // a ruffled fan of cedar, its rim frilled with the paint, the cut heart darker, lit from the lamp side
          const R0 = b.r + 1, sw = 3.9, cx0 = Math.round(b.x), cy0 = Math.round(b.y), lit = Math.atan2(LPY - cy0, LPX - cx0);
          for (let yy = -R0 - 1; yy <= R0 + 1; yy++) for (let xx = -R0 - 1; xx <= R0 + 1; xx++) {
            const d = Math.hypot(xx, yy / 0.8); let rel = Math.atan2(yy / 0.8, xx) - b.a; rel = ((rel % 6.2832) + 6.2832) % 6.2832; if (rel > sw) continue;
            const ro = b.r * (0.6 + 0.4 * rel / sw) + 0.45 * Math.sin(rel * 6), inner = d < 1.2;
            if (d > ro + 0.5) continue;
            let col = d > ro - 0.7 ? (Math.floor(rel * 2.2) % 2 ? sc(body, 0.8) : body) : inner ? woodD : wood;
            if (!inner && d <= ro - 0.7) col = sc(col, 0.88 + 0.22 * Math.max(0, Math.cos(Math.atan2(yy, xx) - lit)));
            A.fillStyle = rgb(col); A.fillRect(cx0 + xx, cy0 + yy, 1, 1);
          }
        }
        else { A.fillStyle = b.col; A.fillRect(Math.round(b.x), Math.round(b.y), b.w, 1); }
      }
    }

    // ---- frame ----
    const art = document.createElement('canvas'); art.width = art.height = G; const A = art.getContext('2d', leg ? { willReadFrequently: true } : undefined);
    const kk = Math.max(1, Math.floor(S / G)), DD = kk * G, O = Math.floor((S - DD) / 2);
    let lastT = 0, everPlayed = false, press = null, mode = null, sharpenT = -9, lastScratch = 0, stubs = [], stubSide = 0, newT = -9, rolled = 0, glintT = 0;
    let ist = (w[0] ^ 0x5bd1e995) >>> 0; const IR = () => { ist = (Math.imul(ist, 1664525) + 1013904223) >>> 0; return ist / 4294967296; };
    const snd = fn => { if (everPlayed) fn(); };
    const motes = []; for (let i = 0; i < 7; i++) motes.push([R() * G, R() * G, R() * 6, 0.4 + R() * 0.6]);
    const tipPos = () => { const tot = total(); return [pen.x + Math.cos(pen.ang) * tot / 2, pen.y + Math.sin(pen.ang) * tot / 2]; };
    const endPos = () => { const tot = total(); return [pen.x - Math.cos(pen.ang) * tot / 2, pen.y - Math.sin(pen.ang) * tot / 2]; };
    const puff = [];
    const kS = () => 1, winOn = LIGHT === 'By the Window' || LIGHT === 'After Dark', sheetAt = paperAt;
    const legPulses = [];
    const addLegPulse = (x, y, t) => { if (!leg) return; legPulses.push({ x, y, t }); if (legPulses.length > 8) legPulses.shift(); };
    const renderLegendary = (() => {
      if (!leg) return null;
      const LR2 = leg.R;
      // Semantic scene mask: 0=desk, 1=wall, 2=paper, 3=under-sheet/cover, 4=nearCv, 5=window
      const SEM = new Uint8Array(G * G);
      const nearData = nearCv.getContext('2d').getImageData(0, 0, G, G).data;
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (nearData[i * 4 + 3] > 20) SEM[i] = 4;
        else if (y < yWall) SEM[i] = (winOn && x >= winX[0] && x <= winX[1] && y <= yWall - 4) ? 5 : 1;
        else if (onPaper(x, y)) SEM[i] = 2;
        else if (sheetAt(x, y)) SEM[i] = 3;
        else SEM[i] = 0;
      }
      // Paper edge & semantic edge masks (precomputed once)
      const PEDGE = new Uint8Array(G * G), SEMEDGE = new Uint8Array(G * G);
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const i = y * G + x, sem = SEM[i];
        if (x > 0 && y > 0 && x < G - 1 && y < G - 1 && sem === 2 && (SEM[i - 1] !== 2 || SEM[i + 1] !== 2 || SEM[i - G] !== 2 || SEM[i + G] !== 2)) PEDGE[i] = 1;
        if ((x > 0 && SEM[i - 1] !== sem) || (y > 0 && SEM[i - G] !== sem)) SEMEDGE[i] = 1;
      }
      const parts = [];
      for (let i = 0; i < 20; i++) parts.push([LR2.range(6, G - 6), LR2.range(6, G - 6), LR2.range(0, 6.283), LR2.range(0.5, 1.4), LR2.int(0, 2)]);
      const LUMA = new Uint8Array(G * G);
      // Precompute static bg+nearCv luma once, persistent output ImageData, pre-drawn ink list & cached pencil luma!
      const BG_LUMA = new Uint8Array(G * G), PEN_LUMA = new Uint8Array(G * G);
      let penLumaKey = '';
      for (let i = 0; i < G * G; i++) {
        const j = i * 4, na = nearData[j + 3];
        let r = paperPx[j], g = paperPx[j + 1], b = paperPx[j + 2];
        if (na) {
          const a = na / 255, ia = 1 - a;
          r = r * ia + nearData[j] * a; g = g * ia + nearData[j + 1] * a; b = b * ia + nearData[j + 2] * a;
        }
        BG_LUMA[i] = (r * 77 + g * 150 + b * 29) >> 8;
      }
      const preInkArr = [], preInkTLArr = [], paperIdxArr = [];
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (SEM[i] === 2) {
          paperIdxArr.push(i);
          if (pre[i] > 0) preInkArr.push(i);
          else if (x > 0 && y > 0 && pre[i - G - 1] > 0) preInkTLArr.push(i);
        }
      }
      const preInkIdx = new Int32Array(preInkArr), preInkTLIdx = new Int32Array(preInkTLArr), paperIdx = new Int32Array(paperIdxArr);
      const legImg = A.createImageData(G, G), legD = legImg.data, legU32 = new Uint32Array(legD.buffer);
      const syncPenLuma = () => {
        if (penLumaKey === poseKey) return;
        penLumaKey = poseKey;
        const px0 = pmBox[0], py0 = pmBox[1], pw = pmBox[2] - px0 + 1, ph = pmBox[3] - py0 + 1;
        const pd = PG.getImageData(px0, py0, pw, ph).data;
        for (let y = 0; y < ph; y++) {
          const dstRow = (py0 + y) * G + px0, srcRow = y * pw * 4;
          for (let x = 0; x < pw; x++) {
            const j = srcRow + x * 4;
            PEN_LUMA[dstRow + x] = (pd[j] * 77 + pd[j + 1] * 150 + pd[j + 2] * 29) >> 8;
          }
        }
      };
      const p32c = col => (0xff000000 | (col[2] << 16) | (col[1] << 8) | col[0]) >>> 0;
      const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      const BAY16 = new Float32Array(16);
      for (let i = 0; i < 16; i++) BAY16[i] = (BAY[i] + 0.5) / 16;
      let U32 = null;
      const setPx = (D, x, y, col) => { if (x < 0 || y < 0 || x >= G || y >= G) return; U32[y * G + x] = typeof col === 'number' ? col : ((0xff000000 | (col[2] << 16) | (col[1] << 8) | col[0]) >>> 0); };
      const addPx = (D, x, y, col, f) => {
        if (x < 0 || y < 0 || x >= G || y >= G) return;
        const idx = y * G + x, v = U32[idx];
        let r = (v & 255) + col[0] * f; if (r > 255) r = 255;
        let g = ((v >>> 8) & 255) + col[1] * f; if (g > 255) g = 255;
        let b = ((v >>> 16) & 255) + col[2] * f; if (b > 255) b = 255;
        U32[idx] = (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
      };
      const drawLineD = (D, x0, y0, x1, y1, col, dash) => {
        let x = Math.round(x0), y = Math.round(y0); const xe = Math.round(x1), ye = Math.round(y1);
        const dx = Math.abs(xe - x), dy = -Math.abs(ye - y), sx = x < xe ? 1 : -1, sy = y < ye ? 1 : -1; let e = dx + dy, n = 0;
        for (;;) {
          if (!dash || (n % dash) < (dash >> 1)) setPx(D, x, y, col);
          if ((x === xe && y === ye) || ++n > 260) break;
          const e2 = 2 * e; if (e2 >= dy) { e += dy; x += sx; } if (e2 <= dx) { e += dx; y += sy; }
        }
      };
      const drawRingD = (D, cx, cy, r, col, step) => {
        const st = step || 0.2;
        for (let a = 0; a < 6.283; a += st) setPx(D, Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), col);
      };
      const corners = [[10, 10], [G - 11, 10], [10, G - 11], [G - 11, G - 11]];
      let quietIdx = 3, bestCD = -1;
      for (let i = 0; i < 4; i++) { const d = Math.hypot(corners[i][0] - CX, corners[i][1] - CY); if (d > bestCD) { bestCD = d; quietIdx = i; } }

      if (leg.id === 0) {
        // ---- Legendary 1: Nebula Graphite (Astral/Space — Deep Nebula & Ringed Planet) ----
        const NEBS = {
          'Carina Crimson': {
            voidR: [[7, 9, 24], [15, 14, 42], [32, 18, 66], [76, 28, 86], [142, 48, 98], [214, 96, 118], [252, 178, 152]],
            neb2:  [[14, 16, 46], [34, 42, 92], [74, 86, 148]],
            plan:  [[16, 14, 40], [52, 28, 66], [118, 54, 82], [186, 102, 96], [238, 168, 128], [255, 228, 194]],
            ring:  [[82, 54, 98], [154, 106, 132], [230, 184, 164], [255, 238, 212]],
            paper: [[10, 12, 32], [18, 20, 48], [28, 26, 66]],
            penR:  [[14, 14, 38], [46, 32, 82], [116, 58, 118], [202, 112, 138], [255, 218, 174]],
            star: [255, 244, 218], rim: [255, 194, 134], acc: [112, 222, 255],
          },
          'Orion Cyan': {
            voidR: [[6, 11, 26], [11, 22, 48], [18, 44, 82], [28, 84, 128], [52, 144, 178], [118, 208, 228], [218, 248, 255]],
            neb2:  [[18, 16, 52], [44, 34, 98], [94, 66, 156]],
            plan:  [[10, 18, 44], [24, 52, 96], [48, 106, 156], [96, 172, 206], [168, 224, 240], [236, 252, 255]],
            ring:  [[54, 88, 134], [114, 164, 204], [192, 230, 248], [244, 252, 255]],
            paper: [[8, 15, 34], [14, 25, 52], [22, 38, 72]],
            penR:  [[10, 18, 42], [26, 56, 102], [58, 124, 172], [134, 206, 236], [236, 250, 255]],
            star: [238, 250, 255], rim: [124, 232, 255], acc: [255, 196, 104],
          },
          'Helix Violet': {
            voidR: [[10, 8, 26], [24, 14, 54], [52, 24, 96], [96, 42, 144], [156, 74, 184], [216, 134, 216], [250, 214, 248]],
            neb2:  [[16, 24, 54], [34, 66, 110], [72, 136, 168]],
            plan:  [[18, 12, 42], [58, 30, 92], [114, 58, 144], [176, 106, 184], [228, 172, 218], [255, 234, 246]],
            ring:  [[78, 54, 118], [144, 108, 178], [214, 182, 232], [252, 238, 255]],
            paper: [[13, 10, 34], [23, 17, 54], [36, 25, 76]],
            penR:  [[16, 12, 40], [52, 30, 92], [118, 64, 154], [198, 128, 206], [252, 224, 248]],
            star: [252, 242, 255], rim: [232, 168, 255], acc: [255, 212, 118],
          },
          'Supernova Gold': {
            voidR: [[9, 10, 24], [22, 16, 40], [54, 26, 48], [108, 44, 46], [176, 86, 42], [234, 154, 62], [255, 224, 134]],
            neb2:  [[16, 22, 48], [32, 52, 96], [64, 98, 148]],
            plan:  [[18, 14, 34], [62, 34, 44], [126, 66, 48], [192, 118, 58], [242, 182, 98], [255, 238, 178]],
            ring:  [[92, 62, 48], [164, 116, 74], [234, 188, 118], [255, 242, 196]],
            paper: [[12, 12, 28], [22, 19, 40], [34, 28, 52]],
            penR:  [[16, 14, 34], [62, 36, 52], [142, 78, 54], [222, 152, 78], [255, 232, 164]],
            star: [255, 246, 214], rim: [255, 206, 108], acc: [106, 204, 255],
          },
        };
        const NP = NEBS[legCfg.nebula], WLD = legCfg.world, SKY2 = legCfg.sky;
        // Pick hero ringed planet anchor in clear sky/quadrant away from the initial pencil center
        const plCands = [[25, 23], [G - 26, 23], [62, 21], [26, G - 25], [G - 27, G - 25]];
        let plX = 26, plY = 23, bestPD = -1;
        for (let ci = 0; ci < plCands.length; ci++) {
          const [cx0, cy0] = plCands[ci];
          const sc0 = Math.hypot(cx0 - CX, cy0 - CY) + (ci < 3 ? 16 : 0);
          if (sc0 > bestPD) { bestPD = sc0; plX = cx0; plY = cy0; }
        }
        const plR = WLD === 'Tilted Gas Giant' ? 14 : WLD === 'Twin-Moon Giant' ? 11 : 13;
        const ringTilt = (plX < G / 2 ? -0.34 : 0.34) + LR2.range(-0.1, 0.1);
        const rCos = Math.cos(ringTilt), rSin = Math.sin(ringTilt);
        const sunDx = plX < G / 2 ? 0.68 : -0.68, sunDy = -0.58;
        // Precompute domain-warped swirling nebula cloud field
        const NEB_V = new Float32Array(G * G), NEB_C = new Float32Array(G * G);
        const swPh1 = LR2.range(0, 6.283), swPh2 = LR2.range(0, 6.283), bandAng = LR2.range(-0.65, 0.65);
        const bCos = Math.cos(bandAng), bSin = Math.sin(bandAng);
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const nx = (x - G * 0.5) / 38, ny = (y - G * 0.5) / 38;
          const bx = nx * bCos - ny * bSin, by = nx * bSin + ny * bCos;
          const wx = bx + 0.55 * Math.sin(by * 2.1 + swPh1) + 0.25 * Math.cos(bx * 3.2 - swPh2);
          const wy = by + 0.55 * Math.cos(bx * 1.9 - swPh2) + 0.25 * Math.sin(by * 3.5 + swPh1);
          const f1 = 0.5 + 0.5 * Math.sin(wx * 2.4 + Math.sin(wy * 2.2 + swPh1) * 1.5);
          const f2 = 0.5 + 0.5 * Math.cos(wy * 3.1 - Math.sin(wx * 2.8 - swPh2) * 1.3);
          const ridge = 1 - Math.abs(by * 0.85 + 0.28 * Math.sin(bx * 2.3 + swPh1));
          const band = Math.max(0, Math.min(1, ridge));
          const dPl = Math.hypot(x - plX, y - plY);
          const plHalo = Math.max(0, 1 - dPl / (plR * 2.6)) * 0.35;
          NEB_V[y * G + x] = Math.max(0, Math.min(1, (f1 * 0.55 + f2 * 0.45) * (0.38 + 0.72 * band * band) + plHalo));
          NEB_C[y * G + x] = 0.5 + 0.5 * Math.sin(wx * 1.7 - wy * 2.4 + swPh2);
        }
        // Precompute deterministic starfield & constellations
        const stars = [];
        for (let i = 0; i < 84; i++) {
          stars.push([LR2.int(3, G - 4), LR2.int(3, G - 4), LR2.range(0, 6.283), LR2.range(0.6, 2.2), i < 8 ? 2 : i < 24 ? 1 : 0, LR2.bool(0.32)]);
        }
        const constPts = [];
        if (SKY2 === 'Constellation Web') {
          for (let i = 0; i < 7; i++) {
            const sx = LR2.int(10, G - 11), sy = LR2.int(10, G - 11);
            if (Math.hypot(sx - plX, sy - plY) > plR + 10) constPts.push([sx, sy]);
          }
        }
        const cometX = plX < G / 2 ? G - 22 : 22, cometY = plY < G / 2 ? 18 : G - 22;
        const cometDx = plX < G / 2 ? -1 : 1, cometDy = plY < G / 2 ? 0.52 : -0.45;
        const meteors = [];
        if (SKY2 === 'Meteor Shower') {
          for (let i = 0; i < 5; i++) meteors.push([LR2.range(16, G - 16), LR2.range(10, G - 24), LR2.range(0, 6.283), LR2.range(0.7, 1.3)]);
        }
        const drawRingHalf = (D, front, t) => {
          const rOut = WLD === 'Eclipse Ringworld' ? plR * 2.15 : plR * 2.25;
          const rIn = WLD === 'Eclipse Ringworld' ? plR * 1.48 : plR * 1.32;
          const rFlat = WLD === 'Eclipse Ringworld' ? 0.28 : 0.34;
          const box = Math.ceil(rOut) + 2;
          for (let dy = -box; dy <= box; dy++) for (let dx = -box; dx <= box; dx++) {
            const rx = dx * rCos + dy * rSin;
            const ry = -dx * rSin + dy * rCos;
            if (front ? (ry < 0) : (ry >= 0)) continue;
            const rr = Math.hypot(rx, ry / rFlat);
            if (rr < rIn || rr > rOut) continue;
            const u = (rr - rIn) / (rOut - rIn);
            // Cassini division gap
            if (WLD !== 'Eclipse Ringworld' && u > 0.56 && u < 0.67) continue;
            const x = plX + dx, y = plY + dy;
            if (x < 0 || y < 0 || x >= G || y >= G) continue;
            // Ring shadow cast by planet on the far side away from starlight
            const litSide = rx * sunDx + ry * sunDy;
            const inShadow = !front && litSide < -plR * 0.25;
            let rc;
            if (inShadow) rc = NP.ring[0];
            else if (WLD === 'Eclipse Ringworld') rc = (u > 0.32 && u < 0.68) ? NP.ring[3] : NP.ring[2];
            else if (u < 0.2 || u > 0.86) rc = NP.ring[1];
            else if (u > 0.67) rc = ((Math.floor(rr * 2) + (x & 1)) & 1) ? NP.ring[2] : NP.ring[1];
            else rc = (litSide > 0 && u > 0.32 && u < 0.48) ? NP.ring[3] : NP.ring[2];
            setPx(D, x, y, rc);
            // Subtle orbiting ice glint
            if (front && Math.abs(Math.sin(u * 18 + rx * 0.14 - t * 1.6)) > 0.985) setPx(D, x, y, NP.star);
          }
        };
        const drawPlanet = (D, t) => {
          for (let dy = -plR - 2; dy <= plR + 2; dy++) for (let dx = -plR - 2; dx <= plR + 2; dx++) {
            const d = Math.hypot(dx, dy);
            const x = plX + dx, y = plY + dy;
            if (x < 0 || y < 0 || x >= G || y >= G) continue;
            if (WLD === 'Eclipse Ringworld') {
              if (d > plR && d <= plR + 2.3) {
                const rimAng = Math.atan2(dy, dx);
                const flare = 0.5 + 0.5 * Math.cos(rimAng - Math.atan2(sunDy, sunDx));
                if (d <= plR + 1.15) setPx(D, x, y, flare > 0.65 ? NP.star : NP.rim);
                else if (flare > 0.52 && ((x + y) & 1) === 0) addPx(D, x, y, NP.rim, 0.55);
                continue;
              }
              if (d > plR) continue;
              const nz = Math.sqrt(Math.max(0, 1 - (d / plR) ** 2));
              const rimEdge = 1 - nz;
              if (rimEdge > 0.72) setPx(D, x, y, NP.plan[2]);
              else if (rimEdge > 0.48 && BAY16[(y & 3) * 4 + (x & 3)] < 0.45) setPx(D, x, y, NP.plan[1]);
              else setPx(D, x, y, NP.voidR[0]);
              continue;
            }
            if (d > plR + 0.3) continue;
            const nx = dx / plR, ny = dy / plR, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
            // Rotated latitude for atmospheric cloud bands
            const lat = (-dx * rSin + dy * rCos) / plR;
            const lon = (dx * rCos + dy * rSin) / plR;
            const band = Math.sin(lat * 10.5 + Math.sin(lon * 3.0 + t * 0.18) * 0.45) * 0.14 + Math.cos(lat * 5.2) * 0.08;
            const ndotl = nx * sunDx + ny * sunDy + nz * 0.44;
            const bayer = BAY16[(y & 3) * 4 + (x & 3)];
            // Starlight rim-glow on sunlit crescent edge
            if (d > plR - 1.35 && ndotl > 0.22) {
              setPx(D, x, y, ndotl > 0.62 ? NP.star : NP.rim);
            } else {
              const v = Math.max(0, Math.min(1, ndotl * 0.76 + 0.24 + band + (bayer - 0.5) * 0.16));
              const q = Math.max(0, Math.min(5, Math.floor(v * 5.4)));
              setPx(D, x, y, NP.plan[q]);
            }
          }
          // Diamond-ring eclipse flare
          if (WLD === 'Eclipse Ringworld') {
            const fx = Math.round(plX + sunDx * (plR + 0.5)), fy = Math.round(plY + sunDy * (plR + 0.5));
            const pulse = 3 + Math.round(Math.sin(t * 2.5) * 1.2);
            for (let k2 = -pulse; k2 <= pulse; k2++) {
              setPx(D, fx + k2, fy, Math.abs(k2) <= 1 ? NP.star : NP.rim);
              setPx(D, fx, fy + k2, Math.abs(k2) <= 1 ? NP.star : NP.rim);
            }
          }
          if (WLD === 'Twin-Moon Giant') {
            // Subtle dotted orbital arc + two crisp crescent moons
            for (let a = 0; a < 6.283; a += 0.22) {
              const ox = Math.round(plX + Math.cos(a) * (plR + 9)), oy = Math.round(plY + Math.sin(a) * (plR + 9) * 0.58);
              if (Math.hypot(ox - plX, oy - plY) > plR + 2) addPx(D, ox, oy, NP.rim, 0.28);
            }
            for (const [mAng, mR, mCol] of [[0.55 + t * 0.25, 3, NP.star], [3.65 + t * 0.25, 2, NP.acc]]) {
              const mx = Math.round(plX + Math.cos(mAng) * (plR + 9)), my = Math.round(plY + Math.sin(mAng) * (plR + 9) * 0.58);
              for (let dy = -mR; dy <= mR; dy++) for (let dx = -mR; dx <= mR; dx++) {
                const dm = Math.hypot(dx, dy); if (dm > mR + 0.2) continue;
                const litM = (dx * sunDx + dy * sunDy) > -0.4;
                setPx(D, mx + dx, my + dy, litM ? (dm < mR - 0.8 ? mCol : NP.rim) : NP.voidR[1]);
              }
            }
          }
        };
        const npVoidU = NP.voidR.map(p32c), npNeb2U = NP.neb2.map(p32c), npPapU = NP.paper.map(p32c), npPenU = NP.penR.map(p32c);
        const npStarU = p32c(NP.star), npRimU = p32c(NP.rim), npAccU = p32c(NP.acc);
        const l0BaseQ = new Uint8Array(G * G), l0BaseU = new Uint32Array(G * G);
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const i = y * G + x, nv = NEB_V[i], nc = NEB_C[i], bayer = BAY16[(y & 3) * 4 + (x & 3)];
          const q = Math.max(0, Math.min(6, Math.floor(nv * 6.35 + (bayer - 0.5) * 0.52)));
          l0BaseQ[i] = q;
          l0BaseU[i] = (q >= 1 && q <= 3 && nc > 0.62) ? npNeb2U[q - 1] : npVoidU[q];
        }
        const l0StaticOut = new Uint32Array(G * G);
        for (let y = 0; y < G; y++) {
          const yRow = y * G, bRow = (y & 3) * 4, yMod14 = (y % 14 === 0);
          for (let x = 0; x < G; x++) {
            const i = yRow + x, l = BG_LUMA[i], sem = SEM[i];
            const lL = x > 0 ? BG_LUMA[i - 1] : l, lU = y > 0 ? BG_LUMA[i - G] : l;
            const edge = (l > lL ? l - lL : lL - l) + (l > lU ? l - lU : lU - l);
            if (sem === 2) {
              if (pre[i] > 0) l0StaticOut[i] = ((x + y) % 5 === 0) ? npRimU : npStarU;
              else if (PEDGE[i]) l0StaticOut[i] = ((x + y) & 1) ? npStarU : npRimU;
              else if ((yMod14 && (x % 14 === 0)) || edge > 54) l0StaticOut[i] = npNeb2U[2];
              else {
                const pv = NEB_V[i] * 0.62 + l * (0.22 / 255) + (BAY16[bRow + (x & 3)] - 0.5) * 0.22;
                l0StaticOut[i] = pv > 0.64 ? npPapU[2] : pv > 0.36 ? npPapU[1] : npPapU[0];
              }
            } else if (SEMEDGE[i]) {
              l0StaticOut[i] = npRimU;
            } else if ((sem === 3 || sem === 4) && edge > 34) {
              l0StaticOut[i] = edge > 62 ? npStarU : npAccU;
            } else if (sem === 0 && edge > 84) {
              l0StaticOut[i] = edge > 112 ? npStarU : npAccU;
            } else if (sem === 5 && l > 130 && ((x + y) & 1) === 0) {
              const q2 = l0BaseQ[i] + 2;
              l0StaticOut[i] = npVoidU[q2 > 6 ? 6 : q2];
            } else {
              l0StaticOut[i] = l0BaseU[i];
            }
          }
        }
        return (t) => {
          syncPenLuma();
          const D = legD; U32 = legU32;
          U32.set(l0StaticOut);
          if (everPlayed) {
            for (let k = 0; k < paperIdx.length; k++) {
              const i = paperIdx[k];
              if (cov[i] > 0.05) { const y = (i / G) | 0, x = i - y * G; U32[i] = ((x + y) % 5 === 0) ? npRimU : npStarU; }
            }
          }
          const pyOff = mode ? 2 : 0;
          const ca = Math.cos(pen.ang), sa = Math.sin(pen.ang), tot = total();
          const oxP = pen.x - ca * tot / 2, oyP = pen.y - sa * tot / 2;
          // 2. Twinkling stars & bespoke sky phenomena
          if (SKY2 === 'Constellation Web') {
            for (let i = 0; i + 1 < constPts.length; i++) {
              const a = constPts[i], b = constPts[i + 1];
              if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 56) drawLineD(D, a[0], a[1], b[0], b[1], NP.neb2[2], 4);
            }
            for (const [sx, sy] of constPts) {
              setPx(D, sx, sy, NP.star);
              setPx(D, sx - 1, sy, NP.rim); setPx(D, sx + 1, sy, NP.rim); setPx(D, sx, sy - 1, NP.rim); setPx(D, sx, sy + 1, NP.rim);
            }
          }
          for (let i = 0; i < stars.length; i++) {
            const st = stars[i];
            if (SEM[st[1] * G + st[0]] === 2 && st[4] < 2) continue;
            const tw = 0.5 + 0.5 * Math.sin(t * 2.2 * st[3] + st[2]);
            if (st[4] === 0 && tw < 0.32) continue;
            const sc2 = st[5] ? NP.acc : (tw > 0.7 ? NP.star : NP.rim);
            setPx(D, st[0], st[1], sc2);
            if (st[4] === 2) {
              const arm = tw > 0.65 ? 2 : 1;
              for (let a = 1; a <= arm; a++) {
                const ac = a === 1 ? NP.rim : NP.neb2[2];
                setPx(D, st[0] - a, st[1], ac); setPx(D, st[0] + a, st[1], ac);
                setPx(D, st[0], st[1] - a, ac); setPx(D, st[0], st[1] + a, ac);
              }
            }
          }
          if (SKY2 === 'Comet Tail') {
            const tailLen = 28;
            for (let k2 = 0; k2 < tailLen; k2++) {
              const tx = Math.round(cometX - cometDx * k2), ty = Math.round(cometY - cometDy * k2);
              const w2 = Math.floor(k2 / 7);
              for (let o = -w2; o <= w2; o++) {
                if (k2 > 8 && ((tx + ty + o) & 1) === 1) continue;
                const cc = k2 < 4 ? NP.star : k2 < 12 ? NP.rim : NP.acc;
                addPx(D, tx, ty + o, cc, Math.max(0.18, 0.9 - k2 / tailLen));
              }
            }
            setPx(D, cometX, cometY, NP.star);
            setPx(D, cometX + 1, cometY, NP.star); setPx(D, cometX, cometY + 1, NP.star);
          } else if (SKY2 === 'Meteor Shower') {
            for (const m of meteors) {
              const ph = (t * 0.55 * m[3] + m[2]) % 1;
              const mx = m[0] + ph * 26 - 13, my = m[1] + ph * 16 - 8;
              for (let k2 = 0; k2 < 9; k2++) {
                const c2 = k2 < 2 ? NP.star : k2 < 5 ? NP.rim : NP.acc;
                addPx(D, Math.round(mx - k2 * 0.9), Math.round(my - k2 * 0.55), c2, 1 - k2 / 10);
              }
            }
          }
          // 3. Ringed Gas Giant (far rings -> sphere -> near rings)
          drawRingHalf(D, false, t);
          drawPlanet(D, t);
          drawRingHalf(D, true, t);
          // 4. Hero Astral Pencil on top (never hidden behind planet!) with starlight rim-glow & comet tip
          const sheenPos = ((t * 24) % (tot + 28)) - 14;
          const [tipX, tipY] = tipPos();
          const pyStart0 = Math.max(0, pmBox[1] - pyOff), pyEnd0 = Math.min(G - 1, pmBox[3] - pyOff);
          const pxStart0 = pmBox[0], pxEnd0 = pmBox[2];
          for (let y = pyStart0; y <= pyEnd0; y++) {
            const yPM = y + pyOff;
            const pmRow = yPM * G, row = y * G, bRow = (y & 3) * 4;
            for (let x = pxStart0; x <= pxEnd0; x++) {
              const pm = PM[pmRow + x];
              if (!pm) continue;
              const i = row + x, l = PEN_LUMA[pmRow + x], bayer = BAY16[bRow + (x & 3)];
              const dxP = x - oxP, dyP = y - oyP;
              const sAlong = dxP * ca + dyP * sa;
              const rAcross = -dxP * sa + dyP * ca;
              if (pm === 2) {
                const toPl = (x - pen.x) * (plX - pen.x) + (y - pen.y) * (plY - pen.y);
                const nearTip = sAlong > tot - 10;
                U32[i] = nearTip ? npStarU : toPl > 0 ? npRimU : npVoidU[1];
              } else {
                const nearTip = sAlong > tot - 9;
                const nearFer = pen.E > 0 && sAlong >= pen.E && sAlong <= (pen.E + F);
                const nearSheen = Math.abs(sAlong - sheenPos) < 3.4;
                let col;
                if (nearTip) {
                  col = sAlong > tot - 4 ? npStarU : npRimU;
                } else if (nearFer) {
                  col = (Math.floor(sAlong) & 1) === 0 ? npStarU : npAccU;
                } else if (nearSheen && l > 80) {
                  col = npStarU;
                } else {
                  const swirl = 0.5 + 0.5 * Math.sin(sAlong * 0.22 + rAcross * 0.55 + swPh1);
                  const v = l * (0.72 / 255) + swirl * 0.34 + (bayer - 0.5) * 0.22;
                  const q = Math.max(0, Math.min(4, Math.floor(v * 4.5)));
                  col = npPenU[q];
                  if (Math.abs(rAcross) < 1.2 && hs(Math.floor(sAlong * 1.5), Math.floor(rAcross + 9)) > 0.86) col = npStarU;
                }
                U32[i] = col;
              }
            }
          }
          // Glowing comet-star flare at the sharpened tip + orbiting stardust motes
          const tipPulse = 2 + (Math.sin(t * 3.4) > 0.3 ? 1 : 0);
          for (let d2 = -tipPulse; d2 <= tipPulse; d2++) {
            addPx(D, Math.round(tipX) + d2, Math.round(tipY), d2 === 0 ? NP.star : NP.rim, 0.75);
            addPx(D, Math.round(tipX), Math.round(tipY) + d2, d2 === 0 ? NP.star : NP.rim, 0.75);
          }
          for (let i = 0; i < 12; i++) {
            const p = parts[i];
            const tw = Math.sin(t * 2.3 * p[3] + p[2]);
            if (tw < 0.25) continue;
            const px2 = Math.round((p[0] + Math.cos(t * 0.5 * p[3] + p[2]) * 5 + G) % (G - 8) + 4);
            const py2 = Math.round((p[1] - t * 2.0 * p[3] + G * 8) % (G - 8) + 4);
            setPx(D, px2, py2, tw > 0.72 ? NP.star : p[4] === 0 ? NP.acc : NP.rim);
          }
          for (const pl of legPulses) {
            const k2 = (t - pl.t) / 0.55; if (k2 < 0 || k2 > 1) continue;
            drawRingD(D, pl.x, pl.y, 2 + k2 * 11, k2 < 0.45 ? NP.star : NP.rim, 0.28);
            drawRingD(D, pl.x, pl.y, 1 + k2 * 6, NP.acc, 0.55);
          }
          A.putImageData(legImg, 0, 0);
        };
      }

      if (leg.id === 1) {
        // ---- Legendary 2: Quicksilver Stub (Metal — Liquid Mercury Stylus) ----
        const ALLOYS = {
          'Mirror Quicksilver': {
            obs:  [[9, 12, 20], [16, 21, 34], [28, 36, 54], [48, 60, 84]],
            slab: [[12, 16, 28], [20, 26, 42], [32, 42, 64], [52, 66, 94]],
            chr:  [[24, 32, 48], [66, 80, 104], [126, 144, 170], [192, 208, 228], [234, 244, 255], [252, 254, 255]],
            acc:  [132, 208, 255], acc2: [184, 228, 255], dark: [7, 10, 18],
          },
          'Titanium Cobalt': {
            obs:  [[7, 11, 24], [13, 22, 44], [24, 38, 74], [42, 66, 116]],
            slab: [[10, 16, 34], [18, 29, 58], [30, 48, 88], [50, 78, 128]],
            chr:  [[22, 34, 62], [58, 86, 134], [112, 152, 202], [176, 212, 242], [226, 244, 255], [250, 254, 255]],
            acc:  [84, 196, 255], acc2: [148, 224, 255], dark: [6, 9, 20],
          },
          'Bismuth Chrome': {
            obs:  [[12, 10, 24], [22, 18, 42], [38, 32, 68], [62, 54, 102]],
            slab: [[15, 13, 30], [26, 22, 50], [42, 38, 78], [66, 62, 112]],
            chr:  [[34, 30, 58], [84, 78, 116], [142, 146, 178], [202, 208, 228], [238, 240, 252], [254, 250, 255]],
            acc:  [198, 126, 255], acc2: [96, 226, 214], dark: [9, 8, 20],
          },
          'Tungsten Gold': {
            obs:  [[13, 12, 19], [24, 22, 32], [42, 39, 52], [68, 63, 80]],
            slab: [[16, 15, 24], [28, 26, 40], [46, 44, 62], [72, 68, 90]],
            chr:  [[34, 32, 44], [84, 82, 94], [146, 144, 154], [204, 202, 210], [240, 238, 242], [255, 252, 246]],
            acc:  [246, 198, 102], acc2: [255, 228, 156], dark: [10, 9, 15],
          },
        };
        const M2 = ALLOYS[legCfg.alloy], FLW = legCfg.flow, FIN = legCfg.finish;
        // Precompute metallic surface texture (brushed striations / machined hex-plate / concentric ripple field)
        const SURF = new Int8Array(G * G);
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const i = y * G + x;
          if (FIN === 'Brushed Obsidian') {
            const br = hs(Math.floor(x / 6), y * 3 + 7);
            const strip = Math.abs((x * 0.62 + y * 0.78) - 72) < 16 ? 1 : 0;
            SURF[i] = strip + (br > 0.84 ? 1 : br < 0.14 ? -1 : 0);
          } else if (FIN === 'Machined Hex-Plate') {
            const hx2 = ((x + (Math.floor(y / 6) & 1) * 5) % 10 + 10) % 10, hy2 = y % 6;
            SURF[i] = (hy2 === 0 || hx2 === 0) ? 2 : (hy2 === 1 && hx2 < 5) ? 1 : 0;
          } else {
            const d = Math.hypot(x - CX, y - CY);
            SURF[i] = Math.sin(d * 0.52) > 0.72 ? 2 : Math.sin(d * 0.52) < -0.78 ? -1 : 0;
          }
        }
        // Pre-seeded mercury droplet offsets relative to tip & pencil body
        const drops = [];
        for (let i = 0; i < 9; i++) {
          const angD = LR2.range(0, 6.283), distD = LR2.range(6, 26), radD = i < 2 ? LR2.range(3.6, 4.8) : i < 5 ? LR2.range(2.3, 3.4) : LR2.range(1.4, 2.2);
          drops.push([Math.cos(angD) * distD, Math.sin(angD) * distD, radD, LR2.range(0, 6.283)]);
        }
        const ribSign = LR2.pick([-1, 1]);
        const m2ObsU = M2.obs.map(p32c), m2SlabU = M2.slab.map(p32c), m2ChrU = M2.chr.map(p32c);
        const m2AccU = p32c(M2.acc), m2Acc2U = p32c(M2.acc2), m2DarkU = p32c(M2.dark);
        const ripSinTab = FIN === 'Ripple Pool' ? new Uint8Array(200) : null;
        const m2SinX = new Float32Array(G), m2CosX = new Float32Array(G);
        for (let x = 0; x < G; x++) { m2SinX[x] = Math.sin(x * 0.28); m2CosX[x] = Math.cos(x * 0.28); }
        const drawMercuryDrop = (D, cx, cy, r, ph, t) => {
          const ri = Math.ceil(r) + 2, rcx = Math.round(cx), rcy = Math.round(cy);
          const sh = 0.5 + 0.5 * Math.sin(t * 2.4 + ph);
          const rOut2 = (r + 0.35) * (r + 0.35), rSh2 = (r + 0.25) * (r + 0.25), rRim2 = Math.max(0, r - 0.75) * Math.max(0, r - 0.75), invR = 1 / r;
          const bellyCol = sh > 0.6 ? m2Acc2U : m2AccU;
          for (let dy = -ri; dy <= ri; dy++) {
            const y = rcy + dy; if (y < 0 || y >= G) continue;
            const dy2 = dy * dy, dsy2 = (dy - 1.2) * (dy - 1.2), ny = dy * invR, row = y * G;
            for (let dx = -ri; dx <= ri; dx++) {
              const x = rcx + dx; if (x < 0 || x >= G) continue;
              const d2 = dx * dx + dy2;
              if (d2 > rOut2) {
                if ((dx - 1) * (dx - 1) + dsy2 <= rSh2) U32[row + x] = m2DarkU;
                continue;
              }
              if (d2 > rRim2) {
                U32[row + x] = (dx + dy < 0) ? m2ChrU[2] : m2DarkU;
              } else {
                const nx = dx * invR, hdx = nx + 0.34, hdy = ny + 0.34;
                if (hdx * hdx + hdy * hdy < 0.1296) U32[row + x] = m2ChrU[5];
                else if (ny > -0.14 && ny < 0.22) U32[row + x] = m2ObsU[1];
                else if (ny >= 0.22 && ny < 0.62 && nx > -0.3) U32[row + x] = bellyCol;
                else if (ny < -0.14) U32[row + x] = m2ChrU[4];
                else U32[row + x] = m2ChrU[2];
              }
            }
          }
        };
        const isRip = FIN === 'Ripple Pool', isHex = FIN === 'Machined Hex-Plate';
        const l1StaticOut = new Uint32Array(G * G);
        const ripPaperArr = [];
        for (let y = 0; y < G; y++) {
          const yRow = y * G, bRow = (y & 3) * 4;
          for (let x = 0; x < G; x++) {
            const i = yRow + x, l = BG_LUMA[i], sem = SEM[i], bayer = BAY16[bRow + (x & 3)];
            const lL = x > 0 ? BG_LUMA[i - 1] : l, lU = y > 0 ? BG_LUMA[i - G] : l;
            let col;
            if (sem === 2) {
              const isInk = pre[i] > 0;
              const inkTL = x > 0 && y > 0 && pre[i - G - 1] > 0;
              if (isInk) col = !inkTL ? m2ChrU[5] : m2ChrU[3];
              else if (inkTL) col = m2DarkU;
              else if (PEDGE[i]) {
                const topL = (x > 0 && SEM[i - 1] !== 2) || (y > 0 && SEM[i - G] !== 2);
                col = topL ? (((x + y) % 5 === 0) ? m2ChrU[5] : m2ChrU[4]) : m2ChrU[1];
              } else if (l - lU > 42 || l - lL > 42) {
                col = m2SlabU[3];
              } else {
                if (isRip) ripPaperArr.push(i);
                const sv = SURF[i];
                const v = l * (0.5 / 255) + sv * 0.16 + (bayer - 0.5) * 0.2;
                const q = Math.max(0, Math.min(3, Math.floor(v * 2.9)));
                col = m2SlabU[q];
              }
            } else {
              const eLim = sem === 0 ? 72 : 34;
              if (SEMEDGE[i] || (l > 82 && ((l - lU > eLim) || (l - lL > eLim)))) {
                col = (l > 145 || SEMEDGE[i]) ? m2ChrU[4] : m2AccU;
              } else if ((lU - l > eLim + 4) || (lL - l > eLim + 4)) {
                col = m2DarkU;
              } else if (sem === 5 && l > 120) {
                const q = Math.max(2, Math.min(5, Math.floor(l * (5.2 / 255) + (bayer - 0.5) * 0.35)));
                col = m2ChrU[q];
              } else {
                const sv = SURF[i];
                const v = l * (0.65 / 255) + sv * 0.16 + (bayer - 0.5) * 0.22;
                const q = Math.max(0, Math.min(3, Math.floor(v * 3.4)));
                col = (isHex && sv === 2 && q >= 1) ? m2ChrU[1] : m2ObsU[q];
              }
            }
            l1StaticOut[i] = col;
          }
        }
        const ripPaperIdx = isRip ? new Int32Array(ripPaperArr) : null;
        const m2InkSinY = new Float32Array(G), m2InkCosY = new Float32Array(G);
        return (t) => {
          const D = legD; U32 = legU32;
          U32.set(l1StaticOut);
          const pyOff = mode ? 2 : 0;
          const ca = Math.cos(pen.ang), sa = Math.sin(pen.ang), tot = total();
          const oxP = pen.x - ca * tot / 2, oyP = pen.y - sa * tot / 2;
          const sheenPos = ((t * 28) % (tot + 34)) - 17;
          const t32 = t * 3.2;
          for (let y = 0; y < G; y++) { m2InkSinY[y] = Math.sin(y * 0.22 - t32); m2InkCosY[y] = Math.cos(y * 0.22 - t32); }
          if (isRip) {
            const ripShift = t * 2.4;
            for (let d = 0; d < 200; d++) ripSinTab[d] = Math.sin(d * 0.45 - ripShift) > 0.78 ? 1 : 0;
            for (let k = 0; k < ripPaperIdx.length; k++) {
              const i = ripPaperIdx[k], y = (i / G) | 0, x = i - y * G;
              const dx = x - pen.x, dy = y - pen.y;
              const sv = ripSinTab[Math.round(Math.sqrt(dx * dx + dy * dy))];
              const v = BG_LUMA[i] * (0.5 / 255) + sv * 0.16 + (BAY16[(y & 3) * 4 + (x & 3)] - 0.5) * 0.2;
              const q = Math.max(0, Math.min(3, Math.floor(v * 2.9)));
              U32[i] = m2SlabU[q];
            }
          }
          // Update shimmering molten-mercury ink pixels (pre-drawn + any user-drawn cov)
          for (let k = 0; k < preInkIdx.length; k++) {
            const i = preInkIdx[k], y = (i / G) | 0, x = i - y * G;
            if (x > 0 && y > 0 && (pre[i - G - 1] > 0 || cov[i - G - 1] > 0.05)) {
              const gl = m2SinX[x] * m2InkCosY[y] + m2CosX[x] * m2InkSinY[y];
              U32[i] = gl > 0.72 ? m2ChrU[5] : gl > 0.1 ? m2ChrU[4] : gl > -0.5 ? m2ChrU[3] : m2AccU;
            } else {
              U32[i] = m2ChrU[5];
            }
          }
          if (everPlayed) {
            for (let k = 0; k < paperIdx.length; k++) {
              const i = paperIdx[k], y = (i / G) | 0, x = i - y * G;
              const isInk = cov[i] > 0.05, inkTL = x > 0 && y > 0 && (pre[i - G - 1] > 0 || cov[i - G - 1] > 0.05);
              if (isInk) {
                if (!inkTL) U32[i] = m2ChrU[5];
                else {
                  const gl = m2SinX[x] * m2InkCosY[y] + m2CosX[x] * m2InkSinY[y];
                  U32[i] = gl > 0.72 ? m2ChrU[5] : gl > 0.1 ? m2ChrU[4] : gl > -0.5 ? m2ChrU[3] : m2AccU;
                }
              } else if (inkTL && pre[i] === 0) U32[i] = m2DarkU;
            }
          }
          // 2. Shimmering liquid-mercury trails & pools around the stylus (curling cleanly inside frame)
          const [tipX, tipY] = tipPos();
          const inX = G * 0.5 - tipX, inY = G * 0.5 - tipY, inL = Math.hypot(inX, inY) || 1;
          const dirX = tipX < 26 || tipX > G - 26 || tipY < 26 || tipY > G - 26 ? (ca * 0.35 + (inX / inL) * 0.65) : ca;
          const dirY = tipX < 26 || tipX > G - 26 || tipY < 26 || tipY > G - 26 ? (sa * 0.35 + (inY / inL) * 0.65) : sa;
          const dirL = Math.hypot(dirX, dirY) || 1, ux = dirX / dirL, uy = dirY / dirL;
          if (FLW === 'Beaded Droplets') {
            for (let i = 0; i < drops.length; i++) {
              const dr = drops[i];
              const baseX = tipX * 0.65 + pen.x * 0.35, baseY = tipY * 0.65 + pen.y * 0.35;
              const dx = Math.max(8, Math.min(G - 9, baseX + dr[0] * 1.05));
              const dy = Math.max(8, Math.min(G - 9, baseY + dr[1] * 1.05));
              drawMercuryDrop(D, dx, dy, dr[2] * 1.15, dr[3], t);
            }
          } else if (FLW === 'Molten Ribbon') {
            // Flowing molten chrome ribbon snaking cleanly across the obsidian slab from the tip
            const nx = -uy * ribSign, ny = ux * ribSign;
            for (let k2 = 0; k2 <= 44; k2++) {
              const u = k2 / 44;
              const rx = tipX + ux * (2 + k2 * 0.72) + nx * Math.sin(u * 5.6 + 0.4) * (6 + u * 7);
              const ry = tipY + uy * (2 + k2 * 0.72) + ny * Math.sin(u * 5.6 + 0.4) * (6 + u * 7);
              const r = (1 - u * 0.55) * 3.5 + 0.6 * Math.sin(u * 12 - t * 2.6);
              if (k2 % 2 === 0) drawMercuryDrop(D, Math.max(6, Math.min(G - 7, rx)), Math.max(6, Math.min(G - 7, ry)), Math.max(1.4, r), k2 * 0.4, t);
            }
            for (let i = 0; i < 4; i++) {
              const dr = drops[i];
              drawMercuryDrop(D, Math.max(8, Math.min(G - 9, pen.x + dr[0] * 0.9)), Math.max(8, Math.min(G - 9, pen.y + dr[1] * 0.9)), dr[2] * 0.88, dr[3], t);
            }
          } else {
            // Splatter Arc: kinetic arc of mercury droplets + gleaming ripple ring around tip
            drawRingD(D, tipX, tipY, 8 + Math.sin(t * 2.2) * 0.8, M2.chr[4], 0.22);
            drawRingD(D, tipX, tipY, 12, M2.acc, 0.36);
            const baseAng = Math.atan2(uy, ux);
            for (let i = 0; i < 9; i++) {
              const a = baseAng - 1.2 + i * 0.3;
              const dist = 9 + (i % 3) * 7 + ((i * 5) % 5);
              const sx = Math.max(7, Math.min(G - 8, tipX + Math.cos(a) * dist));
              const sy = Math.max(7, Math.min(G - 8, tipY + Math.sin(a) * dist));
              drawMercuryDrop(D, sx, sy, i % 3 === 0 ? 3.8 : 2.3, i, t);
            }
          }
          // 3. Hero Liquid Mercury Stylus: mirror-silver chrome cylinder + obsidian horizon reflection + molten sheen
          const pyStart1 = Math.max(0, pmBox[1] - pyOff), pyEnd1 = Math.min(G - 1, pmBox[3] - pyOff);
          const pxStart1 = pmBox[0], pxEnd1 = pmBox[2], invHalfH = 1 / Math.max(3.5, H * 0.5);
          for (let y = pyStart1; y <= pyEnd1; y++) {
            const yPM = y + pyOff, pmRow = yPM * G, row = y * G;
            for (let x = pxStart1; x <= pxEnd1; x++) {
              const pm = PM[pmRow + x];
              if (!pm) continue;
              const dxP = x - oxP, dyP = y - oyP;
              const sAlong = dxP * ca + dyP * sa;
              const rAcross = -dxP * sa + dyP * ca;
              const rn = Math.max(-1, Math.min(1, rAcross * invHalfH));
              if (pm === 2) {
                U32[row + x] = rn < -0.15 ? m2ChrU[4] : rn > 0.6 ? m2AccU : m2DarkU;
              } else {
                const nearTip = sAlong > tot - 12;
                const nearFer = pen.E > 0 && sAlong >= pen.E && sAlong <= (pen.E + F);
                const wave = Math.sin(sAlong * 0.28 - t * 3.4) * 0.14;
                const nearSheen = Math.abs(sAlong - sheenPos) < 4.2;
                const rnW = rn + wave * (nearSheen ? 1.8 : 0.45);
                let col;
                if (nearFer) {
                  const rib = Math.floor(sAlong) % 2 === 0;
                  col = rib ? (rnW < 0 ? m2ChrU[5] : m2AccU) : m2ObsU[1];
                } else if (nearTip) {
                  col = sAlong > tot - 4 ? m2ChrU[5] : rnW < -0.05 ? m2ChrU[4] : rnW < 0.22 ? m2ObsU[1] : m2ChrU[3];
                } else if (nearSheen && rnW > -0.65 && rnW < 0.45) {
                  col = rnW < 0.05 ? m2ChrU[5] : m2Acc2U;
                } else {
                  if (rnW < -0.58) col = m2ChrU[3];
                  else if (rnW < -0.22) col = m2ChrU[5];
                  else if (rnW < -0.08) col = m2ChrU[3];
                  else if (rnW < 0.16) col = m2DarkU;
                  else if (rnW < 0.34) col = m2ObsU[2];
                  else if (rnW < 0.58) col = ((x + y) & 3) === 0 ? m2AccU : m2ChrU[3];
                  else if (rnW < 0.78) col = m2ChrU[4];
                  else col = m2ChrU[1];
                }
                U32[row + x] = col;
              }
            }
          }
          // Glistening liquid mercury bead right at the sharpened tip
          drawMercuryDrop(D, tipX + ca * 1.2, tipY + sa * 1.2, 2.3, 0.7, t);
          // Crisp minimalist machined metallic corner brackets
          for (const [cx0, cy0, sx, sy] of [[3, 3, 1, 1], [G - 4, 3, -1, 1], [3, G - 4, 1, -1], [G - 4, G - 4, -1, -1]]) {
            for (let k2 = 0; k2 < 5; k2++) {
              setPx(D, cx0 + k2 * sx, cy0, k2 < 2 ? M2.chr[5] : M2.chr[3]);
              setPx(D, cx0, cy0 + k2 * sy, k2 < 2 ? M2.chr[5] : M2.chr[3]);
            }
          }
          // Floating specular chrome micro-sparks
          for (let i = 0; i < 10; i++) {
            const p = parts[i];
            const tw = Math.sin(t * 2.6 * p[3] + p[2]);
            if (tw < 0.58) continue;
            const px2 = Math.round((p[0] + Math.sin(t * 0.4 + p[2]) * 4 + G) % (G - 12) + 6);
            const py2 = Math.round((p[1] + Math.cos(t * 0.35 + p[2]) * 4 + G) % (G - 12) + 6);
            setPx(D, px2, py2, M2.chr[5]);
            if (tw > 0.84) { setPx(D, px2 - 1, py2, M2.acc); setPx(D, px2 + 1, py2, M2.acc); setPx(D, px2, py2 - 1, M2.acc); setPx(D, px2, py2 + 1, M2.acc); }
          }
          // Interactive liquid-mercury ripple waves on tap
          for (const pl of legPulses) {
            const k2 = (t - pl.t) / 0.52; if (k2 < 0 || k2 > 1) continue;
            drawRingD(D, pl.x, pl.y, 2 + k2 * 10, M2.chr[5], 0.25);
            drawRingD(D, pl.x, pl.y, 3 + k2 * 10, M2.dark, 0.25);
            drawRingD(D, pl.x, pl.y, 1 + k2 * 6, M2.acc, 0.4);
          }
          A.putImageData(legImg, 0, 0);
        };
      }

      // ---- Legendary 3: Holodeck Stylus (Futuristic — Volumetric Hologram Deck) ----
      const SPECS = {
        'Cyan & Gold': {
          bay: [[6, 12, 26], [10, 22, 44], [16, 36, 68], [26, 56, 98]],
          pri: [[14, 72, 108], [28, 136, 178], [54, 210, 238], [148, 244, 255], [234, 254, 255]],
          sec: [[116, 74, 18], [186, 124, 28], [244, 184, 52], [255, 228, 124], [255, 248, 206]],
          ch:  [[10, 15, 28], [22, 32, 52], [44, 60, 88], [86, 110, 142]],
        },
        'Gold & Aqua': {
          bay: [[10, 12, 26], [19, 21, 44], [34, 34, 68], [54, 52, 96]],
          pri: [[112, 68, 18], [184, 118, 28], [244, 178, 48], [255, 224, 118], [255, 248, 204]],
          sec: [[16, 78, 110], [34, 148, 188], [68, 222, 248], [168, 246, 255], [236, 254, 255]],
          ch:  [[14, 15, 28], [28, 30, 50], [54, 56, 82], [98, 102, 132]],
        },
        'Plasma Ice': {
          bay: [[6, 10, 24], [12, 20, 44], [20, 36, 74], [36, 60, 112]],
          pri: [[24, 80, 132], [52, 152, 212], [102, 222, 255], [186, 246, 255], [242, 254, 255]],
          sec: [[128, 52, 24], [198, 92, 38], [252, 148, 66], [255, 208, 128], [255, 242, 202]],
          ch:  [[10, 14, 28], [20, 28, 52], [42, 56, 90], [82, 104, 144]],
        },
        'Solar Prism': {
          bay: [[6, 15, 24], [11, 28, 42], [18, 46, 66], [30, 72, 98]],
          pri: [[14, 88, 96], [26, 158, 162], [56, 228, 214], [156, 250, 238], [236, 255, 252]],
          sec: [[122, 84, 16], [194, 142, 28], [250, 206, 56], [255, 238, 136], [255, 252, 212]],
          ch:  [[10, 18, 28], [22, 36, 52], [44, 68, 90], [86, 118, 142]],
        },
      };
      const HP = SPECS[legCfg.spec], PRJ = legCfg.proj, DCK = legCfg.deck;
      const baseTop = G - 10;
      const emitC = DCK === 'Twin Lens Array' ? [34, G - 35] : [Math.round(G / 2)];
      // Precompute holodeck 3D perspective floor grid + volumetric projection cone intensity
      const HGRID = new Uint8Array(G * G);
      const HCONE = new Float32Array(G * G);
      for (let y = 0; y < baseTop; y++) for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (y >= Math.max(0, yWall)) {
          const z = zOf(y), wx = (x + 0.5 - CXs) * z, wd = z * DEPTH;
          const wxR = (x + 1.5 - CXs) * z, wdD = zOf(y + 1) * DEPTH;
          if (Math.floor((wx + 400) / 16) !== Math.floor((wxR + 400) / 16) || Math.floor(wd / 16) !== Math.floor(wdD / 16)) HGRID[i] = 1;
        } else {
          if ((x % 14 === 6) || (y % 14 === 6)) HGRID[i] = 1;
        }
        // Upward volumetric projection fan from bottom emitter lens(es)
        let cone = 0;
        const hUp = (baseTop - y) / baseTop;
        for (const ex of emitC) {
          const halfW = (DCK === 'Twin Lens Array' ? 10 : 18) + hUp * (DCK === 'Twin Lens Array' ? 42 : 52);
          const dx = Math.abs(x - ex);
          if (dx < halfW) {
            const edgeF = 1 - dx / halfW;
            const ray = 0.65 + 0.35 * Math.sin((x - ex) / Math.max(10, halfW) * 14);
            cone = Math.max(cone, edgeF * (1 - hUp * 0.42) * ray);
          }
        }
        HCONE[i] = cone;
      }
      const hpBayU = HP.bay.map(p32c), hpPriU = HP.pri.map(p32c), hpSecU = HP.sec.map(p32c), hpChU = HP.ch.map(p32c);
      const yWallMax = Math.max(0, yWall);
      const l2StaticOut = new Uint32Array(G * G);
      for (let y = 0; y < baseTop; y++) {
        const yRow = y * G, bRow = (y & 3) * 4, scanDim = (y & 1) === 1, belowWall = y >= yWallMax;
        for (let x = 0; x < G; x++) {
          const i = yRow + x, l = BG_LUMA[i], sem = SEM[i], bayer = BAY16[bRow + (x & 3)];
          const lL = x > 0 ? BG_LUMA[i - 1] : l, lU = y > 0 ? BG_LUMA[i - G] : l;
          const edge = (l > lL ? l - lL : lL - l) + (l > lU ? l - lU : lU - l), cone = HCONE[i];
          let col;
          if (sem === 2) {
            if (pre[i] > 0) col = scanDim ? hpSecU[2] : hpSecU[3];
            else if (PEDGE[i]) col = ((x + y) % 4 === 0) ? hpSecU[3] : hpPriU[3];
            else if (edge > 34) col = hpPriU[2];
            else if (HGRID[i] && !scanDim) col = hpPriU[0];
            else {
              const baseQ = cone > bayer * 0.72 + 0.14 ? 2 : 1;
              col = scanDim ? hpBayU[baseQ - 1] : hpBayU[baseQ];
            }
          } else {
            if (SEMEDGE[i] || (sem !== 0 && edge > 34) || (sem === 0 && edge > 78)) {
              col = (SEMEDGE[i] || edge > 78) ? hpPriU[3] : hpPriU[1];
            } else if (HGRID[i] && (cone > 0.14 || belowWall)) {
              col = cone > 0.42 ? hpPriU[1] : hpPriU[0];
            } else if (cone > 0.52 && !scanDim && ((x + y) & 3) === 0) {
              col = hpPriU[0];
            } else {
              const cv = cone * 1.25 + l * (0.14 / 255);
              const q = Math.max(0, Math.min(3, Math.floor(cv * 3.1 + (bayer - 0.5) * 0.5)));
              col = scanDim && q > 0 ? hpBayU[q - 1] : hpBayU[q];
            }
          }
          l2StaticOut[i] = col;
        }
      }
      // Pre-bake static Sleek Futuristic Holo-Emitter Base Deck (y = baseTop .. G - 1)
      for (let y = baseTop; y < G; y++) {
        const dy = y - baseTop;
        for (let x = 0; x < G; x++) {
          let col = hpBayU[0];
          if (DCK === 'Central Emitter Pod') {
            const dx = Math.abs(x - G / 2), podW = 24 + dy * 1.4;
            if (dx <= podW) {
              col = dy === 0 ? hpChU[3] : dy === 1 ? hpChU[2] : dy > 6 ? hpChU[0] : hpChU[1];
              if (dx < 16 && dy >= 1 && dy <= 3) col = dy === 2 ? hpPriU[4] : hpPriU[3];
              else if (dx >= 17 && dx <= 19 && dy === 2) col = hpSecU[3];
              else if (Math.abs(dx - Math.floor(podW)) <= 1) col = hpChU[3];
            } else if (dy >= 4) {
              col = dy === 4 ? hpChU[2] : hpChU[0];
              if (dy === 6 && (x % 12 === 4)) col = hpPriU[2];
            }
          } else {
            const inset = Math.max(0, 6 - dy);
            if (x >= inset && x < G - inset) {
              col = dy === 0 ? hpChU[3] : dy === 1 ? hpChU[2] : dy > 7 ? hpChU[0] : hpChU[1];
              if (DCK === 'Twin Lens Array') {
                for (const ex of emitC) {
                  const dx = Math.abs(x - ex);
                  if (dx <= 9 && dy >= 1 && dy <= 3) col = dy === 2 ? hpPriU[4] : hpPriU[3];
                  else if (dx === 12 && dy === 2) col = hpSecU[3];
                }
              } else {
                if (x >= 20 && x < G - 20 && dy >= 1 && dy <= 3 && ((x - 20) % 10) < 7) {
                  col = dy === 2 ? hpPriU[4] : ((Math.floor((x - 20) / 10) & 1) ? hpSecU[3] : hpPriU[3]);
                }
                if (dy === 6 && x >= 14 && x < G - 14 && (x % 6 === 0)) col = hpSecU[2];
              }
            }
          }
          l2StaticOut[y * G + x] = col;
        }
      }
      return (t) => {
        syncPenLuma();
        const D = legD; U32 = legU32;
        U32.set(l2StaticOut);
        const pyOff = mode ? 2 : 0;
        const ca = Math.cos(pen.ang), sa = Math.sin(pen.ang), tot = total();
        const oxP = pen.x - ca * tot / 2, oyP = pen.y - sa * tot / 2;
        const scanY = Math.floor((G - 10 - (t * 26) % (G - 6) + G) % baseTop);
        const glitchY1 = Math.floor((t * 17) % (baseTop - 12)) + 6;
        const glitchY2 = Math.floor((t * 11 + 43) % (baseTop - 12)) + 6;
        if (everPlayed) {
          for (let k = 0; k < paperIdx.length; k++) {
            const i = paperIdx[k], y = (i / G) | 0;
            if (y < baseTop && cov[i] > 0.05) U32[i] = (y & 1) ? hpSecU[2] : hpSecU[3];
          }
        }
        // Apply 3-row scanY volumetric sweep band (exact match, 40x fewer pixels!)
        const sy0 = Math.max(0, scanY - 1), sy1 = Math.min(baseTop - 1, scanY + 1);
        for (let y = sy0; y <= sy1; y++) {
          const yRow = y * G;
          for (let x = 0; x < G; x++) {
            const i = yRow + x;
            const isInk = SEM[i] === 2 && (pre[i] > 0 || cov[i] > 0.05);
            if (isInk) U32[i] = hpSecU[4];
            else if (HCONE[i] > 0.18) addPx(D, x, y, HP.pri[2], 0.28);
          }
        }
        // 2. Volumetric projection cone edge rays & beams from bottom emitter(s) up toward floating hologram
        const [tipX, tipY] = tipPos(), [endX, endY] = endPos();
        for (const ex of emitC) {
          const hw0 = DCK === 'Twin Lens Array' ? 10 : 18;
          const hw1 = hw0 + (DCK === 'Twin Lens Array' ? 42 : 52);
          drawLineD(D, ex - hw0, baseTop - 1, Math.max(2, ex - hw1), 2, hpPriU[1], 3);
          drawLineD(D, ex + hw0, baseTop - 1, Math.min(G - 3, ex + hw1), 2, hpPriU[1], 3);
          drawLineD(D, ex - 6, baseTop - 1, endX, endY, hpPriU[1], 3);
          drawLineD(D, ex + 6, baseTop - 1, tipX, tipY, hpSecU[1], 3);
          drawLineD(D, ex, baseTop - 1, pen.x, pen.y, hpPriU[2], 4);
        }
        if (DCK === 'Central Emitter Pod') {
          const rOrb = Math.min(34, Math.max(18, total() * 0.42));
          for (let a = 0; a < 6.283; a += 0.12) {
            const ox = Math.round(pen.x + Math.cos(a + t * 0.6) * rOrb);
            const oy = Math.round(pen.y + Math.sin(a + t * 0.6) * rOrb * 0.42);
            if (oy < baseTop - 1) setPx(D, ox, oy, Math.sin(a * 3 + t * 2) > 0.3 ? hpSecU[2] : hpPriU[1]);
          }
        }
        // 3. 3D Volumetric depth-echo wireframe ghost(s) behind the hologram pencil (tight pmBox!)
        const ghosts = PRJ === 'Voxel Slices' ? [[0, -3, hpSecU[1]], [0, -6, hpPriU[1]]] : [[2, -3, hpSecU[1]]];
        for (const [gxO, gyO, gCol] of ghosts) {
          const gyStart = Math.max(0, pmBox[1] - pyOff + gyO), gyEnd = Math.min(baseTop - 1, pmBox[3] - pyOff + gyO);
          const gxStart = Math.max(0, pmBox[0] + gxO), gxEnd = Math.min(G - 1, pmBox[2] + gxO);
          for (let y = gyStart; y <= gyEnd; y++) {
            const yPM = y + pyOff - gyO;
            if (yPM < 0 || yPM >= G) continue;
            const pmRow = yPM * G, row = y * G;
            for (let x = gxStart; x <= gxEnd; x++) {
              const xPM = x - gxO;
              if (xPM < 0 || xPM >= G) continue;
              if (PM[pmRow + xPM] === 2 && ((x + y) & 1) === 0) U32[row + x] = gCol;
            }
          }
        }
        // 4. Hero Volumetric 3D Hologram Pencil with scanlines, internal core & flicker glitch (tight pmBox!)
        const pyStart2 = Math.max(0, pmBox[1] - pyOff), pyEnd2 = Math.min(baseTop - 1, pmBox[3] - pyOff);
        const pxStart2 = Math.max(0, pmBox[0] - 1), pxEnd2 = Math.min(G - 1, pmBox[2] + 1);
        for (let y = pyStart2; y <= pyEnd2; y++) {
          const glitchShift = (y === glitchY1) ? 1 : (y === glitchY2) ? -1 : 0;
          const yPM = y + pyOff;
          if (yPM < 0 || yPM >= G) continue;
          const pmRow = yPM * G, row = y * G, bRow = (y & 3) * 4;
          const scanBright = (y & 1) === 0;
          const onSweep = Math.abs(y - scanY) <= 2;
          for (let x = pxStart2; x <= pxEnd2; x++) {
            const xS = x - glitchShift;
            if (xS < 0 || xS >= G) continue;
            const pm = PM[pmRow + xS];
            if (!pm) continue;
            const l = PEN_LUMA[pmRow + xS], bayer = BAY16[bRow + (x & 3)];
            const dxP = xS - oxP, dyP = y - oyP;
            const sAlong = dxP * ca + dyP * sa;
            const rAcross = -dxP * sa + dyP * ca;
            if (pm === 2) {
              const nearTip = sAlong > tot - 10;
              U32[row + x] = onSweep ? hpPriU[4] : nearTip ? hpSecU[4] : scanBright ? hpPriU[3] : hpPriU[2];
            } else {
              const nearTip = sAlong > tot - 9;
              const nearFer = pen.E > 0 && sAlong >= pen.E && sAlong <= (pen.E + F);
              let col;
              if (nearTip) {
                col = sAlong > tot - 4 ? hpSecU[4] : hpSecU[3];
              } else if (nearFer) {
                col = (Math.floor(sAlong) & 1) === 0 ? hpSecU[3] : hpPriU[1];
              } else if (PRJ === 'Wireframe Core') {
                const isCore = Math.abs(rAcross) < 1.35;
                const isRib = ((Math.floor(sAlong) % 7) + 7) % 7 === 0;
                if (isCore) col = scanBright ? hpSecU[4] : hpSecU[2];
                else if (isRib) col = hpPriU[3];
                else if (!scanBright) col = hpBayU[2];
                else col = l > 140 ? hpPriU[2] : hpPriU[1];
              } else if (PRJ === 'Voxel Slices') {
                const slice = ((Math.floor(sAlong / 3) % 3) + 3) % 3;
                if (slice === 0 && scanBright) col = hpSecU[3];
                else if (!scanBright) col = hpPriU[0];
                else col = l > 125 ? hpPriU[3] : hpPriU[2];
              } else {
                const ridge = Math.abs(rAcross + H * 0.14) < 1.25;
                if (ridge) col = hpSecU[4];
                else {
                  const q = Math.max(0, Math.min(4, Math.floor(l * (3.6 / 255) + (scanBright ? 0.65 : -0.35) + (bayer - 0.5) * 0.3)));
                  col = hpPriU[q];
                }
              }
              U32[row + x] = onSweep ? (Math.abs(rAcross) < 1.5 ? hpSecU[4] : hpPriU[4]) : col;
            }
          }
        }
        // Tip holographic target lock-on reticle
        if (tipY < baseTop - 3) {
          drawRingD(D, tipX, tipY, 4.5 + Math.sin(t * 3) * 0.6, HP.sec[3], 0.45);
          setPx(D, Math.round(tipX), Math.round(tipY), HP.sec[4]);
        }
        // 5. Sleek Futuristic Holo-Emitter Base Deck (pre-baked in l2StaticOut; update animated Twin Lens bar only!)
        if (DCK === 'Twin Lens Array') {
          const y5 = baseTop + 5, row5 = y5 * G, t6 = t * 6;
          for (let x = Math.ceil(G / 2 - 6); x <= Math.floor(G / 2 + 6); x++) {
            U32[row5 + x] = (Math.floor(x + t6) % 3 === 0) ? hpSecU[3] : hpPriU[1];
          }
        }
        // Subtle upward-glowing lens flare right above emitter aperture(s)
        for (const ex of emitC) {
          const lw = DCK === 'Twin Lens Array' ? 9 : 16;
          for (let dx = -lw; dx <= lw; dx++) {
            addPx(D, ex + dx, baseTop - 1, HP.pri[3], 0.72 * (1 - Math.abs(dx) / (lw + 1)));
            addPx(D, ex + dx, baseTop - 2, HP.pri[2], 0.42 * (1 - Math.abs(dx) / (lw + 1)));
          }
        }
        // Side HUD telemetry scale bars or crisp corner holo-brackets
        if (DCK === 'Telemetry Grid') {
          for (let y = 10; y < baseTop - 8; y += 3) {
            const litBar = Math.abs(y - scanY) < 7;
            setPx(D, 2, y, litBar ? HP.sec[3] : HP.pri[1]); setPx(D, 3, y, litBar ? HP.sec[4] : HP.pri[2]);
            setPx(D, G - 3, y, litBar ? HP.sec[3] : HP.pri[1]); setPx(D, G - 4, y, litBar ? HP.sec[4] : HP.pri[2]);
          }
        } else {
          for (const [cx0, cy0, sx, sy] of [[3, 3, 1, 1], [G - 4, 3, -1, 1]]) {
            for (let k2 = 0; k2 < 6; k2++) {
              setPx(D, cx0 + k2 * sx, cy0, k2 < 2 ? HP.sec[3] : HP.pri[3]);
              setPx(D, cx0, cy0 + k2 * sy, k2 < 2 ? HP.sec[3] : HP.pri[3]);
            }
          }
        }
        // Rising volumetric holo-motes inside projection cone
        for (let i = 0; i < 14; i++) {
          const p = parts[i];
          const px2 = Math.round((p[0] + Math.sin(t * 0.6 + p[2]) * 3 + G) % (G - 12) + 6);
          const py2 = Math.round(((p[1] - t * 6.5 * p[3]) % (baseTop - 8) + (baseTop - 8)) % (baseTop - 8) + 4);
          if (HCONE[py2 * G + px2] < 0.12) continue;
          setPx(D, px2, py2, p[4] === 0 ? HP.sec[4] : HP.pri[4]);
        }
        // Interactive expanding holo-pulse rings
        for (const pl of legPulses) {
          const k2 = (t - pl.t) / 0.5; if (k2 < 0 || k2 > 1) continue;
          drawRingD(D, pl.x, pl.y, 2 + k2 * 10, HP.pri[4], 0.3);
          drawRingD(D, pl.x, pl.y, 1 + k2 * 6, HP.sec[3], 0.45);
        }
        A.putImageData(legImg, 0, 0);
        if (DCK === 'Telemetry Grid') {
          const lbl = 'HL-492';
          const bw2 = T.bytes.width(lbl) + 6;
          const qx = quietIdx & 1 ? G - bw2 - 6 : 6, qy = 5;
          A.fillStyle = rgb(HP.bay[0]); A.fillRect(qx, qy, bw2, 8);
          A.fillStyle = rgb(HP.pri[2]); A.fillRect(qx, qy, bw2, 1); A.fillRect(qx, qy + 7, bw2, 1);
          A.fillStyle = rgb(HP.sec[3]); T.bytes.draw(A, lbl, qx + 3, qy + 6);
        }
      };
    })();
    function frame(t) {
      const dt = Math.min(0.05, Math.max(0, t - lastT)); lastT = t;
      // rolling: across the pencil's axis, settling on a face (a round one rolls further)
      if (!mode && Math.abs(pen.vr) > 0.1) {
        pen.x += -Math.sin(pen.ang) * pen.vr * dt; pen.y += Math.cos(pen.ang) * pen.vr * dt; pen.phi += pen.vr * dt / (H / 2);
        pen.vr *= Math.exp(-(ROUND ? 1.2 : 3.4) * dt);
        if (KIND === 'Carpenter\'s Flat') pen.vr *= Math.exp(-6 * dt);
        const bx = pen.x, by = pen.y; keepIn();
        if (Math.abs(bx - pen.x) + Math.abs(by - pen.y) > 0.01) { pen.vr = -pen.vr * 0.5; snd(() => c.sound.hit('click', 0.2)); }
        const facet = KIND === 'Triangular' ? Math.PI * 2 / 3 : Math.PI / 3; const near = Math.round(pen.phi / facet) * facet;
        if (Math.floor(pen.phi / facet) !== Math.floor((pen.phi - pen.vr * dt / (H / 2)) / facet) && !ROUND) snd(() => c.sound.hit('click', 0.06 + Math.min(0.12, Math.abs(pen.vr) / 400)));
        if (Math.abs(pen.vr) < 6 && !ROUND) { pen.phi += (near - pen.phi) * Math.min(1, dt * 10); if (Math.abs(near - pen.phi) < 0.01) { pen.phi = near; pen.vr = 0; } }
      } else if (!mode && !ROUND) { const facet = KIND === 'Triangular' ? Math.PI * 2 / 3 : Math.PI / 3; pen.phi = Math.round(pen.phi / facet) * facet; }
      // a new pencil rolling in after the old one is used up
      if (t - newT < 1.2 && t >= newT) { const k = (t - newT) / 1.2, e = 1 - (1 - k) ** 3; pen.x = pen.rollFrom[0] + (pen.rollTo[0] - pen.rollFrom[0]) * e; pen.y = pen.rollFrom[1] + (pen.rollTo[1] - pen.rollFrom[1]) * e; pen.phi = pen.rollFrom[2] * (1 - e); }
      if (leg) {
        renderPencil();
        renderLegendary(t);
      } else {
        A.drawImage(bg, 0, 0);
        A.drawImage(drawn, 0, 0);
        drawBits(t);
        for (const sb of stubs) { A.globalAlpha = 0.22; A.drawImage(sb.sh, sb.x + 1, sb.y + 2); A.globalAlpha = 1; A.drawImage(sb.cv, sb.x, sb.y); }
        creatures(t, dt);
        // its shadow on the paper, cast away from the lamp, then the pencil
        renderPencil();
        const sl = mode ? 4 : 1, sx = Math.round(-Math.sign(LPX - G / 2 || 1) * (sl + 0.5)), sy = Math.round(sl * 1.4 + 0.5);
        A.globalAlpha = mode ? 0.16 : 0.22; A.drawImage(shadowOf(), sx, sy); A.globalAlpha = 1;
        A.drawImage(pcv, 0, mode ? -2 : 0);
        // a glint that runs along the lacquer now and then
        const gp = ((t * 0.22) % 1.6); if (gp < 1 && !mode) { const tot = total(), s = pen.E + F + gp * pen.len, ca = Math.cos(pen.ang), sa = Math.sin(pen.ang); const ox = pen.x - ca * tot / 2, oy = pen.y - sa * tot / 2; const lam = lightAcross(); const r = -lam * H * 0.3; const gx = Math.round(ox + ca * s - sa * r), gy = Math.round(oy + sa * s + ca * r); if (PM[gy * G + gx] === 1) { A.fillStyle = 'rgba(255,255,250,0.85)'; A.fillRect(gx, gy, 1, 1); const nx = Math.round(gx + ca), ny = Math.round(gy + sa); if (PM[ny * G + nx] === 1) { A.fillStyle = 'rgba(255,255,250,0.45)'; A.fillRect(nx, ny, 1, 1); } } }
        for (const p of puff) { const k = (t - p.t) / 0.35; if (k < 0 || k > 1) continue; const rr = 2 + k * 7; A.fillStyle = `rgba(255,252,244,${(0.5 * (1 - k)).toFixed(2)})`; for (let a = 0; a < 6.28; a += 0.5) A.fillRect(Math.round(p.x + Math.cos(a) * rr), Math.round(p.y + Math.sin(a) * rr * 0.7), 1, 1); }
        A.drawImage(nearCv, 0, 0);
        // a rarer desk thing catches the light now and then in its tier colour
        for (const d of deskThings) if (d.at && RANK[d.ct] >= 1 && Math.sin(t * 2.3 + d.at[0] * 0.4) > 0.85) { A.fillStyle = TIER[d.ct][0]; A.fillRect(d.at[0] + d.at[2] - 1, d.at[1] - 1, 1, 3); A.fillRect(d.at[0] + d.at[2] - 2, d.at[1], 3, 1); }
        if (deskTag && t - deskTagT < 2.4) { const d = deskTag, f = T.tiny, lines = f.wrap(d.name, 70), w = Math.max(...lines.map(l => f.width(l))) + 7, h = lines.length * 7 + 3, tc = TIER[d.ct][0];
          const x = Math.max(2, Math.min(G - w - 2, Math.round(d.at[0] + d.at[2] / 2 - w / 2))), y = d.at[1] - h - 3 < 2 ? d.at[1] + d.at[3] + 3 : d.at[1] - h - 3;
          A.fillStyle = tc; A.fillRect(x, y, w, h); A.fillStyle = '#1c1620'; A.fillRect(x + 1, y + 1, w - 2, h - 2); if (d.ct === 'Legend') { A.fillStyle = '#ffffff'; for (const [gx, gy] of [[-1, -1], [w, -1], [-1, h], [w, h]]) A.fillRect(x + gx, y + gy, 1, 1); }
          A.fillStyle = tc; lines.forEach((l, k) => f.draw(A, l, x + 3, y + 7 + k * 7)); }
        // dust turning in the lamplight
        for (const m of motes) { const x = Math.round((m[0] + Math.sin(t * 0.3 * m[3] + m[2]) * 6 + t * 1.5 * m[3]) % G), y = Math.round((m[1] + Math.cos(t * 0.25 + m[2]) * 4) % G); if (Math.sin(t * 1.3 + m[2] * 2) > 0.35 && lampK(x, y) > (lampOn ? 1.08 + AMBUP : 1.0) && y > yWall) { A.fillStyle = 'rgba(255,250,236,0.6)'; A.fillRect(x, y, 1, 1); } }
      }
      X.imageSmoothingEnabled = false;
      if (O > 0) { X.fillStyle = '#000'; X.fillRect(0, 0, S, S); }
      X.drawImage(art, O, O, DD, DD);
    }
    // ---- the rare visitors: a doodled snail that has come alive, a mouse who lives behind the pencil pot ----
    const snail = USE === 'A Snail, Doodled' ? { x: textBox.x + 20, y: textBox.y + 28, dir: 1, hide: -9, tx: 0, ty: 0, next: 0 } : null;
    const mouse = MOUSE ? { st: 'home', x: 0, y: 0, t0: 1.5, face: 1, carry: null } : null;
    const homeM = [side < 0 ? potX - 2 : potX + 14, potY - 1];
    if (snail) { snail.x = Math.min(paperR(snail.y) - 14, snail.x); }
    function creatures(t, dt) {
      if (snail) {
        const [px2, py2] = tipPos(), near = Math.hypot(px2 - snail.x, py2 - snail.y) < 14 && mode === 'draw';
        if (near) snail.hide = t;
        const hidden = t - snail.hide < 3;
        if (!hidden) {
          if (t > snail.next || Math.hypot(snail.tx - snail.x, snail.ty - snail.y) < 1) { snail.next = t + 6 + IR() * 6; const ty = paperTop + 10 + IR() * (G - paperTop - 34); snail.ty = ty; snail.tx = paperL(ty) + 10 + IR() * (paperR(ty) - paperL(ty) - 24); }
          const dx = snail.tx - snail.x, dy = snail.ty - snail.y, d = Math.hypot(dx, dy) || 1, sp = 2.2 * (0.6 + 0.4 * Math.sin(t * 3));
          snail.x += dx / d * sp * dt; snail.y += dy / d * sp * dt; if (Math.abs(dx) > 0.5) snail.dir = dx < 0 ? -1 : 1;
        }
        // drawn in the pencil's own graphite: a spiral shell, a soft foot, two eye stalks that pull in when it hides
        const gx = Math.round(snail.x), gy = Math.round(snail.y), f = snail.dir, gcol = rgb(sc(graphite, 0.9)), gl = rgb(mix(graphite, pc, 0.45));
        A.fillStyle = gcol;
        for (let a2 = 0; a2 < 6.3; a2 += 0.25) A.fillRect(Math.round(gx + Math.cos(a2) * 4), Math.round(gy - 4 + Math.sin(a2) * 4), 1, 1);
        for (let a2 = 0; a2 < 9; a2 += 0.4) { const r2 = 3.2 - a2 * 0.33; if (r2 < 0.6) break; A.fillRect(Math.round(gx + Math.cos(a2 * 1.1 + 1) * r2), Math.round(gy - 4 + Math.sin(a2 * 1.1 + 1) * r2), 1, 1); }
        if (!hidden) {
          const st2 = Math.round(Math.sin(t * 3) * 0.6);
          for (let k = -4; k <= 7; k++) A.fillRect(gx + k * f, gy + 1, 1, 1);
          A.fillStyle = gl; for (let k = -3; k <= 6; k++) A.fillRect(gx + k * f, gy, 1, 1);
          A.fillStyle = gcol; A.fillRect(gx + 7 * f, gy, 1, 1); A.fillRect(gx + 6 * f, gy - 1, 1, 1);
          A.fillRect(gx + 7 * f, gy - 2, 1, 1); A.fillRect(gx + 7 * f + f, gy - 3 + st2, 1, 1); A.fillRect(gx + 6 * f, gy - 2, 1, 1); A.fillRect(gx + 6 * f, gy - 3 - st2, 1, 1);
        } else { for (let k = -4; k <= 4; k++) A.fillRect(gx + k * f, gy + 1, 1, 1); }
      }
      if (mouse) {
        const m = mouse;
        if (m.st === 'home' && t > m.t0) { m.st = 'peek'; m.t0 = t; m.x = homeM[0]; m.y = homeM[1]; m.face = side < 0 ? -1 : 1; }
        if (m.st === 'peek') {
          const sh = bits.filter(b => b.kind === 'shave' && b.y > yWall + 2);
          if (sh.length && t - m.t0 > 0.8 && !press) { let best = sh[0], bd = 1e9; for (const b of sh) { const d = Math.hypot(b.x - m.x, b.y - m.y); if (d < bd) { bd = d; best = b; } } m.goal = best; m.st = 'run'; }
          else if (t - m.t0 > 2.5) { m.st = 'home'; m.t0 = t + 7 + IR() * 6; }
        }
        if (m.st === 'run' || m.st === 'back') {
          const g2 = m.st === 'run' ? (bits.includes(m.goal) ? [m.goal.x, m.goal.y] : null) : homeM;
          if (!g2) { m.st = 'back'; }
          else {
            const dx = g2[0] - m.x, dy = g2[1] - m.y, d = Math.hypot(dx, dy) || 1, sp = 34 * dt;
            m.face = dx < 0 ? -1 : 1;
            if (d <= sp) { m.x = g2[0]; m.y = g2[1]; if (m.st === 'run') { bits.splice(bits.indexOf(m.goal), 1); m.carry = m.goal; m.st = 'back'; snd(() => c.sound.note(96, { dur: 0.05, vel: 0.05, wave: 'sine' })); } else { m.st = 'home'; m.carry = null; m.t0 = t + 6 + IR() * 6; } }
            else { m.x += dx / d * sp; m.y += dy / d * sp; }
          }
        }
        if (m.st !== 'home') {
          // a mouse in side view: grey-brown body, a pink ear, a bead of an eye, a tail that trails
          const mx = Math.round(m.x), my = Math.round(m.y), f = m.face, peek = m.st === 'peek';
          const dot = (dx, dy, col) => { A.fillStyle = col; A.fillRect(mx + dx * f, my + dy, 1, 1); };
          const body = '#8a7a6e', bodyL = '#b0a092', dark = '#4a3e36';
          if (peek) { dot(0, -1, body); dot(1, -1, body); dot(2, -1, bodyL); dot(0, -2, body); dot(1, -2, bodyL); dot(0, -3, '#e8a0a8'); dot(2, -2, dark); dot(3, -1, '#d88a90'); }
          else {
            A.fillStyle = 'rgba(30,20,10,0.25)'; A.fillRect(mx - 3, my + 1, 7, 1);
            for (let k = -2; k <= 2; k++) { dot(k, 0, body); dot(k, -1, k > -2 ? bodyL : body); } dot(-1, -2, body); dot(0, -2, body); dot(1, -2, bodyL);
            dot(3, -1, body); dot(4, 0, '#d88a90'); dot(2, -2, '#e8a0a8'); dot(3, -2, dark);
            dot(-3, 0, dark); dot(-4, -1, dark); dot(-5, -1, dark);
            const st2 = Math.floor(t * 16) % 2; dot(-1 + st2, 1, dark); dot(1 - st2, 1, dark);
            if (m.carry) { A.fillStyle = rgb(body0col); A.fillRect(mx + 4 * f, my - 1, 1, 1); A.fillStyle = rgb(wood); A.fillRect(mx + 5 * f, my - 1, 1, 1); A.fillRect(mx + 5 * f, my - 2, 1, 1); }
          }
        }
      }
    }
    const shc = document.createElement('canvas'); shc.width = shc.height = G; const SG = shc.getContext('2d', leg ? { willReadFrequently: true } : undefined); let shKey = '';
    function shadowOf() { if (shKey === poseKey) return shc; shKey = poseKey; const im = SG.createImageData(G, G); for (let i = 0; i < G * G; i++) if (PM[i]) { im.data[i * 4] = 40; im.data[i * 4 + 1] = 30; im.data[i * 4 + 2] = 20; im.data[i * 4 + 3] = 255; } SG.putImageData(im, 0, 0); return shc; }
    frame(1.5); lastT = 0;
    const toArt = (x, y) => [(x * S - O) / DD * G, (y * S - O) / DD * G];
    const nearPencil = (ax, ay, pad) => { const ca = Math.cos(pen.ang), sa = Math.sin(pen.ang), tot = total(); const dx = ax - pen.x, dy = ay - pen.y, s = dx * ca + dy * sa, r = -dx * sa + dy * ca; return Math.abs(s) <= tot / 2 + pad && Math.abs(r) <= H / 2 + pad ? s + tot / 2 : null; };
    function sharpen(t) {
      if (pen.len > 12) {
        const cut4 = Math.min(4, pen.len - 12); pen.len -= cut4; pen.x += Math.cos(pen.ang) * cut4 / 2; pen.y += Math.sin(pen.ang) * cut4 / 2; pen.sharp = 1; sharpenT = t;   // shortened from the end: the point stays where it was
        const [tx, ty] = tipPos(), ca = Math.cos(pen.ang), sa = Math.sin(pen.ang); addLegPulse(tx, ty, t); for (let i = 0; i < 2; i++) { addShaving(tx, ty, IR()); const b = bits[bits.length - 1]; b.t = t; const sp = 40 + IR() * 50, a2 = Math.atan2(sa, ca) + (IR() - 0.5) * 1.6; b.vx = Math.cos(a2) * sp; b.vy = Math.sin(a2) * sp + 20; }
        snd(() => { for (let i = 0; i < 6; i++) c.sound.hit('noise', 0.05, { cutoff: 2200 + i * 380, dur: 0.05, at: i * 0.055 }); });
        if (pen.len <= 12) usedUp(t);
      } else usedUp(t);
    }
    function usedUp(t) {
      // down to the stub: it goes to the margin, and a new one rolls in from the edge
      // the stub is laid flat in a corner pile (three at most), drawn lying level with its stamp
      const keep = [pen.x, pen.y, pen.ang, pen.phi]; pen.x = G / 2; pen.y = G / 2; pen.ang = (stubs.length % 2 ? Math.PI : 0) + (stubs.length - 1) * 0.06; pen.phi = 0; renderPencil();
      let mnx = G, mny = G, mxx = 0, mxy = 0; for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) if (PM[y * G + x]) { mnx = Math.min(mnx, x); mxx = Math.max(mxx, x); mny = Math.min(mny, y); mxy = Math.max(mxy, y); }
      const cut = document.createElement('canvas'); cut.width = mxx - mnx + 1; cut.height = mxy - mny + 1; cut.getContext('2d').drawImage(pcv, mnx, mny, cut.width, cut.height, 0, 0, cut.width, cut.height);
      const shd = document.createElement('canvas'); shd.width = cut.width; shd.height = cut.height; const sg = shd.getContext('2d'); sg.drawImage(cut, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#281e14'; sg.fillRect(0, 0, shd.width, shd.height);
      pen.x = keep[0]; pen.y = keep[1]; pen.ang = keep[2]; pen.phi = keep[3];
      if (!stubs.length) stubSide = keep[0] < G / 2 ? 1 : -1;
      if (stubs.length >= 3) stubs.shift();
      stubs.push({ cv: cut, sh: shd });
      // the used stubs lie in a little pile at the back of the desk, behind the sheet
      stubs.forEach((sb, k) => { sb.x = Math.round(stubSide > 0 ? G / 2 + 4 + (k % 2) * 4 : G / 2 - 4 - sb.cv.width - (k % 2) * 4); sb.y = Math.max(yWall - 2, paperTop - sb.cv.height + 3 - k * 3); });
      pen.len = LEN0 + 30 > 80 ? 80 : LEN0 + 30; pen.sharp = 1; pen.E = END === 'Pink Eraser' || END === 'Worn Eraser' ? 7 : 0; pen.vr = 0;
      const from = [pen.x + -Math.sin(pen.ang) * 90, pen.y + Math.cos(pen.ang) * 90];
      pen.rollFrom = [from[0], from[1], 12]; pen.rollTo = [Math.max(30, Math.min(G - 30, CX)), Math.max(30, Math.min(G - 30, CY))]; newT = t + 0.1;
      snd(() => [72, 76, 79, 84].forEach((m, q) => c.sound.note(m, { dur: 0.3, vel: 0.06, wave: 'triangle', at: q * 0.09 })));
    }
    function scratch(x0, y0, x1, y1, t) {
      // graphite onto the paper: softer grades darker, a blunt point wider, a broken one only scratches
      // a snapped lead still draws, from the jagged stump: broad and a little lighter
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      const broken = pen.sharp < 0, wdt = broken || pen.sharp <= 0.55 ? 2 : 1, k = broken ? 0.75 : 1;
      walk(x0, y0, x1, y1, (x, y) => { lay(x, y, k); if (wdt > 1) { lay(x + 1, y, k * 0.8); lay(x, y + 1, k * 0.8); } });
      if (!broken) pen.sharp = Math.max(0.05, pen.sharp - n * (0.0008 + soft * 0.0024));
      if (t - lastScratch > 0.05) { lastScratch = t; snd(() => c.sound.hit('noise', broken ? 0.02 : 0.012 + soft * 0.012, { cutoff: broken ? 900 : 5200 - soft * 2600, dur: 0.04 })); }
    }
    function rub(x0, y0, x1, y1, t) {
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      let lifted = 0; walk(x0, y0, x1, y1, (x, y) => { for (let yy = -1; yy <= 1; yy++) for (let xx = -2; xx <= 2; xx++) if (Math.abs(xx) + Math.abs(yy) < 3 && lift(x + xx, y + yy)) lifted++; });
      // crumbs only where graphite actually came off: rubbing clean paper leaves it clean
      if (lifted > 0 && IR() < Math.min(0.6, 0.12 + lifted * 0.03) && bits.filter(b => b.kind === 'crumb').length < 40) bits.push({ kind: 'crumb', x: x1 + (IR() - 0.5) * 6, y: y1 + 2 + IR() * 3, w: 1 + (IR() < 0.4 ? 1 : 0), col: IR() < 0.5 ? 'rgb(214,150,160)' : 'rgb(150,140,140)' });
      if (pen.E > 2 && n > 0 && IR() < 0.04) pen.E -= 1;
      if (t - lastScratch > 0.07) { lastScratch = t; snd(() => c.sound.hit('noise', 0.02, { cutoff: 1500, dur: 0.06 })); }
    }
    return (t) => {
      const inp = c.input;
      if (inp.inside && !inp.down) { const [hx2, hy2] = toArt(inp.x, inp.y), d = deskAt(hx2, hy2); if (d) { deskTag = d; deskTagT = t; } }
      const tps = inp.taps();
      for (const tp of (press && press.moved && inp.down ? [] : tps)) {
        everPlayed = true;
        if (press && !press.moved) tapAt(press.ax, press.ay, t);
        if (press) endPress(t);
        const [ax, ay] = toArt(tp.x, tp.y);
        const sAt = nearPencil(ax, ay, 5), tot = total();
        if (++strokeId > 65000) { stk.fill(0); strokeId = 1; }
        press = { ax, ay, t, last: [ax, ay], moved: false, onEnd: sAt !== null && sAt < Math.max(9, pen.E + F + 2) && pen.E > 0, onPencil: sAt !== null };
      }
      if (press) {
        const [ax, ay] = toArt(inp.x, inp.y);
        if (inp.down) {
          if (!press.moved && Math.hypot(ax - press.ax, ay - press.ay) > 2.5) {
            press.moved = true; mode = press.onEnd ? 'rub' : 'draw'; pen.vr = 0;
            pen.hold = { ang: mode === 'rub' ? -Math.PI / 2 - 0.5 : Math.PI / 2 + 0.5 };
            snd(() => c.sound.hit('noise', 0.04, { cutoff: 3000, dur: 0.06 }));
          }
          if (press.moved) {
            // the pencil goes to the hand: tip (or eraser) at the pointer, tilted as it is held
            const tot = total(); pen.ang += (pen.hold.ang - pen.ang) * 0.35;
            const ca = Math.cos(pen.ang), sa = Math.sin(pen.ang);
            const want = mode === 'rub' ? [ax + ca * tot / 2, ay + sa * tot / 2] : [ax - ca * tot / 2, ay - sa * tot / 2];
            pen.x = want[0]; pen.y = want[1];
            if (mode === 'draw') scratch(press.last[0], press.last[1], ax, ay, t); else rub(press.last[0], press.last[1], ax, ay, t);
            press.last = [ax, ay];
          }
        } else {
          if (!press.moved) tapAt(press.ax, press.ay, t);
          else if (Math.hypot(ax - press.last[0], ay - press.last[1]) < 40) { if (mode === 'draw') scratch(press.last[0], press.last[1], ax, ay, t); else rub(press.last[0], press.last[1], ax, ay, t); }
          endPress(t);
        }
      }
      frame(t);
    };
    // keep it lying on the desk in front of the lamp and the pot: never up on the wall
    function keepIn() { const tot = total(), hx2 = Math.abs(Math.cos(pen.ang)) * tot / 2 + H / 2 + 2, hy2 = Math.abs(Math.sin(pen.ang)) * tot / 2 + H / 2 + 2, top = paperTop - 2; pen.x = Math.max(Math.min(G / 2, hx2), Math.min(Math.max(G / 2, G - hx2), pen.x)); pen.y = Math.max(Math.min((top + G) / 2, top + hy2), Math.min(Math.max((top + G) / 2, G - hy2), pen.y)); }
    function endPress(t) {
      if (press && press.moved) { // laid down where it was let go: it rolls a little and settles
        keepIn();
        pen.vr = (IR() - 0.5) * (ROUND ? 60 : 30); snd(() => c.sound.hit('click', 0.18));
      }
      mode = null; press = null;
    }
    function tapAt(ax, ay, t) {
      { const d = deskAt(ax, ay); if (d && nearPencil(ax, ay, 4) === null) { deskTag = d; deskTagT = t; snd(() => c.sound.hit('click', 0.08)); return; } }
      const [tx, ty] = tipPos(), [ex, ey] = endPos();
      if (snail && Math.hypot(ax - snail.x, ay - snail.y + 3) < 8 && t - snail.hide > 0.4) { snail.hide = t; snd(() => { c.sound.note(84, { dur: 0.06, vel: 0.05, wave: 'sine' }); c.sound.note(79, { dur: 0.08, vel: 0.04, wave: 'sine', at: 0.06 }); }); return; }
      if (mouse && mouse.st !== 'home' && Math.hypot(ax - mouse.x, ay - mouse.y) < 8) { if (mouse.carry) { bits.push(mouse.carry); mouse.carry.x = mouse.x; mouse.carry.y = mouse.y + 1; mouse.carry = null; } mouse.st = 'back'; snd(() => c.sound.note(98, { dur: 0.04, vel: 0.05, wave: 'square' })); return; }
      if (Math.hypot(ax - tx, ay - ty) < 10) { sharpen(t); return; }
      const sAt = nearPencil(ax, ay, 4);
      if (sAt !== null) { const ca = Math.cos(pen.ang), sa = Math.sin(pen.ang), r = -(ax - pen.x) * sa + (ay - pen.y) * ca; pen.vr += (r < 0 ? 1 : -1) * (ROUND ? 90 : 55); rolled++; snd(() => c.sound.hit('click', 0.15)); return; }
      void ex; void ey;
      // the paper: a puff that scatters crumbs and shavings near the tap
      let moved = 0;
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], d = Math.hypot(b.x - ax, b.y - ay); if (d < 22) { const f = (1 - d / 22) * 14; b.x += (b.x - ax) / (d + 0.5) * f; b.y += (b.y - ay) / (d + 0.5) * f; moved++; if (b.x < -4 || b.x > G + 4 || b.y < -4 || b.y > G + 4) bits.splice(i, 1); } }
      { const ca = Math.cos(pen.ang), sa = Math.sin(pen.ang), r = (ax - pen.x) * -sa + (ay - pen.y) * ca, along = (ax - pen.x) * ca + (ay - pen.y) * sa;
        if (Math.abs(along) < total() / 2 + 14) pen.vr += Math.sign(r) * Math.min(ROUND ? 110 : 70, 18 + Math.abs(r) * 1.6); else { puff.push({ x: ax, y: ay, t }); if (puff.length > 6) puff.shift(); } }
      addLegPulse(ax, ay, t);
      snd(() => c.sound.hit('noise', 0.025, { cutoff: 1200, dur: 0.1 }));
    }
  },
});

})((window.PrintsRtReal && window.PrintsRtReal['drop05']) || (window.__protoMain && window.Proto));

// Swing: from collections-replacements/lab/loot2/pieces/400.js (import-daily-issue.mjs), wrapped to get the runtime as Proto
;(function (Proto) {
if (!Proto) return;
// Swing: one empty swing in its own place, drawn as it hangs. Five stagings (under an old limb,
// out over a cliff edge, from a willow over a pond, on a back-garden frame, or seen from low in the
// long grass) in nine places, seven lights and seasons, twenty forms of swing in eight slots. It swings as a real pendulum in an
// oblique view (the plank has depth; both ropes turn together), loses a little each swing and is
// stirred by the wind. Grab the seat and let go, or tap it to push; push in time to send it higher.
// Each high swing shakes the tree, and a fresh tally is cut into the trunk (chalked on the fence for
// the frame); five of them and the whole tree lets go. Whatever got stuck up in the tree drops once
// it has been shaken enough, and then it is a toy too: it bounces, glides or floats, and the seat can
// knock it. Sound only from the player.
// ==== roll (pure: tables and roll; tools/build-rolls.cjs copies this block into rolls.js) ====
ProtoRolls.add(400, (Math => {
  const RANK = { Common: 0, Core: 1, Chase: 2, Legend: 3 };
  // the lights and seasons: [name, weight, the art's palette and flags]
  const LIGHTS = [
    ['High Summer', 5, { sky: ['#2f6acb', '#4f8fdc', '#93c3ee', '#d4ebf6'], cl: ['#ffffff', '#e2ecf6', '#b4c8de'], far: '#86aac4', grass: ['#9ccf56', '#72aa3c', '#548c2e', '#3a6a22'], earth: ['#a47c4c', '#7c5a36'], bark: ['#8e6c4c', '#684c34', '#48321f', '#2c1c12'], leaf: ['#a8d85c', '#74b23e', '#4c8a2e', '#2e6024'], water: ['#62a2d6', '#4180b8', '#2c5e92'], tint: null, sea: true }],
    ['Golden Hour', 4, { sky: ['#283066', '#6e5488', '#e2865e', '#fbd38c'], cl: ['#ffe2a8', '#eaa07e', '#8e6480'], far: '#8a687c', grass: ['#cdb24c', '#9e8a3a', '#72702e', '#4c4a22'], earth: ['#b0804e', '#7e5634'], bark: ['#b27c52', '#7c5238', '#503426', '#2e1c16'], leaf: ['#e2c85c', '#a2a040', '#68742e', '#3e4c22'], water: ['#eaa474', '#a06e7a', '#4c4a6c'], tint: ['#ff9a50', 0.12], sun: true }],
    ['Autumn Afternoon', 4, { sky: ['#5688c2', '#80aad4', '#b8d0e4', '#ebe5d2'], cl: ['#ffffff', '#e8e4e0', '#bcc2cc'], far: '#98a2a6', grass: ['#aea64e', '#8a8838', '#666a2c', '#484c20'], earth: ['#9e6c40', '#764a2a'], bark: ['#82685a', '#5c483c', '#3e2e26', '#241a16'], leaf: ['#f6bc44', '#e47e2a', '#ba4c22', '#7c2c1a'], water: ['#7ca2c6', '#5a80a8', '#3e5e84'], tint: null }],
    ['Before the Storm', 3, { sky: ['#262c3c', '#3a4256', '#5c6274', '#d8b07a'], cl: ['#8a8a98', '#5a5e70', '#3a3e50'], far: '#4c5a5a', storm: true, sun: true, grass: ['#68944a', '#4e7838', '#3a5c2a', '#26401e'], earth: ['#6c5c46', '#4e4232'], bark: ['#625e56', '#48443e', '#302e2a', '#1e1c1a'], leaf: ['#74a252', '#507e3a', '#36602c', '#22421e'], water: ['#c8a878', '#5e6676', '#3a4252'], tint: ['#e8a868', 0.08] }],
    ['Snowy Morning', 2, { sky: ['#7a98c6', '#a2bade', '#c8d8ec', '#eef2f8'], cl: ['#ffffff', '#e6edf6', '#c2cee0'], far: '#a6b6cc', grass: ['#f8faff', '#e0e8f4', '#c4d2e6', '#9cb0ca'], earth: ['#b6aea6', '#928880'], bark: ['#6e5c54', '#4e403a', '#342a26', '#1c1614'], leaf: null, water: ['#9cb6d2', '#7a96b8', '#5a7698'], tint: ['#c4d4ea', 0.1], snow: true }],
    ['Blue Hour', 2, { sky: ['#161c40', '#2c3666', '#5c5688', '#c88a8c'], cl: ['#7a76a6', '#53527e', '#34345c'], far: '#3c4066', grass: ['#46645a', '#344e48', '#263e3a', '#1a2c2a'], earth: ['#524a4e', '#3c3638'], bark: ['#6a5862', '#4a3c46', '#2e242c', '#1a141a'], leaf: ['#56786a', '#3c5a50', '#2a423c', '#1c2c2c'], water: ['#545488', '#383c66', '#24284c'], tint: ['#36407a', 0.32], night: true }],
    ['Blossom Time', 2, { sky: ['#62a6e2', '#90c4ee', '#c6e0f4', '#f4eaf2'], cl: ['#ffffff', '#f4eef6', '#d6d2e6'], far: '#9cb8ca', grass: ['#a2d660', '#7cba48', '#5c9a3a', '#40762c'], earth: ['#a47e56', '#7c5c3e'], bark: ['#7e5e52', '#5c4238', '#3e2c26', '#24181a'], leaf: ['#fff0f6', '#f8bed4', '#e88cb0', '#b25c84'], water: ['#7ab6e2', '#5a96c6', '#3e76a6'], tint: null, petals: true }],
  ];
  const STAGES = [['Under the Old Limb', 5], ['Over the Cliff Edge', 3], ['Willow over the Pond', 3], ['Back Garden Frame', 3], ['Low in the Long Grass', 3]];
  const KINDS = [['Plank Swing', 6], ['Painted Board', 4], ['Tyre on a Rope', 3], ['Rope and Disc', 3], ['Old Chain Swing', 1.5], ['Rubber Strap Seat', 1.7], ['Baby Seat', 1.6], ['Knotted Rope', 1.6]];
  // a back garden frame takes no rope seats: a disc or a knotted rope there is picked again from these
  const FRAMEKINDS = [['Old Chain Swing', 2], ['Rubber Strap Seat', 2], ['Baby Seat', 2], ['Plank Swing', 3], ['Painted Board', 2]];
  // what it hangs from: [name, weight, colour, shade] (the weight is dropped once picked, as the art did)
  const CHAINS = [['Rusty Chain', 2, '#9a5a34', '#5e3420'], ['Galvanised Chain', 2, '#c4c8cc', '#7a8088'], ['Black Coated Chain', 1.6, '#4a4a52', '#1e1e24'], ['Green Coated Chain', 1.2, '#3a8a4a', '#1e5a2a']];
  const ROPES = [['Hemp Rope', 5, '#d6bc86', '#9a7e52'], ['Blue Nylon Rope', 3, '#4a7ed0', '#2a4c8a'], ['Old Grey Rope', 4, '#b0aca0', '#6e6a62'], ['Green Nylon Rope', 2, '#4ab45a', '#2a7a3a'], ['Yellow Nylon Rope', 1.6, '#f0c83a', '#a8862a'], ['White Cotton Rope', 1.6, '#f0ece0', '#b0aa9c'], ['Orange Baler Twine', 1.4, '#f08a2a', '#a85a1a'], ['Red Climbing Rope', 1, '#d84a3a', '#8a2a24']];
  // the plank's wood, or the board's paint, or the seat's rubber: named, and it shows
  const WOODPICK = [['Oak', 4], ['Pine', 3], ['Ash', 2], ['Weathered Grey', 2], ['Elm', 1.5]];
  const PAINTS = [['Blue', '#3a78c8', 3], ['Red', '#c8463a', 3], ['Green', '#3a9a5c', 2], ['Yellow', '#e2b63a', 2], ['White', '#e8e4dc', 1.5], ['Pink', '#e07aa0', 1.2], ['Sky Blue', '#7ab8e4', 1.2]];
  const PAINTPICK = PAINTS.map(q => [q[0], q[2], q[1]]);
  const MARKS = [['Plain', 6], ['A Carved Heart', 2], ['Painted Flowers', 2], ['Tally Marks', 2], ['Initials, Mostly Worn Off', 0.7]];
  // what is up in the tree: [name, weight, mask (null: a ball), its makes [name, colour, second], drag in the air, bounces]
  // the forms a smith or a dad also made, sharing their slot's weight evenly: the slot is what the Grade and the colour see
  // (its class: roped or chained, marked or plain), the form only how it's drawn and named; picked by the last draw in natural
  const KSIBS = { 'Plank Swing': ['Plank Swing', 'Chair Swing', 'Porch Bench', 'Log Seat'], 'Painted Board': ['Painted Board', 'Painted Horse', 'Painted Rocket'], 'Tyre on a Rope': ['Tyre on a Rope', 'Flat Tyre'], 'Rope and Disc': ['Rope and Disc', 'Rope Ladder', 'Trapeze Bar'], 'Knotted Rope': ['Knotted Rope', 'Bosun\'s Chair'], 'Old Chain Swing': ['Old Chain Swing', 'Tractor Seat'], 'Rubber Strap Seat': ['Rubber Strap Seat', 'Saucer Seat'], 'Baby Seat': ['Baby Seat', 'Bucket Seat'] };
  // and the places that share a staging's weight (its geometry, its cliff or not, its frame's re-pick)
  const SSIBS = { 'Under the Old Limb': ['Under the Old Limb', 'Orchard Apple Tree', 'Barn Beam'], 'Back Garden Frame': ['Back Garden Frame', 'Playground Frame'], 'Low in the Long Grass': ['Low in the Long Grass', 'Beach Driftwood Frame'] };
  const STUCKS = [['Nothing', 3.2], ['A Lost Ball', 1.2, null, [['Red', '#e83a3a'], ['Blue', '#3a7ae8'], ['Yellow', '#f4c43a']], 0.05, 1], ['A Frisbee', 1, null, [['Orange', '#f47a2a'], ['Green', '#7ad83a'], ['Pink', '#e83aa0']], 0.9], ['A Paper Plane', 0.45], ['A Shuttlecock', 0.45],
    ['A Tennis Ball', 0.4, null, [['', '#d8e84a']], 0.05, 1], ['A Football', 0.6, null, [['White', '#f4f2ea'], ['Orange', '#f08a2a']], 0.05, 1], ['A Cricket Ball', 0.45, null, [['', '#b8282a']], 0.05, 1],
    ['A Kite', 1.1, ['....a....', '...aab...', '..aaabb..', '.aaaabbb.', '..bbbaa..', '...bba...', '....k....', '...k.....', '....k....', '.....k...'], [['Yellow', '#f4c43a', '#e8483a'], ['Blue', '#3a7ae8', '#f4c43a'], ['Green', '#4ab45a', '#f4f2ea'], ['Rainbow', '#e8483a', '#3a7ae8']], 2.4],
    ['A Bobble Hat', 0.8, ['...ww...', '..aaaa..', '.aaaaaa.', '.aaaaaa.', 'bbbbbbbb', 'bbbbbbbb'], [['Red', '#d83a3a', '#f4f2ea'], ['Green', '#3a9a5c', '#f4f2ea'], ['Blue', '#3a6ad0', '#f4c43a'], ['Purple', '#8a4ab0', '#f4f2ea']], 1.2],
    ['One Trainer', 0.7, ['........', '.aaa....', '.awwa...', 'awwwwaa.', 'awwwwwwa', 'kkkkkkkk'], [['Red', '#d83a3a'], ['Blue', '#3a6ad0'], ['Black', '#2a2a30']], 0.4],
    ['A Teddy Bear', 0.6, ['aa...aa', 'aaaaaaa', '.akaka.', '.aabaa.', '..aaa..', '.aaaaa.', 'aaaaaaa', '.aa.aa.'], [['Brown', '#b07a44', '#e8c89a'], ['White', '#e8e4dc', '#f4c0c8'], ['Honey', '#d8a050', '#f4dcb0']], 1],
    ['A Mitten', 0.6, ['.aaa...', '.aaaa..', '.aaaaa.', 'aaaaaa.', 'aaaaa..', '.aaaa..', '.bbbb..', '.bbbb..'], [['Red', '#d83a3a', '#f4f2ea'], ['Blue', '#3a6ad0', '#f4f2ea'], ['Green', '#3a9a5c', '#f4c43a']], 1.4],
    ['A Striped Sock', 0.5, ['..bbb..', '..aaa..', '..bbb..', '..aaa..', '..bbbb.', '.aaaaaa', '.bbbbbb', '..aaaa.'], [['Red', '#e8483a', '#f4f2ea'], ['Blue', '#3a6ad0', '#f4f2ea'], ['Green', '#3a9a5c', '#f4c43a']], 1.4],
    ['A Work Glove', 0.5, ['.a.a.a.', '.a.a.a.', '.aaaaa.', 'aaaaaa.', '.aaaaa.', '.aaaa..', '.bbbb..'], [['Yellow', '#e4c070', '#3a6ad0'], ['Orange', '#f08a2a', '#2a2a30']], 1.2],
    ['A Carrier Bag', 0.6, ['.b...b.', '.b...b.', 'aaaaaaa', 'aaaaaaa', 'aakkkaa', 'aaaaaaa', '.aaaaa.'], [['White', '#f4f2ea', '#c8ccd8'], ['Blue', '#7ab0e8', '#3a6ad0'], ['Orange', '#f0a050', '#c86a20']], 2.6],
    ['A Toy Plane', 0.5, ['....b....', '....a....', 'aaaaaaaaa', '....a....', '....a....', '..aaaaa..'], [['Red', '#d83a3a', '#f4f2ea'], ['Yellow', '#f4c43a', '#3a6ad0']], 0.3],
    ['A Long Scarf', 0.5, ['aabb.....', '.aabb....', '..aabb...', '...aabb..', '....aabb.', '.....a.b.', '....a.b..'], [['Red', '#d83a3a', '#f4c43a'], ['Striped', '#3a6ad0', '#f4f2ea'], ['Green', '#3a9a5c', '#f4f2ea']], 1.8],
    ['A Balloon on a String', 0.45, ['.aaa.', 'aaaaa', 'aaaaa', 'aaaaa', '.aaa.', '..a..', '..k..', '...k.', '..k..', '.k...'], [['Red', '#e83a3a'], ['Blue', '#3a7ae8'], ['Yellow', '#f4c43a'], ['Green', '#4ab45a'], ['Pink', '#f07ab0']], 2.8],
    ['A Sun Hat', 0.4, ['...aaa...', '..aaaaa..', '.bbbbbbb.', 'aaaaaaaaa'], [['Straw', '#e8d08a', '#d83a3a'], ['White', '#f4f2ea', '#3a6ad0'], ['Pink', '#f0a0c0', '#f4f2ea']], 1.6],
    ['A Baseball Cap', 0.4, ['..aaaa...', '.aaaaaa..', 'aaaaaaa..', 'aaaaaaabb'], [['Red', '#d83a3a', '#f4f2ea'], ['Blue', '#3a6ad0', '#3a6ad0'], ['Green', '#3a9a5c', '#f4c43a'], ['Black', '#2a2a30', '#d83a3a']], 1.2],
    ['A Flip-Flop', 0.35, ['..aa..', '.abba.', '.ab.ba', '.aaaa.', '.aaaa.', '.aaaa.', '..aa..'], [['Pink', '#f07ab0', '#f4f2ea'], ['Blue', '#3a7ae8', '#f4c43a'], ['Black', '#2a2a30', '#e83a3a']], 0.6],
    ['A Wellington Boot', 0.35, ['.aaa...', '.aaa...', '.aaa...', '.aaa...', '.aaaaa.', 'aaaaaaa', 'kkkkkkk'], [['Green', '#3a7a3a'], ['Red', '#c83a2a'], ['Yellow', '#f4c43a'], ['Navy', '#2a3a6a']], 0.2],
    ['A Hula Hoop', 0.35, ['..ababa..', '.b.....b.', 'a.......a', 'b.......b', '.a.....a.', '..babab..'], [['Pink and Yellow', '#f07ab0', '#f4c43a'], ['Green and White', '#4ab45a', '#f4f2ea'], ['Purple and Orange', '#8a4ab0', '#f08a2a']], 0.8],
    ['A Skipping Rope', 0.35, ['b.......b', 'b.......b', '.a.....a.', '.a.....a.', '..a...a..', '...aaa...'], [['Red', '#d83a3a', '#c8a46a'], ['Blue', '#3a6ad0', '#c8a46a'], ['Yellow', '#f4c43a', '#d83a3a']], 1],
    ['A Rag Doll', 0.35, ['..bbb..', '.bwwwb.', '.bkwkb.', '..www..', '.aaaaa.', 'waaaaaw', '..aaa..', '..w.w..'], [['', '#d83a3a', '#f4c43a'], ['', '#3a6ad0', '#8a5a2a'], ['', '#3a9a5c', '#2a2a30']], 1],
    ['A Toy Parachute Man', 0.3, ['.aaaaaaa.', 'aaaaaaaaa', 'k.......k', '.k.....k.', '..k...k..', '...kbk...', '....b....', '...b.b...'], [['', '#d83a3a', '#3a9a5c'], ['', '#f4f2ea', '#3a9a5c'], ['', '#f08a2a', '#3a9a5c']], 3],
    ['A Bird\'s Nest', 0.4, ['.a.a.a.a.', 'ababababa', '.aababba.', '..aaaaa..'], [['', '#8a6a3a', '#5e4426']], 0.8],
    ['A Beach Ball', 0.35, ['..abw..', '.aabww.', 'aaabwww', 'aaabwww', '.aabww.', '..abw..'], [['Red and Yellow', '#e83a3a', '#f4c43a'], ['Blue and Yellow', '#3a7ae8', '#f4c43a'], ['Green and Pink', '#4ab45a', '#f07ab0']], 0.6, 1],
    ['A Pinwheel', 0.3, ['a...b', '.a.b.', '..k..', '.b.a.', 'b...a', '..k..', '..k..', '..k..'], [['Red and Yellow', '#e83a3a', '#f4c43a'], ['Blue and Green', '#3a7ae8', '#4ab45a']], 1.4],
    ['A Yo-Yo', 0.3, ['.aaa.', 'aabaa', 'aabaa', '.aaa.', '..k..', '..k..', '..k..'], [['Red', '#d83a3a', '#f4f2ea'], ['Green', '#3a9a5c', '#f4f2ea'], ['Blue', '#3a6ad0', '#f4c43a']], 0.3],
    ['A Woolly Jumper', 0.35, ['aa.....aa', 'aaaaaaaaa', 'aabbbbbaa', '.aaaaaaa.', '.aabbbaa.', '.aaaaaaa.'], [['Red', '#c83a3a', '#f4f2ea'], ['Green', '#3a8a4a', '#f4c43a'], ['Navy', '#2a3a6a', '#f4f2ea']], 1.6],
    ['A Badminton Racquet', 0.3, ['.aaa.', 'awwwa', 'awwwa', 'awwwa', '.aaa.', '..b..', '..b..', '..b..', '..k..'], [['Red', '#d83a3a', '#c8ccd4'], ['Blue', '#3a6ad0', '#c8ccd4']], 0.5],
    ['A School Tie', 0.35, ['.aa.', '.bb.', '.aa.', 'abba', 'aabb', 'bbaa', 'aabb', '.ba.'], [['Maroon and Gold', '#8a1e2a', '#e4b63a'], ['Navy and Silver', '#1e2a5a', '#c8ccd4'], ['Green and Gold', '#2a6a3a', '#e4b63a']], 1.6],
    ['A Red Squirrel', 1], ['Fireflies', 0.09],
    // the guest: a handful of Wind Booth's banknotes, blown out of its tube and caught in the leaves
    ['Wind Booth\'s Banknotes', 0.42]];
  // the back garden frame (its own look trait): [name, weight, the art's palette]
  const FRAMES = [['Red Steel', 3, ['#e0584a', '#b03a32', '#7a2620', '#4a1612']], ['Green Steel', 3, ['#6ab46a', '#3e8a4a', '#26603a', '#143a24']], ['Old Timber', 2, ['#c49a64', '#9a7446', '#6e5030', '#44301c']]];
  // the colours the art writes the swing and the thing up in the tree in (prints' re-tier), each from its own tables, so most
  // are white and the rarest few pink. The swing: the odds of its kind (against a Plank Swing) plus half the odds of its
  // wood or paint where its name says it and of its rope or chain (against the commonest of each). The thing up in the tree:
  // the odds of its name (its weight shared by the makes it comes in, against the Red Squirrel's, the commonest name). The
  // Grade still uses the old tiers (STIER, MTIER). Never below the old tier; Wind Booth's banknotes (the guest) stay Chase.
  const TIERC = ['Common', 'Core', 'Chase', 'Legend'], SWCTT = [1.29, 1.43, 1.66], STCTT = [1.85, 2.25, 2.42];
  const KINDW = { 'Plank Swing': 6, 'Painted Board': 4, 'Tyre on a Rope': 3, 'Rope and Disc': 3, 'Old Chain Swing': 1.5, 'Rubber Strap Seat': 1.7, 'Baby Seat': 1.6, 'Knotted Rope': 1.6 };
  const ROPEW = { 'Hemp Rope': 5, 'Blue Nylon Rope': 3, 'Old Grey Rope': 4, 'Green Nylon Rope': 2, 'Yellow Nylon Rope': 1.6, 'White Cotton Rope': 1.6, 'Orange Baler Twine': 1.4, 'Red Climbing Rope': 1, 'Rusty Chain': 2, 'Galvanised Chain': 2, 'Black Coated Chain': 1.6, 'Green Coated Chain': 1.2 };
  const WOODW = { Oak: 4, Pine: 3, Ash: 2, 'Weathered Grey': 2, Elm: 1.5 };
  const stuckW = (e, mk) => e[1] * (e[3] ? e[3].filter(m => m[0] === mk[0]).length / e[3].length : 1);
  const STMAX = Math.max(...STUCKS.filter(e => e[0] !== 'Nothing').map(e => Math.max(...(e[3] || [['']]).map(mk => stuckW(e, mk)))));
  // natural(r, fix): the swing, where it hangs, the light, the seat's mark, what is stuck up there, the Grade and (on the back
  // garden frame) the frame, with the art's tables, weights and rules, in the art's order, on the roll's stream r. The wind and
  // the small birds are the art's (make draws them on its own stream); the frame was picked inside the frame's drawing, and is
  // picked here last, with the same weights, only for a back garden frame. fix.deal (the site's, at mint) rides along.
  function natural(r, fix) {
    fix = fix || {};
    const W = l => { let s = 0; for (const e of l) s += e[1]; let x = r() * s; for (const e of l) { x -= e[1]; if (x < 0) return e; } return l[0]; };
    const STAGE = W(STAGES)[0];
    let LI = W(LIGHTS);
    let KIND = W(KINDS)[0];
    if (STAGE === 'Back Garden Frame' && (KIND === 'Rope and Disc' || KIND === 'Knotted Rope')) KIND = W(FRAMEKINDS)[0];
    const CHAINED = KIND === 'Old Chain Swing' || KIND === 'Rubber Strap Seat' || KIND === 'Baby Seat';
    const ROPE = (CHAINED ? W(CHAINS) : W(ROPES)).filter((_, i) => i !== 1);
    const WOOD = KIND === 'Plank Swing' || KIND === 'Rope and Disc' || KIND === 'Knotted Rope' ? W(WOODPICK)[0] : null;
    let PAINTK = W(PAINTPICK);
    // dealt (the site's, at mint): the paint goes round all seven, a different one each card (the draw above is still made)
    if (fix.deal && fix.deal.card != null) PAINTK = PAINTPICK[(fix.deal.card * 3 + 1) % PAINTPICK.length];
    const MARK = KIND === 'Tyre on a Rope' || KIND === 'Knotted Rope' || KIND === 'Rope and Disc' ? 'Plain' : W(MARKS)[0];
    const STK0 = W(STUCKS);
    let STUCK = STK0[0];
    const STKM = STK0[3] ? STK0[3][Math.floor(r() * STK0[3].length)] : null;
    const NOTES = STUCK === 'Wind Booth\'s Banknotes';
    if (NOTES) STUCK = 'Nothing';
    const STUCKLABEL = NOTES ? 'Wind Booth\'s Banknotes (a Guest from Wind Booth)' : STKM && STKM[0] ? STUCK.replace('Lost Ball', 'Ball').replace(/^(A|An|One) /, (/^[AEIOU]/.test(STKM[0]) ? 'An ' : 'A ') + STKM[0] + ' ') : STUCK;
    // fireflies only come out at dusk: they bring the dusk with them
    if (STUCK === 'Fireflies' && LI[0] !== 'Blue Hour' && LI[0] !== 'Golden Hour') LI = LIGHTS[5];
    const SQUIRREL = STUCK === 'A Red Squirrel', FIREFLIES = STUCK === 'Fireflies';
    const rare = (SQUIRREL ? 2 : FIREFLIES ? 4 : 0) + (LI[0] === 'Snowy Morning' || LI[0] === 'Blossom Time' ? 2 : LI[0] === 'Blue Hour' ? 1 : 0) + (MARK === 'Initials, Mostly Worn Off' ? 3 : MARK !== 'Plain' ? 1 : 0) + (STAGE === 'Over the Cliff Edge' ? 1 : 0) + (ROPE[0] === 'Red Climbing Rope' ? 2 : 0);
    const STIER = FIREFLIES ? 'Legend' : NOTES ? 'Chase' : SQUIRREL ? 'Core' : 'Common', MTIER = MARK === 'Initials, Mostly Worn Off' ? 'Core' : 'Common';
    const BEST = RANK[STIER] >= RANK[MTIER] ? STIER : MTIER;
    const swingScore = Math.log(6 / KINDW[KIND]) + 0.5 * ((WOOD && (KIND === 'Plank Swing' || KIND === 'Rope and Disc') ? Math.log(4 / WOODW[WOOD]) : KIND === 'Painted Board' ? Math.log(3 / PAINTK[1]) : 0) + Math.log((CHAINED ? 2 : 5) / ROPEW[ROPE[0]]));
    const swingCt = swingScore >= SWCTT[2] ? 3 : swingScore >= SWCTT[1] ? 2 : swingScore >= SWCTT[0] ? 1 : 0;
    const stuckScore = Math.log(STMAX / stuckW(STK0, STKM || ['']));
    const STIERC = NOTES ? 'Chase' : TIERC[Math.max(RANK[STIER], stuckScore >= STCTT[2] ? 3 : stuckScore >= STCTT[1] ? 2 : stuckScore >= STCTT[0] ? 1 : 0)];
    const BESTC = TIERC[Math.max(swingCt, RANK[STIERC], RANK[MTIER])]; // the best by colour (art only: the tag)
    const GRADE = FIREFLIES ? 'Somebody\'s Whole Childhood' : NOTES ? 'Money Grows on Trees' : rare >= 4 ? 'Somebody\'s Whole Childhood' : rare >= 2 ? 'Well Loved' : 'A Good Swing';
    const FM = STAGE === 'Back Garden Frame' ? W(FRAMES) : null;
    // the last draw: the form within its slot and the place within its staging (every pick above, and so the Grade, as before).
    // Dealt, the form goes round its slot's forms, a different one each card; the place stays the draw's
    const u = r(), ks = KSIBS[KIND], ss = SSIBS[STAGE] || [STAGE], nk = ks.length;
    const FORM = fix.deal && fix.deal.card != null ? ks[(fix.deal.card * (nk === 3 ? 2 : 1) + 1) % nk] : ks[Math.min(nk - 1, Math.floor(u * nk))];
    const PLACE = ss[Math.min(ss.length - 1, Math.floor((u * nk - Math.floor(u * nk)) * ss.length))];
    const wd = WOOD || 'Oak', pt = PAINTK[0];
    const SWINGNAME = KIND === 'Knotted Rope' ? (FORM === 'Knotted Rope' ? 'Knotted ' + ROPE[0] : wd + ' Bosun\'s Chair on ' + ROPE[0]) : ({ 'Plank Swing': wd + ' Plank Swing', 'Chair Swing': wd + ' Chair Swing', 'Porch Bench': wd + ' Porch Bench', 'Log Seat': wd + ' Log Seat', 'Painted Board': pt + ' Painted Board', 'Painted Horse': pt + ' Painted Horse', 'Painted Rocket': pt + ' Painted Rocket', 'Tyre on a Rope': 'Tyre Swing', 'Flat Tyre': 'Flat Tyre Swing', 'Rope and Disc': wd + ' Disc Seat', 'Rope Ladder': wd + ' Rope Ladder', 'Trapeze Bar': wd + ' Trapeze Bar', 'Old Chain Swing': 'Old Iron Seat', 'Tractor Seat': pt + ' Tractor Seat', 'Saucer Seat': pt + ' Saucer Seat', 'Bucket Seat': pt + ' Bucket Seat' }[FORM] || FORM) + ' on ' + (WOOD === 'Weathered Grey' && ROPE[0] === 'Old Grey Rope' ? 'Old Rope' : ROPE[0]);
    const where = STAGE === 'Back Garden Frame' || PLACE === 'Beach Driftwood Frame' ? 'On the Shed Roof' : 'Up in the Tree';
    const rows = [['Swing', SWINGNAME], ['Where', PLACE], ['Light', LI[0]], ['Seat', MARK], [where, STUCKLABEL], ['Grade', GRADE]];
    if (FM) rows.push(['Frame', FM[0]]);
    rows.push(['__tier|Swing|' + SWINGNAME, TIERC[swingCt]]);
    if (STUCKLABEL !== 'Nothing') rows.push(['__tier|' + where + '|' + STUCKLABEL, STIERC]);
    return { rows, STAGE, PLACE, LI, KIND, FORM, CHAINED, ROPE, WOOD, PAINTK, MARK, STK0, STUCK, STKM, NOTES, STUCKLABEL, SQUIRREL, FIREFLIES, SWINGNAME, STIER, MTIER, swingCt, STIERC, BESTC, GRADE, FM, deal: fix.deal || null };
  }
  // tools/roll-measure.cjs, 1,000,000 calls of natural (--traits Grade)
  const JOINT = {"A Good Swing":630484,"Well Loved":297768,"Somebody's Whole Childhood":51946,"Money Grows on Trees":19802};
  // look traits, exact from the tables: Where (each staging's weight shared evenly by its places); Light (fireflies bring the dusk: a light that isn't Blue Hour or Golden Hour
  // turns to Blue Hour with them); Seat (no mark on a tyre, a disc or a knotted rope, after the frame's re-pick); Frame (only
  // on the back garden frame, '' elsewhere)
  const sum = l => l.reduce((t, e) => t + e[1], 0), share = (l, n) => l.filter(e => e[0] === n).reduce((t, e) => t + e[1], 0) / sum(l);
  const add = (o, k, p) => { o[k] = (o[k] || 0) + p; };
  const WHERE_V = {}, LIGHT_V = {}, SEAT_V = {}, FRAME_V = {};
  for (const e of STAGES) { const ss = SSIBS[e[0]] || [e[0]]; for (const p of ss) add(WHERE_V, p, e[1] / sum(STAGES) / ss.length); }
  { const ff = share(STUCKS, 'Fireflies');
    for (const e of LIGHTS) { const p = e[1] / sum(LIGHTS); if (e[0] === 'Blue Hour' || e[0] === 'Golden Hour') add(LIGHT_V, e[0], p); else { add(LIGHT_V, e[0], p * (1 - ff)); add(LIGHT_V, 'Blue Hour', p * ff); } } }
  for (const s of STAGES) {
    const ps = s[1] / sum(STAGES);
    for (const k of KINDS) {
      const pk = ps * k[1] / sum(KINDS), kinds = s[0] === 'Back Garden Frame' && (k[0] === 'Rope and Disc' || k[0] === 'Knotted Rope') ? FRAMEKINDS.map(f => [f[0], pk * f[1] / sum(FRAMEKINDS)]) : [[k[0], pk]];
      for (const [kd, p] of kinds) { if (kd === 'Tyre on a Rope' || kd === 'Knotted Rope' || kd === 'Rope and Disc') add(SEAT_V, 'Plain', p); else for (const m of MARKS) add(SEAT_V, m[0], p * m[1] / sum(MARKS)); }
    }
  }
  { const pf = share(STAGES, 'Back Garden Frame'); FRAME_V[''] = 1 - pf; for (const f of FRAMES) add(FRAME_V, f[0], pf * f[1] / sum(FRAMES)); }
  const traits = {
    'Swing': { list: true },
    'Where': { values: WHERE_V },
    'Light': { values: LIGHT_V },
    'Seat': { look: true, values: SEAT_V },
    'Up in the Tree': { list: true },
    'Grade': { look: true, joint: 'g1', values: ProtoRolls.marginal(JOINT, 0) },
    'On the Shed Roof': { list: true },
    'Frame': { look: true, values: FRAME_V },
  };
  // no fixOf: the rarest Grade (Money Grows on Trees, about 1 in 55) takes a few dozen tries of a few microseconds.
  // deal (the site's, at mint: { card, of }) rides in fix, so __pick keeps it; the lab deals nothing
  return { traits, natural, LIGHTS, JOINT, roll: (hash, deal) => ProtoRolls.byCell(hash, { natural, joint: JOINT, keys: ['Grade'], fixOf: deal && deal.card != null ? () => ({ deal: { card: deal.card, of: deal.of } }) : undefined }) };
})(Math));
// ==== end roll ====
Proto.add({
  num: 400,
  name: 'Swing', countTraits: ["Where", "Light"],
  fam: 'Minimal III',
  grid: 125,
  recipe: 'One empty swing per token, drawn big where it hangs in one strong light: what it is (a plank swing, a chair swing, a porch bench or a log seat in oak, pine, ash, elm or weathered grey; a painted board, a painted horse or a painted rocket in one of seven paints; a tyre swing or a flat tyre on three ropes; a disc seat, a rope ladder or a trapeze bar; a knotted climbing rope or a bosun’s chair; an old iron seat or a tractor seat; a rubber strap seat or a saucer seat; a baby seat or a bucket seat) and what it hangs from (hemp, nylon in blue, green or yellow, old grey, white cotton or red climbing rope, orange baler twine, or a rusty, galvanised, black or green coated chain), where (under an old limb, in an apple orchard, from a barn’s beam, over a cliff edge, from a willow over the pond, a back garden frame, a playground frame, low in the long grass, or a driftwood frame on the beach), the light and the season, what is carved or painted on the seat, and what is stuck up in the tree or on the shed roof: a ball, a frisbee, a paper plane, a shuttlecock, a tennis ball, a football, a cricket ball, a kite, a bobble hat, one trainer, a teddy, a mitten, a sock, a work glove, a carrier bag, a toy plane, a long scarf, a balloon on its string, a sun hat, a cap, a flip-flop, a wellington boot, a hula hoop, a skipping rope, a rag doll, a toy parachute man, a beach ball, a pinwheel, a yo-yo, a woolly jumper, a badminton racquet, a school tie or a bird’s nest, each in the colours it comes in; now and then a red squirrel lives up there, rarely a handful of Wind Booth’s banknotes are caught in the leaves, and very rarely fireflies come out at dusk. Leave it still and a small bird comes to ride the seat. A tag names the swing and anything rare in its rarity colour.',
  interactive: 'Grab the seat and let go, or tap it to push; push in time to go higher, and every high swing cuts a tally. Tap the tree to shake it, the sky for a gust (or drag for wind), the grass or the water; whatever falls out can be flung. Leave it still and see who comes.',
  music: true,
  seed: 3,
  make(c) {
    const S = c.size, ctx = c.ctx, G = 125, N = G * G;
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
    const leg = legOf(c, 'Swing', ['Exo-Dome Swing', 'Aurora Midnight', 'Prism-Arc Swing']);
    let sm = 0x2545f491; for (let i = 2; i < 66; i += 4) sm = Math.imul(sm ^ (parseInt(c.hash.substr(i, 4), 16) || 0), 0x9e3779b1) ^ (sm >>> 15);
    const R = () => { sm = (sm + 0x9e3779b9) | 0; let z = sm; z = Math.imul(z ^ (z >>> 16), 0x85ebca6b); z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35); return ((z ^ (z >>> 16)) >>> 0) / 4294967296; };
    for (let i = 0; i < 10; i++) R();
    const ri = n => Math.floor(R() * n);
    const W = l => { let s = 0; for (const e of l) s += e[1]; let r = R() * s; for (const e of l) { r -= e[1]; if (r < 0) return e; } return l[0]; };
    const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const mix = (a, b, u) => [Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), Math.round(a[2] + (b[2] - a[2]) * u)];
    const pk = q => (0xff000000 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0;
    const up = v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255];
    const H = h => pk(hx(h));
    const MV = (v, h, u) => pk(mix(up(v), hx(h), u));
    const hsh = (x, y) => { let q = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ 0x5bd1e995; q = Math.imul(q ^ (q >>> 15), 0x2c1b3c6d); return ((q ^ (q >>> 13)) >>> 0) / 4294967296; };
    const vn2 = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi; return (hsh(xi, yi) * (1 - fx) + hsh(xi + 1, yi) * fx) * (1 - fy) + (hsh(xi, yi + 1) * (1 - fx) + hsh(xi + 1, yi + 1) * fx) * fy; };

    // ---------------- the token ----------------
    // the swing, where it hangs, the light, the seat's mark, what is stuck up there, the Grade and the frame: rolled first (the
    // roll block above); the art draws what it's handed and keeps its own stream for everything else
    const RS = ProtoRolls.state(c, 400), LIGHTS = ProtoRolls.def(400).LIGHTS;
    const STAGE = RS.STAGE;
    const LI = RS.LI;
    const KIND = RS.KIND;
    // the form within the kind's slot and the place within the staging's (the roll's last draw): STAGE and KIND stay the slots
    // (the geometry, the physics), FORM and PLACE say what is drawn
    const FORM = RS.FORM || KIND, PLACE = RS.PLACE || STAGE;
    const ORCH = PLACE === 'Orchard Apple Tree', BARN = PLACE === 'Barn Beam', PLAY = PLACE === 'Playground Frame', BEACH = PLACE === 'Beach Driftwood Frame';
    // seats are drawn bigger than the ropes' scale (SC sets the ropes and the limb): ZS. Each form: its half width across (x SC),
    // how far it reaches past the rope's end along the limb (x the rope spacing), and how far it hangs below the rope's end (x SC)
    const ZS = 1.55;
    const FSZ = { 'Tyre on a Rope': [9.2, 0, 18.6], 'Flat Tyre': [9 * ZS, 0, 8.8], 'Knotted Rope': [4.4, 0, 6.5], 'Bosun\'s Chair': [5.5 * ZS + 1, 0, 3.6], 'Rope and Disc': [7 * ZS, 0, 6], 'Rope Ladder': [4.5 * ZS + 1, 0, 2.6], 'Trapeze Bar': [5.5 * ZS + 1, 0, 2.6],
      'Porch Bench': [4 * ZS, 0.18, 4], 'Painted Rocket': [4 * ZS, 0.45, 8.4], 'Painted Horse': [4 * ZS, 0.3, 9], 'Saucer Seat': [5.4 * ZS, 0.25, 5], 'Bucket Seat': [4 * ZS, 0, 6.6], 'Log Seat': [4 * ZS, 0, 5.2] }[FORM] || [4 * ZS, 0, 4.4];
    // prints.wtf's rarity tiers: [colour, dimmed ground]
    const TIER = { Common: ['#ffffff', '#8f8a9e'], Core: ['#4cc9f0', '#2a7898'], Chase: ['#ffd23f', '#a37f1a'], Legend: ['#ff6ad5', '#a33a8a'], Unique: ['#1afe49', '#1afe49'] };
    const RANK = { Common: 0, Core: 1, Chase: 2, Legend: 3 };
    const CHAINED = RS.CHAINED;
    const ROPE = RS.ROPE;
    // the plank's wood, or the board's paint, or the seat's rubber: named, and it shows
    const WOODS = { Oak: ['#d6a86c', '#b0844e', '#7e5834', '#4e341e'], Pine: ['#e8c890', '#c8a46a', '#987446', '#5e4426'], Ash: ['#e4d4b4', '#c4b08a', '#948060', '#5e503a'], 'Weathered Grey': ['#c4bcaa', '#9c9482', '#6e685a', '#443f36'], Elm: ['#c88a5a', '#a26a40', '#744a2a', '#46301a'] };
    const WOOD = RS.WOOD;
    const PAINTK = RS.PAINTK;
    const MARK = RS.MARK;
    const WIND = W([['Still', 3, 0.15], ['A Breeze', 5, 0.55], ['Gusty', 3, 1.1]]);
    // what is up in the tree (its name, make and the way it flies are the roll's)
    const STK0 = RS.STK0, STUCK = RS.STUCK, STKM = RS.STKM;
    const STK = STK0[2] || STK0[4] ? { mask: STK0[2], a: STKM && STKM[1], b: STKM && STKM[2], drag: STK0[4] || 0.05, ball: !!STK0[5] } : null;
    const NOTES = RS.NOTES;
    const STUCKLABEL = RS.STUCKLABEL;
    const LT = LI[2], SQUIRREL = RS.SQUIRREL, FIREFLIES = RS.FIREFLIES;
    const PAINT = PAINTK[2];
    const BIRDS = R() < 0.55;
    const SWINGNAME = RS.SWINGNAME;
    c.trait('Edition', leg ? 'Legendary \u00b7 ' + leg.name : 'Standard');
    for (const [k, v] of ProtoRolls.shown(c)) c.trait(k, v);
    let legT = null;
    if (leg) {
      const LR = leg.R;
      if (leg.id === 0) {
        legT = {
          atmo: LR.pick(['Amber Dustfall', 'Cobalt Methane', 'Crimson Ochre']),
          colony: LR.pick(['Geodesic Bio-Dome', 'Atmo-Processor Spires', 'Survey Rover & Pod']),
          orbit: LR.pick(['Ringed Twin Moons', 'Binary Crescent Moons', 'Orbital Elevator & Moons']),
        };
        c.trait('Exo Atmosphere', legT.atmo);
        c.trait('Colony Hardware', legT.colony);
        c.trait('Orbital Sky', legT.orbit);
      } else if (leg.id === 1) {
        legT = {
          pal: LR.pick(['Boreal Emerald', 'Solar Crimson', 'Arctic Violet']),
          sky: LR.pick(['Crescent & Stars', 'Meteor Shower', 'Full Polar Moon']),
          magic: LR.pick(['Frost & Snowglow', 'Stardust Motes', 'Ice Mirror']),
        };
        c.trait('Aurora Palette', legT.pal);
        c.trait('Celestial Sky', legT.sky);
        c.trait('Midnight Magic', legT.magic);
      } else {
        legT = {
          spec: LR.pick(['Cyan & Magenta', 'Iso-Gold & Cyan', 'Ultraviolet Prism']),
          tess: LR.pick(['Isometric Hard-Light', 'Circuit Monoliths', 'Prism Hex-Grid']),
          pulse: LR.pick(['Data-Stream Wave', 'Pendulum Light-Trail', 'Recognizer Grid-Sweep']),
        };
        c.trait('Prism Spectrum', legT.spec);
        c.trait('Block Tessellation', legT.tess);
        c.trait('Trace Pulse', legT.pulse);
      }
    }
    // the colours the art writes the swing and the thing up in the tree in (prints' re-tier) and the best of them; the Grade
    // from the old tiers (all the roll's)
    const TIERC = ['Common', 'Core', 'Chase', 'Legend'];
    const MTIER = RS.MTIER, swingCt = RS.swingCt, STIERC = RS.STIERC;
    const BESTC = RS.BESTC; // the best by colour (art only: the tag)
    const GRADE = RS.GRADE;

    // colour helpers: every object colour goes through the light's tint
    const TQ = q => LT.tint ? mix(q, hx(LT.tint[0]), LT.tint[1]) : q;
    const T = h => pk(TQ(hx(h)));
    const sk = LT.sky.map(hx), GR = LT.grass.map(H), EA = LT.earth.map(H), BK = LT.bark.map(H), LF = LT.leaf ? LT.leaf.map(H) : null, WA = LT.water.map(H);
    const LS = LT.sun ? (R() < 0.5 ? -1 : 1) : (R() < 0.7 ? -1 : 1);   // the light comes from this side
    let side = R() < 0.5 ? 1 : -1;
    const rim = LT.sun ? H('#ffd890') : LT.night ? H('#6a6e9e') : 0;

    // ---------------- layers ----------------
    const sky = new Uint32Array(N), mid = new Uint32Array(N), can = new Uint32Array(N), frm = new Uint32Array(N), frb = new Uint32Array(N), near = new Uint32Array(N), fg = new Uint32Array(N);
    const kind = new Uint8Array(N);   // 1 tree, 2 frame, 3 shed, 4 water, 5 ground
    const put = (L, x, y, v) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < G && y < G) L[y * G + x] = v; };
    const mark = (x, y, k) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < G && y < G) kind[y * G + x] = k; };

    // ---------------- staging geometry ----------------
    let SC = 1, DVX = side * 11, DVY = -5, PX, PY, LEN, HZ, GYF, TX = -99, TW = 16, tallyX = 0, tallyY = 0, tallyChalk = false;
    let surf = () => G;            // the y of whatever things land on at x
    let surfKind = () => 5;        // 5 ground, 4 water
    let shadowY = null;            // ground y under the seat, or null
    let reflA = 0, WY = 0, EX = 0, FAR = 'Rolling Hills';
    let thingHome = [60, 10];
    if (STAGE === 'Under the Old Limb') {
      SC = 1.8; GYF = 98 + ri(10); HZ = GYF; TX = side > 0 ? 13 + ri(8) : G - 14 - ri(8); TW = 17 + ri(5);
      PX = TX + side * (40 + ri(18)); PY = 19 + ri(7); LEN = GYF - 14 - PY;
      FAR = W([['Rolling Hills', 4], ['The Sea', 2], ['Fields and Hedges', 3], ['A Far Town', 2]])[0];
      if (ORCH) FAR = 'Orchard'; else if (BARN) FAR = 'Fields and Hedges';
      surf = () => GYF; shadowY = GYF + 2; tallyX = TX - 4; tallyY = GYF - 38;
    } else if (STAGE === 'Over the Cliff Edge') {
      SC = 1.7; GYF = 90 + ri(8); HZ = 48 + ri(10); EX = side > 0 ? 54 + ri(10) : G - 55 - ri(10);
      TX = side > 0 ? 17 + ri(6) : G - 18 - ri(6); TW = 14 + ri(4);
      PX = EX + side * (6 + ri(8)); PY = 17 + ri(6); LEN = GYF - 8 - PY;
      FAR = 'Headland';
      surf = x => (side > 0 ? x < EX : x > EX) ? GYF : G - 3; surfKind = x => (side > 0 ? x < EX : x > EX) ? 5 : 4;
      tallyX = TX - 4; tallyY = GYF - 36;
    } else if (STAGE === 'Willow over the Pond') {
      SC = 1.7; WY = 82 + ri(8); HZ = WY - 5; GYF = 106 + ri(6); EX = side > 0 ? 30 + ri(8) : G - 31 - ri(8);
      TX = side > 0 ? 12 + ri(5) : G - 13 - ri(5); TW = 15 + ri(4);
      PX = TX + side * (44 + ri(12)); PY = 22 + ri(6); LEN = WY + 6 - PY;
      reflA = PY + LEN + Math.round(2 * SC) + 1; FAR = 'Far Bank';
      surf = x => (side > 0 ? x < EX : x > EX) ? GYF : WY + 6 + Math.round((G - WY) * 0.35); surfKind = x => (side > 0 ? x < EX : x > EX) ? 5 : 4;
      tallyX = TX - 4; tallyY = GYF - 40;
    } else if (STAGE === 'Back Garden Frame') {
      SC = 1.7; DVX = side * 10; DVY = -4; GYF = 110 + ri(4); HZ = 58 + ri(6);
      PX = (side > 0 ? 22 + ri(8) : G - 23 - ri(8)) + DVX * SC * 0.9; PY = 36 + ri(6) + DVY * SC * 0.9 + 2; LEN = GYF - 14 - PY;
      FAR = 'Garden'; surf = () => GYF; shadowY = GYF + 1; tallyChalk = true;
    } else {
      SC = 2.3; HZ = 102 + ri(8); GYF = HZ;
      PX = 46 + ri(30); PY = BEACH ? 13 : 22; LEN = HZ - 4 - PY;   // the limb low enough that the far rope's tie point is in the picture
      TX = side > 0 ? 5 : G - 6; TW = 22;
      FAR = W([['Rolling Hills', 3], ['The Sea', 2], ['Fields and Hedges', 3]])[0];
      if (BEACH) { FAR = 'The Sea'; TX = side > 0 ? 8 : G - 9; TW = 9; }
      surf = () => G - 6; tallyX = side > 0 ? 3 : G - 15; tallyY = 52;
    }
    { const drop = FSZ[2] * SC + 3; if (PY + LEN + drop > G - 2) { LEN = Math.round(G - 2 - drop - PY); if (STAGE === 'Willow over the Pond') reflA = PY + LEN + Math.round(2 * SC) + 1; } }
    const DX = DVX * SC, DY = DVY * SC, OX2 = DX * 1.6, OY2 = DY * 1.6;
    // the swing's arc runs out toward you at a slant (the limb goes back into the picture), so its side-to-side reach is foreshortened
    // just enough that a high swing stays in the picture: the seat still climbs as high, it just comes forward instead of out of frame
    const KF = (() => { const c0 = PX + DX / 2, half = Math.abs(DX) * (0.5 + FSZ[1]) + FSZ[0] * SC, lo = STAGE === 'Low in the Long Grass', s1 = LEN * Math.sin(lo ? 0.62 : 1), s2 = LEN * Math.sin(lo ? 0.8 : 1.25);
      return Math.max(0.45, Math.min(1, (G - 3 - c0 - half) / s1, (c0 - 3 - half) / s1, (G - 3 - c0) / s2, (c0 - 3) / s2)); })();
    if (STAGE !== 'Low in the Long Grass' && STAGE !== 'Back Garden Frame') thingHome = [Math.round(PX + DVX * 1.6 + side * 6), Math.round(PY - 9)];

    // ---------------- sky ----------------
    for (let y = 0; y < G; y++) {
      const u = Math.min(1, Math.max(0, y / HZ)) * 3, i = Math.min(2, Math.floor(u)), v = pk(mix(sk[i], sk[i + 1], u - i));
      sky.fill(v, y * G, y * G + G);
    }
    let SUNX = LS < 0 ? 22 : 102, SUNY = HZ - 13;
    // the light: its colour, the colour of the shade, how strong; where it comes from (the low sun itself, or off the top corner)
    const LG = { 'High Summer': ['#fff2c0', '#16285a', 0.4], 'Golden Hour': ['#ffa458', '#30223e', 0.54], 'Autumn Afternoon': ['#ffd488', '#282236', 0.46], 'Before the Storm': ['#ffd09a', '#1c2432', 0.46], 'Snowy Morning': ['#fff0dc', '#3e4c78', 0.36], 'Blue Hour': ['#ff9488', '#06081c', 0.42], 'Blossom Time': ['#fff0dc', '#343466', 0.38] }[LI[0]];
    const daySun = !LT.sun && !LT.night && !LT.snow;
    const GLW = hx(LG[0]), SHD = hx(LG[1]), GKK = LG[2], GX = LT.sun ? SUNX : daySun ? (LS < 0 ? 16 : G - 16) : LS < 0 ? -12 : G + 12, GY = LT.sun ? SUNY : LT.night ? HZ - 4 : daySun ? 9 : 6;
    const glowAt = (x, y, rad) => GKK * Math.exp(-Math.pow(Math.hypot(x - GX, (y - GY) * 1.1) / rad, 1.2));
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const a = Math.round(glowAt(x, y, LT.sun ? 46 : 70) * 36) / 36; if (a > 0) sky[y * G + x] = pk(mix(up(sky[y * G + x]), GLW, a));
    }
    if (LT.sun || daySun) for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) {
      // the sun itself (low, or high in the corner behind the leaves): a white-hot core, a warm rim, one soft edge
      const d = Math.hypot(x, y), X = GX + x, Y = GY + y; if (X < 0 || Y < 0 || X >= G || Y >= G) continue;
      if (d <= 3.6) sky[Y * G + X] = pk(mix(GLW, [255, 255, 255], 0.88)); else if (d <= 5.4) sky[Y * G + X] = pk(mix(GLW, [255, 255, 255], 0.5)); else if (d <= 6.3) sky[Y * G + X] = pk(mix(up(sky[Y * G + X]), mix(GLW, [255, 255, 255], 0.4), 0.5));
    }
    const twinkle = [];
    if (LT.night) {
      const MX = LS < 0 ? 24 : 100, MY = 16 + ri(8);
      for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) { const d = Math.hypot(x, y); if (d >= 4.5 && d < 14) { const a = Math.round(0.3 * Math.exp(-(d - 4.5) / 3.2) * 24) / 24; if (a > 0) put(sky, MX + x, MY + y, MV(sky[Math.max(0, Math.min(G - 1, MY + y)) * G + Math.max(0, Math.min(G - 1, MX + x))], '#a6a8d8', a)); } }
      for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { if (x * x + y * y > 18) continue; const sh = (x + LS * 2) ** 2 + (y + 1) ** 2 < 10; put(sky, MX + x, MY + y, sh ? H('#c8c6d8') : (x === 1 && y === -1) || (x === -2 && y === 1) ? H('#d8d4c0') : H('#f6f2dc')); }
      for (let k = 0; k < 26; k++) { const x = ri(G), y = ri(Math.round(HZ * 0.6)); if (Math.hypot(x - MX, y - MY) < 12) continue; put(sky, x, y, k % 5 ? MV(sky[y * G + x], '#ffffff', 0.55) : H('#fff4d8')); if (k % 9 === 0) twinkle.push([x, y]); }
    }
    // clouds: sprites built from puffs, flat bottoms, lit on the light side
    const clouds = [];
    const ncl = LT.night ? 2 : LT === LIGHTS[3][2] ? 6 : LT.snow ? 2 : 3 + ri(2);
    for (let k = 0; k < ncl; k++) {
      const w = (LT === LIGHTS[3][2] ? 30 : 18) + ri(22), h = Math.round(w * 0.3) + 3 + ri(3), spr = new Uint32Array(w * h), puffs = [];
      const np = 3 + Math.floor(w / 8);
      const rMax = (h - 1) / 1.62; for (let p = 0; p < np; p++) { const u = (p + 0.5) / np, r = 1.6 + (rMax - 1.6) * Math.pow(Math.sin(u * Math.PI), 0.6) * (0.72 + R() * 0.28); puffs.push([1 + r * 0.6 + (w - 2 - r * 1.2) * u + (R() - 0.5) * 1.5, h - 1 - r * 0.62, r]); }
      const cl = LT.cl.map(H);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let best = null, bd = 9;
        for (const p of puffs) { const d = Math.hypot(x + 0.5 - p[0], y + 0.5 - p[1]) / p[2]; if (d < bd) { bd = d; best = p; } }
        if (!best || bd > 1) continue;
        const nx = (x + 0.5 - best[0]) / best[2], ny = (y + 0.5 - best[1]) / best[2], l = -nx * LS * 0.6 - ny * 0.8;
        spr[y * w + x] = y >= h - 2 ? cl[2] : l > 0.35 ? cl[0] : l > -0.3 ? cl[1] : cl[2];
      }
      clouds.push({ spr, w, h, x0: R() * (G + 40), y: 4 + ri(Math.max(8, HZ - 30)), v: 0.6 + R() * 1.2 });
    }

    // ---------------- far land ----------------
    const farQ = hx(LT.far), skyLow = sk[3];
    function hills(base) {
      for (let li = 0; li < 3; li++) {
        const amp = 3 + li * 1.5, ph = R() * 9, f = 0.02 + R() * 0.03, top = base - 13 + li * 4;
        const col = pk(mix(mix(farQ, hx(LT.grass[2]), li * 0.3), skyLow, 0.45 - li * 0.15)), lit = pk(mix(up(col), skyLow, 0.18));
        for (let x = 0; x < G; x++) {
          const y0 = Math.round(top + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.7 + ph * 2) * 1.2);
          for (let y = y0; y < base; y++) put(mid, x, y, y === y0 ? lit : col);
          if (li === 2 && (x * 7 + ri(3)) % 23 === 0 && y0 < base - 2) {   // hedge trees on the nearest hill
            const tr = 2 + ri(2), tc = pk(mix(hx(LT.grass[3]), skyLow, 0.25));
            for (let dy = -tr; dy <= tr; dy++) for (let dx = -tr; dx <= tr; dx++) if (dx * dx + dy * dy <= tr * tr) put(mid, x + dx, y0 - tr + dy, dx * -LS + dy < -1 ? pk(mix(up(tc), hx(LT.grass[1]), 0.5)) : tc);
          }
        }
      }
    }
    function sea(hzY, base) {
      const w0 = hx(LT.water[0]), w2 = hx(LT.water[2]);
      for (let y = hzY; y < base; y++) { const u = (y - hzY) / Math.max(1, base - hzY), q = pk(mix(mix(w0, skyLow, 0.35), w2, u * 0.7)); for (let x = 0; x < G; x++) { put(mid, x, y, y === hzY ? pk(mix(skyLow, w0, 0.3)) : q); mark(x, y, 4); } }
      // wave crests and troughs: short lit and dark dashes, longer and further apart as they come nearer
      for (let y = hzY + 2; y < base; y++) { const u = (y - hzY) / Math.max(1, base - hzY), L = 2 + Math.round(u * 7), row = mid[y * G]; for (let x = 0; x < G; x += L) { const h2 = hsh(Math.floor(x / L) + y * 31, y); if (h2 < 0.05 + u * 0.03) for (let k = 0; k < L - 1 && x + k < G; k++) put(mid, x + k, y, pk(mix(up(row), skyLow, 0.28))); else if (h2 > 0.95 && y + 1 < base) for (let k = 0; k < L - 1 && x + k < G; k++) put(mid, x + k, y, pk(mix(up(row), hx(LT.water[2]), 0.3))); } }
      if (LT.sun) for (let y = hzY + 1; y < base; y++) for (let x = SUNX - 3; x <= SUNX + 3; x++) if ((x * 3 + y * 5) % 7 < 2 + (y - hzY) % 2) put(mid, x, y, H('#ffe2a0'));
    }
    function fields(base) {
      const cols = [LT.grass[1], LT.grass[2], LT.earth[0], LT.grass[0], '#d8c060'].map(h => pk(mix(mix(hx(LT.snow ? LT.grass[1] : h), farQ, 0.4), skyLow, 0.25)));
      const hedge = pk(mix(hx(LT.grass[3]), skyLow, 0.2)), hedgeLit = pk(mix(hx(LT.grass[2]), skyLow, 0.2));
      const rows = []; let y = base - 16, r = 0;
      while (y < base) { rows.push(y); y += 2 + r + ri(2); r++; }
      for (let i = 0; i < rows.length; i++) {
        const y0 = rows[i], y1 = i + 1 < rows.length ? rows[i + 1] : base; let x = -ri(30);
        while (x < G) { const w = 18 + ri(30), col = cols[ri(5)]; for (let yy = y0; yy < y1; yy++) for (let xx = x; xx < x + w; xx++) put(mid, xx, yy, col); x += w; }
        if (i % 2 === 0) for (let xx = 0; xx < G; xx++) { put(mid, xx, y0, hedge); if ((xx * 13 + i * 7) % 17 < 3) { put(mid, xx, y0 - 1, hedge); if ((xx * 13 + i * 7) % 17 === 1) { put(mid, xx, y0 - 2, hedgeLit); put(mid, xx - 1, y0 - 1, hedgeLit); } } }
      }
    }
    function town(base) {
      hills(base);
      const tc = pk(mix(farQ, skyLow, 0.2)), roof = pk(mix(hx('#7a4a44'), skyLow, 0.45));
      const x0 = LS < 0 ? 70 + ri(20) : 10 + ri(20);
      for (let k = 0; k < 7; k++) {
        const bx = x0 + k * 5 + ri(2), bh = 4 + ri(4), by = base - 10 + ri(2);
        for (let y = by - bh; y < by + 4; y++) for (let x = bx; x < bx + 5; x++) put(mid, x, y, y < by - bh + 2 ? roof : tc);
        if (LT.night) put(mid, bx + 2, by - bh + 3, H('#ffd27a'));
      }
      const sx = x0 + 18; for (let y = base - 26; y < base - 8; y++) for (let x = sx - (y > base - 16 ? 1 : 0); x <= sx + (y > base - 16 ? 1 : 0); x++) put(mid, x, y, tc);
    }
    // an orchard: rows of round little apple trees going back over the hills
    function orchard(base) {
      hills(base - 3);
      const fruit = LF && !LT.petals ? T(LT.night ? '#8a3a50' : '#d8402a') : 0;
      for (let row = 0; row < 3; row++) {
        const y0 = base - 9 + row * 3, r0 = 2 + row, gap = 9 + row * 3;
        const col = LF ? pk(mix(mix(hx(LT.leaf[1 + (row < 2 ? 1 : 0)]), farQ, 0.45 - row * 0.13), skyLow, 0.3 - row * 0.08)) : pk(mix(hx(LT.bark[2]), skyLow, 0.45 - row * 0.1)), lit = pk(mix(up(col), skyLow, 0.2)), tk = pk(mix(hx(LT.bark[2]), skyLow, 0.4 - row * 0.1));
        for (let x = -ri(gap); x < G + 6; x += gap + ri(3)) {
          for (let y = y0; y <= y0 + r0 + 2; y++) put(mid, x, y, tk);
          for (let dy = -r0; dy <= r0; dy++) for (let dx = -r0; dx <= r0; dx++) if (dx * dx + dy * dy <= r0 * r0 + 1) put(mid, x + dx, y0 + dy, LF ? (dx * -LS + dy < -1 ? lit : col) : ((dx + dy) % 2 ? tk : 0) || mid[(y0 + dy) * G + x + dx]);
          if (fruit && row === 2) { put(mid, x - 1, y0, fruit); put(mid, x + 2, y0 + 1, fruit); }
        }
      }
    }
    if (FAR === 'Orchard') orchard(HZ);
    else if (FAR === 'Rolling Hills') hills(HZ);
    else if (FAR === 'The Sea') { sea(HZ - 13, HZ); }
    else if (FAR === 'Fields and Hedges') fields(HZ);
    else if (FAR === 'A Far Town') town(HZ);
    else if (FAR === 'Headland') {
      sea(HZ, G);
      const hd = LS < 0 ? 1 : -1, hx0 = hd > 0 ? G - 1 : 0, col = pk(mix(farQ, skyLow, 0.4)), lit = pk(mix(farQ, skyLow, 0.6));
      for (let k = 0; k < 40; k++) { const x = hx0 - hd * k, top = HZ - Math.round(Math.max(0, 9 - k * 0.22) + Math.sin(k * 0.3) * 1.2); for (let y = top; y <= HZ; y++) put(mid, x, y, y === top ? lit : col); }
    } else if (FAR === 'Far Bank') {
      hills(HZ);
      const bank = pk(mix(hx(LT.grass[2]), skyLow, 0.25)), reed = pk(mix(hx(LT.grass[1]), skyLow, 0.15));
      for (let x = 0; x < G; x++) { for (let y = HZ; y < WY; y++) put(mid, x, y, y === HZ ? reed : bank); if ((x * 5) % 7 === 0) for (let y = HZ - 2 - (x % 3); y < HZ; y++) put(mid, x, y, reed); }
      // the pond: the far bank and sky mirrored, darker with depth
      for (let y = WY; y < G; y++) for (let x = 0; x < G; x++) {
        const my = 2 * WY - 1 - y, src = my >= 0 ? (mid[my * G + x] || sky[my * G + x]) : sky[x], u = Math.min(1, (y - WY) / (G - WY));
        put(mid, x, y, pk(mix(mix(up(src), hx(LT.water[1]), 0.45), hx(LT.water[2]), u * 0.55))); mark(x, y, 4);
      }
      for (let x = 0; x < G; x++) put(mid, x, WY, pk(mix(hx(LT.water[0]), skyLow, 0.4)));
    }

    // ---------------- ground ----------------
    function groundAt(x0, x1, gy) {
      for (let x = x0; x <= x1; x++) {
        const y0 = gy(x), b1 = y0 + 4 + Math.round(Math.sin(x * 0.15) * 1), b2 = G - 12 + Math.round(Math.sin(x * 0.09 + 1) * 2);
        for (let y = y0; y < G; y++) { put(mid, x, y, y === y0 ? GR[0] : y < b1 ? GR[1] : y < b2 ? GR[2] : GR[3]); mark(x, y, 5); }
      }
    }
    const tufts = [];
    function addTufts(n, x0, x1, gy, yr) { for (let k = 0; k < n; k++) { const x = x0 + ri(x1 - x0 + 1), y = gy(x) + 2 + ri(yr); if (y >= G) continue; tufts.push({ x, y, h: 2 + ri(3) + Math.floor((y - gy(x)) / 8), ph: R() * 6, lit: R() < 0.5 }); } }
    function worn(cx, cy, rx) {
      const e0 = LT.snow ? H('#cfc6bc') : EA[0], e1 = LT.snow ? H('#aaa096') : EA[1];
      for (let y = -3; y <= 3; y++) for (let x = -rx; x <= rx; x++) { const d = (x / rx) ** 2 + (y / 3) ** 2; if (d < 1) put(mid, cx + x, cy + y, d > 0.6 ? MV(e0, LT.grass[1], 0.5) : (x + y * 3) % 7 === 0 ? e1 : e0); }
    }

    // ---------------- tree painters ----------------
    const lx = LS * -1; // the shaded side is -LS... a unit sign for "towards the light"
    function trunk(L, cx0, yTop, yBot, tw, lean, flare) {
      const ph = R() * 9;
      for (let y = yTop; y < yBot; y++) {
        const fl = flare ? Math.max(0, 6 - (yBot - y)) ** 1.4 * 0.7 : 0, hw = tw / 2 + fl, cx = cx0 + lean * (yBot - y);
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const rel = (x + 0.5 - cx) / hw; if (Math.abs(rel) > 1) continue;
          const toL = rel * LS;   // +1 at the lit edge
          const furrow = Math.round(x - cx + Math.sin(y * 0.22 + ph + x * 0.3) * 0.9) % 4 === 0 && Math.abs(rel) < 0.88;
          let v = toL > 0.5 ? BK[0] : toL < -0.45 ? BK[2] : BK[1];
          if (furrow) v = toL > 0.5 ? BK[1] : BK[2] === v ? BK[3] : BK[2];
          if (toL < -0.88) v = BK[3];
          if (rim && toL > 0.86) v = rim;
          put(L, x, y, v); mark(x, y, 1);
        }
      }
    }
    function bough(L, x0, y0, x1, y1, w0, w1) {
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) * 2;
      for (let i = 0; i <= n; i++) {
        const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * 5 + x0) * 0.8, w = w0 + (w1 - w0) * u;
        for (let k = -Math.ceil(w / 2); k <= Math.ceil(w / 2); k++) {
          if (Math.abs(k) > w / 2 + 0.3) continue;
          const yy = Math.round(y + k), r = k / (w / 2 + 0.01);
          let v = r < -0.5 ? BK[0] : r > 0.45 ? BK[2] : BK[1];
          if (r > 0.85) v = BK[3];
          if (((Math.round(x) * 3 + yy) % 7 === 0) && Math.abs(r) < 0.6) v = BK[2];
          put(L, Math.round(x), yy, v); mark(Math.round(x), yy, 1);
        }
        if (LT.snow) { const yy = Math.round(y - w / 2 - 0.5); put(L, Math.round(x), yy, H('#f8fbff')); if (w > 3) put(L, Math.round(x), yy - 1, H('#e4ecf8')); }
      }
    }
    function twigs(L, x, y, ang, len, depth) {
      if (depth <= 0 || len < 3) return;
      const x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len;
      bough(L, x, y, x1, y1, Math.max(1, depth * 0.7), Math.max(1, depth * 0.5));
      twigs(L, x1, y1, ang - 0.45 - R() * 0.3, len * 0.7, depth - 1);
      twigs(L, x1, y1, ang + 0.35 + R() * 0.3, len * 0.65, depth - 1);
    }
    function clump(L, cx, cy, r, back, pal) {
      const P = pal || LF; if (!P) return;
      const ph = R() * 6;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy), edge = r - 0.4 + Math.sin(Math.atan2(dy, dx) * 5 + ph) * 0.9;
        if (d > edge) continue;
        const l = (dx * LS * 0.62 - dy * 0.78) / r;
        let i = l > 0.38 ? 0 : l > -0.1 ? 1 : l > -0.55 ? 2 : 3;
        if (d > edge - 1.1 && dy > 0) i = 3;
        if (i < 2 && ((cx + dx) * 2 + (cy + dy) * 5) % 11 === 0) i++;          // little leaf breaks
        if (i === 1 && ((cx + dx) + (cy + dy) * 3) % 13 === 0) i = 0;
        if (back) i = Math.min(3, i + 1);
        let v = P[i];
        if (rim && l > 0.7 && d > edge - 1.2) v = rim;
        put(L, cx + dx, cy + dy, v); mark(cx + dx, cy + dy, 1);
      }
    }
    function canopyOver(x0, x1, yMax, n) {
      const list = [];
      for (let k = 0; k < n; k++) { const x = x0 + R() * (x1 - x0), y = -4 + R() * (yMax + 4), r = 5 + ri(6); list.push([Math.round(x), Math.round(y), r, R() < 0.35]); }
      list.sort((a, b) => (b[3] - a[3]) || (a[1] - b[1]));
      for (const q of list) clump(can, q[0], q[1], q[2], q[3]);
    }
    const limbY = x => PY - 3 + (x - PX) * DVY / DVX;
    // ---------------- the places that share a staging ----------------
    // the barn: its board-and-batten end wall at the side, the hayloft door open over the beam the swing hangs from, the big doors below
    function barnWall() {
      const xa = side > 0 ? 0 : Math.round(TX - TW / 2) - 2, xb = side > 0 ? Math.round(TX + TW / 2) + 2 : G - 1, edge = side > 0 ? xb : xa;
      const bw = (R() < 0.6 ? ['#c8523e', '#a8402f', '#7c2e26', '#4e1c18'] : ['#b8a88c', '#98886e', '#6e624e', '#484032']).map(T), stone = [T('#9a948a'), T('#78726a')], trim = T('#ece6d8');
      const ly = Math.round(limbY(edge)), d0 = ly - 24, d1 = ly - 4, g0 = GYF - 30;
      for (let y = 0; y < GYF + 2; y++) for (let x = xa; x <= xb; x++) {
        const te = Math.abs(x - edge); let v = (((x - xa) % 5) + 5) % 5 === 4 ? bw[3] : (x - (xa + xb) / 2) * LS > 0 ? bw[0] : bw[1];
        if (te < 2) v = bw[2];
        if (y >= d0 && y < d1 && te >= 3 && te < 14) v = y >= d1 - 3 ? ((x + y) % 2 ? T('#e2c464') : T('#b8963a')) : T('#1c140e');
        else if ((y === d0 - 1 || y === d1) && te >= 2 && te < 15) v = bw[3];
        if (y >= g0 && y < GYF - 3 && te >= 3 && te <= 15) { const u = (te - 3) / 12, w = (y - g0) / 27; if (te === 3 || te === 15 || y === g0 || Math.abs(u - w) < 0.07 || Math.abs(1 - u - w) < 0.07) v = trim; }
        if (y > GYF - 4) v = (x + y * 2) % 5 ? stone[0] : stone[1];
        put(near, x, y, v); mark(x, y, 3);
      }
      tallyChalk = true; tallyX = Math.round((xa + xb) / 2) - 4; tallyY = g0 - 9;
    }
    function beam(x0, x1) {   // a squared oak beam out of the barn
      const bc = ['#8a6a4a', '#6a4e36', '#4a3624', '#2e2016'].map(T);
      for (let x = Math.round(Math.min(x0, x1)); x <= Math.round(Math.max(x0, x1)); x++) { const y0 = Math.round(limbY(x)); for (let k = -2; k <= 2; k++) { put(mid, x, y0 + k, k === -2 ? bc[0] : k === 2 ? bc[3] : (x * 3 + k * 5) % 11 === 0 ? bc[2] : bc[1]); mark(x, y0 + k, 1); } if (LT.snow) put(mid, x, y0 - 3, H('#f6f9ff')); }
      const xe2 = Math.round(x1), ye = Math.round(limbY(x1)); for (let k = -2; k <= 2; k++) { put(mid, xe2, ye + k, bc[0]); put(mid, xe2 - side, ye + k, bc[0]); }
    }
    function farmyard() {   // bare earth trodden into the grass, straw, a bale by the wall
      const straw = T('#e2c464'), straw2 = T('#b8963a');
      if (!LT.snow) for (let y = GYF + 1; y < G; y++) for (let x = 0; x < G; x++) if (vn2(x / 7, y / 3) > 0.5) put(mid, x, y, (x + y * 3) % 7 ? EA[0] : EA[1]);
      for (let k = 0; k < 40; k++) { const x = ri(G), y = GYF + 2 + ri(G - GYF - 3); put(mid, x, y, straw); put(mid, x + 1, y + (k % 2 ? 1 : -1), straw2); }
      const bx0 = side > 0 ? Math.round(TX + TW / 2) + 4 : Math.round(TX - TW / 2) - 18;
      for (let y = GYF - 6; y < GYF + 2; y++) for (let x = bx0; x < bx0 + 14; x++) put(mid, x, y, y === GYF - 6 ? T('#f0d880') : (x - bx0) % 5 === 2 ? T('#8a6a2a') : (x + y) % 3 ? straw : straw2);
    }
    function apples() {   // apples in the leaves (or none in blossom time), a few fallen in the grass
      if (!LF || LT.petals) return;
      const ac = (LT.night ? ['#8a3a50', '#5a2434'] : LI[0] === 'High Summer' && R() < 0.4 ? ['#b8d048', '#7a9a2a'] : ['#e04a2e', '#a02a1e']).map(T), hl = MV(ac[0], '#ffffff', 0.5), at = [];
      for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) if (can[y * G + x] && can[(y + 1) * G + x] && hsh(x * 3 + 7, y * 5 + 1) < 0.024) at.push([x, y]);
      for (const [x, y] of at) { put(can, x, y, ac[0]); put(can, x + 1, y, ac[0]); put(can, x, y + 1, ac[1]); put(can, x + 1, y + 1, ac[1]); put(can, x + (LS < 0 ? 0 : 1), y, hl); }
      for (let k = 0; k < 7; k++) { const x = Math.round(TX + side * (8 + ri(40))), y = GYF + 2 + ri(8); put(mid, x, y, ac[0]); put(mid, x + 1, y, ac[1]); }
    }
    function railings(FB) {   // the playground's railings
      const rc = T('#2e4a3c'), rl = T('#6a8a76'), rd = T('#1e3028');
      for (let x = 0; x < G; x++) { if (x % 3 === 0) { for (let y = FB - 13; y < FB; y++) put(mid, x, y, x % 6 ? rl : rc); put(mid, x, FB - 14, rl); } put(mid, x, FB - 11, rd); put(mid, x, FB - 3, rd); }
    }
    function playSurface(FB) {   // rubber safety tiles
      const pc = LT.snow ? [H('#eef2f8'), H('#dfe6f0')] : (R() < 0.5 ? ['#b8604a', '#a45240'] : ['#4e9a62', '#438a56']).map(T);
      for (let y = FB; y < G; y++) for (let x = 0; x < G; x++) { const s = Math.floor((x - y * DVX / DVY) / 10), r = Math.floor((y - FB) / 5); put(mid, x, y, y === FB ? GR[2] : (((s + r) % 2) + 2) % 2 ? pc[0] : pc[1]); mark(x, y, 5); }
    }
    function slide(sx0, sw, FB) {   // a slide by the park hut
      const cc = (LT.night ? ['#a89a4a', '#7a6e34'] : ['#f2c23a', '#c89a22']).map(T), lc = [T('#8a96a6'), T('#5e6a7a')];
      const dir = side > 0 ? -1 : 1, lx = side > 0 ? sx0 - 6 : sx0 + sw + 5, top = FB - 18, base = FB + 5;
      for (let y = top; y <= base; y++) { put(mid, lx, y, lc[1]); put(mid, lx - dir * 4, y, lc[0]); if ((y - top) % 3 === 0) for (let k = 0; k <= 4; k++) put(mid, lx - dir * k, y, lc[0]); mark(lx, y, 3); mark(lx - dir * 4, y, 3); }
      for (let i = 0; i <= 22; i++) { const x = lx + dir * i, y = Math.round(top + (base - 2 - top) * Math.min(1, i / 19)); for (let k = -1; k <= 1; k++) { put(mid, x, y + k, k < 1 ? cc[0] : cc[1]); mark(x, y + k, 3); } put(mid, x, y - 2, cc[1]); }
    }
    // the beach: sand, beach huts along the top, a driftwood frame, marram grass
    function beach() {
      const SD = (LT.snow ? ['#f4f6fa', '#e2e8f0', '#c8d0de', '#a8b4c6'] : ['#eedaa6', '#dcc48e', '#c2a874', '#a08a5c']).map(T);
      for (let y = HZ; y < G; y++) for (let x = 0; x < G; x++) { let v = y < HZ + 2 ? SD[2] : y < HZ + 6 ? SD[1] : SD[0]; if (hsh(x, y * 3) < 0.05) v = SD[y < HZ + 6 ? 3 : 2]; if (y === HZ) v = T('#f4f6f8'); put(mid, x, y, v); mark(x, y, 5); }
      for (let k = 0; k < 12; k++) { const x = ri(G), y = HZ + 4 + ri(Math.max(1, G - HZ - 5)); put(mid, x, y, k % 3 ? SD[3] : T('#f8f0e4')); if (k % 3 === 0) put(mid, x + 1, y, T('#e8c8b8')); }
      const hc = ['#d8483a', '#3a78c8', '#f0c040', '#4aa86a', '#e888b0'], h0 = ri(5), hx0 = side > 0 ? G - 33 : 2;
      for (let k = 0; k < 3; k++) {
        const x0 = hx0 + k * 11, hb = HZ + 1, ht = hb - 10, c1 = T(hc[(h0 + k) % 5]), c2 = T('#f4f0e6'), rf = T('#5a4a4a'), dk = MV(c1, '#000000', 0.4);
        for (let y = ht; y <= hb; y++) for (let x = x0; x < x0 + 9; x++) { put(mid, x, y, x >= x0 + 3 && x < x0 + 6 && y >= ht + 3 ? dk : (x - x0) % 2 ? c1 : c2); mark(x, y, 3); }
        for (let r = 0; r < 4; r++) for (let x = x0 - 1 + r; x < x0 + 10 - r; x++) { put(mid, x, ht - 1 - r, r === 0 ? rf : MV(rf, '#ffffff', 0.15)); mark(x, ht - 1 - r, 3); }
        if (LT.snow) for (let x = x0; x < x0 + 9; x++) put(mid, x, ht - 4 + Math.abs(x - x0 - 4) * 0 , H('#f6f9ff'));
        if (k === 1) thingHome = [x0 + 4, ht - 7];
      }
      const DW = ['#e2dace', '#bcb2a2', '#948a78', '#6a6254'].map(T), xe2 = PX + DX * 1.45;
      const post = (L, cx, y0, y1, w) => { for (let y = Math.max(0, Math.round(y0)); y < y1; y++) for (let x = Math.round(cx - w / 2); x <= Math.round(cx + w / 2); x++) { const rel = (x + 0.5 - cx) / (w / 2), toL = rel * LS; let v = toL > 0.45 ? DW[0] : toL < -0.5 ? DW[2] : DW[1]; if (Math.round(x * 1.7 + Math.sin(y * 0.2 + x) * 1.3) % 4 === 0 && Math.abs(rel) < 0.8) v = DW[2]; if (toL < -0.85) v = DW[3]; put(L, x, y, v); mark(x, y, 1); } };
      post(mid, xe2, limbY(xe2) - 3, HZ + 3, 5);
      for (let x = Math.round(Math.min(TX, xe2)); x <= Math.round(Math.max(TX, xe2)); x++) { const y0 = Math.round(limbY(x)); for (let k = -3; k <= 3; k++) { put(mid, x, y0 + k, k <= -2 ? DW[0] : k >= 2 ? DW[3] : (x * 5 + k * 3) % 9 === 0 ? DW[2] : DW[1]); mark(x, y0 + k, 1); } if (LT.snow) put(mid, x, y0 - 4, H('#f6f9ff')); }
      post(near, TX, limbY(TX) - 6, G, TW);
      const mg = LT.snow ? [T('#e0e8f0'), T('#b8c4d0')] : [T('#c8c478'), T('#a0a458'), T('#7a8a48')];
      for (let k = 0; k < 18; k++) { const x = ri(G), h = 6 + ri(16); fronds.push({ x, y: G, h, ph: R() * 6, col: mg[k % mg.length], flower: 0, fg: true, grass: true }); }
    }

    // ---------------- build the place ----------------
    const fronds = [];
    let frame = null, shed = null;
    if (STAGE === 'Under the Old Limb' || STAGE === 'Over the Cliff Edge' || STAGE === 'Low in the Long Grass') {
      if (STAGE === 'Under the Old Limb') {
        groundAt(0, G - 1, () => GYF);
        if (BARN) farmyard();
        worn(PX + Math.round(DVX / 2), GYF + 3, 13);
        addTufts(BARN ? 22 : 46, 0, G - 1, () => GYF, G - GYF - 3);
        const xe = PX + DVX * 2.4;
        if (BARN) { barnWall(); beam(TX, xe); }
        else {
          const lean = ORCH ? 0.1 : 0.04, t0 = ORCH ? TX + side * lean * (GYF + 2 - limbY(TX)) : TX;
          trunk(near, TX, 0, GYF + 2, ORCH ? TW - 5 : TW, side * lean, true);
          bough(mid, t0, limbY(TX), xe, limbY(xe), ORCH ? 6 : 8, 3);
          bough(mid, t0 + side * 4, limbY(TX) - 10, TX + side * 30, -6, 5, 3);
        }
        if (!LF) { twigs(can, xe, limbY(xe), side > 0 ? -0.3 : Math.PI + 0.3, 12, 4); twigs(can, TX + side * 20, limbY(TX) - 22, -Math.PI / 2 + side * 0.5, 14, 4); twigs(can, PX, limbY(PX), -Math.PI / 2 - side * 0.3, 12, 3); }
        else canopyOver(side > 0 ? -6 : PX + DVX * 2.6 - 6, side > 0 ? PX + DVX * 2.6 + 6 : G + 6, ORCH ? PY - 2 : PY - 6, ORCH ? 42 : BARN ? 24 : 34);
        if (ORCH) apples();
      } else if (STAGE === 'Over the Cliff Edge') {
        const edgeAt = y => EX + side * Math.round(Math.sin((y - GYF) * 0.31 + 1) * 1.4 + Math.sin((y - GYF) * 0.83) * 0.7 + (y - GYF) * 0.06);
        const band = x => GYF + 9 + Math.round(Math.sin(x * 0.21) * 1.5 + Math.sin(x * 0.07 + 2) * 1.5);
        const rock = ['#c6baa6', '#a29682', '#7c7264', '#5a5248', '#3a342e'].map(T), litFace = LS === side;
        const strata = []; for (let y = GYF + 10, i = 0; y < G + 8; y += 5 + ri(4), i++) strata.push([y, ri(1000)]);
        for (let y = GYF; y < G; y++) {
          const ex = edgeAt(y);
          for (let x = side > 0 ? 0 : ex; side > 0 ? x <= ex : x < G; x++) {
            const d = Math.abs(x - ex), bY = band(x);
            mark(x, y, 5);
            if (y < bY) { put(mid, x, y, y === GYF ? GR[0] : y < GYF + 3 ? GR[1] : y < bY - 2 ? GR[2] : (y === bY - 1 ? GR[3] : GR[2])); continue; }
            let si = 0; while (si + 1 < strata.length && strata[si + 1][0] <= y + Math.round(Math.sin(x * 0.12 + si) * 1.2)) si++;
            const sy = y - strata[si][0] - Math.round(Math.sin(x * 0.12 + si) * 1.2), seed = strata[si][1];
            // a natural face: big lit and shaded facets (an embossed noise), a darker seam under each layer
            const nA = vn2(x / 6 + seed, y / 4) + vn2(x / 2.5, y / 2.2 + seed) * 0.45, nB = vn2((x + LS * 1.6) / 6 + seed, (y + 1.4) / 4) + vn2((x + LS * 1.6) / 2.5, (y + 1.4) / 2.2 + seed) * 0.45, em = nB - nA;
            let v = em > 0.07 ? rock[0] : em > -0.02 ? rock[1] : em > -0.1 ? rock[2] : rock[3];
            if (sy <= 0) v = rock[3]; else if (sy === 1) v = rock[litFace ? 0 : 1];
            if (hsh(x >> 1, y) < 0.012 && sy > 1) v = rock[4];
            if (y < bY + 2) v = rock[4];                                                        // shade under the turf
            if (d < 3) v = d === 0 ? rock[4] : litFace ? rock[0] : rock[3];
            if (y > G - 4 && d < 6 && (x + y) % 3) v = T('#f2f4f6');                              // surf at the foot
            put(mid, x, y, v);
          }
        }
        for (let k = -2; k < 3; k++) put(mid, EX - side * k, GYF, GR[0]);
        for (const k of [1, 4]) for (let j = 0; j < 3 + k % 2; j++) put(mid, EX + side * 1 - side * k, GYF + 1 + j, GR[1 + (j > 1 ? 1 : 0)]);
        addTufts(18, side > 0 ? 0 : EX + 2, side > 0 ? EX - 2 : G - 1, () => GYF, 5);
        trunk(near, TX, 0, GYF + 2, TW, side * 0.12, true);
        const tTop = TX + side * 0.12 * (GYF + 2 - limbY(TX));
        const xe = PX + DVX * 2.2;
        bough(mid, tTop, limbY(tTop), xe, limbY(xe), 7, 3);
        if (!LF) { twigs(can, xe, limbY(xe), side > 0 ? -0.2 : Math.PI + 0.2, 12, 4); twigs(can, tTop, limbY(tTop) - 12, -Math.PI / 2 + side * 0.3, 16, 4); }
        else canopyOver(side > 0 ? -6 : PX + DVX * 2.4 - 6, side > 0 ? PX + DVX * 2.4 + 6 : G + 6, PY - 7, 30);
      } else if (BEACH) beach();
      else {
        groundAt(0, G - 1, () => HZ);
        trunk(near, TX, 0, G, TW, 0, false);
        { const xe = PX + DX * 1.3; bough(mid, TX, limbY(TX), xe, limbY(xe), 7, 3); }   // the limb the ropes are tied to
        if (!LF) { twigs(can, TX, 8, side > 0 ? -0.15 : Math.PI + 0.15, 30, 5); twigs(can, PX + DVX, -2, side > 0 ? 0.3 : Math.PI - 0.3, 18, 3); }
        else { const list = []; for (let k = 0; k < 26; k++) list.push([ri(G), -6 + ri(16), 5 + ri(7), R() < 0.3]); list.sort((a, b) => (b[3] - a[3]) || (a[1] - b[1])); for (const q of list) clump(can, q[0], q[1], q[2], q[3]); }
        // tall grass and flowers in front, swaying
        const fl = LT.snow ? '#e8eef8' : LT.petals ? '#7a8ae0' : LI[0] === 'Autumn Afternoon' ? '#d8b070' : LI[0] === 'Golden Hour' ? '#f4e0a0' : LT.night ? '#d8d0f0' : W([['#f4d23a', 2], ['#e8483a', 2], ['#ffffff', 2]])[0];
        for (let k = 0; k < 44; k++) { const x = ri(G), h = 8 + ri(24); fronds.push({ x, y: G, h, ph: R() * 6, col: k % 3 ? GR[1 + (k % 2)] : GR[0], flower: k % 6 === 0 ? T(fl) : 0, fg: true, grass: true }); }
      }
    } else if (STAGE === 'Willow over the Pond') {
      const onBank = x => side > 0 ? x < EX : x > EX;
      const bankY = x => GYF + Math.max(0, Math.round((side > 0 ? x - (EX - 8) : (EX + 8) - x) * 0.7));
      for (let x = 0; x < G; x++) if (onBank(x)) { const y0 = bankY(x); for (let y = y0; y < G; y++) { put(mid, x, y, y === y0 ? GR[0] : y < y0 + 3 ? GR[1] : y < G - 6 ? GR[2] : GR[3]); mark(x, y, 5); } }
      addTufts(16, side > 0 ? 0 : EX, side > 0 ? EX : G - 1, bankY, 6);
      trunk(near, TX, 0, GYF + 2, TW, side * 0.08, true);
      const tTop = TX + side * 0.08 * (GYF + 2 - limbY(TX)), xe = PX + DVX * 2.3;
      bough(mid, tTop, limbY(tTop), xe, limbY(xe), 7, 3);
      bough(mid, tTop, limbY(tTop) - 12, tTop + side * 34, -4, 5, 2);
      const WL = LF ? [LF[0], LF[1], LF[2]] : [H('#c8b46a'), H('#a8944e'), H('#7e6e3a')];
      const wl = LT.petals ? [H('#cfe89a'), H('#9cc860'), H('#6a9a3e')] : WL;
      for (let k = 0; k < 14; k++) clump(can, ri(G), -6 + ri(Math.max(6, PY - 6)), 5 + ri(5), R() < 0.4, [wl[0], wl[1], wl[2], wl[2]]);
      for (let k = 0; k < 64; k++) {
        const x = ri(G), top = ri(Math.max(8, PY - 2)), near = Math.abs(x - PX - DVX / 2) < 18;
        fronds.push({ x, y: top, h: 12 + ri(near ? 18 : 40), ph: R() * 6, col: wl[k % 3], fg: !near && k % 3 === 0, grass: false });
      }
      // reeds on the near bank, in front
      for (let k = 0; k < 9; k++) { const x = (side > 0 ? EX - 6 : EX + 6) + (R() - 0.5) * 14; fronds.push({ x: Math.round(x), y: G, h: 14 + ri(14), ph: R() * 6, col: GR[2], flower: k % 3 === 0 ? T('#6a4a2a') : 0, fg: true, grass: true, reed: true }); }
    } else {
      // the garden: a lawn in mown stripes, a fence, what is beyond it, a shed
      const FB = HZ + 12 + ri(4);
      const beyond = W([['Neighbour\'s Roofs', 3], ['Tree Line', 3], ['Fields', 2]])[0];
      if (beyond === 'Fields') hills(HZ + 2);
      else if (beyond === 'Tree Line') { for (let k = 0; k < 14; k++) clump(mid, ri(G), HZ - 4 + ri(6), 6 + ri(5), true, LF ? LF : [H('#7a6a5a'), H('#5a4c40'), H('#40362e'), H('#2e2620')].map(v => MV(v, '#8090a0', 0.2))); }
      else { const rc = T('#9a5a48'), rd = T('#6e3c32'), wc = T('#e8dcc8'); let x = -ri(10); while (x < G) { const w = 18 + ri(14), h = 8 + ri(6); for (let y = 0; y < h + 6; y++) for (let xx = x; xx < x + w; xx++) { const yy = HZ + 4 - h + y; if (y < h && Math.abs(xx - x - w / 2) > w / 2 - y * 0.9) continue; put(mid, xx, yy, y < h ? ((xx + y) % 4 === 0 ? rd : rc) : wc); } if (LT.night && ri(2)) { put(mid, x + 5, HZ + 6, H('#ffd27a')); put(mid, x + 6, HZ + 6, H('#ffd27a')); } put(mid, x + w - 5, HZ + 4 - h - 2, rd); put(mid, x + w - 5, HZ + 4 - h - 1, rd); x += w + 3 + ri(6); } }
      const plank = [T('#c8a676'), T('#a8885a'), T('#806444'), T('#5a4430')];
      if (PLAY) railings(FB); else for (let x = 0; x < G; x++) { const b = x % 5; for (let y = FB - 16 - (b === 2 ? 1 : 0); y < FB; y++) put(mid, x, y, b === 4 ? plank[3] : y < FB - 15 ? plank[0] : b === 0 ? plank[0] : b === 3 ? plank[2] : plank[1]); put(mid, x, FB - 5, plank[2]); put(mid, x, FB - 12, plank[2]); }
      // lawn stripes run along the depth direction
      const lawn = [GR[1], MV(GR[1], LT.grass[0], 0.45)];
      if (PLAY) playSurface(FB); else for (let y = FB; y < G; y++) for (let x = 0; x < G; x++) { const s = Math.floor((x - y * DVX / DVY) / 14); put(mid, x, y, y === FB ? GR[2] : lawn[((s % 2) + 2) % 2]); mark(x, y, 5); }
      // a border of flowers under the fence
      const fc = LT.snow || PLAY ? null : LT.petals ? ['#f8b6cc', '#ffffff'] : LI[0] === 'Autumn Afternoon' ? ['#e07a2a', '#f4c040'] : ['#e8483a', '#f4d23a', '#ffffff', '#8a6ae0'];
      for (let x = 0; x < G; x++) { put(mid, x, FB, GR[3]); put(mid, x, FB + 1, GR[2]); if (fc && x % 3 === 0) { put(mid, x, FB - 1 - (x % 2), T(fc[(x * 7) % fc.length])); put(mid, x, FB, GR[2]); } }
      // the shed, back on the far side
      const sx0 = side > 0 ? G - 34 - ri(6) : 6 + ri(6), sw = 26, sy1 = FB + 3, sy0 = FB - 22;
      shed = { x0: sx0, x1: sx0 + sw, y0: sy0 - 6, y1: sy1 };
      const wall = PLAY ? [T('#d8c49a'), T('#b8a47c'), T('#8a7a5a')] : [T('#6e8a6a'), T('#56705a'), T('#3e5444')], roofc = PLAY ? [T('#b84a3a'), T('#963a2e'), T('#6a2822')] : [T('#5a5a62'), T('#44444c'), T('#2e2e36')];
      for (let y = sy0; y < sy1; y++) for (let x = sx0; x < sx0 + sw; x++) { const b = (x - sx0) % 4; put(mid, x, y, b === 3 ? wall[2] : (x - sx0) * LS > sw / 2 * LS ? wall[0] : wall[1]); mark(x, y, 3); }
      for (let y = sy0 + 5; y < sy1 - 1; y++) for (let x = sx0 + 9; x < sx0 + 17; x++) put(mid, x, y, x === sx0 + 9 || x === sx0 + 16 || y === sy0 + 5 ? wall[2] : T('#4a5e4c'));
      put(mid, sx0 + 15, sy0 + 13, T('#d8c070'));
      for (let y = sy0 + 4; y < sy0 + 9; y++) for (let x = sx0 + 2; x < sx0 + 7; x++) put(mid, x, y, x === sx0 + 2 || y === sy0 + 4 ? wall[2] : LT.night ? H('#ffd27a') : MV(sky[5 * G + x], '#ffffff', 0.3));
      for (let y = sy0 - 6; y < sy0; y++) for (let x = sx0 - 2 + (sy0 - y) - 1; x < sx0 + sw + 2 - (sy0 - y) + 1; x++) { put(mid, x, y, y === sy0 - 6 ? roofc[0] : y === sy0 - 1 ? roofc[2] : roofc[1]); mark(x, y, 3); }
      if (LT.snow) for (let x = sx0 - 1; x < sx0 + sw + 1; x++) put(mid, x, sy0 - 6 - (x % 5 === 0 ? 1 : 0), H('#f6f9ff'));
      thingHome = [sx0 + sw / 2 + ri(8) - 4, sy0 - 8];
      tallyX = side > 0 ? 8 + ri(20) : G - 30 - ri(20); tallyY = FB - 11;
      if (PLAY) { slide(sx0, sw, FB); tallyX = sx0 + 18; tallyY = sy0 + 8; }
      else addTufts(14, 0, G - 1, () => FB + 2, G - FB - 4);
      for (const t of tufts) t.h = Math.min(t.h, 3);
      // the A-frame: the bar runs into depth; each end splays two legs
      const ex0 = PX - DX * 0.9, ey0 = PY - 2 - DY * 0.9, BL = (0.9 + 2.6 + 0.8) * SC, ex1 = ex0 + DVX * BL, ey1 = ey0 + DVY * BL;
      const FM = RS.FM;   // the frame: the roll's
      const fp = FM[2].map(T);
      frame = { ex0, ey0, ex1, ey1, fp };
      const tw = FM[0] === 'Old Timber' ? 4 : 3;
      const leg = (xa, ya, xb, yb, back) => { const n = Math.ceil(Math.hypot(xb - xa, yb - ya)); for (let i = 0; i <= n; i++) { const x = Math.round(xa + (xb - xa) * i / n), y = Math.round(ya + (yb - ya) * i / n); for (let k = 0; k < tw; k++) { put(back ? frb : frm, x + k, y, back ? fp[2 + (k === tw - 1 ? 1 : 0)] : k === 0 ? (LS < 0 ? fp[0] : fp[1]) : k === tw - 1 ? fp[3] : fp[1]); mark(x + k, y, 2); } } };
      const spread = 17;
      leg(ex1, ey1, ex1 - spread, GYF + DVY * BL, true); leg(ex1, ey1, ex1 + spread, GYF + DVY * BL, true);
      leg(ex0, ey0, ex0 - spread, GYF, false); leg(ex0, ey0, ex0 + spread, GYF, false);
      frame.feet = [[ex0 - spread, GYF], [ex0 + spread, GYF], [ex1 - spread, GYF + DVY * BL], [ex1 + spread, GYF + DVY * BL]];
      frame.bar = () => { const n = Math.ceil(Math.hypot(ex1 - ex0, ey1 - ey0)) * 2; for (let i = -2; i <= n + 2; i++) { const x = Math.round(ex0 + (ex1 - ex0) * i / n), y = Math.round(ey0 + (ey1 - ey0) * i / n); for (let k = -1; k <= 1; k++) put(frm, x, y + k, k < 0 ? fp[0] : k === 0 ? fp[1] : fp[3]); mark(x, y, 2); mark(x, y - 1, 2); mark(x, y + 1, 2); } };
      frame.bar();
      // worn patches under both seats
      worn(Math.round(PX + DX / 2), GYF + 2, 13); worn(Math.round(PX + OX2 + DX / 2), Math.round(GYF + OY2 + 2), 12);
    }

    if (!tallyChalk) { let x0 = G, x1 = -1; const ty = Math.max(0, Math.min(G - 1, tallyY + 3)); for (let x = 0; x < G; x++) if (near[ty * G + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); } if (x1 >= 0) tallyX = Math.round((x0 + x1) / 2) - 3; }
    // ---------------- the light over the place ----------------
    // the tree's shadow on the ground, broken by flecks of sun; the trunk's long shadow away from the light
    if (TX !== -99 && STAGE !== 'Low in the Long Grass') {
      let cx0 = G, cx1 = -1; for (let y = 0; y < Math.min(G, PY + 12); y++) for (let x = 0; x < G; x++) if (can[y * G + x] || (y < PY + 4 && near[y * G + x])) { if (x < cx0) cx0 = x; if (x > cx1) cx1 = x; }
      if (cx1 > cx0) {
        const scx = (cx0 + cx1) / 2 - LS * 12, hw = (cx1 - cx0) / 2 + 4;
        for (let y = GYF; y < G; y++) for (let x = 0; x < G; x++) {
          const i = y * G + x; if (kind[i] !== 5 || !mid[i] || (STAGE === 'Over the Cliff Edge' && y > GYF + 8)) continue;
          const d = Math.abs(x - scx - (y - GYF) * -LS * 0.4) / hw; if (d > 1) continue;
          const fleck = vn2(x / 4.5, y / 2.2) > 0.66;
          mid[i] = fleck ? pk(mix(up(mid[i]), GLW, 0.22)) : pk(mix(up(mid[i]), SHD, d > 0.85 ? 0.2 : 0.36));
        }
      }
      const tb = STAGE === 'Over the Cliff Edge' || STAGE === 'Willow over the Pond' ? GYF + 1 : GYF + 2;
      for (let k = 0; k < 46; k++) { const w = Math.max(1, (TW / 2 + 2) * (1 - k / 60)); for (let j = -w; j <= w; j++) { const X = Math.round(TX - LS * k), Y = Math.round(tb + j * 0.35 + k * 0.08); if (X >= 0 && Y >= 0 && X < G && Y < G && kind[Y * G + X] === 5 && mid[Y * G + X]) mid[Y * G + X] = pk(mix(up(mid[Y * G + X]), SHD, 0.4)); } }
    }
    // the limb shows where both ropes are tied: the leaves keep off it from just before the near rope to just past the far one
    if (!frame && !BEACH) for (let x = Math.floor(Math.min(PX, PX + DX)) - 3; x <= Math.ceil(Math.max(PX, PX + DX)) + 3; x++) { if (x < 0 || x >= G) continue; const y0 = Math.round(limbY(x)); for (let y = Math.max(0, y0 - 4); y <= Math.min(G - 1, y0 + 4); y++) can[y * G + x] = 0; }
    // warm light from its side, cool shade in the corners; near things sit darker against the light
    // the corners' shade eased in the dim lights so the place keeps its own colours (relight: not a muddy wash)
    const VGK = { 'Before the Storm': 0.66, 'Golden Hour': 0.8, 'Blue Hour': 0.88 }[LI[0]] || 1;
    const lightPass = (L, extra) => { for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const i = y * G + x, v0 = L[i]; if (!v0) continue; const a = Math.round(glowAt(x, y, 90) * 0.42 * 30) / 30, vx = (x - 62) / 62, vy = (y - 56) / 70; const vg = Math.round(Math.max(0, Math.min(0.68, (vx * vx * 0.85 + vy * vy * (y > 56 ? 1.3 : 0.8) - 0.24) * 0.75 + extra) * VGK) * 30) / 30; let q = up(v0); if (a > 0) q = mix(q, GLW, a); if (vg > 0) q = mix(q, SHD, vg); L[i] = pk(q); } };
    lightPass(mid, 0); lightPass(near, 0.3); lightPass(can, 0.2); lightPass(frm, 0.04); lightPass(frb, 0.1);
    // the near trunk's edge toward the light catches it
    for (let y = 0; y < G; y++) for (let x = 1; x < G - 1; x++) { const i = y * G + x; if (near[i] && !near[i + LS] && kind[i] === 1) near[i] = pk(mix(GLW, up(near[i]), LT.night ? 0.6 : 0.35)); }
    // shafts of light from the sun through the air, in clean bands, behind the near tree
    if ((LT.sun || daySun) && TX !== -99) {
      const rays = []; for (let k = 0; k < 4; k++) rays.push([Math.atan2(G - GY, (G / 2 - GX)) + (k - 1.5) * 0.17 + (R() - 0.5) * 0.06, 0.018 + R() * 0.025]);
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const a = Math.atan2(y - GY, x - GX), dd = Math.hypot(x - GX, y - GY); if (dd < 8) continue;
        let on = 0; for (const [ra, rw] of rays) if (Math.abs(a - ra) < rw) on = Math.abs(a - ra) < rw * 0.5 ? 2 : 1;
        if (!on) continue;
        const k = (on === 2 ? 0.24 : 0.12) * Math.max(0, 1 - dd / 170), i = y * G + x;
        if (mid[i]) mid[i] = pk(mix(up(mid[i]), GLW, k)); else sky[i] = pk(mix(up(sky[i]), GLW, k));
      }
    }
    // tall dark grass in the near corners, edged with light
    const nearDk = pk(mix(mix(hx(LT.grass[3]), SHD, 0.45), [0, 0, 0], 0.15)), nearRim = LT.night ? pk(mix(mix(GLW, hx(LT.grass[0]), 0.5), up(nearDk), 0.55)) : pk(mix(GLW, hx(LT.grass[0]), 0.35));
    if (STAGE !== 'Low in the Long Grass') {
      const seatX = PX + DX / 2, sideFar = seatX < G / 2 ? 1 : -1;
      for (let k = 0; k < 16; k++) { const x = sideFar > 0 ? G - 1 - Math.pow(R(), 1.5) * 34 : Math.pow(R(), 1.5) * 34; fronds.push({ x: Math.round(x), y: G + 1, h: 10 + ri(20), ph: R() * 6, col: nearDk, fg: true, grass: true, dark: true }); }
    }

    // ---------------- the swing(s) ----------------
    const RP = [T(ROPE[1]), T(ROPE[2])];
    const RPB = [MV(RP[0], '#000000', 0.25), MV(RP[1], '#000000', 0.3)];
    const PAINTED = KIND === 'Painted Board' || FORM === 'Tractor Seat' || FORM === 'Saucer Seat' || FORM === 'Bucket Seat';
    const woodHex = PAINTED ? [PAINT, PAINT, PAINT, PAINT].map((h, i) => '#' + mix(hx(h), i < 1 ? [255, 255, 255] : [0, 0, 0], [0.3, 0, 0.3, 0.6][i]).map(v => v.toString(16).padStart(2, '0')).join('')) : FORM === 'Old Chain Swing' ? ['#c4bcaa', '#9c9482', '#6e685a', '#443f36'] : FORM === 'Rubber Strap Seat' ? ['#5a5a62', '#36363c', '#24242a', '#141418'] : FORM === 'Baby Seat' ? ['#ff7a6a', '#e0402e', '#a82a20', '#601810'] : WOODS[WOOD || 'Oak'];
    const WD = woodHex.map(T), BARE = ['#d6a86c', '#b0844e'].map(T);
    const sw = new Uint32Array(N);
    const sp = (x, y, v) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < G && y < G) sw[y * G + x] = v; };
    function line(x0, y0, x1, y1, a, b, chain, thick) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        if (chain) { const m = i % 3; sp(x, y, m === 0 ? b : m === 1 ? a : MV(a, '#000000', 0.25)); if (m === 1) { sp(x - 1, y, b); if (thick) sp(x + 1, y, b); } else if (thick) sp(x + 1, y, MV(b, '#000000', 0.2)); continue; }
        sp(x, y, (i >> 1) & 1 ? b : a);
        if (thick) sp(x + 1, y, b);
      }
    }
    function quad(cx, cy, ax, ay, bx, by, fn) {   // fill { c + a*s + b*t : s in [-1,1], t in [0,1] }
      const det = ax * by - ay * bx; if (Math.abs(det) < 1e-6) return;
      const xs = [cx - ax, cx + ax, cx - ax + bx, cx + ax + bx], ys = [cy - ay, cy + ay, cy - ay + by, cy + ay + by];
      const X0 = Math.floor(Math.min(...xs)), X1 = Math.ceil(Math.max(...xs)), Y0 = Math.floor(Math.min(...ys)), Y1 = Math.ceil(Math.max(...ys));
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
        const rx = x + 0.5 - cx, ry = y + 0.5 - cy, s = (rx * by - ry * bx) / det, t = (ax * ry - ay * rx) / det;
        if (s < -1 || s > 1 || t < 0 || t > 1) continue;
        const v = fn(s, t); if (v) sp(x, y, v);
      }
    }
    const ONE = KIND === 'Tyre on a Rope' || KIND === 'Rope and Disc' || KIND === 'Knotted Rope';   // one rope, not two
    const TYC = ['#5a5a60', '#38383e', '#222226', '#16161a', '#141418'].map(T);
    const CONE = (PAINT === '#c8463a' || PAINT === '#e07aa0' ? ['#f4f2ea', '#c4c0b4'] : ['#d83a2a', '#922a20']).map(T), INK = T('#2a2228');
    function drawSwing(px, py, th, tw2, pal, isHero) {
      let ux = Math.sin(th) * KF, uy = Math.cos(th), tx = Math.cos(th) * KF, ty = -Math.sin(th);
      const fx = px + ux * LEN, fy = py + uy * LEN;   // the near end of the seat (or the tyre's top)
      if (ONE) { const l1 = Math.hypot(ux, uy); ux /= l1; uy /= l1; tx = uy; ty = -ux; }   // seats on one rope keep their shape, turned to the rope
      const lit = LS * tx > 0 ? 1 : -1, thick = SC > 1.2;
      const ring = (x, y, r, v) => { for (let a = 0; a < 16; a++) sp(x + Math.cos(a * 0.3927) * r, y + Math.sin(a * 0.3927) * r, v); };
      if (FORM === 'Tyre on a Rope') {
        const R1 = 9.2 * SC, R2 = 4.8 * SC, cx = fx + ux * R1, cy = fy + uy * R1, sq = Math.max(0.34, Math.abs(Math.cos(tw2)));
        line(px, py, fx, fy, RP[0], RP[1], false, thick);
        const rb = Math.ceil(R1 + 1);
        for (let y = -rb; y <= rb; y++) for (let x = -rb; x <= rb; x++) {
          const a = (x + 0.5) * tx + (y + 0.5) * ty, b = (x + 0.5) * ux + (y + 0.5) * uy, e = Math.hypot(a / sq, b);
          if (e > R1 || e < R2 * (0.55 + 0.45 * sq)) continue;
          const l = (-a * LS * 0.6 - b * 0.8) / R1, ang = Math.atan2(b, a / sq);
          let v = l > 0.45 ? TYC[0] : l > -0.1 ? TYC[1] : TYC[2];
          if (e > R1 - 1.3 && Math.floor((ang + tw2) * 5) % 2 === 0) v = TYC[3];
          if (e < R2 * (0.55 + 0.45 * sq) + 1) v = TYC[4];
          if (rim && l > 0.6 && e > R1 - 1.2) v = rim;
          sp(cx + x, cy + y, v);
        }
        for (let k = -2; k <= 2; k++) sp(fx + tx * k * 0.6, fy + ty * k * 0.6 + 1, RP[1]);
        return [cx, cy, R1 + 3];
      }
      if (FORM === 'Flat Tyre') {   // a tyre lying flat on three ropes from a swivel; it spins as it twists
        const rx = 9 * SC * ZS, ry = 3.3 * SC * ZS, hh = Math.round(2.4 * SC * ZS), L0 = LEN - 9 * SC, wx = px + ux * L0, wy = py + uy * L0, cx = fx + ux, cy = fy + uy;
        line(px, py, wx, wy, RP[0], RP[1], false, thick);
        const pts = [0, 1, 2].map(k => { const f = tw2 * 0.6 + k * 2.094 + 0.6, c0 = Math.cos(f) * 0.84, s0 = Math.sin(f) * 0.84; return [cx + tx * c0 * rx + ux * s0 * ry, cy + ty * c0 * rx + uy * s0 * ry, s0]; });
        for (const q of pts) if (q[2] < 0) line(wx, wy, q[0], q[1], RPB[0], RPB[1]);
        const rb = Math.ceil(rx + 2);
        for (let k = hh; k >= 0; k--) for (let y = -rb; y <= rb + hh; y++) for (let x = -rb; x <= rb; x++) {
          const a = (x + 0.5) * tx + (y + 0.5) * ty, b = (x + 0.5) * ux + (y + 0.5) * uy - k, e = (a / rx) ** 2 + (b / ry) ** 2;
          if (e > 1) continue;
          let v;
          if (k > 0) v = Math.floor((Math.atan2(b / ry, a / rx) + tw2) * 4) % 2 ? TYC[1] : TYC[3];
          else if (e < 0.26) v = TYC[4]; else if (e < 0.36) v = TYC[2];
          else { const l = -a * LS * 0.5 / rx - b * 0.9 / ry; v = l > 0.35 ? TYC[0] : l > -0.3 ? TYC[1] : TYC[2]; if (rim && l > 0.6 && e > 0.8) v = rim; }
          sp(cx + x, cy + y, v);
        }
        for (const q of pts) if (q[2] >= 0) { line(wx, wy, q[0], q[1], RP[0], RP[1]); sp(q[0], q[1], RP[1]); }
        ring(wx, wy, 1.3, RPB[1]);
        return [cx, cy, rx + 2];
      }
      if (FORM === 'Knotted Rope') {   // a climbing rope: barrel knots up it to hold, a big one at the end to sit on
        line(px, py, fx, fy, RP[0], RP[1], false, thick);
        const knot = (qx, qy, kl, kw) => { const kb = Math.ceil(kl + 1); for (let y = -kb; y <= kb; y++) for (let x = -kb; x <= kb; x++) { const a = (x + 0.5) * tx + (y + 0.5) * ty, b = (x + 0.5) * ux + (y + 0.5) * uy; if ((a / kw) ** 2 + (b / kl) ** 2 > 1) continue; const l = -a * LS / kw; sp(qx + x, qy + y, ((Math.floor(b * 0.9 + a * 0.6) % 3) + 3) % 3 === 0 ? RPB[1] : l > 0.3 ? RP[0] : l > -0.4 ? RP[1] : RPB[0]); } };
        for (const k of [0.58, 0.76]) knot(px + ux * LEN * k, py + uy * LEN * k, 2.4 * SC, 1.5 * SC);
        const kl = 3.6 * SC * 1.25, kw = 2.6 * SC * 1.25;
        knot(fx, fy, kl, kw);
        line(fx + ux * kl, fy + uy * kl, fx + ux * (kl + 5), fy + uy * (kl + 5), RP[0], RP[1], false, thick);
        return [fx, fy, kl + 3];
      }
      if (FORM === 'Bosun\'s Chair') {   // a short plank in a rope sling, from a ring
        const bw = 5.5 * SC * ZS, bt = Math.max(2, Math.round(1.7 * SC * ZS)), rh = 9 * SC, rx0 = fx - ux * rh, ry0 = fy - uy * rh, e = bw * 0.8;
        line(px, py, rx0, ry0, RP[0], RP[1], false, thick);
        quad(fx, fy, tx * bw, ty * bw, DX * 0.3, DY * 0.3, (s, t) => s * lit > 0.75 ? (rim && isHero ? rim : pal[0]) : t < 0.15 ? pal[0] : Math.floor((s + 1) * bw) % 4 === 0 ? pal[2] : pal[1]);
        quad(fx, fy, tx * bw, ty * bw, ux * bt, uy * bt, (s, t) => t > 0.6 ? pal[3] : s * lit > 0.6 ? pal[1] : pal[2]);
        for (const sd of [-1, 1]) { line(rx0, ry0, fx + tx * e * sd, fy + ty * e * sd, RP[0], RP[1], false, thick); line(fx + tx * e * sd, fy + ty * e * sd, fx + tx * e * sd + ux * (bt + 1), fy + ty * e * sd + uy * (bt + 1), RP[0], RP[1]); }
        line(fx - tx * e + ux * (bt + 1), fy - ty * e + uy * (bt + 1), fx + tx * e + ux * (bt + 1), fy + ty * e + uy * (bt + 1), RP[1], RPB[1]);
        ring(rx0, ry0, 1.7, RPB[1]);
        return [fx, fy, bw + 3];
      }
      if (FORM === 'Rope and Disc') {
        line(px, py, fx, fy, RP[0], RP[1], false, thick);
        const rx = 7 * SC * ZS, ry = 2.6 * SC * ZS, kk = Math.max(2, Math.round(1.2 * SC * ZS)), bx0 = Math.ceil(rx + 1), by0 = Math.ceil(ry + kk + 1);
        for (let k = kk; k >= 0; k--) for (let y = -by0; y <= by0; y++) for (let x = -bx0; x <= bx0; x++) {
          const a = (x + 0.5) * tx + (y + 0.5 - k) * ty, b = (x + 0.5) * ux + (y + 0.5 - k) * uy, e = (a / rx) ** 2 + (b / ry) ** 2;
          if (e > 1) continue;
          sp(fx + x, fy + y, k > 0 ? (k === kk ? pal[3] : pal[2]) : a * lit > rx * 0.55 ? pal[0] : Math.round(Math.sqrt(e) * 4) % 2 ? pal[1] : MV(pal[1], '#000000', 0.12));   // the top shows its rings
        }
        sp(fx, fy, pal[3]); sp(fx + 1, fy, pal[3]);
        line(fx + ux * (kk + 1), fy + uy * (kk + 1), fx + ux * (kk + 5), fy + uy * (kk + 5), RP[0], RP[1], false, thick);
        ring(fx + ux * (kk + 6), fy + uy * (kk + 6), 1, RP[1]);
        return [fx, fy, rx + 2];
      }
      if (FORM === 'Rope Ladder') {   // rungs between two ropes, from a spreader; the bottom rung is the step to sit on
        const lw = 4.5 * SC * ZS, gap = 4.4 * SC, nr = 5, rt = Math.max(2, Math.round(1.2 * SC * ZS)), lx0 = fx - ux * gap * nr, ly0 = fy - uy * gap * nr, ax = lx0 - ux * 6 * SC, ay = ly0 - uy * 6 * SC;
        line(px, py, ax, ay, RP[0], RP[1], false, thick);
        for (const sd of [-1, 1]) { line(ax, ay, lx0 + tx * lw * sd, ly0 + ty * lw * sd, RP[0], RP[1], false, thick); line(lx0 + tx * lw * sd, ly0 + ty * lw * sd, fx + tx * lw * sd, fy + ty * lw * sd, RP[0], RP[1], false, thick); }
        for (let i = 0; i <= nr; i++) {
          const cx = lx0 + ux * gap * i, cy = ly0 + uy * gap * i, last = i === nr, h = last ? rt + 1 : rt;
          if (last) quad(cx, cy, tx * (lw + 1.5), ty * (lw + 1.5), DX * 0.22, DY * 0.22, s => s * lit > 0.7 ? pal[0] : pal[1]);
          quad(cx, cy, tx * (lw + 1.5), ty * (lw + 1.5), ux * h, uy * h, (s, t) => t < 0.34 ? (s * lit > 0.5 ? pal[0] : pal[1]) : t > 0.75 ? pal[3] : pal[2]);
          for (const sd of [-1, 1]) { sp(cx + tx * lw * sd, cy + ty * lw * sd, RP[1]); sp(cx + tx * lw * sd + ux, cy + ty * lw * sd + uy, RP[1]); }
        }
        return [fx, fy, lw + 4];
      }
      if (FORM === 'Trapeze Bar') {   // a round bar on a V of rope, the ends whipped
        const bw = 5.5 * SC * ZS, rt = Math.max(3, Math.round(1.5 * SC * ZS)), ax = fx - ux * 9 * SC, ay = fy - uy * 9 * SC;
        line(px, py, ax, ay, RP[0], RP[1], false, thick);
        for (const sd of [-1, 1]) line(ax, ay, fx + tx * bw * 0.86 * sd, fy + ty * bw * 0.86 * sd, RP[0], RP[1], false, thick);
        quad(fx, fy, tx * (bw + 1.5), ty * (bw + 1.5), ux * rt, uy * rt, (s, t) => t < 0.3 ? (s * lit > 0.4 ? (rim && isHero ? rim : pal[0]) : pal[1]) : t > 0.72 ? pal[3] : pal[2]);
        for (const sd of [-1, 1]) for (let k = 0; k < rt; k++) { sp(fx + tx * bw * 0.86 * sd + ux * k, fy + ty * bw * 0.86 * sd + uy * k, RP[1]); sp(fx + tx * (bw * 0.86 + 1) * sd + ux * k, fy + ty * (bw * 0.86 + 1) * sd + uy * k, RP[0]); }
        ring(ax, ay, 1.4, RPB[1]);
        return [fx, fy, bw + 3];
      }
      // the seats on two ropes or chains, the seat running back along the limb between them
      const chain = CHAINED, hw = FSZ[0] * SC, th2 = Math.max(2, Math.round(2 * SC * ZS * ({ 'Log Seat': 1.7, 'Painted Horse': 1.5, 'Painted Rocket': 1.6, 'Bucket Seat': 2.4 }[FORM] || 1)));
      const e0 = FSZ[1] && FORM !== 'Painted Rocket' && FORM !== 'Painted Horse' ? FSZ[1] : 0, Lx = DX * (1 + 2 * e0), Ly = DY * (1 + 2 * e0), sx = fx - DX * e0, sy = fy - DY * e0, len = Math.hypot(Lx, Ly);
      const bx = fx + DX, by = fy + DY, sgn = tx * DX >= 0 ? 1 : -1;   // sgn: the long side that faces us (a chair's back rises from the other)
      const back = (bh, fn) => quad(sx - tx * hw * sgn + Lx / 2, sy - ty * hw * sgn + Ly / 2, Lx / 2, Ly / 2, -ux * bh, -uy * bh, fn);
      const PORCH = FORM === 'Porch Bench', bhP = 5.4 * SC * ZS;
      const bridle = (ax, ay, ex, ey, nr) => { const qx = ax + ux * LEN * 0.74, qy = ay + uy * LEN * 0.74, c0 = nr ? RP : RPB; line(ax, ay, qx, qy, c0[0], c0[1], chain, thick); line(qx, qy, ex + tx * hw * sgn, ey + ty * hw * sgn, c0[0], c0[1], chain, false); line(qx, qy, ex - tx * hw * sgn - ux * bhP, ey - ty * hw * sgn - uy * bhP, c0[0], c0[1], chain, false); };
      const ink = INK;
      const markPx = (s, t) => {   // the seat's mark (the hero's only), at the seat's scale
        if (!isHero || MARK === 'Plain') return 0;
        const a = (s + 1) * hw, b = t * len, z = 1.3;
        if (MARK === 'A Carved Heart' && Math.abs(t - 0.5) < 0.24) { const hx2 = Math.abs(s) * hw / z, hy = (t - 0.42) * len / z; if ((hy < 0.5 && Math.abs(hx2 - 1) < 0.9 && hy > -1.5) || (hy >= 0.5 && hx2 < 2.2 - hy)) return T('#5a2a1a'); }
        if (MARK === 'Painted Flowers' && [0.25, 0.55, 0.82].some((q, i) => Math.abs(t - q) * len < 1.3 && Math.abs(s - [-0.3, 0.35, -0.1][i]) * hw < 1.3)) return Math.floor(b) % 2 ? T('#f4d040') : T('#e8486a');
        if (MARK === 'Tally Marks' && t > 0.25 && t < 0.75 && Math.floor(b) % 2 === 0 && Math.abs(s) < 0.55) return pal[3];
        if (MARK === 'Initials, Mostly Worn Off' && t > 0.3 && t < 0.7 && Math.abs(s) < 0.5 && (Math.floor(a) * 5 + Math.floor(b) * 3) % 4 === 0) return pal[3];
        return 0;
      };
      const top = (s, t) => {
        if (s * lit > 0.72) return rim && isHero ? rim : pal[0];
        if (s * lit < -0.74) return pal[2];
        if (t < 0.09) return pal[0];
        const a = (s + 1) * hw, b = t * len;
        if (FORM === 'Painted Board') { const e = s * s * 1.2 + (t - 0.55) ** 2 * 7; if (e < 0.22) return e < 0.12 ? BARE[0] : BARE[1]; }
        if (FORM === 'Baby Seat' && Math.abs(s) < 0.55 && (Math.abs(t - 0.3) < 0.1 || Math.abs(t - 0.7) < 0.1)) return T('#2a1010');   // the two leg holes
        const m = markPx(s, t); if (m) return m;
        if (FORM === 'Rubber Strap Seat' && Math.floor(b) % 3 === 0 && Math.abs(s) < 0.8) return pal[2];
        if (PORCH && Math.abs(Math.abs(s) - 0.34) < 0.08) return pal[3];   // the gaps between its three slats
        if (FORM === 'Log Seat' && Math.abs(s - 0.18 * Math.sin(t * 7)) < 0.08 && t > 0.2 && t < 0.8) return pal[3];   // a split in the log
        if (FORM === 'Painted Rocket' && Math.abs(t - 0.74) < 0.07) return CONE[0];
        if (!CHAINED && !PAINTED && Math.floor(a + Math.sin(b * 0.7 + 1) * 0.7) % 3 === 0 && (Math.floor(b) % 5) !== 0) return pal[2];
        return pal[1];
      };
      if (FORM === 'Saucer Seat') {   // a round padded dish with a rope web
        line(px + DX, py + DY, bx, by, RPB[0], RPB[1], chain, SC > 1.7);
        const R = hw, cx = fx + DX / 2, cy = fy + DY / 2, A0 = DX * 0.75, A1 = DY * 0.75, dth = Math.max(2, Math.round(1.6 * SC * ZS));
        const disc = (ox, oy, fn) => quad(cx + ox - A0, cy + oy - A1, tx * R, ty * R, A0 * 2, A1 * 2, (s, t) => { const q = t * 2 - 1, e = s * s + q * q; return e > 1 ? 0 : fn(s, q, e, t); });
        for (let k = dth; k > 0; k--) disc(ux * k, uy * k, () => k === dth ? pal[3] : pal[2]);
        disc(0, 0, (s, q, e, t) => { if (e > 0.62) return s * lit > 0.3 || q < -0.75 ? pal[0] : e > 0.88 && s * lit < -0.2 ? pal[2] : pal[1]; const m = markPx(s / 0.78, (q / 0.78 + 1) / 2); if (m) return m; const w1 = ((s * 2.6 + q * 2.6) % 1 + 1) % 1, w2 = ((s * 2.6 - q * 2.6) % 1 + 1) % 1; return Math.abs(w1 - 0.5) < 0.1 || Math.abs(w2 - 0.5) < 0.1 ? RP[0] : MV(pal[3], '#000000', 0.2); });
        line(px, py, fx, fy, RP[0], RP[1], chain, SC > 1.3);
        sp(fx, fy, RP[1]); sp(bx, by, RPB[1]);
        return [cx, cy, R + 3];
      }
      if (PORCH) { bridle(px + DX, py + DY, sx + Lx, sy + Ly, false); quad(sx + Lx, sy + Ly, tx * hw, ty * hw, -ux * 3.4 * SC * ZS, -uy * 3.4 * SC * ZS, (s, t) => s * sgn > 0.72 || t > 0.8 ? pal[2] : 0); }
      else line(px + DX, py + DY, bx, by, RPB[0], RPB[1], chain, SC > 1.7);
      // what rises behind the seat: a chair's slatted back, a porch bench's boards, a bucket seat's high back, a tractor seat's lip
      if (FORM === 'Chair Swing') back(6.6 * SC * ZS, (s, t) => Math.abs(s) > 0.8 ? pal[2] : t > 0.8 ? (t > 0.92 ? pal[0] : pal[1]) : t < 0.12 ? pal[2] : (((s + 0.8) / 1.6 * 3) % 1) < 0.58 ? pal[1] : 0);
      if (PORCH) back(bhP, (s, t) => Math.abs(s) > 0.9 ? pal[2] : t > 0.86 ? pal[0] : Math.floor(t * 5) % 2 === 0 ? pal[1] : 0);
      if (FORM === 'Bucket Seat') back(4.4 * SC * ZS, (s, t) => { const cs = (Math.abs(s) - 0.62) / 0.38, ct = (t - 0.62) / 0.38; if (cs > 0 && ct > 0 && cs * cs + ct * ct > 1) return 0; return t > 0.88 || (cs > 0 && cs * cs + ct * ct > 0.6) ? pal[0] : pal[2]; });
      if (FORM === 'Tractor Seat') back(2.8 * SC * ZS, (s, t) => t > 1 - 0.55 * s * s ? 0 : t > 0.82 - 0.55 * s * s ? pal[0] : pal[2]);
      if (FORM === 'Painted Horse') for (const [k, sd] of [[0.14, -1], [0.14, 1], [0.86, -1], [0.86, 1]]) { const lx0 = fx + DX * k + tx * hw * 0.55 * sd + ux * th2, ly0 = fy + DY * k + ty * hw * 0.55 * sd + uy * th2, dk = k < 0.5 ? -1 : 1, ll = 3.6 * SC * ZS, ex = lx0 + ux * ll + DX * 0.14 * dk, ey = ly0 + uy * ll + DY * 0.14 * dk; line(lx0, ly0, ex, ey, sd === sgn ? pal[1] : pal[2], pal[2], false, true); sp(ex, ey, ink); sp(ex + 1, ey, ink); }
      if (FORM === 'Painted Rocket') quad(fx + DX * 0.16 + ux * th2, fy + DY * 0.16 + uy * th2, DX * 0.16, DY * 0.16, ux * 3.4 * SC * ZS, uy * 3.4 * SC * ZS, (s, t) => (1 - s) / 2 >= t ? (t > 0.7 ? CONE[1] : CONE[0]) : 0);
      if (FORM === 'Tractor Seat') {   // a pressed steel pan with drilled holes, a rim and a lip at the back
        const pan = (s, t) => s ** 4 + (2 * t - 1) ** 4 <= 1;
        for (let k = th2; k > 0; k--) quad(fx + ux * k, fy + uy * k, tx * hw, ty * hw, DX, DY, (s, t) => pan(s, t) ? (k === th2 ? pal[3] : pal[2]) : 0);
        quad(fx, fy, tx * hw, ty * hw, DX, DY, (s, t) => {
          const q = 2 * t - 1, e = s ** 4 + q ** 4; if (e > 1) return 0;
          if (e > 0.6) return s * lit > 0 || q < -0.6 ? (rim && isHero && s * lit > 0.5 ? rim : pal[0]) : pal[2];
          const m = markPx(s, t); if (m) return m;
          const hx2 = (s - Math.round(s * 2) / 2) * hw, hy = (q - Math.round(q * 2.2) / 2.2) * len / 2;
          return Math.hypot(hx2, hy) < 1.05 ? T('#1e1a1c') : pal[1];
        });
      } else {
        // the box: the long side that faces us, the near end, then the top
        quad(sx + tx * hw * sgn + ux * th2 / 2, sy + ty * hw * sgn + uy * th2 / 2, ux * th2 / 2, uy * th2 / 2, Lx, Ly, (s2, t) => {
          if (FORM === 'Log Seat') return (Math.floor(t * len * 0.7) + Math.round(s2 * 1.5)) % 3 === 0 ? BK[3] : s2 < -0.3 ? BK[1] : BK[2];   // bark
          if (FORM === 'Bucket Seat' && [0.3, 0.7].some(q => ((t - q) * len / (hw * 0.32)) ** 2 + ((s2 + 0.05) / 0.55) ** 2 < 1)) return T('#2a1010');   // the leg holes
          if (FORM === 'Painted Rocket') { const d = Math.hypot((t - 0.45) * len / (th2 * 0.5), s2); if (d < 0.62) return T('#a8dcf4'); if (d < 0.95) return T('#f4f2ea'); }
          return s2 > 0.4 ? pal[3] : pal[2];
        });
        quad(sx, sy, tx * hw, ty * hw, ux * th2, uy * th2, (s2, t2) => {
          if (FORM === 'Log Seat') { const d = Math.hypot(s2, (t2 * 2 - 1) * th2 / hw / 1.2); return d > 0.86 || t2 > 0.88 ? BK[2] : Math.floor(d * 4) % 2 ? pal[0] : pal[1]; }   // the end grain
          return t2 > 0.6 ? pal[3] : (s2 * lit > 0.6 ? pal[1] : pal[2]);
        });
        quad(sx, sy, tx * hw, ty * hw, Lx, Ly, top);
      }
      if (FORM === 'Painted Horse') {   // a neck from the far end, the head nose-down, a mane and a tail
        const mane = PAINT === '#e8e4dc' || PAINT === '#e2b63a' ? T('#5a3a2a') : T('#f4f0e6'), nh = 6.2 * SC * ZS, hx0 = bx - DX * 0.12, hy0 = by - DY * 0.12, nx = -ux * nh + DX * 0.22, ny = -uy * nh + DY * 0.22;
        quad(hx0, hy0, tx * hw * 0.42, ty * hw * 0.42, nx, ny, s => s * lit > 0.4 ? pal[0] : pal[1]);
        const hdx = hx0 + nx, hdy = hy0 + ny, mx = DX * 0.34 + ux * 2.4 * SC, my = DY * 0.34 + uy * 2.4 * SC;
        quad(hdx, hdy, tx * hw * 0.38, ty * hw * 0.38, mx, my, (s, t) => t > 0.82 ? pal[2] : s * lit > 0.4 ? pal[0] : pal[1]);
        line(hx0 - DX * 0.07, hy0 - DY * 0.07, hdx - DX * 0.07 - ux * 1.5, hdy - DY * 0.07 - uy * 1.5, mane, MV(mane, '#000000', 0.2), false, true);
        for (const sd of [-0.5, 0.5]) { sp(hdx + tx * hw * 0.3 * sd - ux * 1.6, hdy + ty * hw * 0.3 * sd - uy * 1.6, pal[2]); sp(hdx + tx * hw * 0.3 * sd - ux * 2.6, hdy + ty * hw * 0.3 * sd - uy * 2.6, pal[2]); }
        sp(hdx + mx * 0.4 + tx * hw * 0.2 * sgn, hdy + my * 0.4 + ty * hw * 0.2 * sgn, ink);
        line(fx + ux * th2 * 0.3, fy + uy * th2 * 0.3, fx - DX * 0.2 + ux * 4.4 * SC, fy - DY * 0.2 + uy * 4.4 * SC, mane, MV(mane, '#000000', 0.2), false, true);
      }
      if (FORM === 'Painted Rocket') {   // the nose cone past the far rope, a fin on top
        for (let k = th2; k >= 0; k--) quad(bx + ux * k, by + uy * k, tx * hw, ty * hw, DX * 0.45, DY * 0.45, (s, t) => Math.abs(s) <= 1 - t ? (k > 0 ? (k === th2 ? CONE[1] : MV(CONE[1], '#000000', 0.15)) : s * lit > 0.2 ? CONE[0] : CONE[1]) : 0);
        quad(fx + DX * 0.16, fy + DY * 0.16, DX * 0.16, DY * 0.16, -ux * 3.6 * SC * ZS, -uy * 3.6 * SC * ZS, (s, t) => (1 - s) / 2 >= t ? (t > 0.7 ? CONE[0] : CONE[1]) : 0);
      }
      if (FORM === 'Baby Seat') {   // the safety bar in front
        const bb = 3.4 * SC * ZS, ox = tx * hw * sgn * 0.85 - ux * bb, oy = ty * hw * sgn * 0.85 - uy * bb, bar = T('#2a2a30');
        line(fx + ox, fy + oy, bx + ox, by + oy, bar, MV(bar, '#ffffff', 0.25), false, true);
        for (const k of [0, 1]) line(fx + DX * k + ox, fy + DY * k + oy, fx + DX * k + tx * hw * sgn * 0.85, fy + DY * k + ty * hw * sgn * 0.85, bar, bar);
      }
      if (PORCH) { quad(sx, sy, tx * hw, ty * hw, -ux * 3.4 * SC * ZS, -uy * 3.4 * SC * ZS, (s, t) => s * sgn > 0.72 || t > 0.8 ? (t > 0.9 ? pal[0] : pal[1]) : 0); bridle(px, py, sx, sy, true); }
      else line(px, py, fx, fy, RP[0], RP[1], chain, SC > 1.3);
      sp(fx, fy, RP[1]); sp(bx, by, RPB[1]);
      return [fx + DX / 2 + ux * 1.5, fy + DY / 2 + uy * 1.5, Math.max(hw, len / 2) + 3];
    }
    const P2 = KIND === 'Painted Board' ? '#c8a070' : PAINT === '#3a78c8' ? '#c8463a' : '#3a78c8';
    const WD2 = [0.3, 0, 0.3, 0.6].map((u, i) => pk(TQ(mix(hx(P2), i < 1 ? [255, 255, 255] : [0, 0, 0], u))));

    // ---------------- physics ----------------
    const w0 = 2 * Math.PI / (2.3 + LEN / 70);
    const hero = { th: (R() - 0.5) * 0.4, om: (R() - 0.5) * 0.3, tw: 0, twv: 0 };
    const other = { th: (R() - 0.5) * 0.2, om: 0, tw: 0, twv: 0 };
    const LOW = STAGE === 'Low in the Long Grass', LIMIT = frame ? 99 : LOW ? 0.8 : 1.25, HI = LOW ? 0.62 : 1.0, GMAX = LOW ? 0.55 : 0.95;
    let gust = 0, gustDir = 1, lastPlay = -99, highs = 0, loops = 0, shake = 0, frameShake = 0, shakes = 0, celebrate = 0;
    function wind(t) { return WIND[2] * (Math.sin(t * 0.37) * 0.6 + Math.sin(t * 1.13 + 1) * 0.35) + gust * gustDir * 2.2; }
    function swingStep(s, dt, t, damp) {
      s.om += (-w0 * w0 * Math.sin(s.th) - s.om * damp - s.om * Math.abs(s.om) * 0.03 + wind(t) * 0.05) * dt;
      s.th += s.om * dt;
      if (KIND === 'Tyre on a Rope') { s.twv += (-s.tw * 1.3 - s.twv * 0.35 + wind(t) * 0.25) * dt; s.tw += s.twv * dt; }
      if (Math.abs(s.th) > LIMIT) { s.th = Math.sign(s.th) * LIMIT; s.om = -s.om * 0.35; if (s === hero) { shake = Math.max(shake, 0.8); jolt = 1; } }
      if (s.th > Math.PI) { s.th -= 2 * Math.PI; if (s === hero) loops++; }
      if (s.th < -Math.PI) { s.th += 2 * Math.PI; if (s === hero) loops++; }
    }
    let jolt = 0;
    for (let i = 0; i < 240; i++) { swingStep(hero, 1 / 60, i / 60, 0.08); swingStep(other, 1 / 60, i / 60 + 3, 0.12); }

    // particles: leaves, petals, snow, dust, drops; birds; ripples
    const parts = [], birds = [], ripples = [];
    const R2s = { s: 0x1234567 ^ (sm >>> 3) };
    const R2 = () => { R2s.s = (Math.imul(R2s.s, 1664525) + 1013904223) | 0; return (R2s.s >>> 8) / 16777216; };
    const leafCols = BEACH ? [T('#e8d4a0'), T('#c4aa76'), T('#f4ecd8')] : LT.snow ? [H('#ffffff'), H('#e4ecf8')] : LT.petals ? [LF[0], LF[1], LF[2]] : LF ? [LF[0], LF[1], LF[2], ...(LI[0] === 'Autumn Afternoon' ? [LF[3]] : [])] : [H('#c8b46a')];
    function addPart(x, y, vx, vy, col, kindP, life) { if (parts.length >= 110) parts.shift(); parts.push({ x, y, vx, vy, col, k: kindP, life, ph: R2() * 6, rest: 0 }); }
    function leafBurst(x, y, n, spread) { for (let i = 0; i < n; i++) addPart(x + (R2() - 0.5) * spread, y + (R2() - 0.5) * spread * 0.4, (R2() - 0.5) * 30, -R2() * 20, leafCols[Math.floor(R2() * leafCols.length)], LT.snow ? 'snow' : 'leaf', 9 + R2() * 4); }

    // the thing up in the tree
    const TH = STUCK === 'Nothing' || SQUIRREL || FIREFLIES ? null : { st: 'stuck', x: thingHome[0], y: thingHome[1], vx: 0, vy: 0, a: 0, va: 0, rest: 0, gone: 0, held: false };
    const thingCol = STK && STK.a ? STK.a : '#f4f2ea';
    if (TH && STAGE === 'Low in the Long Grass' && !BEACH) { TH.x = Math.round(PX + DVX * 1.2 + side * 10); TH.y = 6; }
    const thingR = STK && STK.ball ? 3.5 : STK && STK.mask ? 4 : STUCK === 'A Lost Ball' ? 3.5 : STUCK === 'A Frisbee' ? 4.5 : 3.5;
    const NOTEC = { 5: ['#1e4a26', '#3e7a42', '#8cc27a'], 10: ['#5a2a10', '#9a5a26', '#e0a060'], 20: ['#16285e', '#3456a0', '#88a8e8'], 50: ['#3e1458', '#743a96', '#c08ae0'], 100: ['#5e1010', '#a82a2a', '#e88a7a'] };
    const BN = NOTES ? Array.from({ length: 5 }, (_, k) => ({ x: thingHome[0] + (k - 2) * 9 + ri(5) - 2, y: thingHome[1] + ri(7) - 3 - Math.abs(k - 2) * 2, v: [5, 10, 20, 50, 100][ri(5)], st: 0, vy: 0, ph: R() * 6 })) : null;
    let bnT = 0;
    function drawNotes(t, so) {
      const h = Math.min(0.05, Math.max(0, t - bnT)); bnT = t;
      for (const n of BN) {
        if (n.st === 1) { n.vy = Math.min(26, n.vy + 60 * h); n.y += n.vy * h; n.x += Math.sin(t * 4 + n.ph) * 22 * h; const gy = surf(Math.round(Math.max(0, Math.min(G - 1, n.x)))) - 2; if (n.y >= gy) { n.y = gy; n.st = 2; } }
        const pc = NOTEC[n.v].map(T), x0 = Math.round(n.x + (n.st === 0 ? so + Math.sin(t * 2 + n.ph) * 0.6 : 0)) - 4, y0 = Math.round(n.y) - 2, tilt = n.st === 1 ? Math.round(Math.sin(t * 6 + n.ph)) : 0;
        for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 9; xx++) { const edge = yy === 0 || yy === 4 || xx === 0 || xx === 8; bp(x0 + xx, y0 + yy + (xx < 4 ? tilt : 0), edge ? pc[0] : (xx === 4 && yy === 2) || (xx === 6 && yy === 2) ? pc[0] : yy === 1 ? pc[2] : pc[1]); }
      }
    }
    // a red squirrel that lives up here: when the swing is still it comes down the rope and rides it; swing it high and it leaps off
    const sqHome = STAGE === 'Low in the Long Grass' ? [TX + side * (TW / 2 + 3), 46] : frame ? [Math.round(PX - side * 9 + DX * 0.3), Math.round(PY - 3)] : [Math.round(PX - side * 10), Math.round(limbY(PX - side * 10) - 3)];
    const SQ = SQUIRREL ? { st: 'perch', x: sqHome[0], y: sqHome[1], t0: 0, quiet: 0, d: side, fx: 0, fy: 0, rides: 0 } : null;
    const SQS = ['TT.......', 'TTT......', '.TTT..E..', '..TT.HHH.', '..TT.HKHN', '..TTBBHH.', '.TTBBBB..', '.TTBWBB..', '..TBWBB..', '...BB.F..'];
    const SQC = { T: T('#d0702e'), t: T('#f0a060'), B: T('#b4562a'), H: T('#c4622e'), W: T('#f2dcb4'), K: T('#120a06'), N: T('#2a1208'), E: T('#8a3a1a'), F: T('#7a3418') };
    // a small bird that visits when the swing is left still: it flutters in, rides the seat and hops about, and is off the moment you touch the swing
    const RBK = ['Robin', 'Blue Tit', 'Wren'][(Math.round(PX) * 7 + Math.round(PY) * 3 + 300) % 3];
    const RB = !SQUIRREL && !FIREFLIES ? { st: 'away', x: 0, y: 0, t0: 0, quiet: 0, d: -side, fx: 0, fy: 0, cool: 0 } : null;
    const RBS = RBK === 'Wren' ? ['T....HHH.', 'TT..HHEHb', '.T.BWWRR.', '..BWWWRRR', '..BBWBRR.', '...BBRR..', '....l.l..'] : ['.....HHH.', '....HHEHb', '...BWWRR.', 'TTBWWWRRR', '.TBBWBRR.', '...BBRR..', '....l.l..'];
    const RBC = RBK === 'Robin' ? { H: T('#7a5a3a'), B: T('#8a6a44'), R: T('#ec6a2e'), T: T('#5e4228'), E: T('#120a06'), b: T('#2a1e14'), l: T('#3a2a1a'), W: T('#6e5234') }
      : RBK === 'Blue Tit' ? { H: T('#3a6ad0'), B: T('#7a9a4a'), R: T('#f2d23a'), T: T('#3a5aa0'), E: T('#120a06'), b: T('#2a2a2a'), l: T('#4a4a5a'), W: T('#4a76c8') }
      : { H: T('#8a6038'), B: T('#7a5232'), R: T('#caa070'), T: T('#5e3e22'), E: T('#120a06'), b: T('#2a1e14'), l: T('#3a2a1a'), W: T('#6a4a2c') };
    function drawBird(x, y, d, wing) {
      for (let r = 0; r < RBS.length; r++) for (let i = 0; i < 9; i++) { const ch = RBS[r][i]; if (ch === '.' || (wing && ch === 'l')) continue; bp(x + (i - 4) * d, y - 6 + r, RBC[ch]); }
      if (wing > 0) { for (const [i, r] of [[3, -1], [4, -1], [5, -1], [2, -2], [3, -2], [1, -3]]) bp(x + (i - 4) * d, y - 6 + r, RBC.W); }   // wings up
      else if (wing < 0) { for (const [i, r] of [[3, 5], [4, 5], [2, 6], [3, 6], [2, 7]]) bp(x + (i - 4) * d, y - 6 + r, RBC.W); }   // wings down
    }
    function drawSquirrel(x, y, d, t, flick) {
      for (let r = 0; r < SQS.length; r++) for (let i = 0; i < 9; i++) {
        let ch = SQS[r][i]; if (ch === '.') continue;
        if (ch === 'T' && (r < 2 || i === 0 || SQS[r][i - 1] === '.') ) ch = 't';
        const tx2 = ch === 't' || ch === 'T' ? Math.round(flick * (9 - r) / 9) : 0;
        bp(x + (i - 4) * d - tx2 * d, y - 9 + r, ch === 'K' && (t % 4) < 0.12 ? SQC.H : SQC[ch]);
      }
    }
    // fireflies at dusk: they drift about, and gather round the seat when it is still
    const FF = FIREFLIES ? Array.from({ length: 16 }, (_, k) => ({ hx: 8 + R() * (G - 16), hy: Math.max(HZ - 26, 20) + R() * Math.max(10, (surf(G / 2) - 4) - Math.max(HZ - 26, 20)), ph: R() * 6.28, ox: (R() - 0.5) * 18, oy: (R() - 0.5) * 10, x: 0, y: 0, vx: 0, vy: 0 })).map(f => (f.x = f.hx, f.y = f.hy, f)) : null;
    let ffGather = 0, ffScatter = 0;
    const FFC = [H('#fbffc0'), H('#d8f070'), H('#8ab040')];

    // ---------------- drawing ----------------
    const art = document.createElement('canvas'); art.width = art.height = G;
    const g = art.getContext('2d', { alpha: false });
    const img = g.createImageData(G, G), buf = new Uint32Array(img.data.buffer);
    const bp = (x, y, v) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < G && y < G) buf[y * G + x] = v; };
    const shadowCache = new Map();
    const shade = (v, u) => { const k = v ^ (u * 7 | 0); let r = shadowCache.get(k); if (r === undefined) { r = pk(mix(up(v), [24, 28, 52], u)); if (shadowCache.size < 4000) shadowCache.set(k, r); } return r; };
    function drawThing(x, y, a) {
      const ink = T('#2a2228');
      if (STK && STK.mask) {
        const M = STK.mask, d = Math.cos(a) >= 0 ? 1 : -1, ca = { a: hx(STK.a), b: hx(STK.b || '#f4f2ea'), w: [244, 242, 234], k: [42, 34, 40] };
        // a dark edge all round (a pale one at night), so a small thing reads against the leaves
        { const on = (r, i) => r >= 0 && r < M.length && i >= 0 && i < M[r].length && M[r][i] !== '.', OL = LT.night ? T('#c8c4e0') : ink, w0 = Math.max(...M.map(q => q.length));
          for (let r = -1; r <= M.length; r++) for (let i = -1; i <= w0; i++) if (!on(r, i) && (on(r - 1, i) || on(r + 1, i) || on(r, i - 1) || on(r, i + 1))) bp(x + (i - (((M[r] || M[0]).length) >> 1)) * d, y + r - (M.length >> 1), OL); }
        for (let r = 0; r < M.length; r++) for (let i = 0; i < M[r].length; i++) { const ch = M[r][i]; if (ch === '.') continue; const q = ca[ch], l = (i - M[r].length / 2) * LS * -0.15 - (r - M.length / 2) * 0.12; bp(x + (i - (M[r].length >> 1)) * d, y + r - (M.length >> 1), pk(TQ(l > 0.25 ? mix(q, [255, 255, 255], 0.2) : l < -0.3 ? mix(q, [0, 0, 0], 0.25) : q))); }
      } else if (STUCK === 'A Lost Ball' || (STK && STK.ball)) {
        const col = hx(thingCol), r = 3.5;
        for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy); if (d > r) continue;
          const l = (dx * LS * 0.6 - dy * 0.8) / r, band = Math.abs(Math.sin(a) * dx + Math.cos(a) * dy) < 0.8;
          let q = l > 0.45 ? mix(col, [255, 255, 255], 0.35) : l > -0.25 ? col : mix(col, [0, 0, 0], 0.4);
          if (band && STUCK !== 'A Tennis Ball') q = mix(q, STUCK === 'A Football' ? [30, 30, 36] : STUCK === 'A Cricket Ball' ? [250, 240, 220] : [255, 255, 255], 0.65);
          if (STUCK === 'A Tennis Ball' && Math.abs(Math.hypot(dx - 2, dy) - 2.6) < 0.5) q = [246, 246, 240];
          if (d > r - 0.9 && l < 0) q = mix(col, [0, 0, 0], 0.6);
          bp(x + dx, y + dy, pk(TQ(q)));
        }
        bp(x - LS * 1, y - 2, H('#ffffff'));
      } else if (STUCK === 'A Frisbee') {
        const ca = Math.cos(a), sa = Math.sin(a), col = hx(thingCol);
        for (let dy = -5; dy <= 5; dy++) for (let dx = -6; dx <= 6; dx++) {
          const p = dx * ca + dy * sa, q = -dx * sa + dy * ca; if ((p / 5.2) ** 2 + (q / 2) ** 2 > 1) continue;
          bp(x + dx, y + dy, pk(TQ(q < -0.6 ? mix(col, [255, 255, 255], 0.35) : q > 0.9 ? mix(col, [0, 0, 0], 0.45) : col)));
        }
      } else if (STUCK === 'A Paper Plane') {
        const d = Math.cos(a) >= 0 ? 1 : -1, tilt = Math.sin(a) * 2;
        for (let k = 0; k < 8; k++) { const yy = Math.round(y + tilt * (k - 4) / 4); bp(x + d * (k - 4), yy, T('#ffffff')); if (k > 1) bp(x + d * (k - 4), yy + 1, T('#d8d8e0')); if (k > 4) bp(x + d * (k - 4), yy + 2, T('#b8bcc8')); }
        bp(x + d * 4, y + tilt, ink === 0 ? 0 : T('#c8ccd8'));
      } else {
        const ux = Math.sin(a), uy = Math.cos(a);   // a = direction the cork points
        for (let k = 0; k < 2; k++) for (let j = -1; j <= 0; j++) bp(x + ux * (2 + k) + j * uy, y + uy * (2 + k) - j * ux, T(k ? '#c8a070' : '#f0e2c4'));
        for (let k = -3; k <= 1; k++) { const w = (1 - k) * 0.7; for (let j = -w; j <= w; j += 1) bp(x + ux * k + uy * j, y + uy * k - ux * j, T(Math.abs(j) > w - 1 ? '#c8ccd8' : '#ffffff')); }
      }
    }
    let tagT = -9, hov = false, drawT = 0; const TT = c.type.face('tiny');
    function blit() {
      g.putImageData(img, 0, 0);
      // the tag: the swing in its tier colour (a rarer seat mark, the thing in the tree under it) and the grade in the best one's, framed;
      // pointed at it lights up, a Core or rarer swing carries it all the time, a Legend glints at the corners
      { const sel = hov || drawT - tagT < 2.6;
        if (sel) {
          const rows = [];
          for (const [txt, tr] of [[SWINGNAME, TIERC[swingCt]]].concat(MTIER !== 'Common' ? [[MARK, MTIER]] : [], STUCK !== 'Nothing' || NOTES ? [[NOTES ? 'Wind Booth\'s Banknotes (a Guest)' : STUCKLABEL, STIERC]] : [], [[GRADE, BESTC]])) for (const l of TT.wrap(txt, 108)) rows.push([l, tr]);
          const w = Math.max(...rows.map(q => TT.width(q[0]))) + 6, h = rows.length * 7 + 2, x = 3, y = G - h - 3;
          g.fillStyle = TIER[BESTC][sel ? 0 : 1]; g.fillRect(x, y, w, h); g.fillStyle = '#1c1620'; g.fillRect(x + 1, y + 1, w - 2, h - 2);
          if (BESTC === 'Legend') { g.fillStyle = '#ffffff'; for (const [gx, gy] of [[-1, -1], [w, -1], [-1, h], [w, h]]) g.fillRect(x + gx, y + gy, 1, 1); }
          rows.forEach(([l, tr], k) => { g.fillStyle = TIER[tr][0]; TT.draw(g, l, x + 3, y + 7 + k * 7); });
        } }
      ctx.imageSmoothingEnabled = false;
      const kk = Math.max(1, Math.floor(S / G)), dd = kk * G, o = Math.floor((S - dd) / 2);
      if (o > 0) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, S, S); }
      ctx.drawImage(art, o, o, dd, dd);
    }
    let seatHit = [0, 0, 8], seat2Hit = null;
    // a key light on the swing (the subject): its whole body lifted toward the light's colour, more in the dim lights, and a
    // bright rim on every edge that faces the light (and the top edges), ropes included, so the seat reads against a dark ground.
    // The far seat on a frame gets half of it.
    const swSnap = new Uint32Array(N), litCache = new Map();
    const KEYQ = mix(GLW, [255, 255, 255], LT.night ? 0.35 : 0.5);
    const KLIFT = { 'Blue Hour': 0.24, 'Before the Storm': 0.2, 'Golden Hour': 0.14, 'Autumn Afternoon': 0.06, 'Snowy Morning': 0.04, 'Blossom Time': 0.04, 'High Summer': 0.03 }[LI[0]] || 0.05;
    const KRIM = LT.night || LI[0] === 'Before the Storm' ? 0.62 : LT.sun ? 0.55 : 0.4;
    function keyLight(hasOther) {
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const i = y * G + x, v = sw[i]; if (!v) continue;
        const far = hasOther && swSnap[i] === v;
        const xs = x + LS, openSide = xs < 0 || xs >= G || !sw[i + LS], openTop = y === 0 || !sw[i - G];
        const key = v * 8 + (openSide ? 1 : 0) + (openTop ? 2 : 0) + (far ? 4 : 0);
        let r = litCache.get(key);
        if (r === undefined) {
          const h = far ? 0.5 : 1, a = (openSide && openTop ? KRIM : openSide ? KRIM * 0.85 : openTop ? KRIM * 0.55 : 0) * h;
          const q0 = up(v), lum = q0[0] * 0.3 + q0[1] * 0.59 + q0[2] * 0.11, dk = Math.max(0, (90 - lum) / 90) * (KLIFT > 0.1 ? 0.22 : 0.1);   // a dark seat (black rubber, iron) gets more
          let q = mix(q0, KEYQ, (KLIFT + dk) * h); if (a > 0) q = mix(q, KEYQ, a);
          r = pk(q); if (litCache.size < 6000) litCache.set(key, r);
        }
        sw[i] = r;
      }
    }
    function draw(t) {
      drawT = t;
      buf.set(sky);
      for (const [x, y] of twinkle) if (Math.sin(t * 2.3 + x) > 0.6) { bp(x - 1, y, H('#c8cce8')); bp(x + 1, y, H('#c8cce8')); bp(x, y - 1, H('#c8cce8')); bp(x, y + 1, H('#c8cce8')); }
      for (const cl of clouds) {
        const span = G + cl.w + 20, x0 = Math.round(((cl.x0 + t * cl.v * (0.4 + WIND[2])) % span + span) % span) - cl.w - 10;
        for (let y = 0; y < cl.h; y++) { const Y = cl.y + y; if (Y >= HZ) break; for (let x = 0; x < cl.w; x++) { const v = cl.spr[y * cl.w + x]; if (v) bp(x0 + x, Y, v); } }
      }
      for (const s of streaks) for (let k = 0; k < s.len; k++) { const X = Math.round(s.x - s.d * k), Y = Math.round(s.y + Math.sin((s.x - s.d * k) * 0.15) * 1.5); if ((Y < HZ || s.any) && Y >= 0 && Y < G && X >= 0 && X < G) buf[Y * G + X] = MV(buf[Y * G + X], '#ffffff', k < 2 ? 0.5 : 0.3); }
      if (!_pkLayers) _initPkLayers();
      { const pi = _pkMid.i, pc = _pkMid.c; for (let k = 0; k < pi.length; k++) buf[pi[k]] = pc[k]; }
      // the water moves: glints drift, ripples spread
      if (WY || FAR === 'Headland' || FAR === 'The Sea') {
        for (let k = 0; k < 18; k++) { const y = (FAR === 'Headland' ? HZ + 2 : FAR === 'The Sea' ? HZ - 12 : WY + 2) + ((k * 7) % Math.max(1, (FAR === 'The Sea' ? 11 : G - (WY || HZ) - 4))); const x = Math.round((k * 37 + t * (4 + k % 3) * (k % 2 ? 1 : -1)) % G + G) % G; if (kind[y * G + x] !== 4) continue; for (let j = 0; j < 2 + k % 3; j++) bp(x + j, y, MV(buf[y * G + x], '#ffffff', 0.35)); }
        for (const r of ripples) { const rx = r.r, ry = Math.max(1, r.r * 0.3); for (let a = 0; a < 40; a++) { const x = Math.round(r.x + Math.cos(a / 40 * 6.283) * rx), y = Math.round(r.y + Math.sin(a / 40 * 6.283) * ry); if (x >= 0 && y >= 0 && x < G && y < G && kind[y * G + x] === 4) buf[y * G + x] = MV(buf[y * G + x], '#ffffff', 0.4 * r.life); } }
      }
      // shadows under the seats
      const drawShadow = (s, px, py, base) => {
        if (base === null) return;
        const sx = px + Math.sin(s.th) * KF * LEN + DX / 2, sy = py + Math.cos(s.th) * LEN, hgt = Math.max(0, base - sy), w = Math.max(3, 9 * SC - hgt * 0.12), off = Math.round(-LS * hgt * 0.25);
        for (let x = -w; x <= w; x++) for (let y = -1; y <= 1; y++) { if ((x / w) ** 2 + y * y > 1.2) continue; const X = Math.round(sx + x + off), Y = Math.round(base + y + DY * 0.3); if (X >= 0 && X < G && Y >= 0 && Y < G && kind[Y * G + X] === 5) buf[Y * G + X] = shade(buf[Y * G + X], 0.32); }
      };
      drawShadow(hero, PX, PY, shadowY === null ? null : shadowY);
      if (frame) drawShadow(other, PX + OX2, PY + OY2, GYF + OY2 + 1);
      // willow fronds and grass behind the swing
      const wv = wind(t);
      for (const f of fronds) if (!f.fg) drawFrond(f, t, wv);
      for (const tf of tufts) {
        const sway = Math.round((Math.sin(t * 1.7 + tf.ph) * 0.5 + wv * 0.6) * 0.7);
        const c1 = tf.lit ? GR[0] : GR[1], c2 = GR[2];
        for (let k = 0; k < tf.h; k++) { const o = k >= tf.h - 1 ? sway : 0; bp(tf.x + o, tf.y - k, k === tf.h - 1 ? c1 : c2); }
        bp(tf.x - 1 + (tf.h > 2 ? sway : 0), tf.y - tf.h + 2, c1); bp(tf.x + 1, tf.y - 1, c2);
      }
      // frame: the far seat first
      sw.fill(0);
      if (frame) {
        const fo = Math.round(Math.sin(t * 50) * frameShake);
        const r2 = drawSwing(PX + OX2 + fo, PY + OY2, other.th, other.tw, WD2, false);
        seat2Hit = r2;
        swSnap.set(sw);
      }
      seatHit = drawSwing(PX + (frame ? Math.round(Math.sin(t * 50) * frameShake) : 0), PY, hero.th, hero.tw, WD, true);
      keyLight(!!frame);
      // a Core or rarer swing has a ribbon bow in its colour tied on the near rope, its tails stirring
      if (RANK[BESTC] >= 1) { const ux = Math.sin(hero.th) * KF, uy = Math.cos(hero.th), bx = Math.round(PX + ux * LEN * 0.7), by = Math.round(PY + uy * LEN * 0.7), BC = H(TIER[BESTC][0]), BD = MV(BC, '#000000', 0.45), BL = MV(BC, '#ffffff', 0.5), bs = SC > 2 ? 2 : 1;
        for (let k = -2 * bs; k <= 2 * bs; k++) for (let j = -Math.abs(k) / 2 - bs * 0.5; j <= Math.abs(k) / 2 + bs * 0.5; j++) sp(bx + k, by + j, Math.abs(k) <= bs * 0.5 ? BL : Math.abs(k) === 2 * bs ? BD : BC);
        for (const sd of [-1, 1]) for (let k = 1; k <= 3 + 2 * bs; k++) sp(bx + sd * (1 + Math.round(k * 0.5)) + Math.round(Math.sin(t * 3 + k + sd) * 0.6), by + k, k % 3 ? BC : BD);
        if (BESTC === 'Legend' && Math.sin(t * 3.1) > 0.5) { sp(bx + 2 * bs + 2, by - 2, H('#ffffff')); } }
      if (frame) { const fo = Math.round(Math.sin(t * 50) * frameShake); const px = _pkFrb.x, pr = _pkFrb.r, pc = _pkFrb.c; for (let k = 0; k < px.length; k++) { const x = px[k] + fo; if (x >= 0 && x < G) buf[pr[k] + x] = pc[k]; } }
      for (let i = 0; i < N; i++) { const v = sw[i]; if (v) buf[i] = v; }
      if (reflA) {   // the swing's reflection in the pond
        for (let y = reflA; y < G; y++) { const my = 2 * reflA - y; if (my < 0) break; const wob = Math.round(Math.sin(y * 0.9 + t * 3) * 0.7); for (let x = 0; x < G; x++) { const v = sw[my * G + x + (x + wob >= 0 && x + wob < G ? wob : 0)]; if (v && kind[y * G + x] === 4 && (y + x) % 5 !== 0) buf[y * G + x] = pk(mix(up(v), hx(LT.water[2]), 0.55)); } }
      }
      { const pi = _pkNear.i, pc = _pkNear.c; for (let k = 0; k < pi.length; k++) buf[pi[k]] = pc[k]; }
      // tallies cut into the bark (or chalked on the fence)
      for (let i = 0; i < Math.min(highs, 10); i++) {
        const gi = Math.floor(i / 5), j = i % 5, x0 = tallyX + 0, y0 = tallyY + gi * 7;
        const cut = tallyChalk ? T('#f4f2ea') : MV(BK[0], '#f0dcb4', 0.7), dark = tallyChalk ? 0 : BK[3];
        if (j < 4) for (let y = 0; y < 5; y++) { bp(x0 + j * 2, y0 + y, cut); if (dark) bp(x0 + j * 2 + 1, y0 + y, dark); }
        else for (let k = 0; k < 9; k++) bp(x0 - 1 + k, y0 + 4 - Math.round(k * 0.5), cut);
      }
      // the limb or bar the ropes go over, then the leaves
      if (frame) { const fo = Math.round(Math.sin(t * 50) * frameShake); const px = _pkFrm.x, pr = _pkFrm.r, pc = _pkFrm.c; for (let k = 0; k < px.length; k++) { const x = px[k] + fo; if (x >= 0 && x < G) buf[pr[k] + x] = pc[k]; } }
      else if (STAGE !== 'Low in the Long Grass') for (const k of (ONE ? [0] : [0, 1])) { const x = PX + DX * k, y = PY + DY * k; for (let d = -1; d <= 1; d++) { bp(x + d, y - 1, RP[k]); bp(x + d, y - 4, RP[1]); } bp(x - 2, y - 2, RP[1]); bp(x + 2, y - 3, RP[1]); }
      const so = Math.round(Math.sin(t * 38) * shake * 1.6);
      { const px = _pkCan.x, pr = _pkCan.r, pc = _pkCan.c; for (let k = 0; k < px.length; k++) { const x = px[k] + so; if (x >= 0 && x < G) buf[pr[k] + x] = pc[k]; } }
      if (TH && TH.st !== 'gone') drawThing(Math.round(TH.x + (TH.st === 'stuck' ? so : 0)), Math.round(TH.y), TH.a);
      if (BN) drawNotes(t, so);
      if (SQ) { const flick = Math.sin(t * 7) > 0.85 ? 1 : 0; if (SQ.st === 'ride') drawSquirrel(Math.round(seatHit[0]), Math.round(seatHit[1] - 2), SQ.d, t, flick + Math.round(Math.max(-2, Math.min(2, -hero.om * 1.5)))); else drawSquirrel(Math.round(SQ.x + (SQ.st === 'perch' ? so : 0)), Math.round(SQ.y), SQ.d, t, flick); }
      if (RB && RB.st !== 'away') drawBird(Math.round(RB.x), Math.round(RB.y), RB.d, RB.st === 'perch' ? 0 : Math.floor(t * 14) % 2 ? 1 : -1);
      if (FF) for (const f of FF) { const on = Math.sin(t * 1.9 + f.ph * 3) > -0.1 || ffGather > 0.6; if (!on) continue; const X = Math.round(f.x), Y = Math.round(f.y); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (X + dx >= 0 && X + dx < G && Y + dy >= 0 && Y + dy < G) buf[(Y + dy) * G + X + dx] = pk(mix(up(buf[(Y + dy) * G + X + dx]), up(FFC[1]), 0.55)); for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (X + dx >= 0 && X + dx < G && Y + dy >= 0 && Y + dy < G) buf[(Y + dy) * G + X + dx] = pk(mix(up(buf[(Y + dy) * G + X + dx]), up(FFC[2]), 0.22)); bp(X, Y, FFC[0]); }
      for (const f of fronds) if (f.fg) drawFrond(f, t, wv);
      for (const p of parts) {
        if (p.k === 'leaf') { bp(p.x, p.y, p.col); if (Math.sin(p.ph) > 0) bp(p.x + 1, p.y, p.col); }
        else if (p.k === 'snow') { bp(p.x, p.y, p.col); bp(p.x + 1, p.y, p.col); bp(p.x, p.y - 1, p.col); }
        else bp(p.x, p.y, p.col);
      }
      for (const b of birds) { const f = Math.sin(t * 18 + b.ph) > 0, col = T(LT.night ? '#1a1a2a' : '#2a2a36'); bp(b.x, b.y, col); bp(b.x - 1, b.y - (f ? 1 : 0), col); bp(b.x + 1, b.y - (f ? 1 : 0), col); bp(b.x - 2, b.y - (f ? 2 : -1), col); bp(b.x + 2, b.y - (f ? 2 : -1), col); }
      if (gulls) for (const gl of gulls) { const x = Math.round(((gl.x + t * gl.v) % (G + 20) + G + 20) % (G + 20)) - 10, y = Math.round(gl.y + Math.sin(t * 0.7 + gl.ph) * 2), f = Math.sin(t * 3 + gl.ph) > 0.3, col = T('#f4f4f0'); bp(x, y, col); bp(x - 1, y - 1, col); bp(x + 1, y - 1, col); bp(x - 2, y - (f ? 2 : 1), col); bp(x + 2, y - (f ? 2 : 1), col); }
      if (legFx) legFx.render(t, so);
      blit();
    }
    let _pkLayers = false, _pkMid = null, _pkNear = null, _pkFrb = null, _pkFrm = null, _pkCan = null;
    function _initPkLayers() {
      _pkLayers = true;
      const packFlat = arr => { const ii = [], cc = []; for (let i = 0; i < N; i++) if (arr[i]) { ii.push(i); cc.push(arr[i]); } return { i: Int32Array.from(ii), c: Uint32Array.from(cc) }; };
      const packShift = arr => { const xx = [], rr = [], cc = []; for (let y = 0; y < G; y++) { const row = y * G; for (let x = 0; x < G; x++) { const v = arr[row + x]; if (v) { xx.push(x); rr.push(row); cc.push(v); } } } return { x: Int16Array.from(xx), r: Int32Array.from(rr), c: Uint32Array.from(cc) }; };
      _pkMid = packFlat(mid); _pkNear = packFlat(near); _pkFrb = packShift(frb); _pkFrm = packShift(frm); _pkCan = packShift(can);
    }
    const gulls = (STAGE === 'Over the Cliff Edge' || BEACH) && BIRDS ? [{ x: ri(G), y: BEACH ? HZ - 26 - ri(14) : HZ + 8 + ri(10), v: 3 + R() * 2, ph: R() * 6 }, { x: ri(G), y: HZ - 16 - ri(10), v: -2 - R() * 2, ph: R() * 6 }] : null;
    const streaks = [];
    function drawFrond(f, t, wv) {
      if (f.grass) {
        const tip = (Math.sin(t * 1.3 + f.ph) * 0.8 + wv * 1.4) * f.h / 14;
        if (f.dark) { for (let k = 0; k < f.h; k++) { const u = k / f.h, x = f.x + tip * u * u + (f.x > G / 2 ? -1 : 1) * u * u * 3; bp(x, f.y - 1 - k, nearDk); if (u < 0.5) bp(x - LS, f.y - 1 - k, nearDk); if (u > 0.3) bp(x + LS, f.y - 1 - k, u > 0.55 ? nearRim : nearDk); } return; }
        for (let k = 0; k < f.h; k++) { const u = k / f.h, x = f.x + tip * u * u; bp(x, f.y - 1 - k, k < f.h * 0.4 && !f.reed ? GR[3] : f.col); if (f.reed && k < f.h * 0.6) bp(x + 1, f.y - 1 - k, GR[3]); }
        if (f.flower) { const x = f.x + tip, y = f.y - f.h; if (f.reed) { for (let k = 0; k < 4; k++) { bp(x, y - k, f.flower); bp(x + 1, y - k, MV(f.flower, '#000000', 0.3)); } } else { bp(x, y - 1, f.flower); bp(x - 1, y, f.flower); bp(x + 1, y, f.flower); bp(x, y + 1, f.flower); bp(x, y, LT.snow ? H('#ffffff') : H('#f8d850')); } }
      } else {
        const sw2 = Math.sin(t * 0.9 + f.ph) * 1.2 + wv * 2.2 + (f.push || 0);
        for (let k = 0; k < f.h; k++) { const u = k / f.h, x = f.x + sw2 * u * u + Math.sin(k * 0.3 + f.ph) * 0.6; bp(x, f.y + k, k % 4 === 3 ? MV(f.col, '#000000', 0.25) : f.col); }
      }
    }

    function buildLeg() {
      const LR = leg.R;
      const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
      const packRamp = arr => Uint32Array.from(arr, H);
      const qStep = (lum, ramp, x, y, bias) => {
        const n = ramp.length, b = BAYER[((y & 3) << 2) | (x & 3)];
        const v = lum + (bias || 0);
        const c = v < 0 ? 0 : v > 255 ? 255 : v;
        const idx = (c * (n - 1) + b * 16) >>> 8;
        return ramp[idx >= n ? n - 1 : idx];
      };
      const qSmooth = (lum, ramp, x, y, bias, dAmp) => {
        const n = ramp.length, b = BAYER[((y & 3) << 2) | (x & 3)];
        const v = lum + (bias || 0);
        const c = v < 0 ? 0 : v > 255 ? 255 : v;
        const idx = (c * (n - 1) + 128 + (b - 8) * dAmp) >>> 8;
        return ramp[idx < 0 ? 0 : idx >= n ? n - 1 : idx];
      };
      const swingMask = new Uint8Array(N);
      const blendU32 = (a, b, k) => {
        const ik = 256 - k;
        const r = ((a & 255) * ik + (b & 255) * k) >>> 8;
        const g2 = (((a >>> 8) & 255) * ik + ((b >>> 8) & 255) * k) >>> 8;
        const bl = (((a >>> 16) & 255) * ik + ((b >>> 16) & 255) * k) >>> 8;
        return (0xff000000 | (bl << 16) | (g2 << 8) | r) >>> 0;
      };
      const addU32 = (a, b, k) => {
        let r = (a & 255) + (((b & 255) * k) >>> 8); if (r > 255) r = 255;
        let g2 = ((a >>> 8) & 255) + ((((b >>> 8) & 255) * k) >>> 8); if (g2 > 255) g2 = 255;
        let bl = ((a >>> 16) & 255) + ((((b >>> 16) & 255) * k) >>> 8); if (bl > 255) bl = 255;
        return (0xff000000 | (bl << 16) | (g2 << 8) | r) >>> 0;
      };
      const lumaOf = v => ((v & 255) * 77 + ((v >>> 8) & 255) * 150 + ((v >>> 16) & 255) * 29) >>> 8;
      const cloudSet = new Set(LT.cl.map(H));
      // Semantic static region map: 0 sky, 1 far land, 2 ground, 3 water, 4 structure/frame, 5 canopy, 6 bark/trunk
      const reg = new Uint8Array(N);
      for (let i = 0; i < N; i++) {
        if (can[i]) reg[i] = 5;
        else if (near[i]) reg[i] = kind[i] === 3 ? 4 : 6;
        else if (frm[i] || frb[i]) reg[i] = 4;
        else if (mid[i]) {
          const k = kind[i];
          reg[i] = k === 4 ? 3 : k === 5 ? 2 : k === 1 ? 6 : k === 3 || k === 2 ? 4 : 1;
        } else reg[i] = 0;
      }
      // Static boundary masks
      const staticEdge = new Uint8Array(N), topEdge = new Uint8Array(N);
      for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) {
        const i = y * G + x, r0 = reg[i];
        if (r0 !== 0) {
          if (reg[i - 1] !== r0 || reg[i + 1] !== r0 || reg[i - G] !== r0 || reg[i + G] !== r0) staticEdge[i] = 1;
          if (reg[i - G] === 0 || (r0 >= 5 && reg[i - G] < 4) || (r0 === 2 && reg[i - G] === 1)) topEdge[i] = 1;
        }
      }
      // Clear celestial sky coordinate (away from swing sweep & trunk)
      const clearOf = (cx, cy, m) => {
        if (TX !== -99 && Math.abs(cx - TX) <= TW / 2 + 9) return false;
        const sx0 = Math.min(PX, PX + DX) - 12, sx1 = Math.max(PX, PX + DX) + 12;
        if (cx >= sx0 - m && cx <= sx1 + m && cy >= PY - m && cy <= PY + LEN + m) return false;
        for (let dy = -m; dy <= m; dy += 3) for (let dx = -m; dx <= m; dx += 3) {
          const xx = cx + dx, yy = cy + dy;
          if (xx >= 0 && xx < G && yy >= 0 && yy < G && reg[yy * G + xx] !== 0) return false;
        }
        return true;
      };
      const pickSkySpot = (rClear, yMin, yMax) => {
        const y0 = Math.max(8, Math.min(G - 40, yMin)), y1 = Math.max(y0 + 6, Math.min(HZ - 10, yMax));
        for (let k = 0; k < 28; k++) {
          const cx = LR.int(16, G - 17), cy = LR.int(y0, y1);
          if (clearOf(cx, cy, k < 16 ? rClear : Math.max(6, rClear - 5)) && reg[cy * G + cx] === 0) return [cx, cy];
        }
        return [TX < G / 2 ? G - 24 : 24, Math.max(14, Math.min(28, Math.round(HZ * 0.35)))];
      };
      const legParts = [];
      let pulseT = -9, rngS = (LR.int(1, 0x7fffffff) ^ 0x51a7f3) >>> 0;
      const lrNext = () => { rngS = (Math.imul(rngS, 1664525) + 1013904223) >>> 0; return (rngS >>> 8) / 16777216; };
      const dot = (x, y, col) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < G && y < G) buf[y * G + x] = col; };

      // ==================== LEGENDARY 0: EXO-DOME SWING ====================
      if (leg.id === 0) {
        const EPALS = {
          'Amber Dustfall': {
            sky: ['#160c28', '#2c153d', '#582348', '#963c46', '#d26c42', '#f4ae5c', '#fce4a6'],
            cl: ['#fce0a8', '#e69468', '#8a4654'],
            far: ['#2a1632', '#4c263e', '#7c4048', '#b46c5c'],
            ground: ['#1e1124', '#3d2030', '#6a383a', '#9c5848', '#cf845e'],
            canopy: ['#13242c', '#1e4248', '#306c6a', '#4ea08e', '#8ce0c4'],
            bark: ['#181624', '#2e2c40', '#4d4c64', '#787890', '#b2b2c8'],
            water: ['#1b142c', '#442442', '#88424c', '#d87a52', '#fce2a2'],
            swing: ['#343248', '#62627c', '#9a9eb4', '#d4d8e6', '#fcf8f0'],
            moonA: ['#f4c694', '#c27658', '#6a3242'],
            moonB: ['#d8f2f8', '#7cb8cc', '#345270'],
            ring: ['#fae4b8', '#c68868'],
            sun: ['#fff6d4', '#ffbe66'],
            hull: ['#222234', '#484a62', '#8286a0', '#c8cedc'],
            glow: '#4ae8e0', glowHi: '#c8fff8', beacon: '#ff7048', rim: '#ffd288', sep: '#140c20',
            mote: ['#68f0e4', '#ffd88a', '#f8986c'],
          },
          'Cobalt Methane': {
            sky: ['#081024', '#102242', '#1e3e66', '#386284', '#74848c', '#ce9270', '#fae0b0'],
            cl: ['#fae4b8', '#c88c74', '#4a5a74'],
            far: ['#101c32', '#1e344e', '#36566e', '#5c7e8e'],
            ground: ['#0d1828', '#1c3044', '#325064', '#547686', '#88a8b2'],
            canopy: ['#1a1a30', '#382a4e', '#68446c', '#a4687c', '#e49e8e'],
            bark: ['#121828', '#263248', '#425470', '#6a829e', '#a4bcd4'],
            water: ['#0b162c', '#183254', '#2c5c7e', '#6294a6', '#f4d8a6'],
            swing: ['#2c3248', '#56607a', '#8e9ab2', '#cad4e4', '#faf6ee'],
            moonA: ['#e8d4b8', '#a68874', '#4a4658'],
            moonB: ['#a8e8f8', '#4e96b8', '#204064'],
            ring: ['#e6f4fa', '#7ca8c0'],
            sun: ['#fff4d0', '#f6ac68'],
            hull: ['#1a2234', '#384660', '#6e809c', '#bac8dc'],
            glow: '#ff9c48', glowHi: '#ffe6a8', beacon: '#4ae4f4', rim: '#f8d29c', sep: '#091020',
            mote: ['#ffba68', '#74e8f8', '#f6e4b8'],
          },
          'Crimson Ochre': {
            sky: ['#140a22', '#301238', '#621d4c', '#a03256', '#d85c54', '#f49866', '#fde2a8'],
            cl: ['#fde4b4', '#e47c6e', '#763052'],
            far: ['#24102c', '#4a1e3e', '#7e3650', '#b8606a'],
            ground: ['#1a0e22', '#3a1a32', '#662e44', '#984a56', '#ce7870'],
            canopy: ['#122230', '#1e4254', '#30707c', '#50a6a6', '#94e4dc'],
            bark: ['#1c1424', '#38283e', '#5e4662', '#8c728e', '#c6aec8'],
            water: ['#1a0e28', '#441c44', '#863656', '#d46c64', '#fce0a8'],
            swing: ['#342a44', '#645676', '#9e92b0', '#d8d0e4', '#fdf6f0'],
            moonA: ['#f8d2b4', '#c2746c', '#622844'],
            moonB: ['#b8f0f4', '#56a2b2', '#264662'],
            ring: ['#fce2c8', '#c47c80'],
            sun: ['#fff4d8', '#ff9860'],
            hull: ['#221a30', '#4a3c58', '#847492', '#cac0d6'],
            glow: '#58f0e4', glowHi: '#d4fffc', beacon: '#ffca54', rim: '#ffca92', sep: '#140a1e',
            mote: ['#74f4ea', '#ffd484', '#ff8ea2'],
          },
        };
        const P = EPALS[legT.atmo];
        const rSky = packRamp(P.sky), rCl = packRamp(P.cl), rFar = packRamp(P.far);
        const rGnd = packRamp(P.ground), rCan = packRamp(P.canopy), rBrk = packRamp(P.bark);
        const rWat = packRamp(P.water), rSw = packRamp(P.swing), rHull = packRamp(P.hull);
        const rMote = packRamp(P.mote);
        const mA0 = H(P.moonA[0]), mA1 = H(P.moonA[1]), mA2 = H(P.moonA[2]);
        const mB0 = H(P.moonB[0]), mB1 = H(P.moonB[1]), mB2 = H(P.moonB[2]);
        const ring0 = H(P.ring[0]), ring1 = H(P.ring[1]);
        const sunC0 = H(P.sun[0]), sunC1 = H(P.sun[1]);
        const glowC = H(P.glow), glowHi = H(P.glowHi), beaconC = H(P.beacon), rimC = H(P.rim), sepC = H(P.sep);
        const openRight = TX < G / 2;
        const sunX = openRight ? LR.int(72, 102) : LR.int(22, 52);
        const hy = Math.max(20, Math.min(G - 22, HZ));
        const sunY = Math.max(14, hy - LR.int(4, 10));
        const sunR = LR.int(7, 9);
        const [m1X, m1Y] = pickSkySpot(13, 14, Math.max(24, Math.round(hy * 0.48)));
        const m1R = LR.int(7, 9);
        const m2OffX = m1X > G / 2 ? -LR.int(14, 18) : LR.int(14, 18);
        const m2X = Math.max(10, Math.min(G - 11, m1X + m2OffX));
        const m2Y = Math.max(8, Math.min(Math.max(16, hy - 14), m1Y + LR.int(-5, 5)));
        const m2R = LR.int(3, 4);
        const isRinged = legT.orbit === 'Ringed Twin Moons';
        const isCrescent = legT.orbit === 'Binary Crescent Moons';
        const isElev = legT.orbit === 'Orbital Elevator & Moons';
        const elevX = openRight ? Math.min(G - 12, Math.max(66, sunX + (sunX > 88 ? -16 : 14))) : Math.max(12, Math.min(58, sunX + (sunX < 36 ? 16 : -14)));
        const isDome = legT.colony === 'Geodesic Bio-Dome';
        const isSpires = legT.colony === 'Atmo-Processor Spires';
        const isRover = legT.colony === 'Survey Rover & Pod';

        // Find clean horizon y per column (first non-sky row)
        const hzCol = new Uint8Array(G);
        for (let x = 0; x < G; x++) {
          let fy = hy;
          for (let y = 12; y < G; y++) {
            const rg = reg[y * G + x];
            if (rg === 1 || rg === 2 || rg === 3) { fy = y; break; }
          }
          hzCol[x] = fy;
        }
        // Choose open colony anchor X away from tree trunk and swing pivot
        let colX = openRight ? LR.int(74, 104) : LR.int(20, 50);
        if (Math.abs(colX - PX) < 16) colX = openRight ? Math.min(G - 16, colX + 18) : Math.max(16, colX - 18);
        const colY = hzCol[colX];

        // Precompute static exo-planet sunset sky + alien sun + twin moons + orbital structures + geodesic dome arch
        const exoSky = new Uint32Array(N);
        const sunDir = sunX >= m1X ? 1 : -1;
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const i = y * G + x;
          const u = Math.min(1, y / hy);
          const v = Math.round(Math.pow(u, 0.85) * 255);
          let col = qStep(v, rSky, x, y, 0);
          // Subtle horizon alien dust strata
          if (y > hy * 0.48 && y < hy - 2) {
            const st = Math.sin(y * 0.55 + Math.sin(x * 0.05) * 2.2);
            if (st > 0.78 && ((x + y) & 1) === 0) col = blendU32(col, rSky[5], 64);
          }
          // Low alien sun disc + stepped glow halo
          const sd = Math.hypot(x - sunX, y - sunY);
          if (sd <= sunR) {
            col = sd < sunR - 1.5 ? sunC0 : sunC1;
          } else if (sd < sunR + 9) {
            const gf = Math.round(((1 - (sd - sunR) / 9) * 105) / 16) * 16;
            if (gf > 0 && (BAYER[((y & 3) << 2) | (x & 3)] * 6) < gf) col = blendU32(col, sunC1, gf);
          }
          // Subtle translucent geodesic dome ribs arching across upper corners if Geodesic Bio-Dome
          if (isDome && y < hy) {
            const dx0 = x - G * 0.5, dy0 = y - (hy + 22);
            const rr = Math.hypot(dx0 * 0.85, dy0);
            if (Math.abs(rr - 88) < 0.8 || Math.abs(rr - 66) < 0.65) {
              col = blendU32(col, rHull[2], 46);
            }
          }
          exoSky[i] = col;
        }
        // Helper to paint an exo-moon onto exoSky
        const paintMoon = (cx, cy, rad, c0, c1, c2, banded, crescent) => {
          for (let dy = -rad - 1; dy <= rad + 1; dy++) for (let dx = -rad - 1; dx <= rad + 1; dx++) {
            const x = cx + dx, y = cy + dy;
            if (x < 0 || y < 0 || x >= G || y >= hy) continue;
            const d = Math.hypot(dx, dy);
            if (d > rad) continue;
            if (crescent) {
              const bite = Math.hypot(dx + sunDir * (rad * 0.52), dy + rad * 0.2);
              if (bite < rad * 0.86) {
                exoSky[y * G + x] = blendU32(exoSky[y * G + x], c2, 130);
                continue;
              }
              exoSky[y * G + x] = d > rad - 1.2 ? c0 : c1;
            } else {
              const lit = (dx * sunDir * 0.72 + dy * 0.45) / rad;
              let mc = lit > 0.22 ? c0 : lit > -0.32 ? c1 : c2;
              if (banded && lit > -0.4 && (((dy + 8) & 3) === 0)) mc = blendU32(mc, c2, 72);
              exoSky[y * G + x] = mc;
            }
          }
        };
        // Ring back-half (if Ringed Twin Moons)
        const drawRing = front => {
          for (let dx = -m1R * 2; dx <= m1R * 2; dx++) {
            const rx = dx, ry = Math.round(dx * 0.34);
            for (let k = -1; k <= 1; k++) {
              const yy = m1Y + ry + k;
              const xx = m1X + rx;
              if (xx < 0 || xx >= G || yy < 0 || yy >= hy) continue;
              const el = (rx / (m1R * 1.95)) ** 2 + ((yy - m1Y - dx * 0.34) / (m1R * 0.45)) ** 2;
              if (el > 1 || el < 0.42) continue;
              const isFront = (yy - m1Y) >= Math.round(dx * 0.34);
              if (isFront !== front) continue;
              const inDisc = Math.hypot(xx - m1X, yy - m1Y) <= m1R;
              if (!front && inDisc) continue;
              exoSky[yy * G + xx] = el > 0.72 ? ring0 : ring1;
            }
          }
        };
        if (isRinged) drawRing(false);
        paintMoon(m1X, m1Y, m1R, mA0, mA1, mA2, true, isCrescent);
        if (isRinged) drawRing(true);
        paintMoon(m2X, m2Y, m2R, mB0, mB1, mB2, false, isCrescent);

        // Orbital Elevator tether column (static spine on exoSky)
        if (isElev) {
          for (let y = 0; y < hzCol[elevX]; y++) {
            exoSky[y * G + elevX] = y % 3 === 0 ? rHull[3] : rHull[1];
            if (y % 9 === 0 && elevX + 1 < G) exoSky[y * G + elevX + 1] = glowC;
          }
        }

        // Precompute static Colony Hardware overlay layer (drawn over sky/far-land, under foreground trunk/swing)
        const colLayer = new Uint32Array(N);
        const cPut = (x, y, col) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < G && y < G) colLayer[y * G + x] = col; };
        const spireTips = [];
        let roverHead = null;
        if (isDome) {
          // Primary geodesic habitat bio-dome + secondary airlock pod sitting cleanly on horizon
          const dR = 11, bx = colX, by = colY + 1;
          for (let dy = -dR; dy <= 1; dy++) for (let dx = -dR; dx <= dR; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > dR) continue;
            let dc;
            if (dy >= 0) dc = rHull[0];
            else if (d > dR - 1.2) dc = (dx * sunDir > 0 || dy < -dR + 3) ? rimC : rHull[2];
            else {
              const rib = Math.abs(dx) === 0 || Math.abs(dx) === 5 || dy === -5 || Math.abs(Math.abs(dx) + dy) === 6;
              if (rib) dc = rHull[1];
              else dc = dy > -5 ? (Math.abs(dx) < 6 ? glowHi : glowC) : blendU32(rHull[2], glowC, 128);
            }
            cPut(bx + dx, by + dy, dc);
          }
          // Twin smaller pressurized pod beside main dome
          const pX = bx + (openRight ? -15 : 15), pY = hzCol[Math.max(4, Math.min(G - 5, pX))] + 1;
          for (let dy = -6; dy <= 1; dy++) for (let dx = -6; dx <= 6; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > 6) continue;
            cPut(pX + dx, pY + dy, dy >= 0 ? rHull[0] : d > 4.9 ? rHull[2] : (dy > -3 && Math.abs(dx) < 3) ? glowHi : rHull[1]);
          }
          // Connecting pressurized corridor tube
          const xMin = Math.min(bx, pX) + 5, xMax = Math.max(bx, pX) - 5;
          for (let x = xMin; x <= xMax; x++) {
            cPut(x, by - 2, rHull[2]); cPut(x, by - 1, (x & 3) === 0 ? glowC : rHull[0]); cPut(x, by, rHull[0]);
          }
          spireTips.push([bx, by - dR - 2], [pX, pY - 7]);
        } else if (isSpires) {
          // 3 sleek atmospheric processor towers venting luminous ion columns
          const defs = [[colX, 24, 4], [colX + (openRight ? -15 : 15), 18, 3], [colX + (openRight ? 12 : -12), 15, 2]];
          for (const [sx, sh, sw2] of defs) {
            if (sx < 8 || sx >= G - 8) continue;
            const sy = hzCol[sx] + 1;
            for (let dy = 0; dy < sh; dy++) {
              const w = Math.max(1, Math.round(sw2 * (1 - dy / (sh * 1.4))));
              const y = sy - dy;
              for (let dx = -w; dx <= w; dx++) {
                let sc = dx === w * sunDir ? rHull[3] : dx === 0 && dy > 2 && dy < sh - 2 ? (dy % 3 === 0 ? glowHi : glowC) : Math.abs(dx) === w ? rHull[0] : rHull[1];
                if (dy % 5 === 0 && Math.abs(dx) === w) sc = rHull[2];
                cPut(sx + dx, y, sc);
              }
            }
            // Top processor collector ring
            for (let dx = -2; dx <= 2; dx++) cPut(sx + dx, sy - sh, dx === 0 ? glowHi : rHull[3]);
            spireTips.push([sx, sy - sh - 1]);
          }
        } else {
          // Survey Rover & Pressurized Landing Pod on the horizon/ridge
          const px0 = colX, py0 = colY + 1;
          // Angled sci-fi hexagonal landing pod + struts + comms dish
          for (let dy = -9; dy <= 0; dy++) {
            const hw = dy < -6 ? 3 : dy < -2 ? 6 : 5;
            for (let dx = -hw; dx <= hw; dx++) {
              let pc = Math.abs(dx) === hw ? (dx * sunDir > 0 ? rimC : rHull[0]) : dy === -9 ? rHull[3] : rHull[2];
              if (dy >= -6 && dy <= -4 && Math.abs(dx) <= 2) pc = dy === -5 ? glowHi : glowC;
              if (dy === -1) pc = rHull[0];
              cPut(px0 + dx, py0 + dy, pc);
            }
          }
          // Landing legs & antenna mast
          cPut(px0 - 6, py0, rHull[1]); cPut(px0 - 7, py0 + 1, rHull[0]);
          cPut(px0 + 6, py0, rHull[1]); cPut(px0 + 7, py0 + 1, rHull[0]);
          for (let k = 1; k <= 5; k++) cPut(px0 + 2, py0 - 9 - k, k === 5 ? beaconC : rHull[3]);
          spireTips.push([px0 + 2, py0 - 15]);
          // Sleek 6-wheel survey rover beside pod
          const rx0 = px0 + (openRight ? -15 : 15), ry0 = hzCol[Math.max(6, Math.min(G - 7, rx0))] + 1;
          const rDir = openRight ? -1 : 1;
          for (let dx = -5; dx <= 5; dx++) {
            cPut(rx0 + dx, ry0 - 3, Math.abs(dx) < 3 ? rHull[3] : rHull[2]);
            cPut(rx0 + dx, ry0 - 2, dx === rDir * 4 ? glowHi : rHull[1]);
            cPut(rx0 + dx, ry0 - 1, rHull[0]);
          }
          for (const wx of [-4, 0, 4]) { cPut(rx0 + wx, ry0, rHull[0]); cPut(rx0 + wx, ry0 + 1, rHull[1]); }
          cPut(rx0 + rDir * 2, ry0 - 4, rHull[2]); cPut(rx0 + rDir * 3, ry0 - 5, glowHi);
          roverHead = [rx0 + rDir * 4, ry0 - 4, rDir];
        }

        // Upper-sky stars + orbital satellites + rising atmospheric motes + limb hardware LEDs
        const stars = [];
        for (let k = 0; k < 32; k++) {
          const sx = LR.int(3, G - 4), sy = LR.int(2, Math.max(10, Math.round(hy * 0.44)));
          if (Math.hypot(sx - m1X, sy - m1Y) < m1R + 4 || Math.hypot(sx - m2X, sy - m2Y) < m2R + 3) continue;
          stars.push([sx, sy, k < 6 ? 1 : 0, LR.range(0, 6.28)]);
        }
        const motes = Array.from({ length: 18 }, (_, k) => ({
          x: LR.range(4, G - 5), y: LR.range(8, G - 6),
          vx: LR.range(-2.5, 3.5), vy: LR.range(-6.5, -2.5),
          ph: LR.range(0, 6.28), ci: k % 3,
        }));
        const sats = isCrescent ? Array.from({ length: 2 }, (_, k) => ({
          x0: LR.range(10, G - 10), y: LR.int(6, Math.max(12, Math.round(hy * 0.35))),
          v: (k === 0 ? 7.5 : -6.0), ph: k * 2.4,
        })) : [];
        // Subtle hardware telemetry pips along bark/frame
        const leds = [];
        for (let y = 6; y < G - 8; y += 7) for (let x = 4; x < G - 4; x += 6) {
          const i = y * G + x;
          if ((reg[i] === 6 || reg[i] === 4) && !staticEdge[i] && hsh(x * 13, y * 17) < 0.24) {
            leds.push([x, y, hsh(x, y * 3) > 0.5 ? glowC : beaconC, hsh(x * 5, y) * 6.28]);
          }
        }
        const exoStaticCol = new Uint32Array(N), exoInitBuf = new Uint32Array(N), exoLeafSpk = [];
        let exoCacheReady = false;
        return {
          burst(x, y, n) {
            pulseT = drawT;
            for (let k = 0; k < Math.min(14, n || 7); k++) {
              if (legParts.length > 48) legParts.shift();
              const a = lrNext() * 6.283, sp2 = 10 + lrNext() * 24;
              legParts.push({ x, y, vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2 - 8, col: rMote[k % 3], life: 0.9 + lrNext() * 0.7 });
            }
          },
          render(t) {
            if (!exoCacheReady) {
              exoCacheReady = true;
              for (let y = 0; y < G; y++) {
                const row = y * G;
                for (let x = 0; x < G; x++) {
                  const i = row + x, rg = reg[i];
                  if (rg === 0 || rg === 3 || sw[i]) continue;
                  const v = buf[i];
                  exoInitBuf[i] = v;
                  if (rg === 1) {
                    let c0 = colLayer[i] || qSmooth(lumaOf(v), rFar, x, y, 6, 6);
                    if (!colLayer[i] && topEdge[i]) c0 = blendU32(c0, rimC, 130);
                    exoStaticCol[i] = c0;
                  } else if (rg === 2) {
                    let c0 = qSmooth(lumaOf(v), rGnd, x, y, 4, 6);
                    if (topEdge[i]) c0 = blendU32(c0, rimC, 150);
                    else if (colLayer[i]) c0 = colLayer[i];
                    exoStaticCol[i] = c0;
                  } else if (rg === 5) {
                    let c0 = qSmooth(lumaOf(v), rCan, x, y, 8, 6);
                    if (topEdge[i]) c0 = blendU32(c0, rimC, 135);
                    else if (hsh(x * 7, y * 13) > 0.965) exoLeafSpk.push(i, x + y);
                    exoStaticCol[i] = c0;
                  } else {
                    let c0 = qSmooth(lumaOf(v), rBrk, x, y, 2, 6);
                    if (topEdge[i]) c0 = blendU32(c0, rimC, 160);
                    else if (x + sunDir >= 0 && x + sunDir < G && reg[i + sunDir] === 0) c0 = blendU32(c0, rimC, 125);
                    exoStaticCol[i] = c0;
                  }
                }
              }
            }
            swingMask.fill(0);
            let swX0 = G, swY0 = G, swX1 = -1, swY1 = -1;
            const t2 = Math.round(t * 2);
            for (let y = 0; y < G; y++) {
              const row = y * G, drift = Math.sin(y * 0.9 + t * 2.6) * 2.2, spread = 6 + (y - hy) * 0.34;
              const yEv = (y & 1) === 0, yM4 = (y & 3) === 0, dashShift = Math.round(t * 3 * (y & 2 ? 1 : -1)) + y * 7;
              for (let x = 0; x < G; x++) {
                const i = row + x, v = buf[i];
                if (sw[i]) {
                  swingMask[i] = 1;
                  if (x < swX0) swX0 = x; if (x > swX1) swX1 = x; if (y < swY0) swY0 = y; if (y > swY1) swY1 = y;
                  const lum = lumaOf(v);
                  let c0 = qSmooth(lum, rSw, x, y, 28, 5);
                  if (y === 0 || !sw[i - G]) c0 = blendU32(c0, rimC, 165);
                  else if (x + sunDir >= 0 && x + sunDir < G && !sw[i + sunDir]) c0 = blendU32(c0, glowHi, 110);
                  buf[i] = c0;
                  continue;
                }
                const rg = reg[i];
                if (rg === 0) {
                  let c0 = exoSky[i];
                  if (v !== sky[i]) {
                    if (cloudSet.has(v)) {
                      const clL = lumaOf(v);
                      c0 = blendU32(c0, clL > 200 ? rCl[0] : clL > 145 ? rCl[1] : rCl[2], 175);
                    } else {
                      c0 = qSmooth(lumaOf(v), rCan, x, y, 8, 6);
                    }
                  }
                  if (colLayer[i]) c0 = colLayer[i];
                  buf[i] = c0;
                } else if (rg === 3) {
                  const lum = lumaOf(v);
                  let c0 = qSmooth(lum, rWat, x, y, -4, 6);
                  const dAdj = Math.abs(x + drift - sunX);
                  if (dAdj < spread) {
                    if (yEv && (((x + dashShift) % 5) < (dAdj < spread * 0.45 ? 4 : 2))) {
                      const gl = Math.max(55, Math.min(225, Math.round((1 - dAdj / spread) * 240)));
                      c0 = blendU32(c0, dAdj < spread * 0.38 ? sunC0 : sunC1, gl);
                    }
                  } else if (yM4 && (((x + t2 + y * 5) % 17) < 2)) {
                    c0 = blendU32(c0, rWat[4], 110);
                  }
                  if (colLayer[i]) c0 = colLayer[i];
                  buf[i] = c0;
                } else if (v === exoInitBuf[i] && exoStaticCol[i]) {
                  buf[i] = exoStaticCol[i];
                } else if (rg === 1) {
                  let c0 = colLayer[i] || qSmooth(lumaOf(v), rFar, x, y, 6, 6);
                  if (!colLayer[i] && topEdge[i]) c0 = blendU32(c0, rimC, 130);
                  buf[i] = c0;
                } else if (rg === 2) {
                  let c0 = qSmooth(lumaOf(v), rGnd, x, y, 4, 6);
                  if (topEdge[i]) c0 = blendU32(c0, rimC, 150);
                  else if (colLayer[i]) c0 = colLayer[i];
                  buf[i] = c0;
                } else if (rg === 5) {
                  let c0 = qSmooth(lumaOf(v), rCan, x, y, 8, 6);
                  if (topEdge[i]) c0 = blendU32(c0, rimC, 135);
                  else if ((hsh(x * 7, y * 13) > 0.965) && Math.sin(t * 2.2 + x + y) > 0.2) c0 = glowHi;
                  buf[i] = c0;
                } else {
                  let c0 = qSmooth(lumaOf(v), rBrk, x, y, 2, 6);
                  if (topEdge[i]) c0 = blendU32(c0, rimC, 160);
                  else if (x + sunDir >= 0 && x + sunDir < G && reg[i + sunDir] === 0) c0 = blendU32(c0, rimC, 125);
                  buf[i] = c0;
                }
              }
            }
            for (let k = 0; k < exoLeafSpk.length; k += 2) {
              const idx = exoLeafSpk[k];
              if (!swingMask[idx] && Math.sin(t * 2.2 + exoLeafSpk[k + 1]) > 0.2) buf[idx] = glowHi;
            }
            if (swX1 >= swX0) {
              const oy0 = Math.max(1, swY0 - 1), oy1 = Math.min(G - 2, swY1 + 1);
              const ox0 = Math.max(1, swX0 - 1), ox1 = Math.min(G - 2, swX1 + 1);
              for (let y = oy0; y <= oy1; y++) {
                const row = y * G;
                for (let x = ox0; x <= ox1; x++) {
                  const i = row + x;
                  if (!swingMask[i] && (swingMask[i - 1] || swingMask[i + 1] || swingMask[i - G] || swingMask[i + G])) {
                    buf[i] = blendU32(buf[i], sepC, 195);
                  }
                }
              }
            }
            // Upper-sky alien stars
            for (const [sx, sy, tier, ph] of stars) {
              if (reg[sy * G + sx] !== 0 || swingMask[sy * G + sx] || colLayer[sy * G + sx]) continue;
              const tw = Math.sin(t * 2.3 + ph);
              if (tier === 1) dot(sx, sy, tw > 0.2 ? sunC0 : mB0);
              else if (tw > -0.3) dot(sx, sy, mB1);
            }
            // Gliding orbital satellites (Binary Crescent Moons)
            for (const s of sats) {
              const sx = Math.round(((s.x0 + t * s.v) % (G - 8) + (G - 8)) % (G - 8)) + 4;
              if (reg[s.y * G + sx] === 0 && !swingMask[s.y * G + sx]) {
                dot(sx, s.y, glowHi);
                dot(sx - Math.sign(s.v), s.y, glowC);
              }
            }
            // Ascending/descending orbital lift pods (Orbital Elevator & Moons)
            if (isElev) {
              for (let k = 0; k < 2; k++) {
                const py2 = Math.round(((t * (k ? -8 : 11) + k * 27) % Math.max(12, hzCol[elevX] - 4) + Math.max(12, hzCol[elevX] - 4)) % Math.max(12, hzCol[elevX] - 4)) + 2;
                if (reg[py2 * G + elevX] === 0 && !swingMask[py2 * G + elevX]) {
                  dot(elevX, py2, glowHi); dot(elevX, py2 + 1, glowC);
                }
              }
            }
            // Atmospheric processor rising luminous ion plumes + pulsing colony beacons
            if (isSpires) {
              for (let si = 0; si < spireTips.length; si++) {
                const [tx, ty] = spireTips[si];
                for (let k = 1; k <= 14; k++) {
                  const py2 = ty - k, px2 = tx + Math.round(Math.sin(t * 2.4 + k * 0.45 + si) * (k * 0.16));
                  if (py2 < 2 || px2 < 2 || px2 >= G - 2) break;
                  if (reg[py2 * G + px2] === 0 && !swingMask[py2 * G + px2]) {
                    const fade = Math.max(36, 210 - k * 12);
                    buf[py2 * G + px2] = blendU32(buf[py2 * G + px2], k < 5 ? glowHi : glowC, fade);
                    if (k > 3 && px2 + 1 < G - 1 && reg[py2 * G + px2 + 1] === 0) buf[py2 * G + px2 + 1] = blendU32(buf[py2 * G + px2 + 1], glowC, fade >> 1);
                  }
                }
              }
            }
            for (let bi = 0; bi < spireTips.length; bi++) {
              const [bx, by] = spireTips[bi];
              if (bx >= 1 && bx < G - 1 && by >= 1 && by < G - 1 && !swingMask[by * G + bx]) {
                dot(bx, by, Math.sin(t * 4.2 + bi * 1.9) > 0 ? beaconC : glowHi);
              }
            }
            // Sweeping rover lidar scanner beam (Survey Rover & Pod)
            if (isRover && roverHead) {
              const [rx, ry, rDir] = roverHead;
              const ang = Math.sin(t * 1.8) * 0.35;
              for (let k = 1; k <= 14; k++) {
                const bx = Math.round(rx + rDir * k), by = Math.round(ry + Math.sin(ang) * k * 0.65);
                if (bx >= 1 && bx < G - 1 && by >= 1 && by < G - 1 && !swingMask[by * G + bx]) {
                  buf[by * G + bx] = addU32(buf[by * G + bx], k < 5 ? glowHi : glowC, Math.max(28, 130 - k * 8));
                }
              }
            }
            // Hardware telemetry LEDs on trunk/frame
            for (const [lx, ly, lc, ph] of leds) {
              if (!swingMask[ly * G + lx] && Math.sin(t * 3.1 + ph) > 0.2) dot(lx, ly, lc);
            }
            // Drifting glowing terraforming ion motes & interactive bursts
            for (const m of motes) {
              const mx = ((m.x + t * m.vx + Math.sin(t * 1.3 + m.ph) * 2.5) % (G - 6) + (G - 6)) % (G - 6) + 3;
              const my = ((m.y + t * m.vy) % (G - 8) + (G - 8)) % (G - 8) + 4;
              if (Math.sin(t * 2.6 + m.ph) > -0.3) dot(mx, my, rMote[m.ci]);
            }
            for (let k = legParts.length - 1; k >= 0; k--) {
              const p = legParts[k];
              p.life -= 0.016; if (p.life <= 0) { legParts.splice(k, 1); continue; }
              p.x += p.vx * 0.016; p.y += p.vy * 0.016;
              dot(p.x, p.y, p.col);
            }
          },
        };
      }

      // ==================== LEGENDARY 1: AURORA MIDNIGHT ====================
      if (leg.id === 1) {
        const PALS = {
          'Boreal Emerald': {
            sky: ['#060918', '#0b122c', '#121f46', '#1b3060', '#274676'],
            aur: ['#221d58', '#1e4c78', '#1a888c', '#32c8a2', '#82f2d0', '#e0fff4'],
            land: ['#070c1c', '#0e1a34', '#182c4c', '#264468', '#3c6682'],
            bark: ['#090c18', '#141a2e', '#222c46', '#364466', '#566c8e'],
            swing: ['#182038', '#32446a', '#5e7ea8', '#a8d2e4', '#f2fbff'],
            rim: '#6aecc6', rimHi: '#d4fff2', sep: '#070a18', moon: ['#f4f8ff', '#c8d8ee', '#98b4d8'],
            mote: ['#7af4d4', '#a8f8ff', '#ffe29c'],
          },
          'Solar Crimson': {
            sky: ['#090716', '#140e2a', '#221840', '#342254', '#4a3066'],
            aur: ['#3a1852', '#762260', '#b8346e', '#ea5c84', '#ff9eb2', '#ffe8ec'],
            land: ['#0c0a1a', '#191430', '#2b2048', '#44305e', '#684878'],
            bark: ['#0c0814', '#1c1428', '#322240', '#4e365c', '#76567c'],
            swing: ['#22162e', '#4c3052', '#885474', '#d4949e', '#ffeedc'],
            rim: '#ff88a8', rimHi: '#ffe0ea', sep: '#0a0714', moon: ['#fff0e6', '#e4c2c8', '#b892a4'],
            mote: ['#ff94b4', '#ffc694', '#fff0d4'],
          },
          'Arctic Violet': {
            sky: ['#06081a', '#0c1230', '#16204c', '#24346c', '#384e88'],
            aur: ['#2a2270', '#483aa6', '#6864d8', '#86a0f6', '#b8dcff', '#eef8ff'],
            land: ['#080d22', '#111b3c', '#1e2f5c', '#304a7e', '#4c6ea2'],
            bark: ['#090c1e', '#161e3a', '#26345a', '#405280', '#647eae'],
            swing: ['#182240', '#344876', '#6080b4', '#aacaf2', '#f4f8ff'],
            rim: '#94c6ff', rimHi: '#e4f4ff', sep: '#07091a', moon: ['#eef6ff', '#c4d4f2', '#90a8d8'],
            mote: ['#9cd0ff', '#c8b6ff', '#eef8ff'],
          },
        };
        const P = PALS[legT.pal];
        const rSky = packRamp(P.sky), rAur = packRamp(P.aur), rLand = packRamp(P.land), rBark = packRamp(P.bark), rSw = packRamp(P.swing);
        const rimC = H(P.rim), rimHi = H(P.rimHi), sepC = H(P.sep), rMote = packRamp(P.mote);
        const mC0 = H(P.moon[0]), mC1 = H(P.moon[1]), mC2 = H(P.moon[2]);
        const isFrost = legT.magic === 'Frost & Snowglow', isMirror = legT.magic === 'Ice Mirror', isMotes = legT.magic === 'Stardust Motes';
        const [moonX, moonY] = pickSkySpot(13, 14, Math.max(26, Math.round(HZ * 0.45)));
        // Precompute static midnight sky + moon / lunar halo
        const mSky = new Uint32Array(N);
        const hy = Math.max(16, HZ);
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const u = Math.min(1, y / hy);
          mSky[y * G + x] = qStep(Math.round(u * 255), rSky, x, y, 0);
        }
        if (legT.sky !== 'Meteor Shower') {
          const full = legT.sky === 'Full Polar Moon';
          const mr = full ? 7 : 6, hr = full ? 19 : 13;
          for (let dy = -hr; dy <= hr; dy++) for (let dx = -hr; dx <= hr; dx++) {
            const x = moonX + dx, y = moonY + dy;
            if (x < 0 || y < 0 || x >= G || y >= G) continue;
            const d = Math.hypot(dx, dy);
            if (d <= mr) {
              if (!full && Math.hypot(dx - 3, dy + 1) < mr - 0.8) continue; // crisp crescent bite
              const cr = full && ((dx === 2 && dy === -2) || (dx === -2 && dy === 1) || (dx === 1 && dy === 3));
              mSky[y * G + x] = cr ? mC1 : d > mr - 1.2 ? mC1 : mC0;
            } else if (d < hr) {
              const ring = full && Math.abs(d - 15.5) < 1.1;
              const fade = Math.round(((1 - (d - mr) / (hr - mr)) * (full ? 84 : 58)) / 16) * 16;
              if (ring) mSky[y * G + x] = blendU32(mSky[y * G + x], mC2, 92);
              else if (fade > 0 && ((BAYER[((y & 3) << 2) | (x & 3)] * 5) < fade)) mSky[y * G + x] = blendU32(mSky[y * G + x], mC2, fade);
            }
          }
        }
        // Starfield + optional constellation lines
        const stars = [];
        for (let k = 0; k < 54; k++) {
          const sx = LR.int(2, G - 3), sy = LR.int(2, Math.max(12, Math.min(G - 22, HZ - 3)));
          if (legT.sky !== 'Meteor Shower' && Math.hypot(sx - moonX, sy - moonY) < 11) continue;
          stars.push([sx, sy, k < 6 ? 2 : k < 20 ? 1 : 0, LR.range(0, 6.28)]);
        }
        const constLines = [];
        if (legT.sky === 'Crescent & Stars') {
          const big = stars.filter(s => s[2] >= 1).sort((a, b) => a[0] - b[0]);
          for (let k = 0; k + 1 < Math.min(6, big.length); k++) {
            const d = Math.hypot(big[k + 1][0] - big[k][0], big[k + 1][1] - big[k][1]);
            if (d > 8 && d < 36) constLines.push([big[k][0], big[k][1], big[k + 1][0], big[k + 1][1]]);
          }
        }
        // Aurora ribbon parameters (3 graceful undulating curtains, adapted smoothly to sky height HZ)
        const skySpan = Math.max(18, Math.min(82, HZ));
        const ribbons = [
          { y0: Math.max(10, Math.round(skySpan * 0.56)), h: Math.max(12, Math.min(26, Math.round(skySpan * 0.48))), f1: 0.036, f2: 0.075, ph: LR.range(0, 6.28), sp: 0.65, amp: Math.min(8, skySpan * 0.16), w: 1.0 },
          { y0: Math.max(13, Math.round(skySpan * 0.78)), h: Math.max(10, Math.min(22, Math.round(skySpan * 0.42))), f1: 0.029, f2: 0.064, ph: LR.range(0, 6.28), sp: -0.5, amp: Math.min(7, skySpan * 0.14), w: 0.88 },
          { y0: Math.max(7, Math.round(skySpan * 0.34)), h: Math.max(9, Math.min(18, Math.round(skySpan * 0.35))), f1: 0.045, f2: 0.09, ph: LR.range(0, 6.28), sp: 0.85, amp: Math.min(5, skySpan * 0.12), w: 0.72 },
        ];
        // Precompute meteors / snow / stardust motes
        const meteors = legT.sky === 'Meteor Shower' ? Array.from({ length: 3 }, (_, k) => ({
          x0: LR.range(24, G - 10), y0: LR.range(4, Math.max(12, Math.round(HZ * 0.3))),
          period: 3.2 + k * 1.4, phase: k * 1.15 + 0.2, len: 10 + k * 2,
        })) : [];
        const motes = [];
        const nMotes = isFrost ? 18 : isMotes ? 24 : 12;
        for (let k = 0; k < nMotes; k++) {
          motes.push({ x: LR.range(3, G - 4), y: LR.range(6, G - 6), vx: LR.range(-3, 3), vy: isFrost ? LR.range(4, 9) : LR.range(-6, -2.5), ph: LR.range(0, 6.28), ci: k % 3 });
        }
        // Fast per-column precomputed aurora arrays (zero trig inside 15,625 pixel loop!)
        const rbBase = [new Float32Array(G), new Float32Array(G), new Float32Array(G)];
        const rbRay = [new Float32Array(G), new Float32Array(G), new Float32Array(G)];
        const aurColumn = new Float32Array(G);
        const aurStaticCol = new Uint32Array(N), aurSpillScale = new Float32Array(N), aurInitBuf = new Uint32Array(N);
        let aurCacheReady = false;
        let lastSeatX = PX, lastSeatY = PY + LEN;
        return {
          burst(x, y, n) {
            pulseT = drawT;
            for (let k = 0; k < Math.min(14, n || 7); k++) {
              if (legParts.length > 52) legParts.shift();
              const a = lrNext() * 6.283, sp2 = 8 + lrNext() * 22;
              legParts.push({ x, y, vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2 - 6, col: rMote[k % 3], life: 0.9 + lrNext() * 0.8 });
            }
          },
          render(t) {
            const pulse = Math.max(0, 1 - (t - pulseT) * 1.2);
            const pMul = 1 + pulse * 0.35;
            for (let ri2 = 0; ri2 < 3; ri2++) {
              const rb = ribbons[ri2], bA = rbBase[ri2], rA = rbRay[ri2], dir = ri2 === 1 ? -1 : 1;
              for (let x = 0; x < G; x++) {
                bA[x] = rb.y0 + Math.sin(x * rb.f1 + t * rb.sp + rb.ph) * rb.amp + Math.sin(x * rb.f2 - t * rb.sp * 0.65 + rb.ph * 1.7) * (rb.amp * 0.42);
                const folds = 0.72 + 0.28 * Math.sin(x * 0.38 + Math.sin(x * 0.065 + t * 0.45 + rb.ph) * 2.2 + t * 1.1 * dir);
                rA[x] = folds * rb.w * pMul;
              }
            }
            for (let x = 0; x < G; x++) {
              aurColumn[x] = Math.min(1.1, Math.max(rbRay[0][x], rbRay[1][x] * 0.9));
            }
            if (!aurCacheReady) {
              aurCacheReady = true;
              for (let y = 0; y < G; y++) {
                const row = y * G, landSpill = y >= HZ ? Math.max(0, 1 - (y - HZ) / 72) : 0;
                for (let x = 0; x < G; x++) {
                  const i = row + x, rg = reg[i];
                  if (rg === 0 || rg === 3) continue;
                  const v = buf[i];
                  if (sw[i]) continue;
                  aurInitBuf[i] = v;
                  const lum = lumaOf(v);
                  if (rg === 6 || rg === 4) {
                    let c0 = qSmooth(lum, rBark, x, y, -6, 6);
                    if (topEdge[i]) c0 = blendU32(c0, isFrost ? rimHi : rimC, isFrost ? 200 : 145);
                    else if (lum > 115 && landSpill > 0.15) c0 = blendU32(c0, rimC, (landSpill * 72) | 0);
                    aurStaticCol[i] = c0;
                  } else {
                    let c0 = qSmooth(lum, rLand, x, y, rg === 1 ? 12 : 0, 5);
                    if (topEdge[i]) c0 = blendU32(c0, isFrost ? rimHi : rimC, isFrost ? 210 : (isMirror ? 168 : 140));
                    else if (landSpill > 0.08 && lum > 95) aurSpillScale[i] = landSpill * (lum - 80) * (isMirror ? 1.05 : 0.72);
                    aurStaticCol[i] = c0;
                  }
                }
              }
            }
            const h0 = ribbons[0].h, h1 = ribbons[1].h, h2 = ribbons[2].h;
            const b0 = rbBase[0], b1 = rbBase[1], b2 = rbBase[2];
            const r0A = rbRay[0], r1A = rbRay[1], r2A = rbRay[2];
            const invH0 = 1 / h0, invH1 = 1 / h1, invH2 = 1 / h2;
            swingMask.fill(0);
            let swX0 = G, swY0 = G, swX1 = -1, swY1 = -1;
            const t5 = (t * 5) | 0, t4 = (t * 4) | 0;
            for (let y = 0; y < G; y++) {
              const row = y * G;
              const landSpill = y >= HZ ? Math.max(0, 1 - (y - HZ) / 72) : 0;
              for (let x = 0; x < G; x++) {
                const i = row + x, v = buf[i];
                if (sw[i]) {
                  swingMask[i] = 1;
                  if (x < swX0) swX0 = x; if (x > swX1) swX1 = x; if (y < swY0) swY0 = y; if (y > swY1) swY1 = y;
                  const lum = lumaOf(v);
                  let c0 = qSmooth(lum, rSw, x, y, 40, 6);
                  if (y === 0 || !sw[i - G]) c0 = blendU32(c0, rimHi, 175);
                  else if (x + LS >= 0 && x + LS < G && !sw[i + LS]) c0 = blendU32(c0, rimC, 145);
                  buf[i] = c0;
                  continue;
                }
                const rg = reg[i];
                if (rg === 0) {
                  let c0 = mSky[i];
                  let ai = 0;
                  let dy = b0[x] - y;
                  if (dy >= -2 && dy < h0) { const p = dy < 0 ? 1 + dy * 0.42 : (1 - dy * invH0); const v0 = p * p * r0A[x]; if (v0 > ai) ai = v0; }
                  dy = b1[x] - y;
                  if (dy >= -2 && dy < h1) { const p = dy < 0 ? 1 + dy * 0.42 : (1 - dy * invH1); const v1 = p * p * r1A[x]; if (v1 > ai) ai = v1; }
                  dy = b2[x] - y;
                  if (dy >= -2 && dy < h2) { const p = dy < 0 ? 1 + dy * 0.42 : (1 - dy * invH2); const v2 = p * p * r2A[x]; if (v2 > ai) ai = v2; }
                  if (ai > 0.09) {
                    const aL = ai >= 0.94 ? 255 : (ai * 270) | 0;
                    const ac = qStep(aL, rAur, x, y, 0);
                    c0 = ai > 0.36 ? ac : blendU32(c0, ac, Math.min(240, (ai * 540) | 0));
                  }
                  if (v !== sky[i]) {
                    if (cloudSet.has(v)) c0 = blendU32(c0, rSky[2], 95);
                    else c0 = qSmooth(lumaOf(v), rLand, x, y, 16, 6);
                  }
                  buf[i] = c0;
                } else if (rg === 3) {
                  const lum = lumaOf(v);
                  let c0 = qSmooth(lum, rLand, x, y, -12, 6);
                  const wobX = Math.max(0, Math.min(G - 1, x + (((y * 3 + t5) & 3) - 1)));
                  const ra = aurColumn[wobX] * (isMirror ? 1.15 : 0.85);
                  if (ra > 0.14 && ((y + (x >> 2)) & 1) === 0) {
                    const ac = qSmooth(Math.min(255, (ra * 235) | 0), rAur, x, y, -8, 6);
                    c0 = blendU32(c0, ac, isMirror ? 175 : 132);
                  }
                  if (Math.abs(x - moonX) < 10 && ((x * 3 + y * 5 + t4) % 13 === 0)) c0 = mC0;
                  buf[i] = c0;
                } else if (v === aurInitBuf[i] && aurStaticCol[i]) {
                  let c0 = aurStaticCol[i];
                  const scSp = aurSpillScale[i];
                  if (scSp > 0) {
                    const spK = Math.min(130, (aurColumn[x] * scSp) | 0);
                    if (spK > 16) c0 = blendU32(c0, rimC, spK);
                  }
                  buf[i] = c0;
                } else if (rg === 6 || rg === 4) {
                  const lum = lumaOf(v);
                  let c0 = qSmooth(lum, rBark, x, y, -6, 6);
                  if (topEdge[i]) c0 = blendU32(c0, isFrost ? rimHi : rimC, isFrost ? 200 : 145);
                  else if (lum > 115 && landSpill > 0.15) c0 = blendU32(c0, rimC, (landSpill * 72) | 0);
                  buf[i] = c0;
                } else {
                  const lum = lumaOf(v);
                  let c0 = qSmooth(lum, rLand, x, y, rg === 1 ? 12 : 0, 5);
                  if (topEdge[i]) {
                    c0 = blendU32(c0, isFrost ? rimHi : rimC, isFrost ? 210 : (isMirror ? 168 : 140));
                  } else if (landSpill > 0.08 && lum > 95) {
                    const spK = Math.min(130, ((aurColumn[x] * landSpill * (lum - 80)) * (isMirror ? 1.05 : 0.72)) | 0);
                    if (spK > 16) c0 = blendU32(c0, rimC, spK);
                  }
                  buf[i] = c0;
                }
              }
            }
            // Crisp dark midnight separation edge around swing (tight swing bbox only!)
            if (swX1 >= swX0) {
              const oy0 = Math.max(1, swY0 - 1), oy1 = Math.min(G - 2, swY1 + 1);
              const ox0 = Math.max(1, swX0 - 1), ox1 = Math.min(G - 2, swX1 + 1);
              for (let y = oy0; y <= oy1; y++) {
                const row = y * G;
                for (let x = ox0; x <= ox1; x++) {
                  const i = row + x;
                  if (!swingMask[i] && (swingMask[i - 1] || swingMask[i + 1] || swingMask[i - G] || swingMask[i + G])) {
                    buf[i] = blendU32(buf[i], sepC, 185);
                  }
                }
              }
            }
            // Constellation dotted lines (behind stars, sky only)
            for (const [x0, y0, x1, y1] of constLines) {
              const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
              for (let s = 2; s < steps - 1; s += 3) {
                const px = Math.round(x0 + (x1 - x0) * s / steps), py = Math.round(y0 + (y1 - y0) * s / steps);
                if (reg[py * G + px] === 0 && !swingMask[py * G + px]) buf[py * G + px] = blendU32(buf[py * G + px], mC2, 110);
              }
            }
            // Crisp twinkling stars
            for (const [sx, sy, tier, ph] of stars) {
              if (reg[sy * G + sx] !== 0 || swingMask[sy * G + sx]) continue;
              const tw = Math.sin(t * 2.4 + ph);
              if (tier === 2) {
                dot(sx, sy, mC0);
                if (tw > 0.1) { dot(sx - 1, sy, rimHi); dot(sx + 1, sy, rimHi); dot(sx, sy - 1, rimHi); dot(sx, sy + 1, rimHi); }
              } else if (tier === 1) {
                dot(sx, sy, tw > -0.2 ? mC0 : mC2);
              } else if (tw > -0.4) {
                dot(sx, sy, mC2);
              }
            }
            // Shooting stars (Meteor Shower)
            for (const m of meteors) {
              const cyc = ((t + m.phase) % m.period) / m.period;
              if (cyc < 0.38) {
                const u = cyc / 0.38;
                const hx2 = m.x0 - u * 44, hy2 = m.y0 + u * 26;
                for (let k = 0; k < m.len; k++) {
                  const px = Math.round(hx2 + k * 1.15), py = Math.round(hy2 - k * 0.68);
                  if (px >= 0 && py >= 0 && px < G && py < G && reg[py * G + px] === 0 && !swingMask[py * G + px]) {
                    buf[py * G + px] = k < 2 ? mC0 : k < 5 ? rimHi : blendU32(buf[py * G + px], rimC, Math.max(40, 210 - k * 18));
                  }
                }
              }
            }
            // Drifting frost crystals / stardust motes + live swing stardust trail
            for (const m of motes) {
              const mx = ((m.x + t * m.vx + Math.sin(t * 1.1 + m.ph) * 2.2) % (G - 4) + (G - 4)) % (G - 4) + 2;
              const my = ((m.y + t * m.vy) % (G - 6) + (G - 6)) % (G - 6) + 3;
              const ix = Math.round(mx), iy = Math.round(my);
              if (isFrost) {
                dot(ix, iy, mC0);
                if (m.ci === 0 && Math.sin(t * 3 + m.ph) > 0.4) dot(ix + 1, iy, rimHi);
              } else if (Math.sin(t * 2.8 + m.ph) > -0.35) {
                dot(ix, iy, rMote[m.ci]);
                if (m.ci === 0 && ix > 0 && ix < G - 1) buf[iy * G + ix - 1] = addU32(buf[iy * G + ix - 1], rimC, 80);
              }
            }
            // Spawn stardust spark trail behind moving swing seat
            if (isMotes && Math.hypot(seatHit[0] - lastSeatX, seatHit[1] - lastSeatY) > 1.2) {
              if (legParts.length < 44) legParts.push({ x: seatHit[0] + (lrNext() - 0.5) * 6, y: seatHit[1] + (lrNext() - 0.5) * 4, vx: (lrNext() - 0.5) * 5, vy: -4 - lrNext() * 6, col: rMote[Math.floor(lrNext() * 3)], life: 0.75 + lrNext() * 0.5 });
            }
            lastSeatX = seatHit[0]; lastSeatY = seatHit[1];
            for (let k = legParts.length - 1; k >= 0; k--) {
              const p = legParts[k];
              p.life -= 0.016; if (p.life <= 0) { legParts.splice(k, 1); continue; }
              p.x += p.vx * 0.016; p.y += p.vy * 0.016;
              dot(p.x, p.y, p.col);
            }
            // Ice Mirror frost filigree corners
            if (isMirror) {
              const FC = [[2, 2], [3, 2], [4, 2], [2, 3], [2, 4], [4, 4], [6, 2], [2, 6]];
              for (const [fx, fy] of FC) {
                const c = (fx + fy) % 2 === 0 ? rimHi : rimC;
                dot(fx, fy, c); dot(G - 1 - fx, fy, c); dot(fx, G - 1 - fy, c); dot(G - 1 - fx, G - 1 - fy, c);
              }
            }
          },
        };
      }

      // ==================== LEGENDARY 2: PRISM-ARC SWING ====================
      const TPALS = {
        'Cyan & Magenta': {
          voidR: ['#06081a', '#0a102c', '#121d46', '#1c2f66'],
          pri: ['#092646', '#104e7e', '#1a88bc', '#3cccf0', '#a4f8ff'],
          sec: ['#260a34', '#561660', '#96248c', '#de40b4', '#ff9ee8'],
          pylon: ['#070b1e', '#101836', '#1b2852', '#2c4076'],
          swing: ['#1c3c6e', '#2e76b8', '#52c4f2', '#a8f4ff', '#f4feff'],
          traceA: '#48ecff', traceB: '#ff52cc', hot: '#f6feff', voidC: '#06081a',
          sparks: ['#48ecff', '#ff52cc', '#a4f8ff', '#ff9ee8'],
        },
        'Iso-Gold & Cyan': {
          voidR: ['#050a18', '#0a152c', '#122446', '#1c3866'],
          pri: ['#092848', '#105482', '#1c90c2', '#44d0f2', '#aef8ff'],
          sec: ['#361810', '#703416', '#b8621e', '#f2a838', '#ffeca0'],
          pylon: ['#070d1c', '#101d36', '#1c3054', '#2e4a78'],
          swing: ['#442012', '#8c4418', '#d68222', '#ffc648', '#fff8c8'],
          traceA: '#4cecff', traceB: '#ffb63c', hot: '#fffbe6', voidC: '#050a18',
          sparks: ['#ffb63c', '#4cecff', '#fff4b0', '#ff64c0'],
        },
        'Ultraviolet Prism': {
          voidR: ['#09061c', '#130c34', '#211652', '#342278'],
          pri: ['#2a0c40', '#5c1878', '#9c2cb4', '#e04ce4', '#ffa8fc'],
          sec: ['#0a2850', '#14548a', '#2490cc', '#4ed4f8', '#b6fbff'],
          pylon: ['#0c0822', '#18113c', '#291e5e', '#402f88'],
          swing: ['#2c1c5e', '#5a38a8', '#9668ea', '#d6b4ff', '#f8f2ff'],
          traceA: '#ff5ce8', traceB: '#4ce4ff', hot: '#faf4ff', voidC: '#09061c',
          sparks: ['#ff5ce8', '#4ce4ff', '#d6b4ff', '#b6fbff'],
        },
      };
      const TP = TPALS[legT.spec];
      const rVoid = packRamp(TP.voidR), rPri = packRamp(TP.pri), rSec = packRamp(TP.sec);
      const rPyl = packRamp(TP.pylon), rSw = packRamp(TP.swing), rSpk = packRamp(TP.sparks);
      const trA = H(TP.traceA), trB = H(TP.traceB), hotC = H(TP.hot), voidC = H(TP.voidC);
      const hy = Math.max(20, Math.min(G - 22, HZ));
      const isIso = legT.tess === 'Isometric Hard-Light';
      const isMono = legT.tess === 'Circuit Monoliths';
      const isHex = legT.tess === 'Prism Hex-Grid';
      const isData = legT.pulse === 'Data-Stream Wave';
      const isTrail = legT.pulse === 'Pendulum Light-Trail';
      const isSweep = legT.pulse === 'Recognizer Grid-Sweep';

      // Precompute geometric hard-light prism block IDs, facet tones (0..3), and glowing circuit-trace edges
      const cellId = new Int16Array(N);
      const cellEdge = new Uint8Array(N);   // 1 = glowing trace edge, 2 = circuit node/via, 3 = internal prism facet bevel
      const cellTone = new Uint8Array(N);   // bit 0: pri/sec family, bits 1..2: facet shade
      const skyBlock = new Uint8Array(N);   // 1 = translucent hard-light block present in sky (clustered, not wallpaper!)
      if (isIso) {
        // Crisp 45-degree diamond hard-light prism blocks with razor-sharp 1px circuit-trace edges
        const s = 14;
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const i = y * G + x;
          const u = x + y, v = (x - y) + 256;
          const iu = Math.floor(u / s), iv = Math.floor(v / s);
          const fu = u - iu * s, fv = v - iv * s;
          const id = ((iu & 31) << 5) | (iv & 31);
          cellId[i] = id;
          const h = (Math.imul(id ^ 0x45d9f3b, 0x27d4eb2d) >>> 24);
          const fam = (h & 3) === 0 ? 1 : 0;
          const facet = (fu + fv < s) ? 2 : (fu < fv ? 1 : 0);
          cellTone[i] = (facet << 1) | fam;
          if (fu === 0 || fv === 0) cellEdge[i] = (fu === 0 && fv === 0) ? 2 : 1;
          else if (fu === 1 || fv === 1) cellEdge[i] = 3;
          // Clustered translucent sky prisms: denser near horizon & mid-sky, open obsidian void at top
          const yFrac = y / Math.max(18, hy);
          if (y < hy && (yFrac > 0.18) && ((h & 15) < (yFrac > 0.56 ? 11 : 7))) skyBlock[i] = 1;
        }
      } else if (isMono) {
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const i = y * G + x;
          const rowH = 12, ry = Math.floor(y / rowH), fy = y - ry * rowH;
          const off = (ry & 1) ? 7 : 0;
          const colW = ((ry * 7) & 2) ? 16 : 12;
          const rx = Math.floor((x + off) / colW), fx = (x + off) - rx * colW;
          const id = ((ry & 31) << 5) | (rx & 31);
          cellId[i] = id;
          const h = (Math.imul(id ^ 0x6c6567, 0x85ebca6b) >>> 24);
          const fam = (h & 3) === 0 ? 1 : 0;
          const facet = fy < 4 ? 2 : fx < 4 ? 1 : 0;
          cellTone[i] = (facet << 1) | fam;
          if (fx === 0 || fy === 0) cellEdge[i] = (fx <= 1 && fy <= 1) ? 2 : 1;
          else if (fx === 1 || fy === 1) cellEdge[i] = 3;
          // Skyline hard-light monolith towers rising above horizon
          const colH = 12 + ((Math.imul(rx + 17, 0x27d4eb2d) >>> 26) % Math.max(10, Math.round(hy * 0.65)));
          if (y < hy && (y > hy - colH || (y > 8 && (h & 15) < 4))) skyBlock[i] = 1;
        }
      } else {
        // Prism Hex-Grid: crisp geometric flat-top hexagonal prism blocks
        const r = 7, dxStep = 11, dyStep = 12;
        const hexSites = [];
        for (let gy = -1; gy <= Math.ceil(G / dyStep) + 1; gy++) {
          for (let gx = -1; gx <= Math.ceil(G / dxStep) + 1; gx++) {
            hexSites.push([gx * dxStep + 4, gy * dyStep + ((gx & 1) ? (dyStep >> 1) : 0), ((gy + 2) << 5) | (gx + 2)]);
          }
        }
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const i = y * G + x;
          let best = 0, b1 = 1e9, b2 = 1e9, bx = 0, by = 0;
          for (let k = 0; k < hexSites.length; k++) {
            const s0 = hexSites[k], ddx = x - s0[0], ddy = y - s0[1], d = ddx * ddx + ddy * ddy;
            if (d < b1) { b2 = b1; b1 = d; best = s0[2]; bx = ddx; by = ddy; }
            else if (d < b2) b2 = d;
          }
          cellId[i] = best;
          const h = (Math.imul(best ^ 0x51a7f3, 0x2c1b3c6d) >>> 24);
          const fam = (h & 3) === 0 ? 1 : 0;
          const facet = (bx + by < -1) ? 2 : (by < 1 ? 1 : 0);
          cellTone[i] = (facet << 1) | fam;
          const borderGap = Math.sqrt(b2) - Math.sqrt(b1);
          if (borderGap < 1.15) cellEdge[i] = borderGap < 0.45 && Math.abs(bx) > r * 0.55 ? 2 : 1;
          else if (borderGap < 2.25) cellEdge[i] = 3;
          const yFrac = y / Math.max(18, hy);
          if (y < hy && yFrac > 0.18 && ((h & 15) < (yFrac > 0.55 ? 11 : 6))) skyBlock[i] = 1;
        }
      }

      // Precompute razor-sharp 1px receding perspective Tron floor grid (below hy) + glowing horizon beam
      const floorGrid = new Uint8Array(N);  // 1 = horizontal depth line, 2 = vertical perspective ray, 3 = bright crossing / horizon beam
      const vpX = G * 0.5;
      for (let y = hy; y < G; y++) {
        const dz = y - hy + 5;
        const hLine = y > hy && (Math.floor(115 / dz) !== Math.floor(115 / (dz - 1)));
        for (let x = 0; x < G; x++) {
          const i = y * G + x;
          if (y === hy) { floorGrid[i] = 3; continue; }
          const vLine = x > 0 && (Math.floor(((x - vpX) / dz) * 3.4) !== Math.floor(((x - 1 - vpX) / dz) * 3.4));
          if (hLine && vLine) floorGrid[i] = 3;
          else if (vLine) floorGrid[i] = 2;
          else if (hLine) floorGrid[i] = 1;
        }
      }
      // Distant minimalist Tron Recognizer/Portal arch silhouette in upper open sky (for Recognizer Grid-Sweep)
      const gateMask = new Uint8Array(N);
      if (isSweep) {
        const gx0 = TX < G / 2 ? Math.min(G - 22, Math.max(70, Math.round(G * 0.72))) : Math.max(22, Math.min(54, Math.round(G * 0.28)));
        const gy0 = Math.max(14, hy - 22);
        for (let dy = 0; dy <= 20; dy++) for (let dx = -12; dx <= 12; dx++) {
          const x = gx0 + dx, y = gy0 + dy;
          if (x < 2 || x >= G - 2 || y < 2 || y >= hy) continue;
          const topBar = dy <= 3 && Math.abs(dx) <= 12;
          const leg = dy > 3 && Math.abs(Math.abs(dx) - 9) <= 2;
          const core = dy >= 5 && dy <= 9 && Math.abs(dx) <= 2;
          if (topBar || leg || core) {
            const isRim = dy === 0 || dy === 3 || Math.abs(dx) === 12 || (leg && (Math.abs(Math.abs(dx) - 9) === 2)) || core;
            gateMask[y * G + x] = isRim ? 2 : 1;
          }
        }
      }

      // Precompute deep obsidian digital sky backdrop + subtle distant grid stars
      const tSky = new Uint32Array(N);
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const i = y * G + x;
        const u = Math.min(1, y / Math.max(16, hy));
        let col = qStep(Math.round(u * u * 215), rVoid, x, y, 0);
        // Glowing horizon bloom band right above hy
        if (y < hy && hy - y < 10) {
          const bf = Math.round(((1 - (hy - y) / 10) * 140) / 16) * 16;
          if (bf > 0) col = blendU32(col, trA, bf);
        }
        // Subtle digital void grid dots in open upper sky
        if (y < hy - 4 && (x & 7) === 0 && (y & 7) === 0 && !skyBlock[i]) {
          col = blendU32(col, trA, 65);
        }
        tSky[i] = col;
      }

      // Ring buffer for Pendulum Light-Trail afterimage
      const seatTrail = [];
      let lastTrailT = -1;
      const sweepBand = new Uint8Array(G * 2);

      return {
        burst(x, y, n) {
          pulseT = drawT;
          for (let k = 0; k < Math.min(14, n || 7); k++) {
            if (legParts.length > 48) legParts.shift();
            // Crisp 45-degree / orthogonal Tron voxel spark velocities
            const ang = (Math.floor(lrNext() * 8) * Math.PI) / 4;
            const sp2 = 14 + lrNext() * 24;
            legParts.push({ x, y, vx: Math.cos(ang) * sp2, vy: Math.sin(ang) * sp2, col: rSpk[k & 3], life: 0.75 + lrNext() * 0.55 });
          }
        },
        render(t) {
          const pulse = Math.max(0, 1 - (t - pulseT) * 1.4);
          const pBoost = pulse > 0 ? Math.round(pulse * 48) : 0;
          const scanPos = ((t * 42) % (G * 2));
          if (isSweep) {
            for (let s = 0; s < G * 2; s++) {
              const d = Math.abs(s - scanPos);
              sweepBand[s] = d < 3 ? 2 : d < 9 ? 1 : 0;
            }
          }
          // Record pendulum seat trail positions (for Pendulum Light-Trail)
          if (isTrail && (t === 0 || Math.abs(t - lastTrailT) >= 0.03)) {
            lastTrailT = t;
            seatTrail.push([Math.round(seatHit[0]), Math.round(seatHit[1])]);
            if (seatTrail.length > 10) seatTrail.shift();
          }
          const dataPhase = (t * 26) | 0;
          swingMask.fill(0);

          for (let y = 0; y < G; y++) {
            const row = y * G;
            for (let x = 0; x < G; x++) {
              const i = row + x, v = buf[i];
              // 1. Hero Hard-Light Swing: incandescent solid-light core + blazing rim
              if (sw[i]) {
                swingMask[i] = 1;
                const lum = lumaOf(v);
                const onRim = y === 0 || y === G - 1 || x === 0 || x === G - 1 || !sw[i - 1] || !sw[i + 1] || !sw[i - G] || !sw[i + G];
                let c0 = onRim ? hotC : qSmooth(lum, rSw, x, y, 48 + pBoost, 4);
                if (!onRim && ((x + y) & 3) === 0) c0 = blendU32(c0, trA, 76);
                buf[i] = c0;
                continue;
              }
              const rg = reg[i];
              const ce = cellEdge[i], ct = cellTone[i], fam = ct & 1, facet = ct >> 1;
              const edgeCol = fam ? trB : trA;
              const swHit = isSweep ? sweepBand[x + y] : 0;
              const dataHit = isData && ce === 1 && (((x + y + dataPhase) & 15) < 2);

              if (rg === 0) {
                let c0 = tSky[i];
                if (gateMask[i]) {
                  c0 = gateMask[i] === 2 ? (swHit === 2 ? hotC : trB) : rPyl[1];
                } else if (skyBlock[i]) {
                  // Translucent solid-light geometric prism block over deep obsidian void
                  const ramp = fam ? rSec : rPri;
                  const blockFill = ramp[facet === 2 ? 2 : facet === 1 ? 1 : 0];
                  c0 = blendU32(c0, blockFill, 148 + facet * 24);
                  // Subtle diagonal glass-light refraction streak inside prism block
                  if (((x - y) & 7) === 0 && ce === 0) c0 = blendU32(c0, ramp[3], 64);
                  if (ce === 1) c0 = (swHit === 2 || dataHit) ? hotC : blendU32(c0, edgeCol, 210);
                  else if (ce === 2) c0 = hotC;
                  else if (ce === 3) c0 = blendU32(c0, ramp[3], 95);
                } else if (v !== sky[i]) {
                  if (cloudSet.has(v)) {
                    c0 = blendU32(c0, fam ? rSec[2] : rPri[2], 90);
                  } else {
                    c0 = qSmooth(lumaOf(v), rPri, x, y, 20, 4);
                  }
                }
                if (swHit === 2 && ce === 1) c0 = hotC;
                buf[i] = c0;
              } else if (rg === 5) {
                // Canopy: luminous translucent solid-light prism voxel cluster
                const lum = lumaOf(v);
                const ramp = ((cellId[i] & 1) === 0) ? rSec : rPri;
                let c0 = qSmooth(lum, ramp, x, y, 22 + facet * 16 + pBoost, 4);
                if (staticEdge[i]) c0 = (cellId[i] & 1) ? trA : trB;
                else if (ce === 1) c0 = (swHit === 2 || dataHit) ? hotC : blendU32(c0, edgeCol, 195);
                else if (ce === 2) c0 = hotC;
                buf[i] = c0;
              } else if (rg === 6 || rg === 4) {
                // Trunk / Frame: sleek dark obsidian hard-light monolith with glowing vertical circuit buses
                const lum = lumaOf(v);
                let c0 = qSmooth(lum, rPyl, x, y, -4, 4);
                const bus = ((x & 3) === 1) && (((y + (x & 4)) % 11) !== 0);
                if (staticEdge[i]) {
                  c0 = topEdge[i] ? hotC : trA;
                } else if (bus && lum > 50) {
                  const pLit = isData && (((y - dataPhase) & 15) < 2);
                  c0 = pLit ? hotC : blendU32(c0, (x & 4) ? trB : trA, 150);
                } else if (ce === 1 && (y & 7) === 0) {
                  c0 = blendU32(c0, trA, 125);
                }
                buf[i] = c0;
              } else if (rg === 2 || rg === 3) {
                // Ground & Water: crisp 1px receding perspective Tron neon floor grid + dual-tone cyan/magenta rays
                const lum = lumaOf(v);
                const fg = floorGrid[i];
                let c0 = qSmooth(lum, rg === 3 ? rPri : rVoid, x, y, rg === 3 ? -32 : 8, 4);
                if (ce === 1 && !fg) c0 = blendU32(c0, fam ? rSec[1] : rPri[1], 68);
                if (fg === 3) {
                  c0 = y === hy ? hotC : (swHit ? hotC : trB);
                } else if (fg === 1 || fg === 2) {
                  const gl = fg === 2 ? trB : trA;
                  const pulseOn = isData && (((x + y + dataPhase) & 15) < 2);
                  c0 = pulseOn || swHit === 2 ? hotC : blendU32(c0, gl, 205);
                } else if (rg === 3 && ((x + Math.round(t * 6 * (y & 1 ? 1 : -1)) + y * 3) % 15 === 0)) {
                  // Animated digital hard-light reflection dashes on water
                  c0 = blendU32(c0, trB, 145);
                }
                if (topEdge[i]) c0 = blendU32(c0, trB, 190);
                buf[i] = c0;
              } else {
                // Far land: translucent terraced hard-light horizon blocks
                const ramp = fam ? rSec : rPri;
                let c0 = qSmooth(lumaOf(v), ramp, x, y, -16 + facet * 14, 4);
                if (topEdge[i]) c0 = trA;
                else if (ce === 1) c0 = (swHit === 2 || dataHit) ? hotC : blendU32(c0, edgeCol, 180);
                else if (ce === 2) c0 = hotC;
                buf[i] = c0;
              }
            }
          }

          // Pendulum Light-Trail translucent hard-light arc behind moving swing + floor resonance ring
          if (isTrail && seatTrail.length > 1) {
            for (let k = 0; k < seatTrail.length - 1; k++) {
              const [tx0, ty0] = seatTrail[k], [tx1, ty1] = seatTrail[k + 1];
              const alpha = Math.round(((k + 1) / seatTrail.length) * 165);
              const tc = (k & 1) ? trB : trA;
              const steps = Math.max(1, Math.ceil(Math.hypot(tx1 - tx0, ty1 - ty0)));
              for (let s = 0; s <= steps; s++) {
                const px = Math.round(tx0 + (tx1 - tx0) * s / steps), py = Math.round(ty0 + (ty1 - ty0) * s / steps);
                for (let dy = -1; dy <= 1; dy++) {
                  const yy = py + dy;
                  if (px >= 1 && px < G - 1 && yy >= 1 && yy < G - 1 && !swingMask[yy * G + px]) {
                    buf[yy * G + px] = addU32(buf[yy * G + px], tc, dy === 0 ? alpha : alpha >> 1);
                  }
                }
              }
            }
            // Pulsing concentric floor resonance ring beneath the swing
            const cx = Math.round(seatHit[0]), cy = Math.min(G - 6, Math.max(hy + 4, Math.round(seatHit[1] + 10)));
            const rr = 6 + ((t * 14) % 14);
            for (let a = 0; a < 32; a++) {
              const px = Math.round(cx + Math.cos(a * 0.196) * rr), py = Math.round(cy + Math.sin(a * 0.196) * rr * 0.32);
              if (px >= 1 && px < G - 1 && py >= hy && py < G - 1 && !swingMask[py * G + px]) {
                buf[py * G + px] = addU32(buf[py * G + px], trB, 140);
              }
            }
          }

          // Crisp 1px deep obsidian void halo around the blazing hard-light swing for maximum figure-ground pop
          for (let y = 1; y < G - 1; y++) {
            const row = y * G;
            for (let x = 1; x < G - 1; x++) {
              const i = row + x;
              if (!swingMask[i] && (swingMask[i - 1] || swingMask[i + 1] || swingMask[i - G] || swingMask[i + G])) {
                buf[i] = blendU32(buf[i], voidC, 210);
              }
            }
          }

          // Subtle HUD corner circuit brackets (clean 4px glowing ticks, non-intrusive)
          for (const [cx, cy, dx, dy] of [[2, 2, 1, 1], [G - 3, 2, -1, 1], [2, G - 3, 1, -1], [G - 3, G - 3, -1, -1]]) {
            dot(cx, cy, hotC);
            for (let k = 1; k <= 3; k++) { dot(cx + dx * k, cy, trA); dot(cx, cy + dy * k, trA); }
          }

          // Interactive Tron voxel sparks
          for (let k = legParts.length - 1; k >= 0; k--) {
            const p = legParts[k];
            p.life -= 0.016; if (p.life <= 0) { legParts.splice(k, 1); continue; }
            p.x += p.vx * 0.016; p.y += p.vy * 0.016;
            const ix = Math.round(p.x), iy = Math.round(p.y);
            if (ix >= 2 && ix < G - 2 && iy >= 2 && iy < G - 2) {
              dot(ix, iy, p.col); dot(ix + 1, iy, hotC);
            }
          }
        },
      };
    }
    const legFx = leg ? buildLeg() : null;
    draw(0);

    // ---------------- play ----------------
    const kk0 = () => Math.max(1, Math.floor(S / G)), toArt = v => (v * S - Math.floor((S - kk0() * G) / 2)) / kk0();
    let blowDir = 0, lastWisp = -9, earned = false, lastT = 0, acc = 0, simT = 4, prevSign = Math.sign(hero.om) || 1, wasDown = false, grab = null, downAt = [0, 0, 0], peak = 0, lastPX = 0, lastPY = 0, thingRelease = [0, 0];
    const hitSeat = (X, Y, h) => h && Math.hypot(X - h[0], Y - h[1]) < Math.max(11, h[2] + 3);
    const hitRope = (X, Y) => {   // the lower two thirds of the near rope count as the swing too
      const ax = PX + Math.sin(hero.th) * KF * LEN * 0.33, ay = PY + Math.cos(hero.th) * LEN * 0.33, bx = PX + Math.sin(hero.th) * KF * LEN, by = PY + Math.cos(hero.th) * LEN;
      const vx = bx - ax, vy = by - ay, u = Math.max(0, Math.min(1, ((X - ax) * vx + (Y - ay) * vy) / (vx * vx + vy * vy)));
      return Math.hypot(X - ax - vx * u, Y - ay - vy * u) < 6;
    };
    function celebrateHigh(t, big) {
      shake = 1.2; frameShake = frame ? 1 : 0;
      if (legFx) legFx.burst(seatHit[0], seatHit[1], big ? 12 : 7);
      const n = big ? 34 : 9;
      if ((LF || LT.snow) && !frame) leafBurst(PX + DVX, Math.max(4, PY - 8), n, big ? 70 : 26);
      if (big && BIRDS) for (let k = 0; k < 5; k++) if (birds.length < 8) birds.push({ x: frame ? 10 + R2() * (G - 20) : PX + DVX + (R2() - 0.5) * 30, y: frame ? HZ + 2 : Math.max(3, PY - 6 + R2() * 8), vx: (R2() - 0.5) * 50 + side * 20, vy: -18 - R2() * 14, ph: R2() * 6 });
      if (TH && TH.st === 'stuck' && highs >= 2) drop();
      const base = 72 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][Math.min(9, highs - 1)];
      c.sound.note(base, { dur: 0.35, vel: 0.12, wave: 'triangle' });
      if (big) [0, 4, 7, 12].forEach((d, i) => c.sound.note(base + d, { dur: 0.5, vel: 0.1, wave: 'sine', at: 0.08 * (i + 1) }));
    }
    function drop() { if (BN) for (const n of BN) if (n.st === 0) n.st = 1; if (!TH || TH.st !== 'stuck') return; TH.st = 'free'; TH.vx = side * (10 + R2() * 10); TH.vy = 0; TH.va = (R2() - 0.5) * 6; c.sound.hit('click', 0.1); }
    function shakeTree(X, Y, t) {
      shake = 1; shakes++;
      if (LF || LT.snow) leafBurst(X, Y, LT.snow ? 6 : 5, 16);
      hero.om += (R2() - 0.5) * 0.25;
      if (TH && TH.st === 'stuck' && (shakes >= 3 || Math.hypot(X - TH.x, Y - TH.y) < 12)) drop();
      c.sound.hit('noise', 0.05);
    }
    return (t, dt) => {
      dt = Math.min(0.05, Math.max(0, dt || t - lastT)); lastT = t;
      const inp = c.input;
      const X = toArt(inp.x), Y = toArt(inp.y);
      // pointer: grab the seat (or the thing) and drag; let go to fling
      const down = inp.inside && inp.down;
      hov = !!inp.inside;
      if (down && !wasDown) {
        downAt = [X, Y, t]; tagT = t;
        if (BN) for (const n of BN) if (n.st === 0 && Math.hypot(X - n.x, Y - n.y) < 8) { n.st = 1; n.vy = -10; c.sound.hit('noise', 0.04, { cutoff: 3000, dur: 0.12 }); }
        grab = hitSeat(X, Y, seatHit) || hitRope(X, Y) ? 'seat' : TH && TH.st !== 'gone' && Math.hypot(X - TH.x, Y - TH.y) < 11 ? 'thing' : frame && hitSeat(X, Y, seat2Hit) ? 'seat2' : null;
        if (grab === 'thing') { TH.st = 'free'; TH.held = true; c.sound.hit('blip', 0.04); }
        else if (grab === 'seat' || grab === 'seat2') c.sound.note(45 + Math.floor(R2() * 3), { dur: 0.14, vel: 0.04, wave: 'triangle', cutoff: 900 });   // the rope creaks as you take hold
        blowDir = 0;
      }
      if (down && grab) {
        const moved = Math.hypot(X - downAt[0], Y - downAt[1]) > 1.5 || t - downAt[2] > 0.18;
        if (grab === 'seat' && moved) {
          let target = Math.atan2((X - PX - DX / 2) / KF, Y - PY); target = Math.max(-GMAX, Math.min(GMAX, target));
          let d = target - hero.th; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
          const nt = hero.th + d * Math.min(1, dt * 18); hero.om = dt > 0 ? (nt - hero.th) / dt : 0; hero.th = nt; lastPlay = t;
        } else if (grab === 'seat2' && moved) {
          let target = Math.max(-0.95, Math.min(0.95, Math.atan2((X - PX - OX2 - DX / 2) / KF, Y - PY - OY2)));
          const nt = other.th + (target - other.th) * Math.min(1, dt * 18); other.om = dt > 0 ? (nt - other.th) / dt : 0; other.th = nt;
        } else if (grab === 'thing') {
          const nx = TH.x + (X - TH.x) * Math.min(1, dt * 20), ny = TH.y + (Y - TH.y) * Math.min(1, dt * 20);
          TH.vx = dt > 0 ? (nx - TH.x) / dt : 0; TH.vy = dt > 0 ? (ny - TH.y) / dt : 0; TH.x = nx; TH.y = ny; TH.rest = 0;
        }
      }
      if (!down && wasDown && grab) {
        if (grab === 'seat') { hero.om = Math.max(-2.2, Math.min(2.2, hero.om)); earned = true; if (Math.abs(hero.om) > 0.5) c.sound.hit('noise', Math.min(0.07, Math.abs(hero.om) * 0.03), { cutoff: 1400, dur: 0.3 }); }
        if (grab === 'seat2') other.om = Math.max(-2.6, Math.min(2.6, other.om));
        if (grab === 'thing') { TH.held = false; TH.vx = Math.max(-160, Math.min(160, TH.vx)); TH.vy = Math.max(-200, Math.min(160, TH.vy)); TH.va = TH.vx * 0.05; c.sound.hit('blip', 0.06); }
        grab = null;
      }
      // a drag over the open air (not the swing, not the thing): the wind blows the way you drag, wisps stream from under the
      // finger, the fronds lean, and it whooshes when the blow starts or turns round
      if (down && !grab && wasDown) {
        const ddx = X - lastPX;
        if (Math.abs(ddx) > 0.6) {
          const d = ddx > 0 ? 1 : -1; gust = Math.max(gust, Math.min(1, 0.3 + Math.abs(ddx) * 0.15)); gustDir = d; lastPlay = t;
          if (d !== blowDir) { blowDir = d; c.sound.hit('noise', 0.05, { cutoff: 1800, dur: 0.25 }); }
          if (streaks.length < 12 && t - lastWisp > 0.05) { lastWisp = t; streaks.push({ x: X, y: Math.max(2, Math.min(G - 3, Y)), d, len: 5 + Math.round(Math.min(8, Math.abs(ddx) * 2)), life: 0.6, any: true }); }
          for (const f of fronds) if (!f.grass) f.push = d * 2;
        }
      }
      if (!down) blowDir = 0;
      lastPX = X; lastPY = Y;
      wasDown = down;
      const tapsNow = inp.taps();
      for (const tp of tapsNow) {
        const tx = toArt(tp.x), ty = toArt(tp.y);
        lastPlay = t;
        if (legFx) legFx.burst(tx, ty, 6);
        if (hitSeat(tx, ty, seatHit) || hitRope(tx, ty)) {
          const dir = tx < seatHit[0] ? 1 : -1; hero.om += dir * 0.55; hero.twv += dir * 1.5; earned = true;
          c.sound.hit('kick', 0.12); c.sound.note(48 + (dir > 0 ? 0 : 3), { dur: 0.12, vel: 0.05, wave: 'triangle' });
        } else if (TH && TH.st !== 'gone' && Math.hypot(tx - TH.x, ty - TH.y) < 11) {
          if (TH.st === 'stuck') drop();
          TH.vy = -90 - R2() * 30; TH.vx = (TH.x - tx) * 14 + (R2() - 0.5) * 20; TH.va = (R2() - 0.5) * 10; TH.rest = 0; TH.float = false;
          c.sound.hit('blip', 0.08);
        } else if (frame && hitSeat(tx, ty, seat2Hit)) { other.om += (tx < seat2Hit[0] ? 1 : -1) * 0.6; c.sound.hit('kick', 0.1); }
        else {
          const k = tx >= 0 && ty >= 0 && tx < G && ty < G ? kind[Math.floor(ty) * G + Math.floor(tx)] : 0;
          const onCan = tx >= 0 && ty >= 0 && tx < G && ty < G && can[Math.floor(ty) * G + Math.floor(tx)];
          if (k === 1 || onCan) shakeTree(tx, ty, t);
          else if (k === 2) { frameShake = 1; hero.om += (R2() - 0.5) * 0.3; other.om += (R2() - 0.5) * 0.5; for (let i = 0; i < 4; i++) c.sound.note(84 + i * 3 + Math.floor(R2() * 4), { dur: 0.08, vel: 0.04, wave: 'square', at: i * 0.03, cutoff: 2500 }); }
          else if (k === 3) { shakes++; shake = 0.6; if (TH && TH.st === 'stuck' && shakes >= 2) drop(); c.sound.hit('snare', 0.08); for (let i = 0; i < 4; i++) addPart(tx + (R2() - 0.5) * 6, ty, (R2() - 0.5) * 30, -30 - R2() * 20, T('#8a8a92'), 'dust', 0.6); }
          else if (k === 4) { if (ripples.length >= 10) ripples.shift(); ripples.push({ x: tx, y: ty, r: 1, life: 1 }); for (let i = 0; i < 6; i++) addPart(tx, ty, (R2() - 0.5) * 40, -40 - R2() * 40, WA[0], 'drop', 0.8); c.sound.note(76 + Math.floor(R2() * 8), { dur: 0.1, vel: 0.06, wave: 'sine' }); }
          else if (k === 5 || ty >= surf(tx) - 2) { for (let i = 0; i < 7; i++) addPart(tx, ty, (R2() - 0.5) * 50, -30 - R2() * 50, i % 2 ? GR[0] : (LT.snow ? H('#ffffff') : EA[0]), 'dust', 0.7); c.sound.hit('hat', 0.05); if (TH && TH.st !== 'stuck' && Math.hypot(tx - TH.x, ty - TH.y) < 20) { TH.vy = -70; TH.vx = (TH.x - tx) * 6; TH.rest = 0; } }
          else {   // the sky: a gust from the side you tapped
            gust = 1; gustDir = tx < G / 2 ? 1 : -1; hero.om += gustDir * 0.3; hero.twv += gustDir;
            for (let i = 0; i < 3; i++) streaks.push({ x: gustDir > 0 ? -5 - i * 12 : G + 5 + i * 12, y: Math.max(3, Math.min(HZ - 3, ty + (i - 1) * 7)), d: gustDir, len: 7 + i * 2, life: 1.2 });
            if (streaks.length > 9) streaks.splice(0, streaks.length - 9);
            for (const f of fronds) if (!f.grass) f.push = gustDir * 2;
            if (LF && R2() < 0.8) leafBurst(gustDir > 0 ? 2 : G - 2, 10 + R2() * 30, 3, 6);
            c.sound.hit('noise', 0.07);
          }
        }
      }
      // simulate
      acc += dt;
      let steps = 0;
      while (acc >= 1 / 60 && steps < 4) {
        acc -= 1 / 60; simT += 1 / 60; steps++;
        const h = 1 / 60;
        if (grab !== 'seat') swingStep(hero, h, simT, 0.08);
        if (frame && grab !== 'seat2') swingStep(other, h, simT + 3, 0.12);
        gust = Math.max(0, gust - h * 0.7);
        shake = Math.max(0, shake - h * 1.8); frameShake = Math.max(0, frameShake - h * 2.5);
        for (const f of fronds) if (f.push) { f.push *= 0.97; if (Math.abs(f.push) < 0.05) f.push = 0; }
        for (const s of streaks) { s.x += s.d * 120 * h; s.life -= h; }
        for (let i = streaks.length - 1; i >= 0; i--) if (streaks[i].life <= 0) streaks.splice(i, 1);
        for (const r of ripples) { r.r += 14 * h; r.life -= h * 0.8; }
        for (let i = ripples.length - 1; i >= 0; i--) if (ripples[i].life <= 0) ripples.splice(i, 1);
        // particles
        const wv = wind(simT);
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i]; p.life -= h;
          if (p.life <= 0) { parts.splice(i, 1); continue; }
          if (p.rest) continue;
          p.ph += h * 5;
          if (p.k === 'leaf' || p.k === 'snow') { p.vx += (wv * 14 - p.vx) * h * 1.5; p.vy += (p.k === 'snow' ? 26 : 16 - p.vy) * h * (p.k === 'snow' ? 1 : 2); p.x += (p.vx + Math.sin(p.ph) * 8) * h; p.y += p.vy * h; }
          else { p.vy += 200 * h; p.x += p.vx * h; p.y += p.vy * h; }
          if (p.x < -4 || p.x > G + 4) { parts.splice(i, 1); continue; }
          const sy = surf(Math.round(p.x));
          if (p.y >= sy) { if (p.k === 'leaf' || p.k === 'snow') { p.y = sy + (surfKind(Math.round(p.x)) === 4 ? 1 : 0) + Math.floor(R2() * 3); p.rest = 1; p.life = Math.min(p.life, 5); } else { parts.splice(i, 1); } }
        }
        for (let i = birds.length - 1; i >= 0; i--) { const b = birds[i]; b.x += b.vx * h; b.y += b.vy * h; b.vy -= 4 * h; if (b.y < -6 || b.x < -6 || b.x > G + 6) birds.splice(i, 1); }
        // the thing
        if (TH && TH.st === 'free' && !TH.held) {
          const sk2 = surfKind(Math.round(TH.x)), gy = surf(Math.round(TH.x)) - (STUCK === 'A Lost Ball' || (STK && STK.ball) ? 3 : STK && STK.mask ? 3 : 1);
          const drag = STUCK === 'A Shuttlecock' ? 2.6 : STUCK === 'A Paper Plane' ? 1.2 : STK ? STK.drag : 0.05;
          if (TH.float) { TH.vy += ((gy + 1 + Math.sin(simT * 2 + TH.x * 0.3) * 0.6) - TH.y) * 6 * h - TH.vy * 3 * h; TH.vx += (wv * 3 - TH.vx) * h * 0.4; }
          else {
            TH.vy += 190 * h; TH.vx -= TH.vx * drag * h; TH.vy -= TH.vy * drag * h * (STUCK === 'A Paper Plane' ? 2 : 1);
            if (STUCK === 'A Paper Plane' && TH.y < gy - 1) { TH.vy -= Math.abs(TH.vx) * 1.4 * h * 60 * 0.03; if (Math.abs(TH.vx) < 18) TH.vx += (TH.vx >= 0 ? 1 : -1) * 30 * h; TH.a = Math.atan2(TH.vy, TH.vx === 0 ? 1 : TH.vx) * (TH.vx >= 0 ? 1 : -1) + (TH.vx >= 0 ? 0 : Math.PI); }
            if (STUCK === 'A Shuttlecock') TH.a += (Math.atan2(TH.vx, TH.vy) - TH.a) * Math.min(1, h * 6);
            if (STUCK === 'A Frisbee' && TH.y < gy - 1) TH.vy -= Math.min(TH.vy, 0) * 0 + Math.abs(TH.vx) * 0.6 * h;
          }
          TH.x += TH.vx * h; TH.y += TH.vy * h;
          if (STK && STK.ball) TH.a += TH.vx * h * 0.3; else if (STUCK === 'A Frisbee') TH.a += (Math.max(-0.4, Math.min(0.4, TH.vy * 0.004)) - TH.a) * h * 4;
          if (TH.x < 3) { TH.x = 3; TH.vx = Math.abs(TH.vx) * 0.6; } if (TH.x > G - 4) { TH.x = G - 4; TH.vx = -Math.abs(TH.vx) * 0.6; }
          if (TH.y >= gy && !TH.float) {
            if (sk2 === 4) { TH.float = true; TH.vy *= 0.2; if (ripples.length >= 10) ripples.shift(); ripples.push({ x: TH.x, y: gy + 1, r: 1, life: 1 }); c.sound.note(70, { dur: 0.15, vel: 0.06, wave: 'sine' }); }
            else {
              TH.y = gy; const hard = TH.vy > 40;
              TH.vy = STK && STK.ball ? -TH.vy * 0.62 : -TH.vy * 0.15; TH.vx *= STK && STK.ball ? 0.92 : 0.6;
              if (STUCK === 'A Shuttlecock') TH.a = Math.PI / 2 * (TH.vx >= 0 ? 1 : -1);
              if (STUCK === 'A Paper Plane') TH.a = TH.vx >= 0 ? 0 : Math.PI;
              if (hard) { c.sound.hit('click', Math.min(0.12, TH.vy * -0.0012 + 0.03)); for (let i = 0; i < 3; i++) addPart(TH.x, gy + 2, (R2() - 0.5) * 30, -20 - R2() * 20, GR[0], 'dust', 0.4); }
              if (Math.abs(TH.vy) < 12) { TH.vy = 0; TH.vx *= 0.9; }
            }
          }
          if (TH.float && TH.x > 0) TH.y = Math.min(TH.y, gy + 2);
          // the seat knocks it
          const sh = seatHit, dx = TH.x - sh[0], dy = TH.y - sh[1], d = Math.hypot(dx, dy), rr = sh[2] - 1 + thingR;
          if (d < rr && d > 0.01) {
            const nx = dx / d, ny = dy / d, sv = hero.om * LEN, svx = Math.cos(hero.th) * KF * sv, svy = -Math.sin(hero.th) * sv;
            TH.x = sh[0] + nx * rr; TH.y = sh[1] + ny * rr;
            const rel = (TH.vx - svx) * nx + (TH.vy - svy) * ny;
            if (rel < 0) { TH.vx -= rel * nx * 1.6; TH.vy -= rel * ny * 1.6 + 20; TH.float = false; hero.om -= Math.sign(hero.om) * Math.min(Math.abs(hero.om), 0.08); if (Math.abs(rel) > 30) { c.sound.hit('kick', 0.08); TH.va = (R2() - 0.5) * 10; } }
          }
          if (Math.abs(TH.vx) + Math.abs(TH.vy) < 3) TH.rest += h; else TH.rest = 0;
          if (TH.y > G + 8 || TH.y < -60) { TH.st = 'gone'; TH.gone = 3; }
        } else if (TH && TH.st === 'gone') { TH.gone -= h; if (TH.gone <= 0) { TH.st = 'stuck'; TH.x = thingHome[0]; TH.y = thingHome[1]; TH.vx = TH.vy = 0; TH.float = false; shake = 0.5; } }
      }
      if (acc > 0.1) acc = 0;
      // the high swings: a fresh tally each time the seat turns high, while someone is playing
      const sgn = Math.sign(hero.om) || prevSign;
      peak = Math.max(peak, Math.abs(hero.th));
      if (sgn !== prevSign) {
        prevSign = sgn;
        if (t - lastPlay < 10 && grab !== 'seat') {
          if (peak > HI && earned) { earned = false; highs++; celebrateHigh(t, highs % 5 === 0); }
          else if (peak > 0.25) c.sound.note(43 + Math.round(peak * 8), { dur: 0.32, vel: 0.035, wave: 'sawtooth', cutoff: 520 });
        }
        peak = 0;
      }
      if (loops) { loops = 0; highs++; celebrateHigh(t, true); [0, 3, 7, 10, 12, 15].forEach((d, i) => c.sound.note(79 + d, { dur: 0.3, vel: 0.09, wave: 'triangle', at: i * 0.06 })); }
      if (jolt) { jolt = 0; if (t - lastPlay < 10 && (LF || LT.snow)) leafBurst(PX + DVX, Math.max(3, PY - 5), 3, 18); }
      // idle: a leaf or petal or flake now and then
      if (Math.floor(t * (LT.snow ? 6 : LT.petals || LI[0] === 'Autumn Afternoon' ? 1.2 : 0.4)) !== Math.floor((t - dt) * (LT.snow ? 6 : LT.petals || LI[0] === 'Autumn Afternoon' ? 1.2 : 0.4)) && parts.length < 60) {
        if (LT.snow) addPart(R2() * G, -2, 0, 10, R2() < 0.5 ? H('#ffffff') : H('#e4ecf8'), 'snow', 14);
        else if (LF && !BEACH) addPart(PX + DVX + (R2() - 0.5) * 60, Math.max(2, PY - 10 + R2() * 10), 0, 0, leafCols[Math.floor(R2() * leafCols.length)], 'leaf', 12);
      }
      // the squirrel
      if (SQ) {
        const still = Math.abs(hero.om) < 0.25 && Math.abs(hero.th) < 0.25 && grab !== 'seat';
        if (SQ.st === 'perch') { SQ.x = sqHome[0]; SQ.y = sqHome[1]; SQ.d = Math.sin(t * 0.4) > 0 ? side : -side; SQ.quiet = still ? SQ.quiet + dt : 0; if (SQ.quiet > 3) { SQ.st = 'down'; SQ.t0 = t; } }
        else if (SQ.st === 'down') {
          const k = (t - SQ.t0) / 2.2;
          if (k < 0.25) { const u = k / 0.25; SQ.x = sqHome[0] + (PX - sqHome[0]) * u; SQ.y = sqHome[1] + (Math.max(PY, 4) - sqHome[1]) * u; SQ.d = PX > sqHome[0] ? 1 : -1; }
          else { const u = Math.min(1, (k - 0.25) / 0.75), py0 = Math.max(PY, 4), ex = seatHit[0], ey = seatHit[1] - 2; SQ.x = PX + (ex - PX) * u; SQ.y = py0 + (ey - py0) * u; }
          if (k >= 1) { SQ.st = 'ride'; SQ.d = -side; }
          if (!still && k < 1) { SQ.st = 'up'; SQ.t0 = t; SQ.fx = SQ.x; SQ.fy = SQ.y; }
        }
        else if (SQ.st === 'ride') { SQ.x = seatHit[0]; SQ.y = seatHit[1] - 2; if (Math.abs(hero.th) > HI * 0.92 && t - lastPlay < 8) { SQ.st = 'leap'; SQ.t0 = t; SQ.fx = SQ.x; SQ.fy = SQ.y; SQ.rides++; SQ.d = sqHome[0] > SQ.x ? 1 : -1; [88, 93, 98].forEach((m, i) => c.sound.note(m, { dur: 0.06, vel: 0.05, wave: 'square', cutoff: 3000, at: i * 0.05 })); } }
        else if (SQ.st === 'leap' || SQ.st === 'up') { const dur = SQ.st === 'leap' ? 0.9 : 0.7, k = Math.min(1, (t - SQ.t0) / dur); SQ.x = SQ.fx + (sqHome[0] - SQ.fx) * k; SQ.y = SQ.fy + (sqHome[1] - SQ.fy) * k - Math.sin(k * Math.PI) * (SQ.st === 'leap' ? 26 : 8); if (k >= 1) { SQ.st = 'perch'; SQ.quiet = 0; } }
        for (const tp of tapsNow) { const tx = toArt(tp.x), ty = toArt(tp.y); if (SQ.st !== 'leap' && SQ.st !== 'up' && Math.hypot(tx - SQ.x, ty - SQ.y + 5) < 9) { SQ.st = 'up'; SQ.t0 = t; SQ.fx = SQ.x; SQ.fy = SQ.y; SQ.quiet = -3; [84, 86, 84, 88].forEach((m, i) => c.sound.note(m, { dur: 0.04, vel: 0.045, wave: 'square', cutoff: 2800, at: i * 0.06 })); } }
      }
      // the visiting bird
      if (RB) {
        const still = Math.abs(hero.om) < 0.25 && Math.abs(hero.th) < 0.3 && grab !== 'seat', perchY = FORM === 'Tyre on a Rope' ? seatHit[1] - seatHit[2] + 3 : seatHit[1] - 2;
        const leave = () => { RB.st = 'off'; RB.t0 = t; RB.fx = RB.x; RB.fy = RB.y; RB.d = side > 0 ? 1 : -1; if (t - lastPlay < 0.6) [91, 96, 93].forEach((m, i) => c.sound.note(m, { dur: 0.05, vel: 0.04, wave: 'square', cutoff: 3200, at: i * 0.06 })); };
        if (RB.st === 'away') { RB.quiet = still && t > RB.cool ? RB.quiet + dt : 0; if (RB.quiet > 4) { RB.st = 'in'; RB.t0 = t; RB.fx = side > 0 ? G + 6 : -6; RB.fy = Math.max(6, perchY - 40); } }
        else if (RB.st === 'in') { const k = Math.min(1, (t - RB.t0) / 1.6), ex = seatHit[0] + 2, e = 1 - (1 - k) * (1 - k); RB.x = RB.fx + (ex - RB.fx) * e; RB.y = RB.fy + (perchY - RB.fy) * e - Math.sin(k * Math.PI) * 6; RB.d = ex > RB.fx ? 1 : -1; if (k >= 1) { RB.st = 'perch'; RB.t0 = t; } else if (!still) leave(); }
        else if (RB.st === 'perch') { const a = t - RB.t0; RB.x = seatHit[0] + 2 + (Math.floor(a / 2.3) % 3 === 2 ? -3 : 0); RB.y = perchY - (a % 2.3 < 0.12 || (a % 2.3 > 1.6 && a % 2.3 < 1.7) ? 1 : 0); RB.d = Math.floor(a / 2.3) % 2 ? -side : side; if (Math.abs(hero.om) > 0.4 || grab === 'seat') leave(); }
        else if (RB.st === 'off') { const k = (t - RB.t0) / 1.3; RB.x = RB.fx + RB.d * k * 80; RB.y = RB.fy - k * 46 + Math.sin(k * 18) * 1.5; if (k >= 1) { RB.st = 'away'; RB.cool = t + 4; RB.quiet = 0; } }
        for (const tp of tapsNow) { const tx = toArt(tp.x), ty = toArt(tp.y); if ((RB.st === 'perch' || RB.st === 'in') && Math.hypot(tx - RB.x, ty - RB.y + 2) < 8) leave(); }
      }
      // the fireflies
      if (FF) {
        const still = Math.abs(hero.om) < 0.3 && grab !== 'seat';
        ffGather = still ? Math.min(1, ffGather + dt * 0.18) : Math.max(0, ffGather - dt * 1.5);
        for (const tp of tapsNow) { ffGather = 0; ffScatter = 1; const tx = toArt(tp.x), ty = toArt(tp.y); for (const f of FF) { const d = Math.hypot(f.x - tx, f.y - ty) + 1; f.vx += (f.x - tx) / d * 60; f.vy += (f.y - ty) / d * 60; } if (Math.hypot(tx - seatHit[0], ty - seatHit[1]) < 30) c.sound.note(96 + Math.floor(R2() * 5), { dur: 0.25, vel: 0.03, wave: 'sine' }); }
        ffScatter = Math.max(0, ffScatter - dt);
        for (const f of FF) {
          const wx = f.hx + Math.sin(t * 0.5 + f.ph) * 9, wy = f.hy + Math.sin(t * 0.7 + f.ph * 2) * 5, gx = seatHit[0] + f.ox + Math.sin(t * 1.3 + f.ph) * 3, gy = seatHit[1] - 4 + f.oy + Math.cos(t * 1.1 + f.ph) * 2;
          const tx = wx + (gx - wx) * ffGather, ty = wy + (gy - wy) * ffGather;
          f.vx += (tx - f.x) * 3 * dt - f.vx * 2 * dt; f.vy += (ty - f.y) * 3 * dt - f.vy * 2 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
        }
      }
      draw(t);
    };
  },
});

})((window.PrintsRtReal && window.PrintsRtReal['drop05']) || (window.__protoMain && window.Proto));

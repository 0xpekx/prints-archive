// Night Mail Postmark: from server/tools/drops/postmark/pieces/902.js (import-lab-drop.mjs), wrapped to get the runtime as Proto
;(function (Proto) {
if (!Proto) return;
// Postmark print for prints.wtf's stamp album. Each collector who finishes a season's album is minted one, numbered in
// finishing order. A corner cut from an envelope (96x120 on a 128 grid, whole pixels): a perforated stamp, a round date
// cancel with the season's name, its S number and the hour, the cancel's lines across the stamp, an address and the
// sorting office's marks. Everything rolls from c.hash. Two flags come from the host, never the hash: c.mint (the
// finisher held 3+ secrets that season) prints the cancel's lamp plate off register along a coloured edge, and c.no
// (the finishing number, if the host passes it) is struck in a numbered box.
// postmark-s2.js (Night Mail) and postmark-s1.js (First Post) are the same file apart from the SEASON line: edit s2, then run
// album-stamps.py, which refreshes the album stamps and writes s1 from s2.
(function () {
  'use strict';
  const { abs, floor, hypot, max, min, round, sin, PI } = Math;
  const SEASON = 2;

  // ---- the two seasons ----
  // inks: [name, colour, weight]; papers: [name, base, weight, edge, words]; stamps: [name, page letter, frame, window palette]
  // or, where the album's art exists, [name, page letter, frame, { code, rarity, pal, rows }] copied from season2.json by
  // album-stamps.py and drawn as the album draws it. inkByPage: the cancel takes the stamp's page lamp (Gold Leaf aside);
  // rim: the whole cut edge of the dark sheet catches the light, so it never sinks into the ground.
  const SEASONS = {
    1: {
      num: 901, name: 'First Post Postmark', words: ['FIRST', 'POST'], tag: 'S1', slogan: ['POST', 'EARLY'],
      hours: ['7AM', '9AM', '11AM', '1PM'],
      ground: '#3a2a35', groundLo: '#21171e', stampPaper: '#f3e9d2', ink: '#2a1f26',
      inks: [['Post Ink', '#2a1f26', 24], ['Fairground Red', '#c23a52', 9], ['Rooftop Cyan', '#2c8f9a', 9], ['Caravan Green', '#2f6e1e', 9],
        ['Backstage Violet', '#7e3cb8', 9], ['Outpost Orange', '#b8600e', 9], ['Winter Teal', '#2f8a6f', 9], ['Sprite Lilac', '#6a55a0', 9],
        ['Relief Magenta', '#b02c8a', 9], ['Gold Leaf', '#b5861c', 4]],
      goldLight: '#e3b948', glint: '#fff8df',
      lamps: ['#ff5f6d', '#36d1dc', '#56ab2f', '#c471f5', '#f7971e', '#43cea2', '#a18cd1', '#f953c6'],
      papers: [['Cream', '#f3e9d2', 30, '#e2d4b6', '#b9ab93'], ['Manila', '#e6cc98', 25, '#d3b67c', '#ad9265'],
        ['Airmail', '#f3e9d2', 20, '#e2d4b6', '#b9ab93'], ['Window', '#f3e9d2', 25, '#e2d4b6', '#b9ab93']],
      airmail: ['#e04848', '#3a7fc0'], window: '#e4e2d8', windowEdge: '#c9c4b4',
      stamps: [
        ['Tin Duck', 'A', '#ff5f6d', { c1: '#ff5f6d', c1d: '#c23a52', c2: '#ffc371', c2l: '#ffe3b3', c2d: '#e08a3c' }],
        ['Chimney Pots', 'B', '#36d1dc', { c1: '#36d1dc', c1l: '#a6eef2', c2: '#5b86e5', c2d: '#2f4f9e', c2l: '#9db8f2' }],
        ['Teapot', 'C', '#56ab2f', { c1: '#a8e063', c1l: '#d6f2a8', c2: '#56ab2f', c2d: '#2f6e1e', c1d: '#7fbf3a' }],
        ['Ice Skate', 'F', '#43cea2', { c1: '#43cea2', c1l: '#b4f0dc', c2: '#185a9d', c2l: '#5f97cf', c2d: '#0e3866' }],
      ],
    },
    2: {
      num: 902, name: 'Night Mail Postmark', words: ['NIGHT', 'MAIL'], tag: 'S2', slogan: ['SORTED', 'BY NIGHT'],
      hours: ['10PM', '11PM', '12AM', '1AM', '2AM', '3AM', '4AM', '5AM'],
      ground: '#06070d', groundLo: '#020306', stampPaper: '#e9dfc7', ink: '#2a1f26',
      inks: [['Amber', '#ff9b2f', 12], ['Signal Red', '#ff4a4a', 12], ['Beam White', '#f2f0e6', 12], ['Snow Blue', '#5aa9ff', 12],
        ['Runway Green', '#3ddc84', 12], ['Valve Violet', '#b07cff', 12], ['Box Magenta', '#ff4fb8', 12], ['Dawn Teal', '#3fd8c8', 12],
        ['Gold Leaf', '#f2c230', 4]],
      goldLight: '#f2c230', glint: '#fff6c2',
      lamps: ['#ff9b2f', '#ff4a4a', '#f2f0e6', '#5aa9ff', '#3ddc84', '#b07cff', '#ff4fb8', '#3fd8c8'],
      papers: [['Night Envelope', '#1d2347', 30, '#4a5590', '#6672b4'], ['Deep Navy', '#121730', 25, '#3a4478', '#56629e'],
        ['Airmail', '#1b2143', 20, '#485388', '#6470b0'], ['Window', '#1d2347', 25, '#4a5590', '#7480c0']],
      inkByPage: true, rim: true,
      airmail: ['#a8323f', '#2d63b8'], window: '#28305e', windowEdge: '#3c4680',
      stamps: [
        // @album-stamps-begin
        ["Mail Sack", 'A', '#ff9b2f', { code: 'A2', rarity: 'common', pal: ['#2a1f26', '#ff9b2f', '#b8601a', '#ffd08a', '#a8693a', '#10132a', '#1d2347'], rows: '666666666666666666666666666666666000000666666666666666660014420066666666666666660114442066666666666666660000000066666666666666666333333066666666666666660000000006666666666666600000000000066666666666001144442033066666666660011444444033066666666660114444444000066666666660114444444422066666666601144444444442206666666601144444444442206666666011444444444444220666666011444444444444220666666011444444444444220666666601144444444442206666666601144444440000000066666660011444420333311066555555500000000333311055555555555555550333333055555555555555550000000055555555555555555555555555' }],
        ["Mail Cart", 'A', '#ff9b2f', { code: 'A7', rarity: 'uncommon', pal: ['#2a1f26', '#ff9b2f', '#b8601a', '#ffd08a', '#a8693a', '#10132a', '#1d2347'], rows: '666666666666666666666666666660000666666666666666666603112066666666666666666600000066666666000006666603333066666666033306666000000006000000010006660311111120043420010666603111111112033330010666603111111112043420010666603111111112043420010666600000000000000000010666603333333333333333010666601444444444444442010666601444444444444442066666601222222222222222066666601444444444444442066666601000004444000002066666600011100440011100066666600100020000100020066666660103020660103020666666660100020660100020666666550022200550022200555555555000005555000005555555555555555555555555555555' }],
        ["Red Signal", 'B', '#ff4a4a', { code: 'B1', rarity: 'common', pal: ['#2a1f26', '#ff4a4a', '#a8232f', '#ff9c8f', '#c9ced8', '#10132a', '#1d2347'], rows: '555555555550005555555555554555555504440555554555555555555500400555555555555555555550005222255555500000000000062222225555501144111111000000022555501144111111060111102255500000000000060133102255555555555550460133102255555555555550460111102255555555555550460000002555555555555550462222225555555545555550465222255555555555555550465555555555555555555550465555555555555555555550465555555555555555455550465555555555555555555550465555555555555555555500000555555555555555555060006055555555000000000000000000000000444444444444444444444444000000000000000000000000666666666666666666666666' }],
        ["Guard's Lamp", 'B', '#ff4a4a', { code: 'B2', rarity: 'common', pal: ['#2a1f26', '#ff4a4a', '#a8232f', '#ff9c8f', '#c9ced8', '#10132a', '#1d2347'], rows: '555555555000000555555555555555550444444055555555555555504000000405554555555455040000000040555555555550405044440504055555555550400000000004055555555504404444444404405555555504404444444404405555555550000000000000055555555550000000000000055555555550444400004446055555555550444011110446055555555550440413311046055555555550401133331106055555555550401333333106055555555550401333333106055555555550401133331106055555555550440113311046055555555550444011110446055555555550444400004446055555555500000000000000005555000000000000000000000000662222222222222222222266666662222222222222266666' }],
        ["Bell Buoy", 'C', '#f2f0e6', { code: 'C1', rarity: 'common', pal: ['#2a1f26', '#f2f0e6', '#a9b4c2', '#fffdf5', '#0b0e1c', '#10132a', '#323b6a'], rows: '555555555660066555555555555555555000000555555555555555556033330655555555551111556033330655111155555555550000000055555555555555550222222055555555555555555250052555555555555555555201202555555555555555552011120255555555555555552011120255555555555555552011120255555555555555552000000255555555555555522222222225555555555500000000000000005555555011111111111111220555555022222222222222660555444406666666666666604444444440666666666666044444466644000000000000444444444444444444444444466644444444444222222444444444444444444444444444666444444666444441144444444444444444444444444444444444' }],
        ["Sweeping Beam", 'C', '#f2f0e6', { code: 'C8', rarity: 'rare', pal: ['#2a1f26', '#f2f0e6', '#a9b4c2', '#fffdf5', '#0b0e1c', '#10132a', '#323b6a'], rows: '555555555555555500555555511155555555555000055555511111111155550000005525511111111111110333102225511111111111110333102225511111111111110333105225511111111111000000000525511111111111101111105555511111111155501111105555511111115555501101105555511115555555506666605555515555555555066666660555555555555555066666660555555555555555011131110555555555555555011111110555555555555555011111110555555555555550666666666055555555555550666666666055555555555550666666666055444444444400111111111004222444440066666666666660441111406666666666666660444444222666666666666004444444440000000000006664' }],
        ["Snow Mailbox", 'D', '#5aa9ff', { code: 'D2', rarity: 'common', pal: ['#2a1f26', '#5aa9ff', '#2d63b8', '#bfe0ff', '#ffcf6b', '#10132a', '#a8693a'], rows: '555555555555555555555555555555555553555500000055553555555555555504444055555555535555555504444055555555550000000000000055555555003333333330055055555550333333333333305055555500333333333333305055555001111111111111110055555010222222222222250055555010222222222222250055000010222222222222250055333010222222222222250055000010222222222222250555555010222222222222250555555010000000000000000555555000555500005555555555555555555506605555555555555555555506605555555555555555555506605555555555333333333306603333333333211333333306603333333312211333333333333333333312222222233333333333222222' }],
        ["Lead Husky", 'D', '#5aa9ff', { code: 'D8', rarity: 'rare', pal: ['#2a1f26', '#5aa9ff', '#2d63b8', '#bfe0ff', '#ffcf6b', '#10132a', '#1d2347'], rows: '555555556666666665555555535555666333333366655555555556633333333333665535555566333333333333366555555663333333333333336655555633333333333303033655556630033333333300033665556300333333333300003365553300333333333000000365556330033333330000003365556333000000040033333365556344444444440003333365554433000000040003333365446333300000040033333365556633303033303033333665555633303033303033333655555663303033303033336655555561111111111111166555211111111111111111111112211111111111111111111112211111111111111111111112222222222222222222222222222222222222222222222222222222222222222222222222' }],
        ["Windsock", 'E', '#3ddc84', { code: 'E1', rarity: 'common', pal: ['#2a1f26', '#3ddc84', '#1f8a52', '#a9f5c8', '#d8d2c4', '#10132a', '#1d2347'], rows: '555000555555555555555555550131055555555555555555550111055555555555555555555040005555555555555555555044040000555555555555555044044411000055555555555044044411144400005555555044044411144411140055555044044411144411144055555044044411144411144055555044044411144411244055555044044422244422000055555044044400000000555555555044000055555555555555555040055555555555555555555040555555555555555555555040555555555555555555555040555555555555555555555040555555555555555555555040555555555555555555660000066611666116661166666666666666666666666666666666666666666666666666666666666666666666666666' }],
        ["Mail Biplane", 'E', '#3ddc84', { code: 'E7', rarity: 'uncommon', pal: ['#2a1f26', '#3ddc84', '#a9f5c8', '#d8d2c4', '#10132a', '#1d2347', '#837785'], rows: '444444444444444444444444444444444444444444444444444444444444444444444444400044444444444444444444403044400000000000000444403304403333333333330244403304400000000000000444403330444434444443444444403330444434444443444434403333000000000000000434403333333330003333333034403111111111111111113034400333333333333333333034444000333333333333330034444444000000000000000434444444401111111111110434444444440000000000000444444444444444440304444444444444444444066660444444444444444440663366044444555555555550663366055555555555555555066660555555553333553335500005533335555555555555555555555555' }],
        ["Glow Valve", 'F', '#b07cff', { code: 'F1', rarity: 'common', pal: ['#2a1f26', '#b07cff', '#6b3fc0', '#dcc6ff', '#10132a', '#1d2347', '#fffaf0'], rows: '444444444444444444444444444444445511115544444444444444551122221155444444444445512211112215544444444455132222622221554444444555132266622221555444445555132262222221555544445555132266662221555544445555132222262221555544455555132266662221555554455555132262222221555554455555132266662221555554455555132222262221555554455555122221112221555554445555512221122215555544445555000000000000555544445555033333333330555544444555055555555550555444444455055555555550554444444445500000000005544444444444553535535355444444444444443535535344444444444444444444444444444444444444444444444444444444' }],
        ["Wire Pole", 'F', '#b07cff', { code: 'F5', rarity: 'uncommon', pal: ['#2a1f26', '#b07cff', '#dcc6ff', '#8a6a4a', '#10132a', '#1d2347', '#fffaf0'], rows: '444444444444444444444444444444440000444444444444444444440320411111444444222242440320112122212444444242440320112121126244443333333323333333112122440000000000000000111144444444440320111111111114444222440320112221111114222442440320112112221114444433333323333311112224444400000000000011111112444444440320111111111144444444440320111111111144444444440320111111111444444444440320111111114444444444440320411111444444444444440320444444444444444444440320444444444444444444440320444444444444444444440320444444444444444444450320555555444444445555550320555555555554555555550320555555555555' }],
        ["Pillar Box", 'G', '#ff4fb8', { code: 'G1', rarity: 'common', pal: ['#2a1f26', '#ff4fb8', '#a8237a', '#ffb3e0', '#eef3ff', '#10132a', '#1d2347'], rows: '555555555555555555555555555555555544445555554555555555554444444455555555554555544444444445555555555555003111111200555555555550311111111122055555555550000000000000055555555555503111112205555555555555503111112205555555555455503000000205555555555555503333333205555455555555503111112205555555555555503144442205555555666666603140042206666666666666603144442206666666666666603111112206666666666666603111112206666666666666603111112206666666666666603111112206666666666666000000000000666666444666022222222220666444444444444444444444444444444444444444444444444444444444444444444444444444' }],
        ["Corner Lamp", 'G', '#ff4fb8', { code: 'G2', rarity: 'common', pal: ['#2a1f26', '#ff4fb8', '#a8237a', '#ffb3e0', '#eef3ff', '#10132a', '#1d2347'], rows: '555555555555555555555555555555555552255555555555555555555644446555545555555545556444444655555555555555564444444465555555555555600000000006555555555555660331133066555555555555660331133066555555555555660331133066555555555555660331133066555555555555660331133066555555555555560000000065555555555555556022220655545555555555555662266555555555555545555222222555555555555555555552255555555555555555555552255555555555555555555552255555555555555555555552255555555555555555555552255555555555555555555022220555555555555554440222222044455555444444444444444444444444444444444444444444444444' }],
        ["Letterbox", 'H', '#3fd8c8', { code: 'H1', rarity: 'common', pal: ['#2a1f26', '#3fd8c8', '#1d8a84', '#ffd2b0', '#1d2347', '#323b6a', '#fffaf0'], rows: '544444444444444444444445544444444444444444444445544444444444444000444445544444444444001110444445544444444000661110444445544444000666661116044445544000666666666666044445544406666666666666044445544406666622266666604445540000222266666666600045540330666666222266603045540111062222666666660045540111066666666666660045540100000000000000000045540100000000000000001045540111111111111111111045540112211222112212221045540112121212121111211045540112211212112111211045540112111212111211211045540112111222122111211045540222222222222222222045540000000000000000000045555555555555555555555555' }],
        ["Post Bicycle", 'H', '#3fd8c8', { code: 'H5', rarity: 'uncommon', pal: ['#2a1f26', '#3fd8c8', '#1d8a84', '#b2f2ea', '#ffd2b0', '#1d2347', '#fffaf0'], rows: '555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555556455555222222222222222226666422222222222222200026666622222222222222222000000002222222000022222001111102222222220222222001111102333333330000000002222203333000003033333000000003330033300033330000330033300333030033000030333003303333033000330333033303303330000003330333033303303333333030330333333303400444440000040044444004440044400444444004440044444000004444444400000444555555555555555555555555555555555555555555555555555555555555555555555555' }],
        // @album-stamps-end
      ],
    },
  };
  const SN = SEASONS[SEASON];
  const NIGHT = { k1: '#10132a', k2: '#1d2347', k3: '#323b6a' };
  const GREYS = { n1: '#4e4350', n2: '#837785', n3: '#b9afb5', white: '#fffaf0', snow: '#f4f8ff' };
  const CANCELS = [['Wavy Lines', 28], ['Slogan', 24], ['Killer Bars', 22], ['Barred Oval', 19], ['Double Strike', 7]];
  const MARKS = [['Phosphor Bars', 28], ['Route Code', 26], ['Tally', 24], ['Pigeonhole', 22]];

  // ---- the hash as a stream: xoshiro128** seeded from the eight hash words folded to four ----
  function hashStream(hex, salt) {
    const word = i => parseInt(hex.substr(2 + i * 8, 8), 16) >>> 0;
    let a = (word(0) ^ word(4) ^ salt) >>> 0 || 1, b = (word(1) ^ word(5)) >>> 0, q = (word(2) ^ word(6)) >>> 0, d = (word(3) ^ word(7) ^ 0x85ebca6b) >>> 0;
    const rotl = (v, k) => (v << k) | (v >>> (32 - k));
    const next = () => {
      const out = Math.imul(rotl(Math.imul(b, 5), 7), 9) >>> 0, sh = b << 9;
      q ^= a; d ^= b; b ^= q; a ^= d; q ^= sh; d = rotl(d, 11);
      return out / 4294967296;
    };
    for (let k = 0; k < 10; k++) next();
    return next;
  }
  function byWeight(u, list, wi) {   // list entries carry their weight at index wi
    let total = 0;
    for (const e of list) total += e[wi];
    let at = u * total;
    for (const e of list) { at -= e[wi]; if (at < 0) return e; }
    return list[list.length - 1];
  }

  // ---- colour: '#rrggbb' strings in, 0xAABBGGRR words out (little-endian ImageData) ----
  const rgbOf = s => { const n = parseInt(s.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const word = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const wordOf = s => { const v = rgbOf(s); return word(v[0], v[1], v[2]); };
  const blendWords = (w1, w2, k) => {   // k = 0 keeps w1
    const r = (w1 & 255) + (((w2 & 255) - (w1 & 255)) * k), g = ((w1 >>> 8) & 255) + ((((w2 >>> 8) & 255) - ((w1 >>> 8) & 255)) * k);
    const b = ((w1 >>> 16) & 255) + ((((w2 >>> 16) & 255) - ((w1 >>> 16) & 255)) * k);
    const cl = v => max(0, min(255, round(v)));
    return word(cl(r), cl(g), cl(b));
  };
  const blend = (s1, s2, k) => blendWords(wordOf(s1), wordOf(s2), k);

  // ---- pixel glyphs: 3x5 small capitals and digits, and the bold 2-px season number ----
  const SMALL = {};
  for (const [ch, rows] of Object.entries({
    A: '.#./#.#/###/#.#/#.#', B: '##./#.#/##./#.#/##.', E: '###/#../##./#../###', F: '###/#../##./#../#..', G: '###/#../#.#/#.#/###',
    H: '#.#/#.#/###/#.#/#.#', I: '#/#/#/#/#', L: '#../#../#../#../###', M: '#...#/##.##/#.#.#/#...#/#...#', N: '#..#/##.#/#.##/#..#/#..#',
    O: '###/#.#/#.#/#.#/###', P: '###/#.#/###/#../#..', R: '##./#.#/##./#.#/#.#', S: '###/#../###/..#/###', T: '###/.#./.#./.#./.#.',
    D: '##./#.#/#.#/#.#/##.', Y: '#.#/#.#/.#./.#./.#.', C: '###/#../#../#../###', K: '#.#/#.#/##./#.#/#.#',
    0: '###/#.#/#.#/#.#/###', 1: '.#./##./.#./.#./###', 2: '###/..#/###/#../###', 3: '###/..#/.##/..#/###', 4: '#.#/#.#/###/..#/..#',
    5: '###/#../###/..#/###', 6: '###/#../###/#.#/###', 7: '###/..#/..#/.#./.#.', 8: '###/#.#/###/#.#/###', 9: '###/#.#/###/..#/###',
    '-': '.../.../###/.../...', ' ': './././././', '.': './././.#',
  })) SMALL[ch] = rows.split('/');
  const BOLD = {
    S: ['.#####', '######', '##....', '##....', '#####.', '.#####', '....##', '######', '#####.'],
    1: ['.##.', '###.', '###.', '.##.', '.##.', '.##.', '.##.', '####', '####'],
    2: ['#####.', '######', '....##', '...###', '.####.', '###...', '##....', '######', '######'],
  };
  // the album's 3x5 label font (kit.FONT3), for stamps drawn from the album
  const ALBUM = {};
  for (const [ch, rows] of Object.entries({
    A: '.#./#.#/###/#.#/#.#', B: '##./#.#/##./#.#/##.', C: '.##/#../#../#../.##', D: '##./#.#/#.#/#.#/##.',
    E: '###/#../##./#../###', F: '###/#../##./#../#..', G: '.##/#../#.#/#.#/.##', H: '#.#/#.#/###/#.#/#.#',
    1: '.#./##./.#./.#./###', 2: '##./..#/.#./#../###', 3: '##./..#/.#./..#/##.', 4: '#.#/#.#/###/..#/..#',
    5: '###/#../##./..#/##.', 6: '.##/#../###/#.#/###', 7: '###/..#/.#./.#./.#.', 8: '###/#.#/###/#.#/###', 9: '###/#.#/###/..#/##.',
  })) ALBUM[ch] = rows.split('/');
  const textWidth = (font, s, gap, k) => { let w = 0; for (const ch of s) w += font[ch][0].length * k + gap; return w - gap; };
  function stampText(font, s, x, y, gap, k, put) {   // put(x, y) for every inked cell; k = whole-pixel scale
    for (const ch of s) {
      const g = font[ch];
      for (let j = 0; j < g.length; j++) for (let i = 0; i < g[j].length; i++) {
        if (g[j][i] !== '#') continue;
        for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) put(x + i * k + u, y + j * k + v);
      }
      x += g[0].length * k + gap;
    }
  }

  Proto.add({
    num: SN.num, name: SN.name, fam: 'Postmark',
    recipe: 'A corner cut from an envelope: a perforated stamp of the season, tied by a round date cancel with the season\'s name, '
      + 'its number and the hour, the cancel\'s lines struck across the stamp, an address and the sorting office\'s marks. '
      + 'The hash picks the ink, the cancel, the paper, the marks, the stamp and the hour; a finisher who held three or more secrets '
      + 'gets the mint misprint, its lamp plate printed off register.',
    grid: 128, seed: 0, fps: 30,
    make(c) {
      const G = 128, SX = 16, SY = 4, SW = 96, SH = 120;   // the grid, and the sheet's place and size on it
      const rnd = hashStream(c.hash, SEASON * 0x9e37);
      const MINT = c.mint === true;
      const NO = Number.isInteger(c.no) && c.no > 0 ? c.no : 0;

      // ---- the roll (one stream, fixed order) ----
      const inkRoll = byWeight(rnd(), SN.inks, 2), gold = inkRoll[0] === 'Gold Leaf';
      const cancel = byWeight(rnd(), CANCELS, 1)[0], double = cancel === 'Double Strike';
      const paperE = byWeight(rnd(), SN.papers, 2), paperKind = paperE[0];
      const marks = byWeight(rnd(), MARKS, 1)[0];
      const stampE = SN.stamps[floor(rnd() * SN.stamps.length)];
      const hour = SN.hours[floor(rnd() * SN.hours.length)];
      const stampNo = 1 + floor(rnd() * 8), ovalNo = 10 + floor(rnd() * 90);
      const inkE = SN.inkByPage && !gold ? SN.inks.find(e => e[1] === stampE[2]) || inkRoll : inkRoll;
      c.trait('Rarity', gold || double ? 'Rare' : 'Common');
      c.trait('Ink', inkE[0]);
      c.trait('Cancel', cancel);
      c.trait('Paper', paperKind);
      c.trait('Marks', marks);
      c.trait('Stamp', stampE[0]);
      c.trait('Hour', hour);
      c.trait('Edge', MINT ? 'Mint misprint' : 'Clean');

      // ---- colours ----
      const PAPER = wordOf(paperE[1]), EDGE = wordOf(paperE[3]), WORDS = wordOf(paperE[4]);
      const INK = wordOf(inkE[1]);
      const GLINT = wordOf(SN.glint), GLINT_MID = blend(SN.glint, inkE[1], 0.5);
      const inkHue = SN.lamps.indexOf(inkE[1]);
      // marks: Season 2 takes a partner lamp dimmed into the paper; Season 1 takes the stamp's page colour
      const PARTNER = [3, 2, 0, 0, 6, 4, 7, 6];
      const markHex = SEASON === 2 ? SN.lamps[inkHue >= 0 ? PARTNER[inkHue] : 2] : stampE[2];
      const MARK = blendWords(wordOf(markHex), PAPER, SEASON === 2 ? 0.3 : 0.12);
      // the mint plate: a lamp that is neither the ink nor the marks
      let plateAt = floor(rnd() * SN.lamps.length);
      for (let k = 0; k < SN.lamps.length && (SN.lamps[plateAt] === inkE[1] || SN.lamps[plateAt] === markHex || (SEASON === 1 && plateAt === 2)); k++) plateAt = (plateAt + 1) % SN.lamps.length;
      const PLATE = wordOf(SN.lamps[plateAt]);
      const plateShift = [[2, 1], [-2, 1], [1, 2], [2, -1]][floor(rnd() * 4)];

      const px = new Uint32Array(G * G), base = new Uint32Array(G * G);
      const put = (x, y, w) => { if (x >= 0 && y >= 0 && x < G && y < G) base[y * G + x] = w; };
      const onSheet = (x, y, w) => { if (x >= 0 && y >= 0 && x < SW && y < SH) base[(SY + y) * G + SX + x] = w; };

      // ---- ground and the cut sheet ----
      base.fill(wordOf(SN.ground));
      // scissor cuts: the top and right are the envelope's own edges; left and bottom were cut by hand, a pixel off here and there
      const leftCut = new Uint8Array(SH), bottomCut = new Uint8Array(SW);
      for (let y = 0, run = 0, v = 0; y < SH; y++) { if (run-- <= 0) { run = 4 + floor(rnd() * 9); v = rnd() < 0.45 ? 1 : 0; } leftCut[y] = v; }
      for (let x = 0, run = 0, v = 0; x < SW; x++) { if (run-- <= 0) { run = 4 + floor(rnd() * 9); v = rnd() < 0.45 ? 1 : 0; } bottomCut[x] = v; }
      const inSheet = (x, y) => x >= leftCut[y] && y < SH - bottomCut[x] && x < SW && y >= 0;
      const SHADOW = wordOf(SN.groundLo);
      for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) if (inSheet(x, y)) { put(SX + x + 2, SY + y + 2, SHADOW); }
      for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) if (inSheet(x, y)) onSheet(x, y, PAPER);
      // the envelope's folded top and right edges catch the light
      for (let x = 1; x < SW; x++) onSheet(x, 0, EDGE);
      for (let y = 0; y < SH - 1; y++) onSheet(SW - 1, y, EDGE);

      if (paperKind === 'Airmail') {   // the airmail border along the envelope's two real edges: red, gap, blue, gap
        const RED = blendWords(wordOf(SN.airmail[0]), PAPER, SEASON === 2 ? 0.15 : 0), BLUE = blendWords(wordOf(SN.airmail[1]), PAPER, SEASON === 2 ? 0.15 : 0);
        for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
          if (!(y < 4 || x >= SW - 4) || !inSheet(x, y)) continue;
          const band = floor((x + y) / 4) % 4;
          if (band === 0) onSheet(x, y, RED); else if (band === 2) onSheet(x, y, BLUE);
        }
      }
      const win = paperKind === 'Window' ? [9, 75, 74, 101] : null;   // the address window: x0, y0, x1, y1
      if (win) {
        const WIN = wordOf(SN.window), WINE = wordOf(SN.windowEdge);
        for (let y = win[1]; y <= win[3]; y++) for (let x = win[0]; x <= win[2]; x++) {
          const corner = (x === win[0] || x === win[2]) && (y === win[1] || y === win[3]);
          if (corner) continue;
          onSheet(x, y, x === win[0] || y === win[1] ? WINE : WIN);
        }
      }

      if (SN.rim) {   // a 1-px lit edge all round the cut sheet
        for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
          if (!inSheet(x, y)) continue;
          if (!inSheet(x - 1, y) || !inSheet(x + 1, y) || !inSheet(x, y - 1) || !inSheet(x, y + 1) || y === SH - 1) onSheet(x, y, EDGE);
        }
      }

      // ---- the address: words as short bars, each line set in a little further ----
      {
        const WORD = win ? blendWords(WORDS, wordOf(SN.window), -0.25) : WORDS;
        let y = 81;
        for (let line = 0; line < 3; line++, y += 7) {
          let x = 16 + line * 5;
          const end = min(win ? 70 : 84, x + 34 + floor(rnd() * 20));
          while (x < end) {
            const w = 3 + floor(rnd() * 9);
            for (let i = 0; i < w && x + i < end; i++) { onSheet(x + i, y, WORD); onSheet(x + i, y + 1, WORD); }
            if (rnd() < 0.5) onSheet(x, y - 1, WORD);   // a capital
            x += w + 3;
          }
        }
      }

      // ---- the sorting office's marks along the bottom ----
      const mk = (x, y) => onSheet(x, y, MARK);
      if (marks === 'Phosphor Bars') {   // a four-state barcode: full, ascender, descender, tracker
        for (let x = 10; x <= 60; x += 2) {
          const s = floor(rnd() * 4), y0 = s === 0 || s === 1 ? 103 : 107, y1 = s === 0 || s === 2 ? 113 : 109;
          for (let y = y0; y <= y1; y++) mk(x, y);
        }
      } else if (marks === 'Route Code') {   // a route pill with a big code and an arrow on to the next office
        const code = 'ABCDEFGHKLMNPRST'[floor(rnd() * 16)] + (1 + floor(rnd() * 9));
        for (let x = 10; x <= 36; x++) { mk(x, 103); mk(x, 116); }
        for (let y = 104; y <= 115; y++) { mk(9, y); mk(37, y); }
        stampText(SMALL, code, 23 - (textWidth(SMALL, code, 2, 2) >> 1) + 1, 105, 2, 2, mk);
        for (let x = 41; x <= 54; x++) mk(x, 109);
        for (let k = 1; k <= 3; k++) { mk(54 - k, 109 - k); mk(54 - k, 109 + k); }
      } else if (marks === 'Tally') {   // the sorter's count: groups of four struck through
        const n = 7 + floor(rnd() * 11);
        for (let k = 0, x = 11; k < n; k++) {
          const inGroup = k % 5;
          if (inGroup < 4) { for (let y = 104; y <= 113; y++) mk(x + (y < 106 && k % 2 ? 1 : 0), y); x += 3; }
          else { const x0 = x - 13; for (let i = 0; i <= 13; i++) mk(x0 + i, 111 - round(i * 5 / 13)); x += 4; }
        }
      } else {   // pigeonhole: a ruled box with a letter-number hole and a tick
        const code = 'ABCDEFGH'[floor(rnd() * 8)] + '-' + (10 + floor(rnd() * 40));
        const w = textWidth(SMALL, code, 1, 2);
        for (let x = 9; x <= 13 + w; x++) { mk(x, 103); mk(x, 116); }
        for (let y = 103; y <= 116; y++) { mk(9, y); mk(13 + w, y); }
        stampText(SMALL, code, 12, 105, 1, 2, mk);
        const tx = 19 + w;
        for (let k = 0; k < 3; k++) mk(tx + k, 110 + k);
        for (let k = 0; k < 6; k++) mk(tx + 3 + k, 111 - k);
      }

      // ---- the stamp: 32x40, perforated, frame in its page colour, a 24x24 picture and a label ----
      const TX = 58, TY = 9;
      const album = stampE[3].rows ? stampE[3] : null;
      if (album) {   // the album's own stamp: paper, perforations, a 1-px page-colour frame, the art, its code and slot mark
        const SPAPER = wordOf(SN.stampPaper), FRAME = wordOf(stampE[2]), INKW = wordOf(SN.ink), pal = album.pal.map(wordOf);
        for (let y = 0; y < 40; y++) for (let x = 0; x < 32; x++) {
          if ((x === 0 || y === 0 || x === 31 || y === 39) && (x + y) % 2 === 1) continue;
          onSheet(TX + x, TY + y, (x === 3 || x === 28) && y >= 3 && y <= 28 || (y === 3 || y === 28) && x >= 3 && x <= 28 ? FRAME : SPAPER);
        }
        for (let k = 0; k < 576; k++) { const ch = album.rows[k]; if (ch !== '.') onSheet(TX + 4 + k % 24, TY + 4 + floor(k / 24), pal[parseInt(ch, 16)]); }
        stampText(ALBUM, album.code, TX + 4, TY + 31, 1, 1, (x, y) => onSheet(x, y, INKW));
        const sym = { common: '.#./###/.#.', uncommon: '.#./#.#/.#.', rare: '#.#/.#./#.#', gold: '###/#.#/###' }[album.rarity].split('/');
        for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (sym[j][i] === '#') onSheet(TX + 24 + i, TY + 32 + j, INKW);
      } else {
        const SPAPER = wordOf(SN.stampPaper), FRAME = wordOf(stampE[2]), INKW = wordOf(SN.ink);
        for (let y = 0; y < 40; y++) for (let x = 0; x < 32; x++) {
          const rim = x === 0 || y === 0 || x === 31 || y === 39;
          if (rim && (x + y) % 2 === 1) continue;   // a perforation hole: the envelope shows
          onSheet(TX + x, TY + y, x >= 2 && x <= 29 && y >= 2 && y <= 29 ? FRAME : SPAPER);
        }
        const pic = drawPicture(stampE);
        for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) onSheet(TX + 4 + x, TY + 4 + y, pic[y * 24 + x]);
        const label = stampE[1] + stampNo;
        stampText(SMALL, label, TX + 3, TY + 32, 1, 1, (x, y) => onSheet(x, y, INKW));
        // the album's slot mark: a small diamond
        for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]) onSheet(TX + 25 + dx, TY + 33 + dy, FRAME);
      }

      // ---- the finishing number, struck by the numbering box (only when the host passes it) ----
      if (NO) {
        const txt = 'NO ' + String(NO).padStart(3, '0');
        const w = textWidth(SMALL, txt, 1, 1), x1 = 91, x0 = x1 - w - 3, y0 = 106, y1 = 114;
        const BOX = INK;
        for (let x = x0; x <= x1; x++) { onSheet(x, y0, BOX); onSheet(x, y1, BOX); }
        for (let y = y0; y <= y1; y++) { onSheet(x0, y, BOX); onSheet(x1, y, BOX); }
        stampText(SMALL, txt, x0 + 2, y0 + 2, 1, 1, (x, y) => onSheet(x, y, BOX));
      }

      // ---- the cancel, as a mask on the sheet ----
      const cancelMask = new Uint8Array(SW * SH);
      const ink = (x, y) => { x = round(x); y = round(y); if (x >= 0 && y >= 0 && x < SW && y < SH) cancelMask[y * SW + x] = 1; };
      const CX = 37.5, CY = 46.5;
      function dater(dx, dy) {
        for (let y = -25; y <= 25; y++) for (let x = -25; x <= 25; x++) {
          const d = hypot(x, y);
          if (d >= 22.2 && d < 24.2) ink(CX + x + dx - 0.5, CY + y + dy - 0.5);
        }
        const put1 = (x, y) => ink(x + dx, y + dy);
        const top = SN.words[0], bottom = SN.words[1];
        stampText(SMALL, top, round(CX - textWidth(SMALL, top, 1, 1) / 2), 33, 1, 1, put1);
        stampText(BOLD, SN.tag, round(CX - textWidth(BOLD, SN.tag, 3, 1) / 2), 41, 3, 1, put1);
        stampText(SMALL, hour, round(CX - textWidth(SMALL, hour, 1, 1) / 2), 51, 1, 1, put1);
        stampText(SMALL, bottom, round(CX - textWidth(SMALL, bottom, 1, 1) / 2), 57, 1, 1, put1);
        for (let x = -12; x <= 12; x++) { if (abs(x) > 2) put1(round(CX + x), 39); }   // the date bar, broken in the middle
      }
      function wave(y0, x0, x1, dx, dy) {   // a 1-px wavy line, gaps filled so it never breaks
        let last = null;
        for (let x = x0; x <= x1; x++) {
          const y = y0 + round(1.6 * sin((x - 6) * 2 * PI / 13));
          if (last !== null && abs(y - last) > 1) ink(x + dx - 1, (y + last) / 2 + dy);
          ink(x + dx, y + dy); last = y;
        }
      }
      function lines(kind, dx, dy) {
        if (kind === 'Wavy Lines') for (let k = 0; k < 6; k++) wave(31 + k * 6, 64, 94, dx, dy);
        else if (kind === 'Slogan') {
          wave(41, 64, 94, dx, dy); wave(70, 64, 94, dx, dy);
          const [a, b] = SN.slogan, mid = 79;
          stampText(SMALL, a, mid - (textWidth(SMALL, a, 1, 1) >> 1), 51, 1, 1, (x, y) => ink(x + dx, y + dy));
          stampText(SMALL, b, mid - (textWidth(SMALL, b, 1, 1) >> 1), 61, 1, 1, (x, y) => ink(x + dx, y + dy));
          for (let x = mid - 9; x <= mid + 9; x++) ink(x + dx, 58 + dy);
        } else if (kind === 'Killer Bars') {
          for (let k = 0; k < 5; k++) for (let x = 64; x <= 93; x++) { ink(x + dx, 32 + k * 7 + dy); ink(x + dx, 33 + k * 7 + dy); }
        } else if (kind === 'Barred Oval') {   // bars in an oval round a blank box with the office number
          const ox = 80, oy = 42, rx = 15.5, ry = 13.5;
          for (let y = -14; y <= 14; y++) for (let x = -16; x <= 16; x++) {
            if ((x / rx) ** 2 + (y / ry) ** 2 > 1) continue;
            if (abs(x) <= 9 && abs(y) <= 7) continue;
            if (((y + 14) % 3) === 2) continue;
            ink(ox + x + dx, oy + y + dy);
          }
          const num = String(ovalNo);
          stampText(SMALL, num, ox - (textWidth(SMALL, num, 2, 2) >> 1), oy - 5, 2, 2, (x, y) => ink(x + dx, y + dy));
        }
      }
      // inking: a slow pressure field, so one part of the strike prints lighter (no speckle)
      const lattice = new Float32Array(8 * 9);
      for (let k = 0; k < lattice.length; k++) lattice[k] = rnd();
      const tilt = rnd() * 2 * PI, tx = Math.cos(tilt), ty = sin(tilt);
      const pressure = (x, y) => {
        const gx = x / 14, gy = y / 14, ix = floor(gx), iy = floor(gy), fx = gx - ix, fy = gy - iy;
        const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), at = (i, j) => lattice[min(8, j) * 8 + min(7, i)];
        const n = at(ix, iy) * (1 - sx) * (1 - sy) + at(ix + 1, iy) * sx * (1 - sy) + at(ix, iy + 1) * (1 - sx) * sy + at(ix + 1, iy + 1) * sx * sy;
        return n * 0.75 + 0.25 * (0.5 + ((x - 48) * tx + (y - 60) * ty) / 120);
      };

      // the second strike of a double strike sits lower and to the right, printed lighter
      if (double) {
        dater(8, 13); lines('Wavy Lines', 8, 13);
        const second = cancelMask.slice(); cancelMask.fill(0);
        for (let p = 0; p < second.length; p++) if (second[p]) {
          const y = (p / SW) | 0, x = p - y * SW, q = (SY + y) * G + SX + x;
          if (inSheet(x, y)) base[q] = blendWords(INK, base[q], 0.62);
        }
      }
      dater(0, 0); lines(double ? 'Wavy Lines' : cancel, 0, 0);

      // ---- the mint misprint: the lamp plate printed off register, its colour bar on the cut edge and a register mark ----
      if (MINT) {
        const [mx, my] = plateShift;
        for (let p = 0; p < cancelMask.length; p++) if (cancelMask[p]) {
          const y = ((p / SW) | 0) + my, x = p - ((p / SW) | 0) * SW + mx;
          if (inSheet(x, y)) onSheet(x, y, PLATE);
        }
        for (let y = 10; y < SH - 10; y++) for (let x = 0; x < 2; x++) if (inSheet(leftCut[y] + x, y)) onSheet(leftCut[y] + x, y, PLATE);
        const reg = (cx, cy, w) => {
          for (let k = -4; k <= 4; k++) { onSheet(cx + k, cy, w); onSheet(cx, cy + k, w); }
          for (let a = 0; a < 16; a++) onSheet(round(cx + 2.6 * Math.cos(a * PI / 8)), round(cy + 2.6 * sin(a * PI / 8)), w);
        };
        reg(9 + mx, 9 + my, PLATE); reg(9, 9, INK);
      }

      // ---- ink on top: full or light where the pressure was low ----
      const inkCells = [];
      for (let p = 0; p < cancelMask.length; p++) if (cancelMask[p]) {
        const y = (p / SW) | 0, x = p - y * SW;
        if (!inSheet(x, y)) continue;
        const q = (SY + y) * G + SX + x;
        const light = pressure(x, y) < 0.3;
        base[q] = light ? blendWords(INK, base[q], SEASON === 2 ? 0.42 : 0.45) : INK;
        if (!light) inkCells.push(q, x + y);
      }

      // ---- the stamp's picture (24x24 words) ----
      function drawPicture(entry) {
        const P = entry[3], C = k => wordOf(P[k] || NIGHT[k] || GREYS[k]);
        const W = new Uint32Array(576), OL = wordOf(SN.ink);
        const fill = w => W.fill(w);
        const rect = (x0, y0, x1, y1, w) => { for (let y = max(0, y0); y <= min(23, y1); y++) for (let x = max(0, x0); x <= min(23, x1); x++) W[y * 24 + x] = w; };
        const dot = (x, y, w) => { if (x >= 0 && y >= 0 && x < 24 && y < 24) W[y * 24 + x] = w; };
        const mask = test => { const m = new Uint8Array(576); for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) m[y * 24 + x] = test(x, y) ? 1 : 0; return m; };
        const ell = (cx, cy, rx, ry) => (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
        const boxT = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
        const any = (...ts) => (x, y) => ts.some(t => t(x, y));
        function paint(m, w, ol) {   // fill a shape and give it its own 1-px edge (ol null: no edge)
          for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
            const i = y * 24 + x;
            if (!m[i]) continue;
            const edge = ol != null && (x === 0 || y === 0 || x === 23 || y === 23 || !m[i - 1] || !m[i + 1] || !m[i - 24] || !m[i + 24]);
            W[i] = edge ? ol : w;
          }
        }
        const name = entry[0];
        if (name === 'Lighthouse') {
          fill(C('k1'));
          const beam = blend(NIGHT.k1, P.c1, 0.28);
          for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {   // two beams from the lamp, widening to the edges
            const d = abs(x + 0.5 - 12), spread = 1 + d * 0.32;
            if (d > 3 && abs(y + 0.5 - 5.5) < spread) W[y * 24 + x] = beam;
          }
          rect(0, 18, 23, 23, C('k2'));
          for (const [x, y] of [[2, 20], [3, 20], [17, 21], [18, 21], [19, 21], [8, 22], [9, 22]]) dot(x, y, C('c1d'));
          paint(mask((x, y) => y >= 8 && y <= 18 && abs(x + 0.5 - 12) <= 2 + (y - 8) * 0.22), C('c1'), OL);
          for (let y = 11; y <= 17; y += 4) for (let x = 0; x < 24; x++) { const i = y * 24 + x; if (W[i] === C('c1')) { W[i] = blend(P.c1, '#ff4a4a', 0.75); if (W[i + 24] === C('c1')) W[i + 24] = blend(P.c1, '#ff4a4a', 0.75); } }
          rect(9, 7, 14, 7, OL);
          rect(10, 4, 13, 6, C('c1l')); dot(10, 4, OL); dot(13, 4, OL);
          rect(10, 3, 13, 3, OL); rect(11, 2, 12, 2, OL);
          paint(mask(ell(12, 20, 7, 2)), C('n1'), OL);
        } else if (name === 'Pillar Box') {
          fill(C('k1'));
          const glow = blend(NIGHT.k1, P.c1, 0.16);
          paint(mask(ell(12, 12, 10, 10)), glow, null);
          rect(0, 19, 23, 23, C('c2')); rect(0, 22, 23, 23, blend(P.c2, NIGHT.k3, 0.5));
          paint(mask(any(boxT(7, 8, 16, 19), ell(12, 8.5, 5, 4.5))), C('c1'), OL);
          for (let y = 6; y <= 18; y++) dot(8, y, C('c1l'));
          rect(9, 8, 15, 8, C('c1d')); rect(8, 17, 15, 18, C('c1d'));
          rect(9, 10, 14, 10, OL);
          rect(10, 12, 13, 14, C('c1l'));
          rect(9, 5, 14, 5, C('c2')); rect(10, 4, 13, 4, C('c2'));
          for (const [x, y] of [[2, 3], [20, 2], [4, 9], [19, 7], [21, 13], [1, 15], [15, 1]]) dot(x, y, C('c2'));
        } else if (name === 'Mail Plane') {
          fill(C('k1'));
          rect(0, 20, 23, 23, C('k2'));
          for (let x = 1; x < 24; x += 4) dot(x, 20, C('c1'));
          for (const [x, y] of [[3, 3], [18, 2], [21, 6], [7, 1]]) dot(x, y, C('c2'));
          paint(mask(ell(12, 12, 8.5, 2.6)), C('c2'), OL);
          paint(mask(any(boxT(3, 8, 5, 11), (x, y) => x === 2 && y >= 9 && y <= 11)), C('c1'), OL);
          paint(mask(boxT(8, 7, 17, 9)), C('c1'), OL);
          rect(9, 8, 16, 8, C('c1l'));
          paint(mask(boxT(9, 14, 16, 15)), C('c1d'), OL);
          dot(10, 10, OL); dot(15, 10, OL);
          rect(20, 10, 20, 14, C('c1l')); rect(21, 9, 21, 15, C('c2'));
          rect(11, 11, 13, 12, C('c1d'));
          dot(11, 17, OL); dot(15, 17, OL); dot(11, 16, C('n2')); dot(15, 16, C('n2'));
        } else if (name === 'Signal Lamp') {
          fill(C('k1'));
          paint(mask(ell(8.5, 11, 7, 7)), blend(NIGHT.k1, P.c1, 0.14), null);
          paint(mask(ell(8.5, 10.5, 4.5, 4.5)), blend(NIGHT.k1, P.c1, 0.3), null);
          rect(0, 21, 23, 23, C('k2')); rect(0, 21, 23, 21, C('c2'));
          for (let x = 1; x < 24; x += 3) dot(x, 22, C('n1'));
          rect(13, 4, 14, 21, C('n2')); rect(13, 4, 13, 21, C('n3'));
          rect(12, 3, 15, 3, OL);
          paint(mask(boxT(14, 6, 21, 8)), C('c1'), OL); rect(17, 7, 18, 7, C('c2'));
          paint(mask(boxT(5, 7, 11, 16)), C('n2'), OL);
          paint(mask(ell(8.5, 10, 2.6, 2.6)), C('c1'), OL); dot(8, 9, C('c1l')); dot(7, 9, C('c1l')); dot(8, 8, C('c1l'));
          paint(mask(ell(8.5, 14, 1.8, 1.5)), C('c1d'), OL);
          rect(11, 11, 12, 11, OL);
        } else if (name === 'Tin Duck') {
          fill(C('c2l'));
          for (let x = 0; x < 24; x += 4) rect(x, 0, x + 1, 4, C('c1'));
          rect(0, 18, 23, 23, C('c1'));
          for (let x = 1; x < 24; x += 5) { dot(x, 18, C('c2l')); dot(x + 1, 18, C('c2l')); }
          paint(mask(any(ell(11, 14, 7, 4.5), ell(16, 8.5, 3.5, 3.5))), C('c2'), OL);
          rect(20, 8, 22, 9, C('c2d')); dot(22, 9, OL);
          dot(17, 7, OL);
          rect(7, 13, 11, 13, C('c2d')); rect(8, 14, 12, 14, C('c2d'));
          rect(9, 19, 13, 19, C('c1d'));
        } else if (name === 'Chimney Pots') {
          fill(C('c1l'));
          paint(mask((x, y) => y >= 17 - x * 0.25 && y >= 13), C('c2d'), OL);
          for (let y = 17; y < 24; y += 2) for (let x = 0; x < 24; x++) if (W[y * 24 + x] === C('c2d') && (x + y) % 6 === 0) dot(x, y, C('c2'));
          paint(mask(boxT(7, 9, 16, 19)), C('c2'), OL);
          for (let y = 11; y <= 17; y += 3) rect(8, y, 15, y, C('c2d'));
          for (let y = 10; y <= 18; y += 3) dot(y % 2 ? 11 : 12, y + 1, C('c2d'));
          paint(mask(boxT(6, 8, 17, 9)), C('c2l'), OL);
          paint(mask(boxT(8, 4, 10, 7)), C('c1'), OL); paint(mask(boxT(13, 5, 15, 7)), C('c1'), OL);
          for (const [x, y] of [[9, 2], [10, 1], [11, 1], [14, 3], [15, 2], [16, 2]]) dot(x, y, wordOf(GREYS.white));
        } else if (name === 'Teapot') {
          fill(C('c1l'));
          rect(0, 20, 23, 23, C('c2d'));
          paint(mask(any(ell(11, 14, 6.5, 5.5), (x, y) => y >= 10 && y <= 13 && x >= 17 && x <= 20 && y >= 15 - (x - 15) * 1.1)), C('c2'), OL);
          paint(mask((x, y) => (((x + 0.5 - 4.5) / 2.6) ** 2 + ((y + 0.5 - 13.5) / 3.2) ** 2 <= 1) && !(((x + 0.5 - 4.5) / 1.3) ** 2 + ((y + 0.5 - 13.5) / 1.8) ** 2 <= 1)), C('c2'), OL);
          paint(mask(boxT(8, 7, 14, 8)), C('c1'), OL);
          paint(mask(boxT(10, 5, 12, 6)), C('c1d'), OL);
          rect(8, 12, 9, 15, C('c1'));
          rect(7, 18, 15, 19, C('c2d'));
        } else {   // Ice Skate
          fill(C('c1l'));
          rect(0, 20, 23, 23, C('c1'));
          for (let x = 2; x < 24; x += 6) rect(x, 21, x + 2, 21, C('c1l'));
          paint(mask(any(boxT(7, 3, 13, 15), (x, y) => y >= 11 && y <= 15 && x >= 7 && x <= 20 - max(0, 13 - y))), C('c2'), OL);
          for (let y = 5; y <= 11; y += 2) rect(11, y, 13, y, C('c2l'));
          rect(8, 3, 12, 3, C('c2l'));
          rect(8, 14, 19, 14, C('c2d'));
          rect(7, 17, 20, 17, OL); dot(21, 16, OL); dot(21, 15, OL);
          dot(9, 16, OL); dot(17, 16, OL);
        }
        return W;
      }

      // ---- out to the canvas: each screen pixel takes the cell its centre falls in ----
      let outSize = 0, img = null, img32 = null, cellOf = null;
      function present() {
        const S = max(1, round(c.size));
        if (S !== outSize) {
          outSize = S; img = c.ctx.createImageData(S, S); img32 = new Uint32Array(img.data.buffer); cellOf = new Int32Array(S);
          for (let a = 0; a < S; a++) cellOf[a] = min(G - 1, floor((a + 0.5) * G / S));
        }
        for (let y = 0, prevRow = -1; y < S; y++) {
          const row = cellOf[y], at = y * S;
          if (row === prevRow) { img32.copyWithin(at, at - S, at); continue; }
          prevRow = row;
          const src = row * G;
          for (let x = 0; x < S; x++) img32[at + x] = px[src + cellOf[x]];
        }
        c.ctx.putImageData(img, 0, 0);
      }

      // gold ink only: a slow glint runs across the strike every six seconds; everything else is still
      let shownBand = NaN;
      function frame(t) {
        let band = -1;
        if (gold) { const u = (t % 6) / 1.4; if (u < 1) band = round(u * 200 - 30); }
        if (band === shownBand && outSize === max(1, round(c.size))) { c.ctx.putImageData(img, 0, 0); return; }
        shownBand = band;
        px.set(base);
        if (band >= 0) for (let k = 0; k < inkCells.length; k += 2) {
          const d = abs(inkCells[k + 1] - band);
          if (d <= 1) px[inkCells[k]] = GLINT; else if (d <= 3) px[inkCells[k]] = GLINT_MID;
        }
        present();
      }
      frame(0);
      return frame;
    },
  });
})();

})((window.PrintsRtReal && window.PrintsRtReal['drop90']) || (window.__protoMain && window.Proto));

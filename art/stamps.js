// The stamp album's seasons. Plain data, hand-edited: the rules are in core.js (stamps), each season's pixel art in
// art/stamps-s<id>.js (made by server/tools/import-stamps.mjs <id>). Both seasons stay loaded: the current one
// (window.PrintsSeason) runs, and a past album, its feed lines and old notes draw with their own season's data and art
// (window.PrintsSeasons[s], window.PrintsStampArts[s]).
//
// A season is inert until `start` is set: with start null nothing gives stamps, the Album stays hidden and nothing is
// stored, so this can be merged and deployed before the season begins (the way a drop's launch waits for its date).
//   start     day 1 of the season, 'YYYY-MM-DD' (a UTC day: days end at the shared midnight, as daily quests do)
//   days      how long it runs; at the end of the last day stamps stop moving and every album is postmarked
//   goldPost  the season days each Gold Post starts on (golds move only then, gold for gold), all announced on day 1.
//             Any number of windows works (two or three).
//   goldLen   each window's length in days, in the same order (2 = 48 hours, 1 = 24 hours; missing: 2). A window
//             that ends on the season's last day is named the Last Post.
//   misprint  the season days of the Misprint weekend: envelopes earned on them (whenever they're opened), and pack
//             stamps and the Counter on them, have secrets at 5% of the high slot instead of 1% (uncommon 58% instead
//             of 62%; rare and gold unchanged). [] or missing: none. Announced on day 1 too.
//   stages    (Season 2 on) the pages open along the route: each { day, pages } opens those pages on that season day.
//             An envelope draws only from the pages open on the day it was earned. Missing: every page from day 1.
//   newPageWeek  (with stages) for this many days from a later stage's opening, an envelope earned then has its high
//             slot from that stage's new pages; and every album gets one envelope from the new pages (kind 'stage').
//   secretGuarantee  (Season 2 on) secrets never repeat (a secret roll gives one you don't have from the envelope's
//             pages, or a rare once you hold every one there), and this many envelopes in a row without a secret
//             (counted from day 1, only while a secret is still there to find) makes the next one's high slot a secret.
//             Missing: Season 1's rules (any of the 8, repeats and all, no guarantee).
//   openAll   (Season 2 on) true: Open all has no cap once all 72 regular stamps are mounted. Missing: 10 at a time, always.
// A test date can be set without editing this file: the server's config "stampsStart", or ?stamps=YYYY-MM-DD on the
// browser-only copy (?stamps=off clears it).
// pages: A to H. Season 1's are Drop 02 flavours (app.css .fl-a to .fl-h: c is its two anchors, frame the stamps' frame
// colour) and Drop 03 (Amusements) sets' themes; Season 2's each have a lamp colour (lamp, c[0] and the frame) over a
// night tone (c[1]).
window.PrintsSeasons = {
  1: {
    id: 1,
    name: 'First Post',
    start: '2026-10-19',
    days: 42,
    goldPost: [20, 34, 42],   // the founder, 2026-10-17: days 20-21 and 34-35 (Saturday-Sunday with a Monday start), and the Last Post on day 42
    goldLen: [2, 2, 1],       // 48 hours, 48 hours, and the Last Post's 24 hours (the founder, 2026-10-17)
    misprint: [27, 28],       // the Misprint weekend: the middle Saturday and Sunday
    pages: [
      { id: 'A', theme: 'Fairground', fl: 'a', c: ['#ff5f6d', '#ffc371'], frame: '#ff5f6d' },
      { id: 'B', theme: 'Rooftops', fl: 'b', c: ['#36d1dc', '#5b86e5'], frame: '#36d1dc' },
      { id: 'C', theme: 'Caravans', fl: 'c', c: ['#a8e063', '#56ab2f'], frame: '#56ab2f' },
      { id: 'D', theme: 'Backstage', fl: 'd', c: ['#c471f5', '#fa71cd'], frame: '#c471f5' },
      { id: 'E', theme: 'Outposts', fl: 'e', c: ['#f7971e', '#ffd200'], frame: '#f7971e' },
      { id: 'F', theme: 'Winter', fl: 'f', c: ['#43cea2', '#185a9d'], frame: '#43cea2' },
      { id: 'G', theme: 'Sprite Stacks', fl: 'g', c: ['#ff9a9e', '#a18cd1'], frame: '#a18cd1' },
      { id: 'H', theme: 'Lit Relief', fl: 'h', c: ['#f953c6', '#3a1c71'], frame: '#f953c6' },
    ],
  },
  // Season 2, "Night Mail" (the founder, 6 Dec: build it all for Tue 8 Dec; plans/stamps-s2/index.md): one night's mail
  // run, dusk to dawn. 41 days, Tue 8 Dec to Sun 17 Jan, with Season 1's rhythm (the founder, 6 Dec): Gold Post Sat 26 to
  // Sun 27 Dec and Sat 9 to Sun 10 Jan, the Last Post Sun 17 Jan (24 hours), the Misprint weekend Sat 2 to Sun 3 Jan.
  // Pages A to D open on day 1, E to H on day 15 (Tue 22 Dec).
  2: {
    id: 2,
    name: 'Night Mail',
    start: '2026-12-08',
    days: 41,
    goldPost: [19, 33, 41],
    goldLen: [2, 2, 1],
    misprint: [26, 27],
    stages: [{ day: 1, pages: [0, 1, 2, 3] }, { day: 15, pages: [4, 5, 6, 7] }],
    newPageWeek: 7,
    // (server/tools/stamps-check.mjs --sim, 778 albums with Season 1's opening, 10 runs: 11 gives about 51 albums with all 8
    //  secrets, 12 about 19 (12 to 30), 13 about 7, 15 about 1, 25 none; the plan's aim is 20 to 40)
    secretGuarantee: 12,
    openAll: true,
    pages: [
      { id: 'A', theme: 'Sorting Office', fl: 'a', lamp: '#ff9b2f', c: ['#ff9b2f', '#5c3a12'], frame: '#ff9b2f' },
      { id: 'B', theme: 'Night Train', fl: 'b', lamp: '#ff4a4a', c: ['#ff4a4a', '#5c161c'], frame: '#ff4a4a' },
      { id: 'C', theme: 'Lighthouse', fl: 'c', lamp: '#f2f0e6', c: ['#f2f0e6', '#26344d'], frame: '#f2f0e6' },
      { id: 'D', theme: 'Mountain Pass', fl: 'd', lamp: '#5aa9ff', c: ['#5aa9ff', '#16325c'], frame: '#5aa9ff' },
      { id: 'E', theme: 'Airfield', fl: 'e', lamp: '#3ddc84', c: ['#3ddc84', '#124d2b'], frame: '#3ddc84' },
      { id: 'F', theme: 'Telegraph Office', fl: 'f', lamp: '#b07cff', c: ['#b07cff', '#33245e'], frame: '#b07cff' },
      { id: 'G', theme: 'Pillar Box Corner', fl: 'g', lamp: '#ff4fb8', c: ['#ff4fb8', '#5a164d'], frame: '#ff4fb8' },
      { id: 'H', theme: 'Dawn Round', fl: 'h', lamp: '#3fd8c8', c: ['#3fd8c8', '#14504a'], frame: '#3fd8c8' },
    ],
  },
};
window.PrintsSeason = window.PrintsSeasons[2];

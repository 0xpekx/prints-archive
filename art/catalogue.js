// The collections: made by server/tools/import-catalogue.mjs from the synaesthesia prototype gallery
// (2026-10-13 20:01 UTC). Don't edit by hand; change the gallery or catalogue.json and run it again.
// series: one per live piece. supply: the founder's collection size. species: [old number, name, brief];
// a print's hash picks one. drop 0 is the daily auction piece. rarity: a limited series' pull chance goes
// with supply^(1 + rarity), so the small runs are far rarer than their size alone would make them.
window.PrintsCatalogue = {
 "made": "2026-10-13T20:01:09.500Z",
 "rarity": 0,
 "drops": [
  {
   "id": 1,
   "num": "01",
   "title": "Prototypes",
   "kind": "limited",
   "isNew": false
  },
  {
   "id": 2,
   "num": "02",
   "title": "PFP.1",
   "kind": "limited",
   "isNew": false
  },
  {
   "id": 3,
   "num": "03",
   "title": "Amusements",
   "price": 150,
   "noSetPick": true,
   "kind": "limited",
   "isNew": false,
   "noBonus": [
    "Iso Dioramas",
    "Sky Isles",
    "Shopfronts",
    "Big Top"
   ]
  },
  {
   "id": 4,
   "num": "04",
   "title": "Loot I",
   "price": 200,
   "noSetPick": true,
   "ownTraits": true,
   "kind": "limited",
   "isNew": false,
   "noBonus": [
    "Plinth",
    "Foil Card"
   ],
   "launch": {
    "at": "2026-10-29T16:00:00Z",
    "windowHours": 8,
    "cap": 100,
    "discount": 0.2,
    "premiumAfter": 3,
    "premium": 0,
    "randomSerials": true
   }
  },
  {
   "id": 5,
   "num": "05",
   "title": "Daily Issue",
   "kind": "house",
   "isNew": false,
   "mark": "Daily Issue",
   "ownTraits": true,
   "ownProduct": true,
   "traitSalt": "daily-issue",
   "heat": [
    28,
    78,
    2300,
    200000
   ]
  },
  {
   "id": 6,
   "num": "05",
   "title": "Worlds",
   "price": 200,
   "noSetPick": true,
   "ownTraits": true,
   "kind": "limited",
   "isNew": true,
   "noBonus": [
    "Sleeper Train",
    "Candle",
    "Billiards",
    "Ball Cradle",
    "Gold Crystals",
    "Jar Aurora",
    "Night Vision",
    "Tintype Sea",
    "Mars Sunset",
    "Methane Sea",
    "Cloud Balloon",
    "Slow Lightning",
    "Heat Lightning",
    "Aurora Lake",
    "Light Pillars",
    "Desert Arch",
    "Sand Circle",
    "Koi Pond",
    "Sea Cave",
    "Sunset Surf",
    "Salt Pans"
   ],
   "launch": {
    "at": "2026-11-16T16:00:00Z",
    "windowHours": 8,
    "cap": 30,
    "discount": 0.2,
    "premiumAfter": 3,
    "premium": 0,
    "randomSerials": true
   }
  },
  {
   "id": 7,
   "num": "06",
   "title": "Humwhere Over the Rainbow",
   "noSetPick": true,
   "ownTraits": true,
   "baseTraits": true,
   "ownProduct": true,
   "kind": "omni",
   "isNew": false,
   "noBonus": [
    "Humwhere"
   ]
  }
 ],
 "daily": "1009",
 "series": [
  {
   "key": "2",
   "name": "Continued Fraction",
   "fam": "Residue",
   "set": "Systems",
   "drop": 1,
   "supply": 256,
   "brief": "Every direction from an origin is a ratio, and its continued fraction picks the colour. Fans within fans.",
   "species": [
    [
     2,
     "Continued Fraction",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "9",
   "name": "Pascal Loom",
   "fam": "Residue",
   "set": "Systems",
   "drop": 1,
   "supply": 256,
   "brief": "Pascal’s triangle, modulo a small prime, woven as cloth.",
   "species": [
    [
     9,
     "Pascal Loom",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "10",
   "name": "Hilbert Flow",
   "fam": "Residue",
   "set": "Systems",
   "drop": 1,
   "supply": 64,
   "brief": "One unbroken line that visits every corner of the square, with colour pumped along its length.",
   "species": [
    [
     10,
     "Hilbert Flow",
     ""
    ]
   ]
  },
  {
   "key": "15",
   "name": "Wireworld",
   "fam": "Automata",
   "set": "Systems",
   "drop": 1,
   "supply": 256,
   "brief": "Wires carry electrons: a head, then a tail, then wire again. Where wires meet, signals split, collide and cancel.",
   "species": [
    [
     15,
     "Wireworld",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "18",
   "name": "Sediment",
   "fam": "Automata",
   "set": "Systems",
   "drop": 1,
   "supply": 96,
   "brief": "Grains fall from swinging spouts and pile up in bands of colour that slowly sink.",
   "species": [
    [
     18,
     "Sediment",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "20",
   "name": "Sorting",
   "fam": "Automata",
   "set": "Systems",
   "drop": 1,
   "supply": 256,
   "brief": "Every row a scrambled spectrum, put back in order one swap at a time. Disorder sweeps down, order follows.",
   "species": [
    [
     20,
     "Sorting",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "1009",
   "name": "Waves",
   "fam": "Waves",
   "set": "Systems",
   "drop": 0,
   "supply": null,
   "brief": "Waves meeting waves. Crests in one colour, troughs in another.",
   "species": [
    [
     24,
     "Ripple Tank",
     "A few stones tapping a pond at slightly different rates. Some tanks have a wall with slits, a row of posts or an island for the waves to bend around."
    ],
    [
     25,
     "Chladni",
     "A square plate humming. The lines are where it stands still, and they redraw as the pitch slides."
    ],
    [
     26,
     "Cassini",
     "A few points in orbit, and the field between them banded by distance. Some push instead of pull, so saddles open up."
    ],
    [
     30,
     "Quasicrystal",
     "Five to twelve sets of straight waves crossing at even angles. An order that never quite repeats."
    ]
   ],
   "touch": 1
  },
  {
   "key": "39",
   "name": "Traces",
   "fam": "Growth",
   "set": "Systems",
   "drop": 1,
   "supply": 32,
   "brief": "Routes on a circuit board in buses, turning only at 45° and never crossing, each ending in a pad.",
   "species": [
    [
     39,
     "Traces",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "45",
   "name": "Murmuration",
   "fam": "Strands",
   "set": "Systems",
   "drop": 1,
   "supply": 64,
   "brief": "A flock where every bird only watches its nearest neighbours. Somehow that is enough.",
   "species": [
    [
     45,
     "Murmuration",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "1008",
   "name": "Fluids",
   "fam": "Strands",
   "set": "Systems",
   "drop": 1,
   "supply": 128,
   "brief": "Bold stripes of dye, stirred by real fluid rules.",
   "species": [
    [
     47,
     "Vortices",
     "Stripes of dye wound up by a handful of whirlpools that also push each other around."
    ],
    [
     471,
     "Convection",
     "Heated from below, cooled from above. The fluid turns over in slow rolls, like a pan of soup or the surface of the sun."
    ],
    [
     472,
     "Shear Layer",
     "Two streams sliding past each other. The edge between them curls up like breaking waves, and the curls pair off and merge."
    ],
    [
     476,
     "Sine Flow",
     "The simplest chaotic stir: a sideways sine, then an up-and-down one, over and over. Blocks of dye become marble in seconds."
    ],
    [
     477,
     "Karman Street",
     "Flow past a post sheds a whirl from one side, then the other. The stripes wind into a chain of curls."
    ]
   ],
   "touch": 1
  },
  {
   "key": "64",
   "name": "Gear Train",
   "fam": "Drafting",
   "set": "Systems",
   "drop": 1,
   "supply": 96,
   "brief": "Meshed gears that actually run. Each wheel turns its neighbour the other way, by the ratio of their teeth.",
   "species": [
    [
     64,
     "Gear Train",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "71",
   "name": "Pursuit",
   "fam": "Tilings",
   "set": "Systems",
   "drop": 1,
   "supply": 32,
   "brief": "A polygon inside a polygon, each turned a little from the last. Neighbouring tiles turn the other way, so the spirals join up.",
   "species": [
    [
     71,
     "Pursuit",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "73",
   "name": "Glyphs",
   "fam": "Signal",
   "set": "Systems",
   "drop": 1,
   "supply": 48,
   "brief": "An alphabet of invented signs. Each new sign is bred from the two beside it, so families spread across the page.",
   "species": [
    [
     73,
     "Glyphs",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "1033",
   "name": "Readouts",
   "fam": "Signal",
   "set": "Systems",
   "drop": 1,
   "supply": 32,
   "brief": "Screens that keep themselves busy.",
   "species": [
    [
     75,
     "Odometer",
     "Rows of counters in different bases. The right-hand wheels spin; the left-hand ones wait patiently for the carry."
    ],
    [
     201,
     "Departures",
     "A split-flap board where every destination is a word from the collection. Every minute a row departs and the flaps riffle."
    ],
    [
     205,
     "Terminal",
     "A text-mode screen in one phosphor: panels, a scrolling log of made-up processes, meters and a blinking cursor."
    ]
   ],
   "touch": 1
  },
  {
   "key": "76",
   "name": "Asemic",
   "fam": "Signal",
   "set": "Systems",
   "drop": 1,
   "supply": 128,
   "brief": "A letter written in a script that doesn’t exist, line by line, and then begun again.",
   "species": [
    [
     76,
     "Asemic",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "78",
   "name": "Spectrogram",
   "fam": "Signal",
   "set": "Systems",
   "drop": 1,
   "supply": 64,
   "brief": "The picture a sound makes, and the sound itself. Time runs across, pitch runs up.",
   "species": [
    [
     78,
     "Spectrogram",
     ""
    ]
   ],
   "touch": 1,
   "music": 1
  },
  {
   "key": "1031",
   "name": "Pattern Type",
   "fam": "Signal",
   "set": "Systems",
   "drop": 1,
   "supply": 64,
   "brief": "Pages of words in text mode, coloured three different ways.",
   "species": [
    [
     80,
     "Grapheme",
     "For some of us, every letter has a colour. A has always been red to me. A word from the collection, each letter in its own hue."
    ],
    [
     403,
     "Word Plasma",
     "A page of the collection’s words, lit by a slow plasma. Letters go dark in the lows and flood with colour at the peaks."
    ],
    [
     406,
     "Xor Type",
     "Two walls of repeated words sliding past each other. Where only one has ink, it shows, so the texts interfere into lattices."
    ]
   ],
   "touch": 1
  },
  {
   "key": "83",
   "name": "Voxel Residue",
   "fam": "Projections",
   "set": "Systems",
   "drop": 1,
   "supply": 256,
   "brief": "A flight down a corridor cut through a lattice of cubes, where a cube only exists if its coordinates leave a small remainder.",
   "species": [
    [
     83,
     "Voxel Residue",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "95",
   "name": "Slit Scan",
   "fam": "Fields",
   "set": "Systems",
   "drop": 1,
   "supply": 512,
   "brief": "Turning prisms filmed one line at a time, each line a moment later than the last, so the spin is recorded as a twist.",
   "species": [
    [
     95,
     "Slit Scan",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "96",
   "name": "Bayer",
   "fam": "Fields",
   "set": "Systems",
   "drop": 1,
   "supply": 512,
   "brief": "Soft gradients forced into a handful of flat inks, the way early screens faked their greys.",
   "species": [
    [
     96,
     "Bayer",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "1053",
   "name": "Sprite Walls",
   "fam": "Sprites",
   "set": "Pixel",
   "drop": 1,
   "supply": 512,
   "brief": "A wall of portraits. Nobody here exists.",
   "species": [
    [
     104,
     "Sitters",
     "Twenty-pixel portraits of people who don’t exist. They look around, they blink, and now and then someone new sits down."
    ]
   ]
  },
  {
   "key": "1020",
   "name": "Dungeons",
   "fam": "Sprites",
   "set": "Pixel",
   "drop": 1,
   "supply": 32,
   "brief": "Dungeons mapped one room at a time, by torchlight.",
   "species": [
    [
     106,
     "Crawl",
     "A fresh dungeon every time, in stone, ice, moss or sandstone. The map is only drawn as far as the torch has reached."
    ],
    [
     307,
     "Fog of War",
     "A dungeon minimap that starts black. The explorer always heads for the nearest unknown edge until the level is clear."
    ]
   ],
   "touch": 1
  },
  {
   "key": "107",
   "name": "Runner",
   "fam": "Sprites",
   "set": "Pixel",
   "drop": 1,
   "supply": 16,
   "brief": "A world that never ends, sliding past in layers, and a small runner who jumps whatever gets in the way.",
   "species": [
    [
     107,
     "Runner",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "1054",
   "name": "Arcade",
   "fam": "Sprites",
   "set": "Pixel",
   "drop": 1,
   "supply": 128,
   "brief": "Arcade games that play themselves, unless you want a turn.",
   "species": [
    [
     108,
     "Chase",
     "A hungry round thing, a mirrored maze, four power pills and some ghosts with a plan."
    ],
    [
     109,
     "Serpent",
     "A snake that plans ahead: it finds a path to the fruit and checks it can still reach its tail before it commits."
    ],
    [
     110,
     "Stack",
     "Falling blocks played by a patient machine that tries every turn and column and keeps the stack tidy."
    ]
   ],
   "touch": 1
  },
  {
   "key": "1023",
   "name": "Hills",
   "fam": "Terrain",
   "set": "Pixel",
   "drop": 1,
   "supply": 256,
   "brief": "Hills behind hills, fading into the distance.",
   "species": [
    [
     111,
     "Parallax",
     "Ranges of mountains, each paler with distance and sliding at its own pace, over a still lake that holds their reflection."
    ],
    [
     213,
     "Fog Bank",
     "Ridge after ridge, with fog drifting through the valleys in a few flat tones."
    ]
   ]
  },
  {
   "key": "113",
   "name": "Grotto",
   "fam": "Terrain",
   "set": "Pixel",
   "drop": 1,
   "supply": 32,
   "brief": "A cave grown from smoothed noise, lit by pulsing crystals, with water dripping into a still pool.",
   "species": [
    [
     113,
     "Grotto",
     ""
    ]
   ]
  },
  {
   "key": "116",
   "name": "Voxel Flight",
   "fam": "Terrain",
   "set": "Pixel",
   "drop": 1,
   "supply": 512,
   "brief": "Low flight over generated land, drawn one column at a time the way early flight games did it.",
   "species": [
    [
     116,
     "Voxel Flight",
     ""
    ]
   ]
  },
  {
   "key": "118",
   "name": "Mode Seven",
   "fam": "Terrain",
   "set": "Pixel",
   "drop": 1,
   "supply": 128,
   "brief": "A flat world tilted into perspective, one row at a time, as old consoles did it. The ground is the collection’s own field.",
   "species": [
    [
     118,
     "Mode Seven",
     ""
    ]
   ]
  },
  {
   "key": "1045",
   "name": "Planets",
   "fam": "Terrain",
   "set": "Pixel",
   "drop": 1,
   "supply": 256,
   "brief": "Whole worlds, turning.",
   "species": [
    [
     119,
     "Planetoid",
     "A small world turning in space. Earth-like with city lights, desert, ocean, ice, lava, gas giant, jungle or a cratered moon."
    ],
    [
     268,
     "Ringed World",
     "A banded giant inside its rings. The rings pass behind and in front, and the planet throws its shadow across them."
    ]
   ],
   "touch": 1
  },
  {
   "key": "122",
   "name": "Tunnel",
   "fam": "Demoscene",
   "set": "Pixel",
   "drop": 1,
   "supply": 256,
   "brief": "Flying down a tube. Every pixel looks up its angle and distance and reads the wall there.",
   "species": [
    [
     122,
     "Tunnel",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "127",
   "name": "Vector Balls",
   "fam": "Demoscene",
   "set": "Pixel",
   "drop": 1,
   "supply": 64,
   "brief": "Shaded balls in three dimensions, flowing from one formation to the next: cube, sphere, ring, helix, star.",
   "species": [
    [
     127,
     "Vector Balls",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "130",
   "name": "Emboss",
   "fam": "Demoscene",
   "set": "Pixel",
   "drop": 1,
   "supply": 64,
   "brief": "A word in relief, lit by a moving lamp, rising out of a plate of gold, steel, ice, jade, copper or amethyst.",
   "species": [
    [
     130,
     "Emboss",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "143",
   "name": "Low Poly",
   "fam": "Raster",
   "set": "Pixel",
   "drop": 1,
   "supply": 512,
   "brief": "A mesh of triangles with drifting corners, each filled flat with the landscape behind it. A sunset, the way early 3D hardware would have drawn it.",
   "species": [
    [
     143,
     "Low Poly",
     ""
    ]
   ]
  },
  {
   "key": "144",
   "name": "Raycaster",
   "fam": "Raster",
   "set": "Pixel",
   "drop": 1,
   "supply": 512,
   "brief": "A walk through a maze drawn the way the first such games did: one ray per column, each wall slice as tall as the ray was short.",
   "species": [
    [
     144,
     "Raycaster",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "146",
   "name": "Road",
   "fam": "Raster",
   "set": "Pixel",
   "drop": 1,
   "supply": 96,
   "brief": "An endless road drawn one strip at a time, the way arcade racers faked depth.",
   "species": [
    [
     146,
     "Road",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "147",
   "name": "Shadowcast",
   "fam": "Raster",
   "set": "Pixel",
   "drop": 1,
   "supply": 512,
   "brief": "Coloured lamps wandering among blocks. Every block throws a hard shadow, and the colours mix where both lamps reach.",
   "species": [
    [
     147,
     "Shadowcast",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "148",
   "name": "Mystify",
   "fam": "Raster",
   "set": "Pixel",
   "drop": 1,
   "supply": 512,
   "brief": "Shapes whose corners bounce off the edges of the screen, trailing their last outlines. After the old screen saver.",
   "species": [
    [
     148,
     "Mystify",
     ""
    ]
   ]
  },
  {
   "key": "150",
   "name": "Flat Shade",
   "fam": "Raster",
   "set": "Pixel",
   "drop": 1,
   "supply": 32,
   "brief": "Solids made of a few dozen triangles, each filled with one flat tone, the way the first polygon games were drawn.",
   "species": [
    [
     150,
     "Flat Shade",
     ""
    ]
   ]
  },
  {
   "key": "153",
   "name": "Crosshatch",
   "fam": "Dither",
   "set": "Pixel",
   "drop": 1,
   "supply": 512,
   "brief": "Hills shaded by hand: one layer of hatching for light shadow, more across it for the deep valleys.",
   "species": [
    [
     153,
     "Crosshatch",
     ""
    ]
   ]
  },
  {
   "key": "1036",
   "name": "Close-up CRT",
   "fam": "Dither",
   "set": "Pixel",
   "drop": 1,
   "supply": 256,
   "brief": "An old TV picture, up close enough to see the phosphor.",
   "species": [
    [
     158,
     "Phosphor",
     "A picture the way an old colour tube shows it: stripes of red, green and blue phosphor, bright parts blooming into their neighbours."
    ],
    [
     277,
     "Subpixels",
     "A tiny screen under a magnifier. Every pixel is three stripes of light, and a few of them are stuck."
    ]
   ]
  },
  {
   "key": "159",
   "name": "Cloud Sea",
   "fam": "Dither",
   "set": "Pixel",
   "drop": 1,
   "supply": 32,
   "brief": "The view from above the weather. A deck of cloud rolling past below, in three flat tones.",
   "species": [
    [
     159,
     "Cloud Sea",
     ""
    ]
   ]
  },
  {
   "key": "160",
   "name": "Riso",
   "fam": "Dither",
   "set": "Pixel",
   "drop": 1,
   "supply": 512,
   "brief": "A two-ink print with the grain of a stencil duplicator, never quite in register, on speckled paper.",
   "species": [
    [
     160,
     "Riso",
     ""
    ]
   ]
  },
  {
   "key": "162",
   "name": "Ball Pit",
   "fam": "Physics",
   "set": "Pixel",
   "drop": 1,
   "supply": 128,
   "brief": "Balls of every size poured into a box. When it is full it tips them out and starts again.",
   "species": [
    [
     162,
     "Ball Pit",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "1067",
   "name": "Rain on Glass",
   "fam": "Physics",
   "set": "Pixel",
   "drop": 1,
   "supply": 128,
   "brief": "Rain on a window at night, the city soft behind it.",
   "species": [
    [
     164,
     "Window",
     "Small drops cling, big ones give way and run, leaving a clear trail through the fog."
    ],
    [
     211,
     "Rain on Glass",
     "Drops gather, swell and run down in crooked paths, each one clearing a streak of sharper light."
    ]
   ],
   "touch": 1
  },
  {
   "key": "168",
   "name": "Formicary",
   "fam": "Physics",
   "set": "Pixel",
   "drop": 1,
   "supply": 128,
   "brief": "Ants leave the nest at random. The ones that find food lay a trail home, and the others follow it.",
   "species": [
    [
     168,
     "Formicary",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "170",
   "name": "Jelly",
   "fam": "Physics",
   "set": "Pixel",
   "drop": 1,
   "supply": 64,
   "brief": "Soft bodies dropped onto shelves. They squash, wobble, slide off and fall again.",
   "species": [
    [
     170,
     "Jelly",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "177",
   "name": "Day & Night",
   "fam": "Life",
   "set": "Pixel",
   "drop": 1,
   "supply": 256,
   "brief": "A rule that treats live and dead cells exactly alike, so islands of each grow, shrink and swap places.",
   "species": [
    [
     177,
     "Day & Night",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "179",
   "name": "Replicator",
   "fam": "Life",
   "set": "Pixel",
   "drop": 1,
   "supply": 64,
   "brief": "A cell is on when an odd number of its neighbours were. Whatever you start with comes back as copies of itself.",
   "species": [
    [
     179,
     "Replicator",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "1019",
   "name": "Logistics",
   "fam": "Machines",
   "set": "Pixel",
   "drop": 1,
   "supply": 256,
   "brief": "Small busy systems seen from above. Everything gets where it is going, eventually.",
   "species": [
    [
     182,
     "Factory",
     "A conveyor loop from above. Parts get painted, stamped, dipped, boxed and dropped in a crate."
    ],
    [
     187,
     "Railyard",
     "A model railway: two loops, a set of points, and trains that change loops when the points flip."
    ],
    [
     188,
     "Elevators",
     "A tower in cross-section. People want other floors; the lifts try their best."
    ],
    [
     189,
     "Warehouse",
     "A robot warehouse. Little robots slide under shelves, carry them to packing, wait their turn and take them home."
    ]
   ],
   "touch": 1
  },
  {
   "key": "183",
   "name": "Learning",
   "fam": "Machines",
   "set": "Pixel",
   "drop": 1,
   "supply": 512,
   "brief": "A tiny neural network, like the ones in Axons, learning a picture live. Its guess sharpens out of fog.",
   "species": [
    [
     183,
     "Learning",
     ""
    ]
   ]
  },
  {
   "key": "184",
   "name": "Core War",
   "fam": "Machines",
   "set": "Pixel",
   "drop": 1,
   "supply": 512,
   "brief": "Small programs fighting inside one memory, bombing each other’s code, until one is left.",
   "species": [
    [
     184,
     "Core War",
     ""
    ]
   ]
  },
  {
   "key": "190",
   "name": "Logic Analyser",
   "fam": "Machines",
   "set": "Pixel",
   "drop": 1,
   "supply": 8,
   "brief": "The probe screen of a small digital circuit: a clock, a counter, a shift register full of noise, all scrolling past.",
   "species": [
    [
     190,
     "Logic Analyser",
     ""
    ]
   ]
  },
  {
   "key": "1032",
   "name": "Letter Grids",
   "fam": "Glyphs",
   "set": "Pixel II",
   "drop": 1,
   "supply": 8,
   "brief": "Word puzzles on paper that solve themselves.",
   "species": [
    [
     202,
     "Word Search",
     "A word search with the collection’s words hidden in it. Found one by one, each ringed in its own colour."
    ],
    [
     209,
     "Crossword",
     "A crossword that fills itself in, letter by letter, with the collection’s words. Then a fresh grid."
    ]
   ]
  },
  {
   "key": "204",
   "name": "Letter Stacks",
   "fam": "Glyphs",
   "set": "Pixel II",
   "drop": 1,
   "supply": 512,
   "brief": "Big letters drift down eight chutes and stack. Fill a row and it melts away.",
   "species": [
    [
     204,
     "Letter Stacks",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "214",
   "name": "Monsoon",
   "fam": "Weather",
   "set": "Pixel II",
   "drop": 1,
   "supply": 8,
   "brief": "Heavy slanting rain over a dark pond. Every drop opens a ring, and the rings cross without minding each other.",
   "species": [
    [
     214,
     "Monsoon",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "215",
   "name": "Mirage",
   "fam": "Weather",
   "set": "Pixel II",
   "drop": 1,
   "supply": 8,
   "brief": "A desert road running to the horizon. The far distance shimmers, and the sky pools on the asphalt as a lake that isn’t there.",
   "species": [
    [
     215,
     "Mirage",
     ""
    ]
   ]
  },
  {
   "key": "216",
   "name": "Tide Table",
   "fam": "Weather",
   "set": "Pixel II",
   "drop": 1,
   "supply": 32,
   "brief": "A month of tides as a bar chart, with the moon’s phase drawn above each day.",
   "species": [
    [
     216,
     "Tide Table",
     ""
    ]
   ]
  },
  {
   "key": "1039",
   "name": "Radar",
   "fam": "Weather",
   "set": "Pixel II",
   "drop": 1,
   "supply": 16,
   "brief": "A sweep goes round. Whatever it touches glows, then fades.",
   "species": [
    [
     217,
     "Storm Radar",
     "A weather radar over a coastline. Rain cells drift and grow, painted fresh in green, yellow and red every sweep."
    ],
    [
     251,
     "Radar",
     "A sweep over a coastline, an archipelago or open sea. Every cell it passes lights up and slowly fades, so the screen is always half-remembered."
    ]
   ],
   "touch": 1
  },
  {
   "key": "222",
   "name": "Boomtown",
   "fam": "Architecture",
   "set": "Pixel II",
   "drop": 1,
   "supply": 32,
   "brief": "A city block by block. Lots fill with buildings that rise floor by floor, and old ones come down to be built again, higher.",
   "species": [
    [
     222,
     "Boomtown",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "230",
   "name": "Colonnade",
   "fam": "Architecture",
   "set": "Pixel II",
   "drop": 1,
   "supply": 64,
   "brief": "A one-point view down an endless arcade. The walk forward never ends.",
   "species": [
    [
     230,
     "Colonnade",
     ""
    ]
   ]
  },
  {
   "key": "232",
   "name": "Reef",
   "fam": "Ecosystems",
   "set": "Pixel II",
   "drop": 1,
   "supply": 64,
   "brief": "Corals growing up from the sea floor, each colony in its own colour, with a slow light swaying through the water.",
   "species": [
    [
     232,
     "Reef",
     ""
    ]
   ]
  },
  {
   "key": "234",
   "name": "Migration",
   "fam": "Ecosystems",
   "set": "Pixel II",
   "drop": 1,
   "supply": 8,
   "brief": "Skeins of birds crossing an evening sky over still water, wings beating in turn down each line.",
   "species": [
    [
     234,
     "Migration",
     ""
    ]
   ]
  },
  {
   "key": "236",
   "name": "Algal Bloom",
   "fam": "Ecosystems",
   "set": "Pixel II",
   "drop": 1,
   "supply": 512,
   "brief": "A plankton bloom in a slow current, stretched into filaments by the swirling water.",
   "species": [
    [
     236,
     "Algal Bloom",
     ""
    ]
   ]
  },
  {
   "key": "242",
   "name": "Glass Ball",
   "fam": "Optics",
   "set": "Pixel II",
   "drop": 1,
   "supply": 16,
   "brief": "Glass balls rolling over a patterned floor, knocking into each other, each one flipping and magnifying what is underneath.",
   "species": [
    [
     242,
     "Glass Ball",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "252",
   "name": "Seismograph",
   "fam": "Instruments",
   "set": "Pixel II",
   "drop": 1,
   "supply": 100,
   "brief": "A drum of graph paper under a few pens. Mostly they tremble. Now and then a quake rolls through.",
   "species": [
    [
     252,
     "Seismograph",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "1062",
   "name": "Sequencers",
   "fam": "Instruments",
   "set": "Pixel II",
   "drop": 1,
   "supply": 1000,
   "brief": "Music machines with lights, and sound when you unmute.",
   "species": [
    [
     254,
     "Piano Roll",
     "A seeded song in one scale scrolls into a keyboard. Each key lights as its note arrives."
    ],
    [
     256,
     "Step Sequencer",
     "Eight voices of glowing pads, four drums and four notes. The playhead walks across and one voice is rewritten every bar."
    ],
    [
     260,
     "Patch Bay",
     "A modular synth wired with sagging cables. Beads of light travel the cables and play a note when they arrive."
    ]
   ],
   "touch": 1,
   "music": 1
  },
  {
   "key": "1044",
   "name": "Cosmos",
   "fam": "Cosmos",
   "set": "Pixel II",
   "drop": 1,
   "supply": 256,
   "brief": "The night sky, mostly dark, sometimes on fire.",
   "species": [
    [
     261,
     "Spiral Galaxy",
     "Thousands of stars on two to four spiral arms. The middle turns faster than the rim, so the arms wind ever so slowly."
    ],
    [
     262,
     "Orrery",
     "A clockwork solar system on a tilt. Inner planets fast, outer ones slow, as Kepler said."
    ],
    [
     263,
     "Eclipse",
     "The moon slides across the sun. The sky dims, the corona flares, the stars come out, a diamond ring flashes, and the day comes back."
    ],
    [
     265,
     "Comet",
     "A comet swings round the sun and grows two tails: a straight blue one blown away from the sun, a curved gold one lagging behind."
    ],
    [
     266,
     "Star Trails",
     "A long exposure. Every star scratches its arc into the plate behind a dark treeline."
    ],
    [
     267,
     "Constellations",
     "Drifting across an invented sky. A pen joins the brightest stars, names the figure, and lets it go."
    ],
    [
     269,
     "Accretion",
     "A black hole’s shadow in a thin ring of light. The far side of the disc is bent up over the top."
    ]
   ]
  },
  {
   "key": "264",
   "name": "Nebula",
   "fam": "Cosmos",
   "set": "Pixel II",
   "drop": 1,
   "supply": 512,
   "brief": "Three clouds of gas, one per colour, drifting past each other behind dark pillars of dust.",
   "species": [
    [
     264,
     "Nebula",
     ""
    ]
   ]
  },
  {
   "key": "270",
   "name": "Moon Phases",
   "fam": "Cosmos",
   "set": "Pixel II",
   "drop": 1,
   "supply": 8,
   "brief": "A calendar of moons, one per night, as the sun swings round month by month.",
   "species": [
    [
     270,
     "Moon Phases",
     ""
    ]
   ]
  },
  {
   "key": "1038",
   "name": "Bad Tape",
   "fam": "Glitch",
   "set": "Pixel II",
   "drop": 1,
   "supply": 512,
   "brief": "One sunset, broken five different ways on its way to the screen.",
   "species": [
    [
     273,
     "Blocks",
     "The picture stored in 8 by 8 cosine blocks, like a JPEG. A slow wave of bad quality rolls across it."
    ],
    [
     274,
     "Horizontal Hold",
     "An old set losing its hold. The picture leans, wraps round, and snaps upright for a moment before slipping again."
    ],
    [
     275,
     "Tracking",
     "A worn tape on play. Colour bleeds, a band of tracking noise crawls up the screen, the counter keeps time."
    ],
    [
     279,
     "Misregistration",
     "The red, green and blue plates each drift on their own loop and only line up now and then."
    ],
    [
     280,
     "Bit Rot",
     "The picture held in failing memory. Bad bits creep along the rows until a clean copy is written back."
    ]
   ]
  },
  {
   "key": "1058",
   "name": "Board Games",
   "fam": "Tabletop",
   "set": "Pixel II",
   "drop": 1,
   "supply": 512,
   "brief": "Board games played out move by move. Take a seat if you like.",
   "species": [
    [
     281,
     "Chess",
     "Two greedy players who take whatever is worth most and otherwise wander. The boards and armies change every game."
    ],
    [
     282,
     "Go",
     "Stones go down one at a time, mostly near the fighting. Groups with no liberties left are lifted off."
    ],
    [
     451,
     "Othello",
     "Othello played to the end by two players who love corners. Whole regions change hands in a ripple."
    ],
    [
     452,
     "Connect Four",
     "Connect Four. Take the win when you see it, block when you must, otherwise play the middle."
    ],
    [
     453,
     "Checkers",
     "Draughts by the book. Captures are compulsory, jumps chain, and a man that reaches the far row is crowned."
    ],
    [
     457,
     "Mill",
     "Nine men’s morris, and its six and twelve men cousins. Three in a row makes a mill."
    ],
    [
     459,
     "Ultimate",
     "Ultimate tic-tac-toe: where you play decides which board your opponent plays next."
    ],
    [
     460,
     "Halma",
     "Four armies of Halma pieces race to the opposite corners, hopping over whoever is in the way."
    ],
    [
     456,
     "Peg Solitaire",
     "Peg solitaire on the English cross, the French board or a triangle. Jump, lift, repeat, until there is nothing left to jump."
    ],
    [
     458,
     "Battleship",
     "A hidden fleet hunted on a ten by ten grid. Misses ripple, hits burn."
    ],
    [
     500,
     "Sudoku",
     "A sudoku that solves itself by backtracking. Wrong guesses flash red and come back off."
    ]
   ],
   "touch": 1
  },
  {
   "key": "284",
   "name": "Solitaire",
   "fam": "Tabletop",
   "set": "Pixel II",
   "drop": 1,
   "supply": 8,
   "brief": "A real game of Klondike, dealt, played and won, and then the old victory cascade. Every deal is solved before it is played.",
   "species": [
    [
     284,
     "Solitaire",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "285",
   "name": "Dice",
   "fam": "Tabletop",
   "set": "Pixel II",
   "drop": 1,
   "supply": 64,
   "brief": "A handful of dice thrown into a felt tray. They tumble, settle, show their total, and get scooped up again.",
   "species": [
    [
     285,
     "Dice",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "1069",
   "name": "Picture Puzzles",
   "fam": "Tabletop",
   "set": "Pixel II",
   "drop": 1,
   "supply": 512,
   "brief": "A picture taken apart and put back together.",
   "species": [
    [
     289,
     "Jigsaw",
     "A pixel picture cut into jigsaw pieces that fly back in one by one."
    ],
    [
     290,
     "Sliding Puzzle",
     "A fifteen puzzle that scrambles itself with a long random walk, then plays the walk backwards."
    ]
   ],
   "touch": 1
  },
  {
   "key": "354",
   "name": "Marble Run",
   "fam": "Toys",
   "set": "Pixel III",
   "drop": 1,
   "supply": 16,
   "brief": "Glass marbles roll down zig-zag rails and ride a little lift back to the top.",
   "species": [
    [
     354,
     "Marble Run",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "1061",
   "name": "Sport",
   "fam": "Sport",
   "set": "Pixel III",
   "drop": 1,
   "supply": 32,
   "brief": "Sport from the best seat in the house.",
   "species": [
    [
     361,
     "Rally",
     "A tennis rally from behind the baseline that actually plays: shots go in, go long or hit the net, and the score keeps up."
    ],
    [
     362,
     "Ten Pin",
     "Down the lane from behind the bowler. Pins scatter, the sweep clears, the scoreboard keeps all ten frames."
    ],
    [
     363,
     "Break",
     "A pool table from above. Shot after shot lined up and played, balls rattling into the pockets."
    ],
    [
     364,
     "Curling",
     "The house end of a curling sheet. Stones glide and curl in while the sweepers scrub ahead of them."
    ],
    [
     365,
     "Lanes",
     "A pool from above with sunlight netting the water. Swimmers tumble-turn at the wall."
    ],
    [
     366,
     "Slalom",
     "Looking down on a skier carving through the gates. Every turn leaves its tracks in the snow."
    ],
    [
     367,
     "Peloton",
     "A road race from the helicopter. The bunch flows round the bends, a breakaway dangles up the road."
    ],
    [
     368,
     "Free Throws",
     "Shot after shot from the free throw line. Swish, rattle in, or clang."
    ],
    [
     369,
     "Eights",
     "Rowing eights racing up a river, every catch leaving a pair of puddles behind."
    ],
    [
     370,
     "Playbook",
     "A coach draws a play on the board, the marks run their routes, and the eraser wipes it clean."
    ]
   ],
   "touch": 1
  },
  {
   "key": "377",
   "name": "Mother Lode",
   "fam": "Mineral",
   "set": "Pixel III",
   "drop": 1,
   "supply": 8,
   "brief": "A cut-away hillside. Miners sink a shaft, follow the veins, and the carts trundle the ore home.",
   "species": [
    [
     377,
     "Mother Lode",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "1055",
   "name": "Desktop",
   "fam": "Desktop",
   "set": "Pixel III",
   "drop": 1,
   "supply": 1000,
   "brief": "An old desktop that still works. Go ahead, click things.",
   "species": [
    [
     381,
     "Windows",
     "A whole desktop that runs. Windows open, stack, slide and close, and the taskbar keeps up."
    ],
    [
     383,
     "Setup",
     "An installer, page by page: licence, folder, components, a long copy with file names flickering, then a restart."
    ],
    [
     384,
     "Explorer",
     "A file manager browsing itself. The folders are named after the collection."
    ],
    [
     385,
     "Lasso",
     "Just the pointer and the icons. It lassos a few and moves them somewhere new, or into the bin."
    ],
    [
     387,
     "Chat",
     "An old messenger. Friends sign on and off with a creak of the door, and the chat scrolls."
    ],
    [
     388,
     "Hung Window",
     "The machine has hung. The error box is dragged around and every position it passes through stays behind."
    ],
    [
     389,
     "Sweeper",
     "Minesweeper that plays itself: opens clearings, reads the numbers, flags what it is sure of and only guesses when it must."
    ],
    [
     382,
     "Paint",
     "A paint program painting by itself, tool by tool: sky, sun, hills, a house, sprayed grass, a scribbled signature."
    ],
    [
     390,
     "Icon Editor",
     "An icon editor at work. A pencil fills a fat-bit grid, often in mirror mode, and finished icons line up below."
    ]
   ],
   "touch": 1
  },
  {
   "key": "386",
   "name": "Corner",
   "fam": "Desktop",
   "set": "Pixel III",
   "drop": 1,
   "supply": 64,
   "brief": "A logo bounces round a dark screen, changing colour at every wall. Every so often it lands exactly in the corner.",
   "species": [
    [
     386,
     "Corner",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "417",
   "name": "Glow Wall",
   "fam": "Lasers",
   "set": "Pixel IV",
   "drop": 1,
   "supply": 64,
   "brief": "A laser writes the collection’s words on a glow-in-the-dark wall, and the wall remembers every line.",
   "species": [
    [
     417,
     "Glow Wall",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "418",
   "name": "Liquid Sky",
   "fam": "Lasers",
   "set": "Pixel IV",
   "drop": 1,
   "supply": 512,
   "brief": "Two laser sheets fanned through drifting haze, seen from below. Slow waves of smoke roll across the ceiling.",
   "species": [
    [
     418,
     "Liquid Sky",
     ""
    ]
   ]
  },
  {
   "key": "436",
   "name": "Maxwell’s Demon",
   "fam": "Particle Life",
   "set": "Pixel IV",
   "drop": 1,
   "supply": 8,
   "brief": "A box of gas and a demon at a tiny gate who only lets the fast ones right and the slow ones left. Every forty seconds it changes its mind.",
   "species": [
    [
     436,
     "Maxwell’s Demon",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "440",
   "name": "Ferrofluid",
   "fam": "Particle Life",
   "set": "Pixel IV",
   "drop": 1,
   "supply": 64,
   "brief": "Magnetic beads in a turning field. They string themselves into chains, break when the field fades, and knit back together.",
   "species": [
    [
     440,
     "Ferrofluid",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "499",
   "name": "Onion",
   "fam": "Algorithms",
   "set": "Pixel IV",
   "drop": 1,
   "supply": 96,
   "brief": "A cloud of points peeled like an onion, one hull at a time, until only the core is left.",
   "species": [
    [
     499,
     "Onion",
     ""
    ]
   ],
   "touch": 1
  },
  {
   "key": "pfp1-001",
   "name": "Sheet Spirits",
   "fam": "Pixel Portraits",
   "set": "Set A",
   "drop": 2,
   "supply": 4000,
   "brief": "Little ghosts in two colours, and the things that haunt with them. Some are so faint only the face is left.",
   "species": [
    [
     1,
     "Sheet Spirits",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 476
  },
  {
   "key": "pfp1-002",
   "name": "Pond Pocket",
   "fam": "Pixel Portraits",
   "set": "Set A",
   "drop": 2,
   "supply": 4000,
   "brief": "A frog on an old pocket screen. Bring it a fly.",
   "species": [
    [
     2,
     "Pond Pocket",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 429
  },
  {
   "key": "pfp1-003",
   "name": "Sea Rogues",
   "fam": "Pixel Portraits",
   "set": "Set A",
   "drop": 2,
   "supply": 4000,
   "brief": "A pirate crew, one portrait at a time. Every so often something comes up from the deep.",
   "species": [
    [
     3,
     "Sea Rogues",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 455
  },
  {
   "key": "pfp1-004",
   "name": "Hedge Wizards",
   "fam": "Pixel Portraits",
   "set": "Set A",
   "drop": 2,
   "supply": 4000,
   "brief": "Village wizards, lit by whatever is on the end of the staff. Tap to cast.",
   "species": [
    [
     4,
     "Hedge Wizards",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 333
  },
  {
   "key": "pfp1-005",
   "name": "Cubelings",
   "fam": "Pixel Portraits",
   "set": "Set B",
   "drop": 2,
   "supply": 4000,
   "brief": "Small cube creatures. Very soft. Hold one down, then let go.",
   "species": [
    [
     5,
     "Cubelings",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 455
  },
  {
   "key": "pfp1-007",
   "name": "Hood Cats",
   "fam": "Pixel Portraits",
   "set": "Set B",
   "drop": 2,
   "supply": 4000,
   "brief": "Cats in hoods. Some hoods are other animals. Some are fruit.",
   "species": [
    [
     7,
     "Hood Cats",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 500
  },
  {
   "key": "pfp1-008",
   "name": "Signal Aliens",
   "fam": "Pixel Portraits",
   "set": "Set B",
   "drop": 2,
   "supply": 4000,
   "brief": "Someone out there is calling. Tap to answer.",
   "species": [
    [
     8,
     "Signal Aliens",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 500
  },
  {
   "key": "pfp1-009",
   "name": "Spore Kin",
   "fam": "Pixel Portraits",
   "set": "Set B",
   "drop": 2,
   "supply": 4000,
   "brief": "Tiny mushroom folk on a very chunky grid. Tap the cap for spores.",
   "species": [
    [
     9,
     "Spore Kin",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 500
  },
  {
   "key": "pfp1-036",
   "name": "Gremlin Works",
   "fam": "Creatures & Monsters",
   "set": "Set C",
   "drop": 2,
   "supply": 4000,
   "brief": "Gremlins with whatever they took apart today. Don't get too close.",
   "species": [
    [
     36,
     "Gremlin Works",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 420
  },
  {
   "key": "pfp1-041",
   "name": "One Line",
   "fam": "Faces & People",
   "set": "Set C",
   "drop": 2,
   "supply": 4000,
   "brief": "A new person in one line, every time. Drop some watercolour on them.",
   "species": [
    [
     41,
     "One Line",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 435
  },
  {
   "key": "pfp1-044",
   "name": "Two Sides",
   "fam": "Faces & People",
   "set": "Set C",
   "drop": 2,
   "supply": 4000,
   "brief": "Every sitter from the front and the side at once.",
   "species": [
    [
     44,
     "Two Sides",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 333
  },
  {
   "key": "pfp1-047",
   "name": "Wobble Folk",
   "fam": "Faces & People",
   "set": "Set C",
   "drop": 2,
   "supply": 4000,
   "brief": "Doodles from the margins of notebooks and napkins, still a little alive.",
   "species": [
    [
     47,
     "Wobble Folk",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 417
  },
  {
   "key": "pfp1-051",
   "name": "Primer",
   "fam": "Minimal & Geometric",
   "set": "Set D",
   "drop": 2,
   "supply": 4000,
   "brief": "Faces made from the first shapes you learn, in primary inks.",
   "species": [
    [
     51,
     "Primer",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 385
  },
  {
   "key": "pfp1-056",
   "name": "One Mark",
   "fam": "Minimal & Geometric",
   "set": "Set D",
   "drop": 2,
   "supply": 4000,
   "brief": "A silhouette, and one mark where the eyes should be. It's watching.",
   "species": [
    [
     56,
     "One Mark",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 400
  },
  {
   "key": "pfp1-057",
   "name": "Glyphs",
   "fam": "Minimal & Geometric",
   "set": "Set D",
   "drop": 2,
   "supply": 4000,
   "brief": "Faces set in type. Every tap is a new expression.",
   "species": [
    [
     57,
     "Glyphs",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 400
  },
  {
   "key": "pfp1-058",
   "name": "Buzz Heads",
   "fam": "Minimal & Geometric",
   "set": "Set D",
   "drop": 2,
   "supply": 4000,
   "brief": "Loud little figures. The buzz around them says how they feel.",
   "species": [
    [
     58,
     "Buzz Heads",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 450
  },
  {
   "key": "pfp1-061",
   "name": "Clay Folk",
   "fam": "Rendered 3D",
   "set": "Set E",
   "drop": 2,
   "supply": 4000,
   "brief": "Plasticine people on a stop-motion set. Swap the mouth and see who they become.",
   "species": [
    [
     61,
     "Clay Folk",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 400
  },
  {
   "key": "pfp1-069",
   "name": "Peg Folk",
   "fam": "Rendered 3D",
   "set": "Set E",
   "drop": 2,
   "supply": 4000,
   "brief": "Wooden peg dolls, turned and painted by hand. The old ones are worn back to the wood.",
   "species": [
    [
     69,
     "Peg Folk",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 400
  },
  {
   "key": "pfp1-082",
   "name": "Skipping Stones",
   "fam": "Things with Faces",
   "set": "Set E",
   "drop": 2,
   "supply": 4000,
   "brief": "Beach pebbles with faces, printed in two inks. Skip one across the page.",
   "species": [
    [
     82,
     "Skipping Stones",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 500
  },
  {
   "key": "pfp1-083",
   "name": "Sill Folk",
   "fam": "Things with Faces",
   "set": "Set E",
   "drop": 2,
   "supply": 4000,
   "brief": "Houseplants with faces on a sunny shelf. Water them and see what happens.",
   "species": [
    [
     83,
     "Sill Folk",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 367
  },
  {
   "key": "pfp1-085",
   "name": "Little Steamers",
   "fam": "Things with Faces",
   "set": "Set F",
   "drop": 2,
   "supply": 4000,
   "brief": "Dumplings in watercolour, fresh from the steamer. Poke one.",
   "species": [
    [
     85,
     "Little Steamers",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 500
  },
  {
   "key": "pfp1-101",
   "name": "Rattle Crew",
   "fam": "Pixel Portraits II",
   "set": "Set F",
   "drop": 2,
   "supply": 4000,
   "brief": "Skeletons in four colours, the way the old screens had them.",
   "species": [
    [
     101,
     "Rattle Crew",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 455
  },
  {
   "key": "pfp1-102",
   "name": "Night Panel",
   "fam": "Pixel Portraits II",
   "set": "Set F",
   "drop": 2,
   "supply": 4000,
   "brief": "A lemur on an old backlit screen, close enough to see the colours split apart. Bring a torch.",
   "species": [
    [
     102,
     "Night Panel",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 455
  },
  {
   "key": "pfp1-103",
   "name": "Rooftop Clan",
   "fam": "Pixel Portraits II",
   "set": "Set F",
   "drop": 2,
   "supply": 4000,
   "brief": "Ninjas, drawn inside the limits of an old home console. Blink and it's a log.",
   "species": [
    [
     103,
     "Rooftop Clan",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 455
  },
  {
   "key": "pfp1-105",
   "name": "Item Shop",
   "fam": "Pixel Portraits II",
   "set": "Set G",
   "drop": 2,
   "supply": 4000,
   "brief": "The shopkeeper from every RPG you ever played. Go ahead, buy something.",
   "species": [
    [
     105,
     "Item Shop",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 455
  },
  {
   "key": "pfp1-107",
   "name": "Ice Bits",
   "fam": "Pixel Portraits II",
   "set": "Set G",
   "drop": 2,
   "supply": 4000,
   "brief": "A snowman in 64 dots, every one placed by hand. Throw a snowball.",
   "species": [
    [
     107,
     "Ice Bits",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 455
  },
  {
   "key": "pfp1-110",
   "name": "Page Parrots",
   "fam": "Pixel Portraits II",
   "set": "Set G",
   "drop": 2,
   "supply": 4000,
   "brief": "Parrots built from teletext. Tap a tune and they'll sing it back.",
   "species": [
    [
     110,
     "Page Parrots",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 455
  },
  {
   "key": "pfp1-201",
   "name": "Clash Beetles",
   "fam": "Pixel Portraits III",
   "set": "Set G",
   "drop": 2,
   "supply": 4000,
   "brief": "Beetles on an old home computer, where the colours fight over every square.",
   "species": [
    [
     201,
     "Clash Beetles",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 370
  },
  {
   "key": "pfp1-204",
   "name": "Flood Fill",
   "fam": "Pixel Portraits III",
   "set": "Set H",
   "drop": 2,
   "supply": 4000,
   "brief": "A duck drawn with a mouse in an old paint program. You have the mouse now.",
   "species": [
    [
     204,
     "Flood Fill",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 370
  },
  {
   "key": "pfp1-205",
   "name": "Soft Steps",
   "fam": "Pixel Portraits III",
   "set": "Set H",
   "drop": 2,
   "supply": 4000,
   "brief": "Narwhals in careful, hand-smoothed pixels. The tusk rings like glass.",
   "species": [
    [
     205,
     "Soft Steps",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 385
  },
  {
   "key": "pfp1-206",
   "name": "Stomp Frames",
   "fam": "Pixel Portraits III",
   "set": "Set H",
   "drop": 2,
   "supply": 4000,
   "brief": "A yeti with exactly two frames of animation. It makes them count.",
   "species": [
    [
     206,
     "Stomp Frames",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 370
  },
  {
   "key": "pfp1-208",
   "name": "Pattern Plates",
   "fam": "Pixel Portraits III",
   "set": "Set H",
   "drop": 2,
   "supply": 4000,
   "brief": "Armadillos in black and white dots, from the first little desktops.",
   "species": [
    [
     208,
     "Pattern Plates",
     ""
    ]
   ],
   "rt": "pfp1",
   "touch": 1,
   "music": 1,
   "lg": 385
  },
  {
   "key": "drop03-001",
   "name": "Roundabout",
   "fam": "Fairground",
   "set": "Fairground",
   "drop": 3,
   "supply": 256,
   "brief": "A carousel going round to an organ waltz. Push it faster if you like.",
   "species": [
    [
     1,
     "Roundabout",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-002",
   "name": "Dusk Wheel",
   "fam": "Fairground",
   "set": "Fairground",
   "drop": 3,
   "supply": 128,
   "brief": "A big wheel at dusk. The bulbs come on as the sun goes down.",
   "species": [
    [
     2,
     "Dusk Wheel",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-003",
   "name": "Flying Chairs",
   "fam": "Fairground",
   "set": "Fairground",
   "drop": 3,
   "supply": 256,
   "brief": "Chairs on chains, swinging out wide. Someone always lets go of a balloon.",
   "species": [
    [
     3,
     "Flying Chairs",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-004",
   "name": "Out and Back",
   "fam": "Fairground",
   "set": "Fairground",
   "drop": 3,
   "supply": 256,
   "brief": "A whole roller coaster from the side. Some trains don't quite make the hill.",
   "species": [
    [
     4,
     "Out and Back",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-005",
   "name": "Dodgems",
   "fam": "Fairground",
   "set": "Fairground",
   "drop": 3,
   "supply": 256,
   "brief": "Dodgem cars bumping each other about. Take the one with the star.",
   "species": [
    [
     5,
     "Dodgems",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-006",
   "name": "Helter Skelter",
   "fam": "Fairground",
   "set": "Fairground",
   "drop": 3,
   "supply": 256,
   "brief": "A helter-skelter and a gang of kids who never get tired of it.",
   "species": [
    [
     6,
     "Helter Skelter",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-007",
   "name": "Ring the Bell",
   "fam": "Fairground",
   "set": "Fairground",
   "drop": 3,
   "supply": 128,
   "brief": "The queue for the high striker at the fair. Not everyone rings the bell.",
   "species": [
    [
     7,
     "Ring the Bell",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-008",
   "name": "Tin Ducks",
   "fam": "Fairground",
   "set": "Fairground",
   "drop": 3,
   "supply": 256,
   "brief": "A shooting gallery of tin ducks on chains. Ten hits rings the bell.",
   "species": [
    [
     8,
     "Tin Ducks",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-010",
   "name": "Teacups",
   "fam": "Fairground",
   "set": "Fairground",
   "drop": 3,
   "supply": 256,
   "brief": "The teacup ride from above. Spin hard enough and the hats come off.",
   "species": [
    [
     10,
     "Teacups",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-020",
   "name": "Roll to Win",
   "fam": "Coin-Op",
   "set": "Coin-Op",
   "drop": 3,
   "supply": 256,
   "brief": "A roll-a-ball race at the arcade. Roll well and your racer gets ahead.",
   "species": [
    [
     20,
     "Roll to Win",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-1001",
   "name": "Coin-Op",
   "fam": "Coin-Op",
   "set": "Coin-Op",
   "drop": 3,
   "supply": 2560,
   "brief": "Coin machines from the arcade and the corner shop. Every one of them plays.",
   "species": [
    [
     11,
     "Soft Catch",
     "A claw machine full of soft toys. Sometimes it even holds on.",
     512
    ],
    [
     12,
     "Overhang",
     "A seaside coin pusher, and the little prizes sweating at the edge.",
     512
    ],
    [
     13,
     "Coil Row",
     "A snack machine glowing on its own at night. Whatever you drop, a visitor eats.",
     512
    ],
    [
     14,
     "Bubble Arch",
     "A jukebox with bubbles in its arch, and a small crowd that will dance to anything.",
     256
    ],
    [
     15,
     "Capsule Crank",
     "A capsule toy machine. Turn the handle and someone new hops out.",
     512
    ],
    [
     16,
     "Four Flashes",
     "A photo booth with the curtain drawn. Only the shoes give anyone away.",
     256
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-021",
   "name": "Drawing Out",
   "fam": "Workshops",
   "set": "Workshops",
   "drop": 3,
   "supply": 512,
   "brief": "A small smith at the anvil. Every blow rings a note, and the cat watches the sparks.",
   "species": [
    [
     21,
     "Drawing Out",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-023",
   "name": "Under the Loupe",
   "fam": "Workshops",
   "set": "Workshops",
   "drop": 3,
   "supply": 256,
   "brief": "An open watch on the clockmaker's bench. Hold the loupe over it and listen.",
   "species": [
    [
     23,
     "Under the Loupe",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-026",
   "name": "Alembic",
   "fam": "Workshops",
   "set": "Workshops",
   "drop": 3,
   "supply": 512,
   "brief": "An alchemist's still at night, one drop at a time. A small familiar keeps it company.",
   "species": [
    [
     26,
     "Alembic",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-035",
   "name": "Chestnut Corner",
   "fam": "Street Food",
   "set": "Street Food",
   "drop": 3,
   "supply": 512,
   "brief": "Chestnuts roasting on a winter street corner. The sparrows get the ones that jump.",
   "species": [
    [
     35,
     "Chestnut Corner",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-037",
   "name": "Syrup Snow",
   "fam": "Street Food",
   "set": "Street Food",
   "drop": 3,
   "supply": 256,
   "brief": "Shaved ice with the syrup soaking through. Mostly for children.",
   "species": [
    [
     37,
     "Syrup Snow",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-038",
   "name": "Kettle Pop",
   "fam": "Street Food",
   "set": "Street Food",
   "drop": 3,
   "supply": 256,
   "brief": "A popcorn cart and its queue. The dog gets one now and then.",
   "species": [
    [
     38,
     "Kettle Pop",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-041",
   "name": "Showroom",
   "fam": "Sprite Stacks",
   "set": "Sprite Stacks",
   "drop": 3,
   "supply": 256,
   "brief": "A vintage car turning on a showroom floor. Go on, honk the horn.",
   "species": [
    [
     41,
     "Showroom",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-042",
   "name": "Basin Tow",
   "fam": "Sprite Stacks",
   "set": "Sprite Stacks",
   "drop": 3,
   "supply": 256,
   "brief": "A little tug towing things round the harbour. The ducks want your bread, and so do the gulls.",
   "species": [
    [
     42,
     "Basin Tow",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-043",
   "name": "Mill Mound",
   "fam": "Sprite Stacks",
   "set": "Sprite Stacks",
   "drop": 3,
   "supply": 512,
   "brief": "A windmill you can walk all the way round. Give the sails a spin.",
   "species": [
    [
     43,
     "Mill Mound",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-044",
   "name": "Cut Cake",
   "fam": "Sprite Stacks",
   "set": "Sprite Stacks",
   "drop": 3,
   "supply": 256,
   "brief": "A tall cake on a stand with a slice already gone. It wobbles when you cut it.",
   "species": [
    [
     44,
     "Cut Cake",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-046",
   "name": "Glass Lake",
   "fam": "Sprite Stacks",
   "set": "Sprite Stacks",
   "drop": 3,
   "supply": 128,
   "brief": "A canoe on a lake so still it is there twice.",
   "species": [
    [
     46,
     "Glass Lake",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-047",
   "name": "Ringing Stones",
   "fam": "Sprite Stacks",
   "set": "Sprite Stacks",
   "drop": 3,
   "supply": 128,
   "brief": "A circle of standing stones. Each one rings when you touch it.",
   "species": [
    [
     47,
     "Ringing Stones",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-048",
   "name": "Strongbox",
   "fam": "Sprite Stacks",
   "set": "Sprite Stacks",
   "drop": 3,
   "supply": 128,
   "brief": "A treasure chest. Open it and everything comes flying out.",
   "species": [
    [
     48,
     "Strongbox",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-050",
   "name": "Furrow Ride",
   "fam": "Sprite Stacks",
   "set": "Sprite Stacks",
   "drop": 3,
   "supply": 512,
   "brief": "A tractor working a field lane by lane, leaving stripes behind it.",
   "species": [
    [
     50,
     "Furrow Ride",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-051",
   "name": "Studded Door",
   "fam": "Lit Relief",
   "set": "Lit Relief",
   "drop": 3,
   "supply": 128,
   "brief": "An old door at night, lit only by your lantern. Someone inside comes to the grille.",
   "species": [
    [
     51,
     "Studded Door",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-052",
   "name": "Lantern Walk",
   "fam": "Lit Relief",
   "set": "Lit Relief",
   "drop": 3,
   "supply": 256,
   "brief": "A kid in a raincoat walking a lantern home through the alleys.",
   "species": [
    [
     52,
     "Lantern Walk",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-055",
   "name": "Gauge Room",
   "fam": "Lit Relief",
   "set": "Lit Relief",
   "drop": 3,
   "supply": 256,
   "brief": "The gauges of a dark engine room, found by torch. The cat sleeps on the warm pipe.",
   "species": [
    [
     55,
     "Gauge Room",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-057",
   "name": "Torchlit Herd",
   "fam": "Lit Relief",
   "set": "Lit Relief",
   "drop": 3,
   "supply": 256,
   "brief": "A cave wall of painted animals. Where the torch falls, they walk.",
   "species": [
    [
     57,
     "Torchlit Herd",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-1002",
   "name": "Lamplight",
   "fam": "Lit Relief",
   "set": "Lit Relief",
   "drop": 3,
   "supply": 1536,
   "brief": "Things close enough to touch, lit by one lamp you move yourself.",
   "species": [
    [
     53,
     "Coin Cabinet",
     "A tray of small coins with animals on them. Something always comes to play with them.",
     512
    ],
    [
     54,
     "Tooled Binding",
     "Old leather bindings under a low lamp. A bookworm lives in this one.",
     512
    ],
    [
     58,
     "Deep Buttoning",
     "Buttoned stools and dog beds under a lamp. The pup gets the springiest one.",
     256
    ],
    [
     60,
     "Tin Ceiling",
     "A pressed-tin ceiling under a swinging lamp. The geckos are here for the midges.",
     256
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-083",
   "name": "Pocket Game",
   "fam": "Pixel Media",
   "set": "Pixel Media",
   "drop": 3,
   "supply": 512,
   "brief": "A cheap pocket game with one game in it. Catch things.",
   "species": [
    [
     83,
     "Pocket Game",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-089",
   "name": "Tile Bank",
   "fam": "Pixel Media",
   "set": "Pixel Media",
   "drop": 3,
   "supply": 256,
   "brief": "A village from an old handheld game, built out of about twenty tiles.",
   "species": [
    [
     89,
     "Tile Bank",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-091",
   "name": "Liftoff",
   "fam": "Outposts",
   "set": "Outposts",
   "drop": 3,
   "supply": 512,
   "brief": "A rocket on the pad, counting down. Then it's gone.",
   "species": [
    [
     91,
     "Liftoff",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-094",
   "name": "Far Rover",
   "fam": "Outposts",
   "set": "Outposts",
   "drop": 3,
   "supply": 256,
   "brief": "A rover alone on another world. The locals come to see what it found.",
   "species": [
    [
     94,
     "Far Rover",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-095",
   "name": "Sonde Night",
   "fam": "Outposts",
   "set": "Outposts",
   "drop": 3,
   "supply": 256,
   "brief": "A weather station in the snow, letting a balloon go.",
   "species": [
    [
     95,
     "Sonde Night",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-096",
   "name": "Deep Station",
   "fam": "Outposts",
   "set": "Outposts",
   "drop": 3,
   "supply": 512,
   "brief": "A station on the seabed and the little sub that visits it.",
   "species": [
    [
     96,
     "Deep Station",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-097",
   "name": "Listening Array",
   "fam": "Outposts",
   "set": "Outposts",
   "drop": 3,
   "supply": 512,
   "brief": "A valley of dishes, all turning to listen to one spot in the sky.",
   "species": [
    [
     97,
     "Listening Array",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-098",
   "name": "Moon Garden",
   "fam": "Outposts",
   "set": "Outposts",
   "drop": 3,
   "supply": 512,
   "brief": "A greenhouse on the moon. Things fall slowly here, the fruit included.",
   "species": [
    [
     98,
     "Moon Garden",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-100",
   "name": "Core Camp",
   "fam": "Outposts",
   "set": "Outposts",
   "drop": 3,
   "supply": 256,
   "brief": "A drilling camp on the ice, and all the years of snow under it.",
   "species": [
    [
     100,
     "Core Camp",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-101",
   "name": "Toy Theatre",
   "fam": "Backstage",
   "set": "Backstage",
   "drop": 3,
   "supply": 256,
   "brief": "A paper theatre on a table, by lamplight. The actors ride on little tin slides.",
   "species": [
    [
     101,
     "Toy Theatre",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-102",
   "name": "String Bridge",
   "fam": "Backstage",
   "set": "Backstage",
   "drop": 3,
   "supply": 128,
   "brief": "Marionettes on their strings, and the puppeteers working them from the bridge above.",
   "species": [
    [
     102,
     "String Bridge",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-103",
   "name": "Shadow Play",
   "fam": "Backstage",
   "set": "Backstage",
   "drop": 3,
   "supply": 256,
   "brief": "A shadow play lit from behind. A little cut-out chases the lamp.",
   "species": [
    [
     103,
     "Shadow Play",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-104",
   "name": "Storm Machine",
   "fam": "Backstage",
   "set": "Backstage",
   "drop": 3,
   "supply": 128,
   "brief": "A stage storm at sea, made of rollers, a cut-out ship and a sheet of thunder.",
   "species": [
    [
     104,
     "Storm Machine",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-105",
   "name": "Scene Change",
   "fam": "Backstage",
   "set": "Backstage",
   "drop": 3,
   "supply": 1000,
   "brief": "A revolving stage. Spin it too hard and the hats fly off.",
   "species": [
    [
     105,
     "Scene Change",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-106",
   "name": "Curtain Call",
   "fam": "Backstage",
   "set": "Backstage",
   "drop": 3,
   "supply": 512,
   "brief": "The curtain call. Throw a bouquet.",
   "species": [
    [
     106,
     "Curtain Call",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-109",
   "name": "From the Gods",
   "fam": "Backstage",
   "set": "Backstage",
   "drop": 3,
   "supply": 256,
   "brief": "The opera, from the cheapest seats. Paper planes optional.",
   "species": [
    [
     109,
     "From the Gods",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-122",
   "name": "Long Reach",
   "fam": "Walkers",
   "set": "Walkers",
   "drop": 3,
   "supply": 512,
   "brief": "A harvester on long spider legs, stalking through a field.",
   "species": [
    [
     122,
     "Long Reach",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-126",
   "name": "Marsh Strider",
   "fam": "Walkers",
   "set": "Walkers",
   "drop": 3,
   "supply": 512,
   "brief": "A little cabin on long stilts, wading through a marsh like a heron.",
   "species": [
    [
     126,
     "Marsh Strider",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-131",
   "name": "Henhouse",
   "fam": "Farmstead",
   "set": "Farmstead",
   "drop": 3,
   "supply": 512,
   "brief": "A hen house at sunrise. The rooster thinks he is in charge.",
   "species": [
    [
     131,
     "Henhouse",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-134",
   "name": "Combine Rounds",
   "fam": "Farmstead",
   "set": "Farmstead",
   "drop": 3,
   "supply": 512,
   "brief": "Harvest day. The combine goes round and the tractor comes to collect.",
   "species": [
    [
     134,
     "Combine Rounds",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-135",
   "name": "Paddy Steps",
   "fam": "Farmstead",
   "set": "Farmstead",
   "drop": 3,
   "supply": 256,
   "brief": "Rice terraces full of sky, and the planters working their way across.",
   "species": [
    [
     135,
     "Paddy Steps",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-136",
   "name": "Windfalls",
   "fam": "Farmstead",
   "set": "Farmstead",
   "drop": 3,
   "supply": 256,
   "brief": "An apple tree at picking time. Shake it and catch what falls.",
   "species": [
    [
     136,
     "Windfalls",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-138",
   "name": "Scarecrow",
   "fam": "Farmstead",
   "set": "Farmstead",
   "drop": 3,
   "supply": 512,
   "brief": "A scarecrow, and the crows who are not fooled at all.",
   "species": [
    [
     138,
     "Scarecrow",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-141",
   "name": "Pigeonholes",
   "fam": "Post Office",
   "set": "Post Office",
   "drop": 3,
   "supply": 512,
   "brief": "A post office sorting frame. Every hole plays a note.",
   "species": [
    [
     141,
     "Pigeonholes",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-142",
   "name": "Capsule Post",
   "fam": "Post Office",
   "set": "Post Office",
   "drop": 3,
   "supply": 256,
   "brief": "Brass tubes delivering the post, and the cat who watches every one arrive.",
   "species": [
    [
     142,
     "Capsule Post",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-146",
   "name": "Perforator",
   "fam": "Post Office",
   "set": "Post Office",
   "drop": 3,
   "supply": 512,
   "brief": "A sheet of new stamps being perforated. The little creatures on them shut their eyes.",
   "species": [
    [
     146,
     "Perforator",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-147",
   "name": "Morning Round",
   "fam": "Post Office",
   "set": "Post Office",
   "drop": 3,
   "supply": 512,
   "brief": "A postie on a bike doing the morning round. Every letterbox wakes someone up.",
   "species": [
    [
     147,
     "Morning Round",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-148",
   "name": "Dead Letters",
   "fam": "Post Office",
   "set": "Post Office",
   "drop": 3,
   "supply": 256,
   "brief": "The office for letters nobody could deliver. The tortoise checks every one.",
   "species": [
    [
     148,
     "Dead Letters",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-151",
   "name": "Potion Counter",
   "fam": "Quest Hall",
   "set": "Quest Hall",
   "drop": 3,
   "supply": 256,
   "brief": "A potion seller's counter. Some of the bottles look back at you.",
   "species": [
    [
     151,
     "Potion Counter",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-156",
   "name": "Storm Tower",
   "fam": "Quest Hall",
   "set": "Quest Hall",
   "drop": 3,
   "supply": 256,
   "brief": "A wizard on a tower in a storm, hoping to get struck.",
   "species": [
    [
     156,
     "Storm Tower",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-157",
   "name": "Slime Pit",
   "fam": "Quest Hall",
   "set": "Quest Hall",
   "drop": 3,
   "supply": 512,
   "brief": "Slime volleyball. First to seven.",
   "species": [
    [
     157,
     "Slime Pit",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-159",
   "name": "Inn Yard",
   "fam": "Quest Hall",
   "set": "Quest Hall",
   "drop": 3,
   "supply": 512,
   "brief": "The yard of an adventurers' inn on a quiet day.",
   "species": [
    [
     159,
     "Inn Yard",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-161",
   "name": "Top Deck",
   "fam": "In Transit",
   "set": "In Transit",
   "drop": 3,
   "supply": 256,
   "brief": "Upstairs at the front of the night bus.",
   "species": [
    [
     161,
     "Top Deck",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-163",
   "name": "Lower Berth",
   "fam": "In Transit",
   "set": "In Transit",
   "drop": 3,
   "supply": 256,
   "brief": "A sleeper compartment on a night train. The country goes by in the dark.",
   "species": [
    [
     163,
     "Lower Berth",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-164",
   "name": "Gull Escort",
   "fam": "In Transit",
   "set": "In Transit",
   "drop": 3,
   "supply": 512,
   "brief": "Gulls hanging alongside a ferry. They know about the chips.",
   "species": [
    [
     164,
     "Gull Escort",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-165",
   "name": "Reclaim",
   "fam": "In Transit",
   "set": "In Transit",
   "drop": 3,
   "supply": 256,
   "brief": "Baggage reclaim. Everyone is waiting for theirs.",
   "species": [
    [
     165,
     "Reclaim",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-168",
   "name": "Under the Clock",
   "fam": "In Transit",
   "set": "In Transit",
   "drop": 3,
   "supply": 64,
   "brief": "A station concourse under a great clock. The pigeons keep the hours too.",
   "species": [
    [
     168,
     "Under the Clock",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-169",
   "name": "Gateline",
   "fam": "In Transit",
   "set": "In Transit",
   "drop": 3,
   "supply": 128,
   "brief": "Ticket gates from above. Everyone picks the shortest queue.",
   "species": [
    [
     169,
     "Gateline",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-174",
   "name": "Sky Pool",
   "fam": "Rooftops",
   "set": "Rooftops",
   "drop": 3,
   "supply": 256,
   "brief": "A swimming pool slung between two towers, with the city under the glass.",
   "species": [
    [
     174,
     "Sky Pool",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-175",
   "name": "Second Feature",
   "fam": "Rooftops",
   "set": "Rooftops",
   "drop": 3,
   "supply": 256,
   "brief": "A rooftop cinema at dusk, from the back row.",
   "species": [
    [
     175,
     "Second Feature",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-176",
   "name": "Wet Tiles",
   "fam": "Rooftops",
   "set": "Rooftops",
   "drop": 3,
   "supply": 512,
   "brief": "Roofs in the rain, and a cat picking its way along the ridge.",
   "species": [
    [
     176,
     "Wet Tiles",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-177",
   "name": "Panel Wash",
   "fam": "Rooftops",
   "set": "Rooftops",
   "drop": 3,
   "supply": 128,
   "brief": "Someone cleaning solar panels on a roof. Every clean one turns into a mirror.",
   "species": [
    [
     177,
     "Panel Wash",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-178",
   "name": "Tin Garden",
   "fam": "Rooftops",
   "set": "Rooftops",
   "drop": 3,
   "supply": 1000,
   "brief": "A rooftop garden grown in tins, buckets and a bathtub.",
   "species": [
    [
     178,
     "Tin Garden",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-179",
   "name": "Paste Up",
   "fam": "Rooftops",
   "set": "Rooftops",
   "drop": 3,
   "supply": 256,
   "brief": "A new poster going up over the old one, high above the street.",
   "species": [
    [
     179,
     "Paste Up",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-180",
   "name": "Skids Down",
   "fam": "Rooftops",
   "set": "Rooftops",
   "drop": 3,
   "supply": 256,
   "brief": "A helicopter coming in to land on a rooftop pad.",
   "species": [
    [
     180,
     "Skids Down",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-191",
   "name": "Geyser Basin",
   "fam": "Wild Places",
   "set": "Wild Places",
   "drop": 3,
   "supply": 512,
   "brief": "A geyser on its own clock, and bison who don't seem to mind.",
   "species": [
    [
     191,
     "Geyser Basin",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-196",
   "name": "Lava Lake",
   "fam": "Wild Places",
   "set": "Wild Places",
   "drop": 3,
   "supply": 1000,
   "brief": "A lake of lava, and the little ember creatures who ride it.",
   "species": [
    [
     196,
     "Lava Lake",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-197",
   "name": "Stone Forest",
   "fam": "Wild Places",
   "set": "Wild Places",
   "drop": 3,
   "supply": 512,
   "brief": "A forest of stone blades, and the sifakas leaping between them.",
   "species": [
    [
     197,
     "Stone Forest",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-199",
   "name": "Caribou Crossing",
   "fam": "Wild Places",
   "set": "Wild Places",
   "drop": 3,
   "supply": 512,
   "brief": "Caribou swimming a tundra river, calves and all.",
   "species": [
    [
     199,
     "Caribou Crossing",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-207",
   "name": "Water Mile",
   "fam": "Wonders",
   "set": "Wonders",
   "drop": 3,
   "supply": 1000,
   "brief": "An aqueduct a mile long, walking off toward the horizon.",
   "species": [
    [
     207,
     "Water Mile",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-208",
   "name": "Spyglass Valley",
   "fam": "Wonders",
   "set": "Wonders",
   "drop": 3,
   "supply": 512,
   "brief": "A lost city in the jungle. Have a look through the spyglass.",
   "species": [
    [
     208,
     "Spyglass Valley",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-209",
   "name": "Spiral Stepwell",
   "fam": "Wonders",
   "set": "Wonders",
   "drop": 3,
   "supply": 512,
   "brief": "A stepwell going down and down. Toss a marigold and see where it lands.",
   "species": [
    [
     209,
     "Spiral Stepwell",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-210",
   "name": "Beacon Line",
   "fam": "Wonders",
   "set": "Wonders",
   "drop": 3,
   "supply": 256,
   "brief": "A chain of lighthouses passing a fire from one to the next.",
   "species": [
    [
     210,
     "Beacon Line",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-213",
   "name": "High Water",
   "fam": "Rivers & Bridges",
   "set": "Rivers & Bridges",
   "drop": 3,
   "supply": 512,
   "brief": "Stepping stones in a river in flood. The ducklings try anyway.",
   "species": [
    [
     213,
     "High Water",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-214",
   "name": "Covered Way",
   "fam": "Rivers & Bridges",
   "set": "Rivers & Bridges",
   "drop": 3,
   "supply": 512,
   "brief": "A covered bridge in the snow, and a kid with a lot of snowballs.",
   "species": [
    [
     214,
     "Covered Way",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-215",
   "name": "Swing Span",
   "fam": "Rivers & Bridges",
   "set": "Rivers & Bridges",
   "drop": 3,
   "supply": 256,
   "brief": "A bridge that swings out of the way when a boat comes.",
   "species": [
    [
     215,
     "Swing Span",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-218",
   "name": "Boat Bridge",
   "fam": "Rivers & Bridges",
   "set": "Rivers & Bridges",
   "drop": 3,
   "supply": 512,
   "brief": "A bridge made of boats. Everyone on it bounces.",
   "species": [
    [
     218,
     "Boat Bridge",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-220",
   "name": "Marsh Boards",
   "fam": "Rivers & Bridges",
   "set": "Rivers & Bridges",
   "drop": 3,
   "supply": 512,
   "brief": "A boardwalk across a reed marsh. Walk too close and the birds go up.",
   "species": [
    [
     220,
     "Marsh Boards",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-221",
   "name": "Hour Parade",
   "fam": "Automata",
   "set": "Automata",
   "drop": 3,
   "supply": 512,
   "brief": "A town clock where little figures come out on the hour.",
   "species": [
    [
     221,
     "Hour Parade",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-224",
   "name": "Picture Clock",
   "fam": "Automata",
   "set": "Automata",
   "drop": 3,
   "supply": 512,
   "brief": "A painting of a harbour where everything moves. The works are round the back.",
   "species": [
    [
     224,
     "Picture Clock",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-225",
   "name": "Cam Band",
   "fam": "Automata",
   "set": "Automata",
   "drop": 3,
   "supply": 256,
   "brief": "A clockwork band on a little stage. Crank it too hard and the hats come off.",
   "species": [
    [
     225,
     "Cam Band",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-227",
   "name": "The Draughtsman",
   "fam": "Automata",
   "set": "Automata",
   "drop": 3,
   "supply": 512,
   "brief": "A brass automaton drawing a picture, one dot at a time.",
   "species": [
    [
     227,
     "The Draughtsman",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-229",
   "name": "Turning Year",
   "fam": "Automata",
   "set": "Automata",
   "drop": 3,
   "supply": 512,
   "brief": "A turntable with four seasons on it, turning a quarter at a time.",
   "species": [
    [
     229,
     "Turning Year",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-242",
   "name": "Oasis",
   "fam": "Caravans",
   "set": "Caravans",
   "drop": 3,
   "supply": 512,
   "brief": "A desert spring, and the camels who come in to drink.",
   "species": [
    [
     242,
     "Oasis",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-244",
   "name": "Ledge Road",
   "fam": "Caravans",
   "set": "Caravans",
   "drop": 3,
   "supply": 256,
   "brief": "Pack mules climbing a road cut into a cliff. One loose stone and they all jump.",
   "species": [
    [
     244,
     "Ledge Road",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-245",
   "name": "Downriver",
   "fam": "Caravans",
   "set": "Caravans",
   "drop": 3,
   "supply": 256,
   "brief": "Barges drifting down a slow river. People live on them.",
   "species": [
    [
     245,
     "Downriver",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-246",
   "name": "Saddle Snow",
   "fam": "Caravans",
   "set": "Caravans",
   "drop": 3,
   "supply": 128,
   "brief": "Shaggy yaks crossing the high snow.",
   "species": [
    [
     246,
     "Saddle Snow",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-248",
   "name": "Spice Gate",
   "fam": "Caravans",
   "set": "Caravans",
   "drop": 3,
   "supply": 256,
   "brief": "Sacks of spice going out through a city gate onto the camels. Anyone in the dust sneezes.",
   "species": [
    [
     248,
     "Spice Gate",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-249",
   "name": "Well Sweep",
   "fam": "Caravans",
   "set": "Caravans",
   "drop": 3,
   "supply": 512,
   "brief": "A well with a long counterweighted beam, and a herd that is thirsty.",
   "species": [
    [
     249,
     "Well Sweep",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-250",
   "name": "Market Arrival",
   "fam": "Caravans",
   "set": "Caravans",
   "drop": 3,
   "supply": 512,
   "brief": "A market square filling up as the caravans come in.",
   "species": [
    [
     250,
     "Market Arrival",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-251",
   "name": "Open Rink",
   "fam": "Winter",
   "set": "Winter",
   "drop": 3,
   "supply": 512,
   "brief": "An outdoor rink. Some skate, some sit down hard.",
   "species": [
    [
     251,
     "Open Rink",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-252",
   "name": "Ice Carver",
   "fam": "Winter",
   "set": "Winter",
   "drop": 3,
   "supply": 512,
   "brief": "Someone carving a figure out of a block of ice.",
   "species": [
    [
     252,
     "Ice Carver",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-253",
   "name": "Through the Ice",
   "fam": "Winter",
   "set": "Winter",
   "drop": 3,
   "supply": 512,
   "brief": "Ice fishing, with the lake cut open underneath.",
   "species": [
    [
     253,
     "Through the Ice",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-254",
   "name": "Sledging Hill",
   "fam": "Winter",
   "set": "Winter",
   "drop": 3,
   "supply": 256,
   "brief": "A sledging hill on a snow day. Build a bump.",
   "species": [
    [
     254,
     "Sledging Hill",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-255",
   "name": "Checkpoint",
   "fam": "Winter",
   "set": "Winter",
   "drop": 3,
   "supply": 256,
   "brief": "Sled dogs resting at a checkpoint. They would like a belly rub.",
   "species": [
    [
     255,
     "Checkpoint",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-256",
   "name": "Ice Line",
   "fam": "Winter",
   "set": "Winter",
   "drop": 3,
   "supply": 256,
   "brief": "A climber going up a frozen waterfall.",
   "species": [
    [
     256,
     "Ice Line",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-257",
   "name": "Snow Forts",
   "fam": "Winter",
   "set": "Winter",
   "drop": 3,
   "supply": 512,
   "brief": "Two snow forts and a snowball fight. First to five hits.",
   "species": [
    [
     257,
     "Snow Forts",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-262",
   "name": "Tilt Table",
   "fam": "Puzzle Boxes",
   "set": "Puzzle Boxes",
   "drop": 3,
   "supply": 512,
   "brief": "A wooden maze with a ball in it. The holes have tenants.",
   "species": [
    [
     262,
     "Tilt Table",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-266",
   "name": "Level Beam",
   "fam": "Puzzle Boxes",
   "set": "Puzzle Boxes",
   "drop": 3,
   "supply": 256,
   "brief": "A balance beam and a row of plump birds. Perch them so it sits level.",
   "species": [
    [
     266,
     "Level Beam",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-267",
   "name": "Ring Vault",
   "fam": "Puzzle Boxes",
   "set": "Puzzle Boxes",
   "drop": 3,
   "supply": 256,
   "brief": "A round vault door. The keeper lives inside.",
   "species": [
    [
     267,
     "Ring Vault",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-269",
   "name": "Bosun's Tangle",
   "fam": "Puzzle Boxes",
   "set": "Puzzle Boxes",
   "drop": 3,
   "supply": 512,
   "brief": "A crew of sea creatures tangled in their own ropes. Walk them apart.",
   "species": [
    [
     269,
     "Bosun's Tangle",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-271",
   "name": "Little Blizzard",
   "fam": "Under Glass",
   "set": "Under Glass",
   "drop": 3,
   "supply": 512,
   "brief": "A snow globe. Give it a shake.",
   "species": [
    [
     271,
     "Little Blizzard",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-274",
   "name": "Wing Dome",
   "fam": "Under Glass",
   "set": "Under Glass",
   "drop": 3,
   "supply": 256,
   "brief": "Butterflies living under a glass bell. Lift it and they get out.",
   "species": [
    [
     274,
     "Wing Dome",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-275",
   "name": "Paperweight",
   "fam": "Under Glass",
   "set": "Under Glass",
   "drop": 3,
   "supply": 512,
   "brief": "A glass paperweight on a page, and a small visitor wandering past.",
   "species": [
    [
     275,
     "Paperweight",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-281",
   "name": "Bone Hall",
   "fam": "Museum Halls",
   "set": "Museum Halls",
   "drop": 3,
   "supply": 512,
   "brief": "Skeletons of creatures that never lived, in a museum hall. Sometimes they get put back wrong.",
   "species": [
    [
     281,
     "Bone Hall",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-285",
   "name": "Meridian",
   "fam": "Museum Halls",
   "set": "Museum Halls",
   "drop": 3,
   "supply": 512,
   "brief": "A globe of a world that doesn't exist. The cat keeps it turning.",
   "species": [
    [
     285,
     "Meridian",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-288",
   "name": "Night Round",
   "fam": "Museum Halls",
   "set": "Museum Halls",
   "drop": 3,
   "supply": 512,
   "brief": "A museum at night. The statues move when the guard isn't looking.",
   "species": [
    [
     288,
     "Night Round",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-289",
   "name": "Pendulum Well",
   "fam": "Museum Halls",
   "set": "Museum Halls",
   "drop": 3,
   "supply": 512,
   "brief": "A long pendulum in a stairwell, knocking over a ring of little dolls.",
   "species": [
    [
     289,
     "Pendulum Well",
     ""
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-1003",
   "name": "Floating Blocks",
   "fam": "Iso Dioramas",
   "set": "Iso Dioramas",
   "drop": 3,
   "supply": 3072,
   "brief": "Little worlds on lumps of floating land, cut away to show the rock underneath.",
   "species": [
    [
     61,
     "Cable Ferry",
     "A chain ferry crossing a river that falls off the edge of the world.",
     512
    ],
    [
     63,
     "High Watch",
     "A fire lookout over a pine forest. Light a tree and see what the ranger does.",
     512
    ],
    [
     64,
     "Steam Baths",
     "Hot pools in the snow. Some days they belong to capybaras.",
     512
    ],
    [
     65,
     "Lock Flight",
     "A canal lock and the narrowboats waiting their turn, each with a pet on the roof.",
     256
    ],
    [
     66,
     "Night Diner",
     "A roadside diner in the desert, open all night. Cars come out of the dark and go back into it.",
     512
    ],
    [
     68,
     "Hut Row",
     "A row of beach huts by the sea. The dog will fetch the ball.",
     256
    ],
    [
     69,
     "Felt Camp",
     "Round felt tents on the steppe, on an ordinary day or a race day.",
     512
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-1004",
   "name": "Sky Isles",
   "fam": "Sky Isles",
   "set": "Sky Isles",
   "drop": 3,
   "supply": 1792,
   "brief": "Life on islands above the clouds. Nobody seems worried about the drop.",
   "species": [
    [
     72,
     "Mooring Mast",
     "Airships coming in to a mast on a floating crag, one at a time.",
     256
    ],
    [
     73,
     "Target Race",
     "Balloons racing to a cross on the ground. Every layer of sky blows a different way.",
     256
    ],
    [
     74,
     "Cloud Angler",
     "Fishing the cloud sea from the edge of an island. The fish are round.",
     512
    ],
    [
     76,
     "Plank Song",
     "A rope bridge between two islands. Every plank plays a note.",
     512
    ],
    [
     77,
     "Windheld",
     "An island that stays up as long as the wind does.",
     256
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-1005",
   "name": "Shopfronts",
   "fam": "Shopfronts",
   "set": "Shopfronts",
   "drop": 3,
   "supply": 2176,
   "brief": "A street of small shops and the people who keep them.",
   "species": [
    [
     111,
     "First Batch",
     "The bakery window before the street wakes up. The sparrows are already waiting.",
     256
    ],
    [
     112,
     "Cut Stems",
     "A florist's front in the noon sun. Pick seven stems and someone comes for the bouquet.",
     512
    ],
    [
     113,
     "Milliner",
     "A hat shop window. On windy days the hats out on the street are the show.",
     256
    ],
    [
     114,
     "Quarter Pound",
     "A sweet shop window and a child with one coin.",
     256
    ],
    [
     115,
     "On Ice",
     "The fishmonger's slab in the early morning. The gulls are patient.",
     256
    ],
    [
     118,
     "Ironmonger",
     "An ironmonger's front, everything hung on hooks. Knock one and they all ring.",
     512
    ],
    [
     120,
     "After Hours",
     "A toy shop after closing. The toys freeze when your torch finds them.",
     128
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop03-1006",
   "name": "Big Top",
   "fam": "Big Top",
   "set": "Big Top",
   "drop": 3,
   "supply": 2560,
   "brief": "One little circus, ten acts. Everyone is round.",
   "species": [
    [
     231,
     "Siteswap",
     "A juggler in the ring, and a dog ready to fetch whatever drops.",
     256
    ],
    [
     232,
     "High Wire",
     "The high wire, seen from the platform. They wobble a lot.",
     256
    ],
    [
     233,
     "Hup",
     "Acrobats building a human pyramid. Lean on it and see.",
     256
    ],
    [
     234,
     "Ring Tracks",
     "A unicycle troupe seen from the rig, drawing in the sawdust as they go.",
     256
    ],
    [
     235,
     "Follow Spot",
     "The circus in the dark. Whatever the spotlight finds comes to life.",
     256
    ],
    [
     236,
     "Shot Across",
     "The human cannonball. Aim for the balloons.",
     256
    ],
    [
     237,
     "Plate Spinner",
     "Plates spinning on tall rods, and one person running between them.",
     256
    ],
    [
     238,
     "Silhouette",
     "A target wheel, but with soft paint balls. The partner still giggles.",
     512
    ],
    [
     239,
     "Rosinback",
     "A rider standing on a cantering horse, going through the hoop.",
     128
    ],
    [
     240,
     "Stilt Parade",
     "Stilt walkers in costume, parading round the ring.",
     128
    ]
   ],
   "rt": "drop03",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-103",
   "name": "Three Bells",
   "fam": "Penny Arcade",
   "set": "Penny Arcade",
   "drop": 4,
   "supply": 2048,
   "brief": "A penny machine at the end of the pier. Some nights it plays itself. Ring all three bells.",
   "species": [
    [
     103,
     "Three Bells",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-101",
   "name": "Snip",
   "fam": "Penny Arcade",
   "set": "Penny Arcade",
   "drop": 4,
   "supply": 2048,
   "brief": "A cut-the-string prize machine. Wait for the glint. Something on the ring is not for sale.",
   "species": [
    [
     101,
     "Snip",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-102",
   "name": "Top Row",
   "fam": "Penny Arcade",
   "set": "Penny Arcade",
   "drop": 4,
   "supply": 2048,
   "brief": "A stacking-lights prize tower. Take the radio, or play on for the telly. Tap to stop each row.",
   "species": [
    [
     102,
     "Top Row",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-105",
   "name": "Roll a Penny",
   "fam": "Penny Arcade",
   "set": "Penny Arcade",
   "drop": 4,
   "supply": 2048,
   "brief": "A roll-a-penny stall at the fair. Roll it clear of the lines. Mind the gulls.",
   "species": [
    [
     105,
     "Roll a Penny",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-062",
   "name": "Hoopla",
   "fam": "Hook a Prize",
   "set": "Hook a Prize",
   "drop": 4,
   "supply": 2048,
   "brief": "A hoopla stall. Your hand wobbles; throw when it settles. Sometimes the hen gets out.",
   "species": [
    [
     62,
     "Hoopla",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-061",
   "name": "Lucky Spin",
   "fam": "Hook a Prize",
   "set": "Hook a Prize",
   "drop": 4,
   "supply": 2048,
   "brief": "A fair prize wheel. Call your wedge, then spin. Some keepers cheat.",
   "species": [
    [
     61,
     "Lucky Spin",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-067",
   "name": "Lucky Pond",
   "fam": "Hook a Prize",
   "set": "Hook a Prize",
   "drop": 4,
   "supply": 2048,
   "brief": "A hook-a-duck pond at the seaside. Hold the rod steady and drop. One of them is not a toy.",
   "species": [
    [
     67,
     "Lucky Pond",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-068",
   "name": "Scratch Haul",
   "fam": "Hook a Prize",
   "set": "Hook a Prize",
   "drop": 4,
   "supply": 2048,
   "brief": "A scratch card on the counter. Most of them lose. Collect the whole key and see what turns up.",
   "species": [
    [
     68,
     "Scratch Haul",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-301",
   "name": "Duck Derby",
   "fam": "Race Day",
   "set": "Race Day",
   "drop": 4,
   "supply": 1024,
   "brief": "A rubber-duck race down a village river, prizes on the trestle. Splash yours home first. Some years a much bigger duck enters.",
   "species": [
    [
     301,
     "Duck Derby",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-308",
   "name": "Snail Ring",
   "fam": "Race Day",
   "set": "Race Day",
   "drop": 4,
   "supply": 1024,
   "brief": "A snail race on a damp cloth, garden prizes round the ring. Draw a line of water and one will follow it. Now and then a tortoise turns up.",
   "species": [
    [
     308,
     "Snail Ring",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-304",
   "name": "Beetle Box",
   "fam": "Race Day",
   "set": "Race Day",
   "drop": 4,
   "supply": 1024,
   "brief": "Beetles rolling beads down their lanes to the burrow. Drop sugar ahead of yours. Some nights the lights are out and one of them glows.",
   "species": [
    [
     304,
     "Beetle Box",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-309",
   "name": "Soapbox Hill",
   "fam": "Race Day",
   "set": "Race Day",
   "drop": 4,
   "supply": 1024,
   "brief": "Soapbox carts down a village hill, prizes pegged on a washing line at the bottom. Three pushes a run, so choose them. Someone once entered a piano.",
   "species": [
    [
     309,
     "Soapbox Hill",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-154",
   "name": "Showdown",
   "fam": "Card Table",
   "set": "Card Table",
   "drop": 4,
   "supply": 1024,
   "brief": "A card table under a lamp, the regulars and a pot of odd stakes. Five-card draw. Watch their sleeves.",
   "species": [
    [
     154,
     "Showdown",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-117",
   "name": "Same Again",
   "fam": "Card Table",
   "set": "Card Table",
   "drop": 4,
   "supply": 1024,
   "brief": "Snap with a made-up deck under the lamp. First to seven takes the game, and the house gets quicker. Mind the joker.",
   "species": [
    [
     117,
     "Same Again",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-158",
   "name": "Milk Caps",
   "fam": "Card Table",
   "set": "Card Table",
   "drop": 4,
   "supply": 1024,
   "brief": "A stack of milk caps in a chalk ring. Wind up and slam it; the face-up ones are yours. Keep an eye on the magpie.",
   "species": [
    [
     158,
     "Milk Caps",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-118",
   "name": "Chatterbox",
   "fam": "Card Table",
   "set": "Card Table",
   "drop": 4,
   "supply": 1024,
   "brief": "A paper fortune-teller on a desk. Pick a colour, pick a number, lift the flap. Some of them bite.",
   "species": [
    [
     118,
     "Chatterbox",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-240",
   "name": "Spin Cycle",
   "fam": "Around the House",
   "set": "Around the House",
   "drop": 4,
   "supply": 1024,
   "brief": "A washing machine mid-wash, with whatever was left in the pockets; now and then something lives in the filter. Open the door and fish them out.",
   "species": [
    [
     240,
     "Spin Cycle",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1
  },
  {
   "key": "drop04-482",
   "name": "Doormat",
   "fam": "Around the House",
   "set": "Around the House",
   "drop": 4,
   "supply": 1024,
   "brief": "The morning's post on the doormat, and sometimes the dog gets there first. Pick a piece up and open it; rattle the letterbox for more.",
   "species": [
    [
     482,
     "Doormat",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-087",
   "name": "Fridge Door",
   "fam": "Around the House",
   "set": "Around the House",
   "drop": 4,
   "supply": 1024,
   "brief": "A fridge door, and everything the family stuck to it. Pull a magnet; sometimes the letters move on their own.",
   "species": [
    [
     87,
     "Fridge Door",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-319",
   "name": "Clear Canister",
   "fam": "Around the House",
   "set": "Around the House",
   "drop": 4,
   "supply": 1024,
   "brief": "A vacuum over a deep old rug; the clear canister shows what it picked up. Mind the sock.",
   "species": [
    [
     319,
     "Clear Canister",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-175",
   "name": "White Water",
   "fam": "Expedition",
   "set": "Expedition",
   "drop": 4,
   "supply": 256,
   "brief": "A raft down a river; grab what floats by. Run it again and the water's faster.",
   "species": [
    [
     175,
     "White Water",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-179",
   "name": "Noon Beam",
   "fam": "Expedition",
   "set": "Expedition",
   "drop": 4,
   "supply": 256,
   "brief": "A buried sun temple. Turn the mirrors to put the beam on the disc, then lift what the altar gives up.",
   "species": [
    [
     179,
     "Noon Beam",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-172",
   "name": "Weightstones",
   "fam": "Expedition",
   "set": "Expedition",
   "drop": 4,
   "supply": 512,
   "brief": "A stone floor in a ruined star college. Push the stones onto the plates, in as few pushes as you can, and the finds fly out onto your cloth.",
   "species": [
    [
     172,
     "Weightstones",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-177",
   "name": "On the Rope",
   "fam": "Expedition",
   "set": "Expedition",
   "drop": 4,
   "supply": 512,
   "brief": "A climber on a rope down the ice. Swing over and bring up what was lost down there.",
   "species": [
    [
     177,
     "On the Rope",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-180",
   "name": "Thin Ice",
   "fam": "Expedition",
   "set": "Expedition",
   "drop": 4,
   "supply": 512,
   "brief": "Frozen water with things lost on it. Skate out and back; mind the thin ice, and fish out what goes through.",
   "species": [
    [
     180,
     "Thin Ice",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-173",
   "name": "Lungful",
   "fam": "Expedition",
   "set": "Expedition",
   "drop": 4,
   "supply": 512,
   "brief": "A free dive in a lagoon. Tap a find and bring it up before your breath runs out; the bubbles help.",
   "species": [
    [
     173,
     "Lungful",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-141",
   "name": "Canal Magnet",
   "fam": "Dredged Up",
   "set": "Dredged Up",
   "drop": 4,
   "supply": 256,
   "brief": "A canal cut open, and a magnet on a rope. Iron sticks; nothing else does. Now and then something down there is still at home. Drop it in.",
   "species": [
    [
     141,
     "Canal Magnet",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-386",
   "name": "Claw",
   "fam": "Dredged Up",
   "set": "Dredged Up",
   "drop": 4,
   "supply": 256,
   "brief": "A small submersible on the sea floor, three thousand metres down. Fly it, send the arm, ping the dark and see what pings back.",
   "species": [
    [
     386,
     "Claw",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-387",
   "name": "Low Water",
   "fam": "Dredged Up",
   "set": "Dredged Up",
   "drop": 4,
   "supply": 512,
   "brief": "A reservoir in a drought, the drowned village showing again. Bring the rain back, or skim a stone. Some villages remember being lived in.",
   "species": [
    [
     387,
     "Low Water",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-264",
   "name": "Mill Race",
   "fam": "Dredged Up",
   "set": "Dredged Up",
   "drop": 4,
   "supply": 512,
   "brief": "A mill wheel, a net of things the pond kept, and a landing stage. Drop the net and let the water do the work. Mind the ducks.",
   "species": [
    [
     264,
     "Mill Race",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-143",
   "name": "Colour",
   "fam": "Dredged Up",
   "set": "Dredged Up",
   "drop": 4,
   "supply": 512,
   "brief": "A pan of creek gravel and two cold hands. Tip it, wash the light stuff out and pick the gold. Then another scoop.",
   "species": [
    [
     143,
     "Colour",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-156",
   "name": "Wish You Were Here",
   "fam": "First Post",
   "set": "First Post",
   "drop": 4,
   "supply": 256,
   "brief": "A box of postcards from towns that aren't on any map. Turn one over, post the ones never sent. One of them hasn't been written yet.",
   "species": [
    [
     156,
     "Wish You Were Here",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-222",
   "name": "Bottle Post",
   "fam": "First Post",
   "set": "First Post",
   "drop": 4,
   "supply": 256,
   "brief": "A bottle washed up with a letter in it. Pull the cork, shake out what the sender put in, read the wish. Sometimes somebody writes back.",
   "species": [
    [
     222,
     "Bottle Post",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-489",
   "name": "Bush Mail",
   "fam": "First Post",
   "set": "First Post",
   "drop": 4,
   "supply": 256,
   "brief": "A floatplane at a jetty with the week's bush mail. Load the handcart and she flies off, and back. Some nights the sky does something.",
   "species": [
    [
     489,
     "Bush Mail",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-484",
   "name": "Wish Letters",
   "fam": "First Post",
   "set": "First Post",
   "drop": 4,
   "supply": 512,
   "brief": "Letters to Father Christmas, the wishes drawn in crayon. Read one and stamp it granted; the present turns up. Not all of them are from children.",
   "species": [
    [
     484,
     "Wish Letters",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-133",
   "name": "Enclosed",
   "fam": "First Post",
   "set": "First Post",
   "drop": 4,
   "supply": 512,
   "brief": "A sealed letter on a desk. Crack the wax, turn over what was folded in, and earn the P.S. Some letters have more to say.",
   "species": [
    [
     133,
     "Enclosed",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-075",
   "name": "Ledger Page",
   "fam": "First Post",
   "set": "First Post",
   "drop": 4,
   "supply": 512,
   "brief": "A merchant's ledger page. Settle the lines. Not every line is honest.",
   "species": [
    [
     75,
     "Ledger Page",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-001",
   "name": "Satchel",
   "fam": "Adventurer's Pack",
   "set": "Adventurer's Pack",
   "drop": 4,
   "supply": 256,
   "brief": "A traveller's things laid out by the satchel. Something small sometimes lives in it. Throw them back in.",
   "species": [
    [
     1,
     "Satchel",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-031",
   "name": "Arms Rack",
   "fam": "Adventurer's Pack",
   "set": "Adventurer's Pack",
   "drop": 4,
   "supply": 256,
   "brief": "A second-hand weapon stall. Haggle every price down, but watch the keeper's face. Some days there's something under the counter.",
   "species": [
    [
     31,
     "Arms Rack",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-066",
   "name": "Roll Table",
   "fam": "Adventurer's Pack",
   "set": "Adventurer's Pack",
   "drop": 4,
   "supply": 256,
   "brief": "A loot table, and dice to read it. Most rows are nothing much. Tick off the whole sheet in as few rolls as you can.",
   "species": [
    [
     66,
     "Roll Table",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-080",
   "name": "Item Spread",
   "fam": "Adventurer's Pack",
   "set": "Adventurer's Pack",
   "drop": 4,
   "supply": 512,
   "brief": "A fortune told with item cards by lamplight. The reader leaves the last card for you.",
   "species": [
    [
     80,
     "Item Spread",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-056",
   "name": "Font",
   "fam": "Adventurer's Pack",
   "set": "Adventurer's Pack",
   "drop": 4,
   "supply": 512,
   "brief": "Something at the bottom of a font. Drops might bless it; a coin landed on it surely will.",
   "species": [
    [
     56,
     "Font",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-033",
   "name": "Pedlar's Tray",
   "fam": "Adventurer's Pack",
   "set": "Adventurer's Pack",
   "drop": 4,
   "supply": 512,
   "brief": "A pedlar's tray. Sell the lot and see what's under the bottom. Mind the magpies.",
   "species": [
    [
     33,
     "Pedlar's Tray",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-165",
   "name": "Attic Tower",
   "fam": "Piled High",
   "set": "Piled High",
   "drop": 4,
   "supply": 256,
   "brief": "A tower of trunks and boxes in an attic. Pull one out, then stack them back up to the chalk line. Some trunks rattle.",
   "species": [
    [
     165,
     "Attic Tower",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-162",
   "name": "Leaf Heap",
   "fam": "Piled High",
   "set": "Piled High",
   "drop": 4,
   "supply": 256,
   "brief": "A heap of autumn leaves with the summer's lost things in it. Kick through it; something in there is still ticking.",
   "species": [
    [
     162,
     "Leaf Heap",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-167",
   "name": "Tumbler",
   "fam": "Piled High",
   "set": "Piled High",
   "drop": 4,
   "supply": 512,
   "brief": "A rock tumbler on a bench. Turn it by hand to polish the stones bright; once in a while one of them is older than anything.",
   "species": [
    [
     167,
     "Tumbler",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-168",
   "name": "Fair Weight",
   "fam": "Piled High",
   "set": "Piled High",
   "drop": 4,
   "supply": 512,
   "brief": "Valuables on a balance. Add weights until the bell rings; it can tell when someone's cheating.",
   "species": [
    [
     168,
     "Fair Weight",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-166",
   "name": "Tangle",
   "fam": "Piled High",
   "set": "Piled High",
   "drop": 4,
   "supply": 512,
   "brief": "A dish of tangled necklaces. Pull slowly to drag the others, quickly to slip free; open the lockets and see what they keep.",
   "species": [
    [
     166,
     "Tangle",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-341",
   "name": "Live Magnet",
   "fam": "Scrap and Springs",
   "set": "Scrap and Springs",
   "drop": 4,
   "supply": 256,
   "brief": "A scrapyard magnet with today's iron stuck to it. Something in there is still ticking. Tap to cut the power.",
   "species": [
    [
     341,
     "Live Magnet",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-343",
   "name": "Crusher",
   "fam": "Scrap and Springs",
   "set": "Scrap and Springs",
   "drop": 4,
   "supply": 256,
   "brief": "A car in the crusher with somebody's odds and ends still in it. Save what you can, and check nobody's aboard. Tap the press.",
   "species": [
    [
     343,
     "Crusher",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-348",
   "name": "Scavenger",
   "fam": "Scrap and Springs",
   "set": "Scrap and Springs",
   "drop": 4,
   "supply": 512,
   "brief": "A small robot picking through a scrap heap. Sometimes it brings the little one. Tap a glint to send it.",
   "species": [
    [
     348,
     "Scavenger",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-263",
   "name": "Snap Traps",
   "fam": "Scrap and Springs",
   "set": "Scrap and Springs",
   "drop": 4,
   "supply": 512,
   "brief": "A tray of set spring traps, each holding a ball. Three balls a round. Sometimes there's an audience.",
   "species": [
    [
     263,
     "Snap Traps",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-265",
   "name": "Long Throw",
   "fam": "Scrap and Springs",
   "set": "Scrap and Springs",
   "drop": 4,
   "supply": 512,
   "brief": "A toy trebuchet throwing a castle's odds and ends into a hay cart. Mind the wind. Some of it would rather fly.",
   "species": [
    [
     265,
     "Long Throw",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-299",
   "name": "Drone Show",
   "fam": "Night Sky",
   "set": "Night Sky",
   "drop": 4,
   "supply": 128,
   "brief": "A drone show over a town by the water, one figure after another. Something else is watching too. Tap the sky for the next one.",
   "species": [
    [
     299,
     "Drone Show",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-291",
   "name": "Planisphere",
   "fam": "Night Sky",
   "set": "Night Sky",
   "drop": 4,
   "supply": 128,
   "brief": "A star wheel. Every figure on it is a thing: a kettle, a ladder, a boot. Turn it to find them all. There may be one more.",
   "species": [
    [
     291,
     "Planisphere",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-292",
   "name": "Cloud Spotting",
   "fam": "Night Sky",
   "set": "Night Sky",
   "drop": 4,
   "supply": 128,
   "brief": "Lying out at night, watching clouds that are plainly things. A teapot. A boot. Sometimes us. Tap one to call it out.",
   "species": [
    [
     292,
     "Cloud Spotting",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-295",
   "name": "Lights Out",
   "fam": "Night Sky",
   "set": "Night Sky",
   "drop": 4,
   "supply": 256,
   "brief": "A small town at night and the sky its lights hide. Switch them off and the stars come through. Sometimes something else does too.",
   "species": [
    [
     295,
     "Lights Out",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-336",
   "name": "Tractor Beam",
   "fam": "Night Sky",
   "set": "Night Sky",
   "drop": 4,
   "supply": 256,
   "brief": "A saucer over a farm at night, taking things up one at a time. Somebody up there is enjoying it. Hold to beam.",
   "species": [
    [
     336,
     "Tractor Beam",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-314",
   "name": "Glow Stones",
   "fam": "Night Sky",
   "set": "Night Sky",
   "drop": 4,
   "supply": 256,
   "brief": "An old stone wall at night and a UV lamp. Some stones are hiding a glow. Something in the grass has its own. Move the lamp to look.",
   "species": [
    [
     314,
     "Glow Stones",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-091",
   "name": "Relic",
   "fam": "On a Plinth",
   "set": "On a Plinth",
   "drop": 4,
   "supply": 128,
   "brief": "One old thing, alone in the dark with a lantern. Something small lives with some of them. Carry the lantern.",
   "species": [
    [
     91,
     "Relic",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-099",
   "name": "Last Coin",
   "fam": "On a Plinth",
   "set": "On a Plinth",
   "drop": 4,
   "supply": 128,
   "brief": "The last coin, spun on the table. Call it, then slap it down. Some nights a magpie is watching.",
   "species": [
    [
     99,
     "Last Coin",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-100",
   "name": "Ninety-Nine",
   "fam": "On a Plinth",
   "set": "On a Plinth",
   "drop": 4,
   "supply": 128,
   "brief": "One kind of thing, stacked, and how many. One lamp. Build it up to the line.",
   "species": [
    [
     100,
     "Ninety-Nine",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-095",
   "name": "Hidden Tune",
   "fam": "On a Plinth",
   "set": "On a Plinth",
   "drop": 4,
   "supply": 256,
   "brief": "A shadow on a lit blind. Guess what it is, then play it. Sometimes something small sings along.",
   "species": [
    [
     95,
     "Hidden Tune",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-098",
   "name": "Speck",
   "fam": "On a Plinth",
   "set": "On a Plinth",
   "drop": 4,
   "supply": 256,
   "brief": "Something small, lost on a very big field. Have a look round. Now and then a robin is looking too.",
   "species": [
    [
     98,
     "Speck",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-151",
   "name": "Booster",
   "fam": "Spilled Loot",
   "set": "Spilled Loot",
   "drop": 4,
   "supply": 128,
   "brief": "A Pyxlings booster, ripped open on the table. Some of them don't stay on their cards. Rip another.",
   "species": [
    [
     151,
     "Booster",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-092",
   "name": "Plus One",
   "fam": "Spilled Loot",
   "set": "Spilled Loot",
   "drop": 4,
   "supply": 128,
   "brief": "A +1 to something, with nothing attached. Some are shy. Tap it.",
   "species": [
    [
     92,
     "Plus One",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-096",
   "name": "Name Card",
   "fam": "Spilled Loot",
   "set": "Spilled Loot",
   "drop": 4,
   "supply": 128,
   "brief": "A calling card for something you never see. Some are written in lemon. Bring the lamp closer.",
   "species": [
    [
     96,
     "Name Card",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-019",
   "name": "Fortune",
   "fam": "Spilled Loot",
   "set": "Spilled Loot",
   "drop": 4,
   "supply": 256,
   "brief": "A fortune teller's booth, the pouch tipped out across the velvet. Sometimes something climbs out. Turn the cards.",
   "species": [
    [
     19,
     "Fortune",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-243",
   "name": "Bopped",
   "fam": "Spilled Loot",
   "set": "Spilled Loot",
   "drop": 4,
   "supply": 256,
   "brief": "A glade bully, bopped, with everything it swallowed lying round it. Bag the lot.",
   "species": [
    [
     243,
     "Bopped",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-094",
   "name": "Plinth",
   "fam": "Plinth",
   "set": "Plinth",
   "drop": 4,
   "supply": 64,
   "brief": "A treasure on a plinth, turning slowly under one lamp. Something lives behind the skirting. Give it a spin.",
   "species": [
    [
     94,
     "Plinth",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-071",
   "name": "Foil Card",
   "fam": "Foil Card",
   "set": "Foil Card",
   "drop": 4,
   "supply": 64,
   "brief": "One trading card, on show in its own room. Now and then the picture moves. Look closer.",
   "species": [
    [
     71,
     "Foil Card",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-191",
   "name": "Loupe",
   "fam": "Curiosities",
   "set": "Curiosities",
   "drop": 4,
   "supply": 128,
   "brief": "A small old piece of jewellery under the jeweller's loupe. Now and then a magpie wants it back. Hold the glass still.",
   "species": [
    [
     191,
     "Loupe",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-189",
   "name": "Beetle Case",
   "fam": "Curiosities",
   "set": "Curiosities",
   "drop": 4,
   "supply": 128,
   "brief": "Pinned beetles in a collector's case, a slip under each. One is only sleeping, and some cases still glow. Tap the glass.",
   "species": [
    [
     189,
     "Beetle Case",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-186",
   "name": "Last Camp",
   "fam": "Curiosities",
   "set": "Curiosities",
   "drop": 4,
   "supply": 128,
   "brief": "What came back from an expedition, under museum glass. Sometimes there is still a light on in the tent. Knock on the glass.",
   "species": [
    [
     186,
     "Last Camp",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-197",
   "name": "Ring Box",
   "fam": "Curiosities",
   "set": "Curiosities",
   "drop": 4,
   "supply": 256,
   "brief": "One ring in an open box on a table. A few of them only ever want to go home. Spin it.",
   "species": [
    [
     197,
     "Ring Box",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-192",
   "name": "Pendant",
   "fam": "Curiosities",
   "set": "Curiosities",
   "drop": 4,
   "supply": 256,
   "brief": "A small token on a thread, turning. Some stones have a hole you can see somewhere else through. Swing it over the top.",
   "species": [
    [
     192,
     "Pendant",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop04-052",
   "name": "Settings",
   "fam": "Curiosities",
   "set": "Curiosities",
   "drop": 4,
   "supply": 256,
   "brief": "A socketed piece on the jeweller's bench and the stones to set in it. One socket is sometimes hungry. Set them true.",
   "species": [
    [
     52,
     "Settings",
     ""
    ]
   ],
   "rt": "drop04",
   "touch": 1,
   "music": 1
  },
  {
   "key": "game:pyx",
   "game": "pyx",
   "species": []
  },
  {
   "key": "game:pyxlings",
   "game": "pyxlings",
   "species": []
  },
  {
   "key": "h5-342",
   "name": "Sky Lanterns",
   "fam": "Last Light",
   "set": "Last Light",
   "brief": "Paper lanterns lift off a dark shore one after another and drift up into a banded night sky, swaying, shrinking with distance to single glowing cells, and doubled in the water below. Click to let one go.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     342,
     "Sky Lanterns",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "h5-339",
   "name": "Golden Heads",
   "fam": "Backyard Callers",
   "set": "Backyard Callers",
   "brief": "A row of sunflowers over one day, big heads of petals round a seed-spiral centre, broad leaves on tall stems, a field of smaller ones behind. The heads follow the sun across the sky, foreshortening as they turn. Move the pointer and you are the sun.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     339,
     "Golden Heads",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "h5-312",
   "name": "Morning Coffee",
   "fam": "High Street",
   "set": "High Street",
   "brief": "A cup of coffee seen from the side or from above, drawn big in flat tones: mugs, tea cups, espresso cups and glasses of latte, patterned or plain, with spoon, sugar and a biscuit. Steam curls up in pixels, and a click stirs it.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     312,
     "Morning Coffee",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "h5-355",
   "name": "Puzzle Cube",
   "fam": "Rainy Day",
   "set": "Rainy Day",
   "brief": "A six-colour cube turns its layers, one quarter turn at a time, until it is thoroughly scrambled, then plays every move backwards until it is whole again, while it slowly revolves.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     355,
     "Puzzle Cube",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "h5-227",
   "name": "Suspension",
   "fam": "Architecture",
   "set": "Daily Issue",
   "brief": "A suspension bridge strung across a bay at dusk: the main cable sags between two towers, hangers drop to the deck, and the whole span shivers in the water beneath.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     227,
     "Suspension",
     ""
    ]
   ],
   "retired": true
  },
  {
   "key": "h5-102",
   "name": "Fleet",
   "fam": "Countdown",
   "set": "Countdown",
   "brief": "Ships drawn by the dice: tapered hulls, swept wings, fins and canopies, each shaded from one palette and lit from above, crossing three depths of stars. A convoy, a patrol turning at the edges, or two squadrons trading fire.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     102,
     "Fleet",
     ""
    ]
   ],
   "lg": 400
  },
  {
   "key": "h5-120",
   "name": "Aurora",
   "fam": "Terrain",
   "set": "Daily Issue",
   "brief": "Curtains of light over snowy peaks: each column of sky glows by a slowly folding noise, from the hem to a different crown, with the stars showing through and the curtains mirrored in a lake or falling on a frozen plain.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     120,
     "Aurora",
     ""
    ]
   ],
   "retired": true
  },
  {
   "key": "h5-258",
   "name": "Tape Deck",
   "fam": "Instruments",
   "set": "Daily Issue",
   "brief": "A cassette seen through its window: the tape winds from one hub to the other, the reels changing size and speed as it goes, and auto-reverses at the end of the side.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     258,
     "Tape Deck",
     ""
    ]
   ],
   "retired": true
  },
  {
   "key": "h5-302",
   "name": "Treasure Map",
   "fam": "Voyages",
   "set": "Voyages",
   "brief": "A treasure map in chunky pixels: one to three islands in flat sand and jungle with mountains, palms and a skull rock, inked coastlines and wave marks on a scorched parchment border, a compass rose and a sea serpent or a ship. A dotted red route walks from the boat to the X. Click the island to move the X.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     302,
     "Treasure Map",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "h5-145",
   "name": "Synthwave",
   "fam": "Raster",
   "set": "Daily Issue",
   "brief": "A striped sun setting behind wireframe mountains, and a glowing grid floor rushing toward you, every line of it laid down cell by cell.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     145,
     "Synthwave",
     ""
    ]
   ],
   "retired": true
  },
  {
   "key": "h5-243",
   "name": "Prism",
   "fam": "Optics",
   "set": "Daily Issue",
   "brief": "A thin white beam enters a slowly turning glass prism and leaves it fanned out into a spectrum, the fan sweeping across the wall as the prism turns. Prism size, the wall, the number of bands and a second prism that folds the colours back to white change with every variation; move the pointer to aim the beam.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     243,
     "Prism",
     ""
    ]
   ],
   "touch": 1,
   "retired": true
  },
  {
   "key": "h5-169",
   "name": "Fireworks",
   "fam": "Party",
   "set": "Party",
   "brief": "Rockets climb from behind the rooftops and burst into sparks that fall under gravity and drag: rings, peonies, willows and double shells, each a colour of its own.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     169,
     "Fireworks",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "cs-702",
   "name": "Maquettes",
   "fam": "Maquettes",
   "set": "Maquettes",
   "drop": 0,
   "supply": null,
   "brief": "Unit cubes in the corner of a room, seen down its diagonal: each Maquette builds a thing of its own kind, a cube at a time, lit and moving. Tap to knock cubes out; hold to open a spring.",
   "species": [
    [
     702,
     "Corner Stack",
     ""
    ]
   ],
   "rt": "drop70",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-027",
   "name": "Snowy Street",
   "fam": "After Dark",
   "set": "After Dark",
   "drop": 6,
   "supply": 256,
   "brief": "A small town street at night during the first snow of the year, and the snow builds up on roofs, rails, branches, bikes and parked cars. The road goes from wet to slushy to white. The town and how deep it's got change every mint. Drag to blow the snow around, hold to make it snow harder, or tap a branch, gutter, rail or the lamp to knock its snow off.",
   "species": [
    [
     27,
     "Snowy Street",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-084",
   "name": "Northern Ferry",
   "fam": "After Dark",
   "set": "After Dark",
   "drop": 6,
   "supply": 512,
   "brief": "The stern of a small ferry crossing northern water, with a real V-shaped wake. The water (a fjord, a strait, a lake or open sea) and the sky (the Milky Way, moonrise, snow or fog) change every mint. Drag across the sea to raise the swell and roll the ferry, tap to blow the horn and hear it echo, or hold to bring in snow or thick fog.",
   "species": [
    [
     84,
     "Northern Ferry",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-186",
   "name": "Night Platform",
   "fam": "After Dark",
   "set": "After Dark",
   "drop": 6,
   "supply": 512,
   "brief": "An empty station platform late at night, shot low along the edge, sometimes underground and sometimes out in snowy woods. The air moves first, the rails sing, then a train roars in, opens onto an empty carriage and leaves, though some run straight through. The region and the station change every mint. Tap to call the train, drag to lean along the edge, or hold to slow time.",
   "species": [
    [
     186,
     "Night Platform",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-189",
   "name": "Traffic Lights",
   "fam": "After Dark",
   "set": "After Dark",
   "drop": 6,
   "supply": 512,
   "brief": "A city where the traffic actually works: cars queue at the lights, windows light up one by one and a train crosses. Every mint is a different city plan, like a grid, a river with bridges or a cluster of towers. Tap a junction to flip its lights or tap a road to stall a car and watch the jam back up, or hold to run the night through to dawn.",
   "species": [
    [
     189,
     "Traffic Lights",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-209",
   "name": "Night Pool",
   "fam": "After Dark",
   "set": "After Dark",
   "drop": 6,
   "supply": 2048,
   "brief": "A little walled pool at night shot with a long lens, where real waves bend the light from the underwater lamps into a moving net on the walls. The lamps, the basin, the tree and the wind change every mint. Tap to drop a stone and watch the net break up, or drag to stir the water.",
   "species": [
    [
     209,
     "Night Pool",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-221",
   "name": "Car Wash",
   "fam": "After Dark",
   "set": "After Dark",
   "drop": 6,
   "supply": 2048,
   "brief": "The view from the driver's seat at night as an automatic car wash passes over the windscreen, from thick foam to the brushes, the rinse and the dryers. The foam colour, the bay lights, the car, the brushes and which part of the wash you start on change every mint. Drag to swing the wipers through the foam and leave a pile where you stop, then let go and they park.",
   "species": [
    [
     221,
     "Car Wash",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-572",
   "name": "Gondolas",
   "fam": "After Dark",
   "set": "After Dark",
   "drop": 6,
   "supply": 1024,
   "brief": "The stone waterfront in Venice, mostly at a foggy winter dawn, with gondolas rocking between striped poles and a church across the water as a pale shape in the fog. The hour and weather, the fog and the gondolas change every mint. Press a gondola to rock it and knock its neighbour, tap the water for a ring, drag to drift the fog, or hold to let the light come and the fog thin out.",
   "species": [
    [
     572,
     "Gondolas",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-616",
   "name": "Container Port",
   "fam": "After Dark",
   "set": "After Dark",
   "drop": 6,
   "supply": 1024,
   "brief": "The wet concrete of a container terminal at night, with stacks of faded boxes disappearing into lamp-lit fog under a line of ship cranes, and the black wall of a docked ship on one side. Where you stand, the fog, the lamps, the stacks, the rain, the ship, the cranes and how wet the ground is change every mint. No controls, just look.",
   "species": [
    [
     616,
     "Container Port",
     ""
    ]
   ],
   "rt": "drop06"
  },
  {
   "key": "drop06-618",
   "name": "Oil Rig",
   "fam": "After Dark",
   "set": "After Dark",
   "drop": 6,
   "supply": 512,
   "brief": "Low on a boat in a long swell beside an oil platform in the rain, with hundreds of work lights shining in broken columns on the black water and the flare lighting up the cloud overhead. The rain, the flare, the swell and where the boat sits change every mint, and a few are at last light with the rig black against the sky. No controls, just look.",
   "species": [
    [
     618,
     "Oil Rig",
     ""
    ]
   ],
   "rt": "drop06"
  },
  {
   "key": "drop06-029",
   "name": "Model Railway",
   "fam": "Lamplit Rooms",
   "set": "Lamplit Rooms",
   "drop": 6,
   "supply": 256,
   "brief": "A model railway on a board in a dim room, running a real track plan with points, signals and a station. When the room lights go down, the street lamps, windows and headlights come on. The era and the track plan change every mint. Tap the points or a signal to switch them, tap a train for its whistle, drag to set the speed, or hold to work the room lights.",
   "species": [
    [
     29,
     "Model Railway",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-037",
   "name": "Shadow Lantern",
   "fam": "Lamplit Rooms",
   "set": "Lamplit Rooms",
   "drop": 6,
   "supply": 512,
   "brief": "A kid's bedroom at night where a shadow lantern turns round a flame and throws its cut-out shapes on the walls, stretching and blurring the way real shadows do. Where the lantern sits and the drums change every mint. Drag to spin the drum faster, slower or backwards, tap the lantern to swap the drum, hold to dim the flame, or tap a shadow on the wall to catch it.",
   "species": [
    [
     37,
     "Shadow Lantern",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-056",
   "name": "Kettle",
   "fam": "Lamplit Rooms",
   "set": "Lamplit Rooms",
   "drop": 6,
   "supply": 512,
   "brief": "An old stove by a frosty window in winter, with a kettle on the hob and a cup on the counter. The kettle sings and rolls. The time changes every mint. Drag the dial up or hold on the flame for heat, tap the lid to let steam out, drag kettle to cup to pour, tap the cup to drink it, or rub the window to wipe it.",
   "species": [
    [
     56,
     "Kettle",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-085",
   "name": "Blob Lamp",
   "fam": "Lamplit Rooms",
   "set": "Lamplit Rooms",
   "drop": 6,
   "supply": 512,
   "brief": "A lava lamp on a bedside table at night where the wax heats at the bottom, rises in blobs that stretch and pinch off, cools at the top and sinks again. The colours and the size of the blobs change every mint. Tap to flip the switch and watch it warm up from a cold lump, drag sideways to tip it so the blobs slosh, or hold to turn up the heat.",
   "species": [
    [
     85,
     "Blob Lamp",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-254",
   "name": "Attic Beam",
   "fam": "Lamplit Rooms",
   "set": "Lamplit Rooms",
   "drop": 6,
   "supply": 256,
   "brief": "A dark attic with a shaft of light through a gap in the roof, and thousands of dust specks drifting on real air currents that only show where they cross it. The gap, the light and what's stored up there change every mint. Drag to shake out a cloth full of dust, harder for a storm, or tap for a puff.",
   "species": [
    [
     254,
     "Attic Beam",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-072",
   "name": "Tea Bowl",
   "fam": "Window Light",
   "set": "Window Light",
   "drop": 6,
   "supply": 256,
   "brief": "A handmade bowl of a hot drink on a tray by a window. The surface turns over in slow cells you can see in the window's reflection, and as it cools the swirling slows. The drink and the glaze change every mint. Drag across to blow on it, tap to drop in a leaf, flower or tea stem, or hold to pour more hot water.",
   "species": [
    [
     72,
     "Tea Bowl",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-079",
   "name": "Spinning Tops",
   "fam": "Window Light",
   "set": "Window Light",
   "drop": 6,
   "supply": 512,
   "brief": "Real spinning tops on polished boards in window light, each one circling, nodding, standing still upright, wobbling out and rattling to rest like the real thing. The tops (wood, brass, ceramic, glass or tippe tops), the surface, the light, how many and the view change every mint. Flick a quick curl to spin a new one (faster flick, faster spin), tap one to nudge it, or hold to blow on them gently.",
   "species": [
    [
     79,
     "Spinning Tops",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-080",
   "name": "Frost Window",
   "fam": "Window Light",
   "set": "Window Light",
   "drop": 6,
   "supply": 256,
   "brief": "A close look through an old window on a freezing morning, with frost ferns growing across the glass. Needles reach out from the frame and branch off at ice's own angles. The frost changes every mint. Hold to breathe on the glass and clear a patch, drag a finger to melt a line or a shape, or tap to plant a speck that new frost grows from.",
   "species": [
    [
     80,
     "Frost Window",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-140",
   "name": "Water Bottle",
   "fam": "Window Light",
   "set": "Window Light",
   "drop": 6,
   "supply": 1024,
   "brief": "A thin plastic bottle of water, capped and full to the neck, under one lamp. Squeeze it and the wall dents and snaps into creases that stay, the water climbs the neck and bubbles float up. How worn and wet it is changes every mint. Hold to squeeze (a long hold crushes it), tap for a quick squeeze, or drag up or down to set exactly how hard.",
   "species": [
    [
     140,
     "Water Bottle",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-276",
   "name": "Foggy Mirror",
   "fam": "Window Light",
   "set": "Window Light",
   "drop": 6,
   "supply": 512,
   "brief": "A close look at a bathroom mirror while a hot shower runs. The fog is made of real tiny droplets that grow and merge until big ones run down leaving clear trails, and the room behind you shows in every clear patch and upside down in every drop. The tiles, the light and the old wipe change every mint. Drag to wipe it, tap to dab, or hold to warm a clear spot.",
   "species": [
    [
     276,
     "Foggy Mirror",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-386",
   "name": "Coffee Ring",
   "fam": "Window Light",
   "set": "Window Light",
   "drop": 6,
   "supply": 256,
   "brief": "A spilled drop of coffee drying on a glazed saucer. As it thins, the grounds get carried out to the edge and pack into a dark ring, sometimes with inner rings where the edge slipped, and any cracks in the glaze drink it up. The brew, the spill, the cracks and old stains change every mint. Tap to spill another drop, or hold to blow across it and dry it faster.",
   "species": [
    [
     386,
     "Coffee Ring",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-405",
   "name": "Sunbeam Dust",
   "fam": "Window Light",
   "set": "Window Light",
   "drop": 6,
   "supply": 512,
   "brief": "A sharp beam of sun through a window across a dim room with a seat in it, and dust that rides the room's real air currents, shining brightest where you look toward the light. The window, the hour, the dust and the draught change every mint. Drag to wave the air and the dust swirls through the beam, or tap to clap and the motes scatter.",
   "species": [
    [
     405,
     "Sunbeam Dust",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-446",
   "name": "Sweating Glass",
   "fam": "Window Light",
   "set": "Window Light",
   "drop": 6,
   "supply": 512,
   "brief": "A glass of iced water on a table by the window, going from fog to beads to drops that run down and make a wet ring. The glass, the ice, the light and how long it's been sitting change every mint. Drag to wipe a stripe and watch it fog up again, hold to clear a patch with a warm fingertip, or tap to flick the glass and knock the big drops loose.",
   "species": [
    [
     446,
     "Sweating Glass",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-070",
   "name": "Domino Run",
   "fam": "Playthings",
   "set": "Playthings",
   "drop": 6,
   "supply": 512,
   "brief": "A long domino run on a sunlit floor with spirals, branches and a book staircase, ending at a bell, a marble on a ruler, a little flag or a paper pinwheel. The layout, the spacing and the ending change every mint. Tap a domino to knock it over, tap a gap to fill it, drag along the floor to lay your own line, or hold to stand them all back up.",
   "species": [
    [
     70,
     "Domino Run",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-083",
   "name": "Peg Drop",
   "fam": "Playthings",
   "set": "Playthings",
   "drop": 6,
   "supply": 512,
   "brief": "An antique bean machine where hundreds of balls bounce through brass pins into bins and pile up into a bell curve. The balls and how many rows change every mint. Drag up or down to flip it like an hourglass, drag sideways to tilt it, tap a pin to pull it out or put it back, tap the case to knock it, or hold to slow time right down.",
   "species": [
    [
     83,
     "Peg Drop",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-092",
   "name": "Kite",
   "fam": "Playthings",
   "set": "Playthings",
   "drop": 6,
   "supply": 512,
   "brief": "Lying on a windy hilltop looking up at a kite against a summer sky, and the kite really flies, so gusts lift it and lulls drop it. The kite (a diamond, a delta, a box, a sled and more) and the wind change every mint. Drag down to pull in the line, up to let it out, sideways to steer, tap for a small tug or hold for a strong gust.",
   "species": [
    [
     92,
     "Kite",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-147",
   "name": "Marbles",
   "fam": "Playthings",
   "set": "Playthings",
   "drop": 6,
   "supply": 512,
   "brief": "Old handmade glass marbles in a ring in the dirt, seen from marble height, with real spin and tracks that stay in the ground. The shooter and the set change every mint. Drag back from the shooter and let go to flick it (start high for topspin, low for backspin), tap to scratch a mark and move the camera, or hold to slow time and watch the swirls turn.",
   "species": [
    [
     147,
     "Marbles",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-197",
   "name": "Paper Plane",
   "fam": "Playthings",
   "set": "Playthings",
   "drop": 6,
   "supply": 2048,
   "brief": "A paper plane in free flight, where the fold and how its flaps are bent decide whether it floats, stalls or loops. Most mints fly down a sunny hall, some down a corridor. Drag back and let go to throw it (further is harder, pull back to the right to throw it at the far wall), or tap the top or bottom half to bend the flaps up or down, even mid-flight.",
   "species": [
    [
     197,
     "Paper Plane",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-211",
   "name": "Pick Sticks",
   "fam": "Playthings",
   "set": "Playthings",
   "drop": 6,
   "supply": 1024,
   "brief": "A heap of thin painted sticks that really lean and slide on each other, with a gentle computer player taking turns with steel tweezers. The stick set and how the other player plays change every mint. Drag a stick up and out without moving the others and let go once it's clear to keep it, ease back if one creeps, tap the table to knock it, or hold it to drop a new heap.",
   "species": [
    [
     211,
     "Pick Sticks",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-233",
   "name": "Striker Board",
   "fam": "Playthings",
   "set": "Playthings",
   "drop": 6,
   "supply": 256,
   "brief": "A worn carrom board under a single hanging bulb, where the flat wooden coins and the heavy striker really slide, spin, crash and drop into the pockets. A patient opponent takes turns with you. The wood, the coins and the state of the game change every mint. Press where you want to hit, drag back and let go to flick the striker, or tap the board to slide it along your line.",
   "species": [
    [
     233,
     "Striker Board",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-255",
   "name": "Conkers",
   "fam": "Playthings",
   "set": "Playthings",
   "drop": 6,
   "supply": 2048,
   "brief": "Two conkers on knotted strings over fallen leaves, swinging like real pendulums, and each knock bruises the shell and opens a split until one finally breaks into pale chunks. The conkers, the ground and the other player change every mint. Drag to pull yours (the left one) back and let go to swing it, or tap for a quick swing. The other player always swings back.",
   "species": [
    [
     255,
     "Conkers",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-266",
   "name": "Seed Board",
   "fam": "Playthings",
   "set": "Playthings",
   "drop": 6,
   "supply": 1024,
   "brief": "A game of oware played by the real rules, mostly on a hand-carved board in the sun, sometimes in cups scooped in earth. Every seed actually drops, clacks and settles. The seeds, the board and the opponent change every mint. Tap one of the six cups on your near row to sow it and the board plays back, or leave it alone and it plays both sides.",
   "species": [
    [
     266,
     "Seed Board",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-091",
   "name": "Wind Tunnel",
   "fam": "Lab Bench",
   "set": "Lab Bench",
   "drop": 6,
   "supply": 256,
   "brief": "A small smoke tunnel on a lab bench, with lines of smoke flowing round a model and rolling up into real swirls behind it as the fan speeds up. The model changes every mint. Drag up or down to set the fan, tap the model to swap it, drag it to move it or near its tip to tilt it, or hold for a thick puff of smoke.",
   "species": [
    [
     91,
     "Wind Tunnel",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-121",
   "name": "Shaking Dish",
   "fam": "Lab Bench",
   "set": "Lab Bench",
   "drop": 6,
   "supply": 512,
   "brief": "A shallow dish of liquid on a speaker cone, shaking up and down. Past a point the surface breaks into glittering standing waves in stripes, squares and hexagons, then chaos. The liquid changes every mint, and rare ones have droplets that walk around on their own waves. Drag up or down to turn the shaking up or down, drag sideways to change the pitch, or tap to drop a droplet.",
   "species": [
    [
     121,
     "Shaking Dish",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-212",
   "name": "Light Rings",
   "fam": "Lab Bench",
   "set": "Lab Bench",
   "drop": 6,
   "supply": 2048,
   "brief": "A test glass on a flat under a lamp, where the rings are real light interference in the air gap. Some mints have a lens and its rings, some a flat on a thin wedge with straight bands. Hold to press and the rings run to your finger and swell (on a flat the bands open out or turn), or drag to slide the glass and the rings sink as it lifts and pour back as it lands.",
   "species": [
    [
     212,
     "Light Rings",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-215",
   "name": "Mirror Flask",
   "fam": "Lab Bench",
   "set": "Lab Bench",
   "drop": 6,
   "supply": 512,
   "brief": "A flask of silvering solution in a warm water bath. The metal grows on the glass wherever the liquid has touched, until the flask reflects the lab around it. The metal and the flask shape change every mint. Drag to swirl the liquid higher up the glass, hold to warm the bath, or tap a finished flask to pour in acid that eats the coat away in clear windows, and it starts again.",
   "species": [
    [
     215,
     "Mirror Flask",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-218",
   "name": "Floating Puck",
   "fam": "Lab Bench",
   "set": "Lab Bench",
   "drop": 6,
   "supply": 512,
   "brief": "A black superconductor puck locked in nitrogen fog above a magnet rail, staying at whatever height and tilt it was left, until the cold runs out and it sinks. The puck, the rail and its pose change every mint. Tap to pour nitrogen, drag the puck to move it (grab the rim to tilt it), or flick it to send it gliding along the rail.",
   "species": [
    [
     218,
     "Floating Puck",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-225",
   "name": "Twisting Spring",
   "fam": "Lab Bench",
   "set": "Lab Bench",
   "drop": 6,
   "supply": 256,
   "brief": "A brass bob on a long spring in an old cabinet, where the bounce really drains into a twist and back. The bob, the weights and the light change every mint. Drag up or down to pull it or sideways to twist it, tap beside a weight to move it and tune it until the bounce dies completely, or tap the wall to open a long exposure.",
   "species": [
    [
     225,
     "Twisting Spring",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-280",
   "name": "Bulb Filament",
   "fam": "Lab Bench",
   "set": "Lab Bench",
   "drop": 6,
   "supply": 512,
   "brief": "A clear light bulb in extreme close-up, with a coiled filament that glows from dull red to white as the voltage goes up, and past its limit a hot spot thins, arcs and burns out. The coil, the glass and the light change every mint. Drag up or down to turn the voltage up or down, hold to push it until it burns out, or tap for a new bulb.",
   "species": [
    [
     280,
     "Bulb Filament",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-296",
   "name": "Hundred Compasses",
   "fam": "Lab Bench",
   "set": "Lab Bench",
   "drop": 6,
   "supply": 1024,
   "brief": "A hundred brass pocket compasses on a bench with a bar magnet hanging over them, and every needle really gets pulled by the earth, the magnet and its neighbours. The spacing, the layout, the light and the magnet change every mint. Drag to carry the magnet across, tap to flip it, or let go and it lifts away while the needles settle back to north or lock into patterns with each other.",
   "species": [
    [
     296,
     "Hundred Compasses",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-357",
   "name": "Gas Burner",
   "fam": "Lab Bench",
   "set": "Lab Bench",
   "drop": 6,
   "supply": 1024,
   "brief": "A worn brass gas burner on an old lab bench, where the air collar sets how much air gets pulled in, from a sooty yellow flame to a sharp roaring blue cone. Push it and it lifts off the rim or strikes back down the tube with a pop. The bench changes every mint. Drag sideways to turn the air collar and up or down for the gas, or tap to shut it off and tap again to light it.",
   "species": [
    [
     357,
     "Gas Burner",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-450",
   "name": "Mirror Trick",
   "fam": "Lab Bench",
   "set": "Lab Bench",
   "drop": 6,
   "supply": 1024,
   "brief": "A printed object on a little turntable in front of a mirror, shaped so it looks like one thing straight on and something else in the glass. It can be a ring, a diamond, a pointed arch or a hexagon. Drag to turn it (half a turn swaps the shapes, and a flick keeps it spinning), hold to lift the camera and see the real wavy rim, or tap to set down another one.",
   "species": [
    [
     450,
     "Mirror Trick",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-010",
   "name": "Under the Scope",
   "fam": "Up Close",
   "set": "Up Close",
   "drop": 6,
   "supply": 1024,
   "brief": "Made-up glowing creatures under a microscope that swim, pulse, eat, merge and bud. Each kind has its own body, and no two are at the same point in their lives. The species, the zoom, how they start out and what else is on the slide change every mint. Drag to stir them, tap to drop a spore, or hold to shine a light they swim toward or away from.",
   "species": [
    [
     10,
     "Under the Scope",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-050",
   "name": "Soap Film",
   "fam": "Up Close",
   "set": "Up Close",
   "drop": 6,
   "supply": 256,
   "brief": "One soap film stretched across a wire up close. The colours come from how thick the film is in each spot, so they drain down, go black at the top and swirl around. The wire and the light change every mint. Drag to blow on it, tap to poke it with a wet finger (sometimes it pops), or hold to blow a bubble that floats away and a new film sweeps up.",
   "species": [
    [
     50,
     "Soap Film",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-126",
   "name": "Milk Swirl",
   "fam": "Up Close",
   "set": "Up Close",
   "drop": 6,
   "supply": 256,
   "brief": "A low, close look across a plate of milk with drops of food colouring floating on it. Touch it with a bit of dish soap and the colours tear outward in swirls that slow down as the soap spreads. The colours change every mint. Tap to touch it with soap, drag to draw a soap line and push the colour in a wave, or hold to drip in more colour.",
   "species": [
    [
     126,
     "Milk Swirl",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-171",
   "name": "Lotus Leaf",
   "fam": "Up Close",
   "set": "Up Close",
   "drop": 6,
   "supply": 256,
   "brief": "A close look at a lotus leaf at dawn, where water beads into round drops that hold the flower upside down and roll off almost without friction, picking up the pollen as they go. The leaf and how many drops there are change every mint. Tap to drop a bead of water, drag to tilt the leaf and send everything rolling, or hold for a light rain.",
   "species": [
    [
     171,
     "Lotus Leaf",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-173",
   "name": "Puffball",
   "fam": "Up Close",
   "set": "Up Close",
   "drop": 6,
   "supply": 256,
   "brief": "A ripe puffball on the forest floor, and pressing it puffs out spore smoke that rolls into rings. The species and how ripe it is (some haven't opened yet) change every mint, and a rare one is a fairy ring seen from above. Tap it to puff, hold for a long slow squeeze (long enough splits an unopened one), or drag through the air to stir the cloud.",
   "species": [
    [
     173,
     "Puffball",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-205",
   "name": "Pond Water",
   "fam": "Up Close",
   "set": "Up Close",
   "drop": 6,
   "supply": 256,
   "brief": "A drop of pond water under a microscope, full of rolling green Volvox, paramecia that back away from what they bump, and rotifers feeding on their stalks. What's living in the water changes every mint, and so do the lens and the light. Tap to jolt the slide and they flinch, or drag to move around the drop.",
   "species": [
    [
     205,
     "Pond Water",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-213",
   "name": "Honey Spoon",
   "fam": "Up Close",
   "set": "Up Close",
   "drop": 6,
   "supply": 256,
   "brief": "Honey falling off a spoon as a real thick thread that thins as it drops and coils by itself on the pile, with the height setting how. The honey, how warm it is and what it lands on change every mint. Some mints draw with it, in loops, a drizzle or coils. Drag up and down to raise or lower the spoon, or sideways to lay the rope across the dish.",
   "species": [
    [
     213,
     "Honey Spoon",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-214",
   "name": "Falling Spring",
   "fam": "Up Close",
   "set": "Up Close",
   "drop": 6,
   "supply": 1024,
   "brief": "High speed film of a long coil spring hanging on a cord in the pool of one small lamp. Let go and the turns pack solid and rush down while the bottom stays dead still until they get there. The wire, the length and the moment change every mint, and some open already falling. Tap to let go, drag to lift it back up, or pull the hanging coil to send waves along it.",
   "species": [
    [
     214,
     "Falling Spring",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-387",
   "name": "Zipper",
   "fam": "Up Close",
   "set": "Up Close",
   "drop": 6,
   "supply": 1024,
   "brief": "A brass jeans zip seen from a few centimetres, with the slider cut open so you can watch its Y-shaped channel push two rows of teeth together. The metal, the cloth and the tooth size change every mint. Drag along it to zip it up or down tooth by tooth, and if you pull too fast the cloth catches and jams, so tap to back it off.",
   "species": [
    [
     387,
     "Zipper",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-480",
   "name": "Bubble Bounce",
   "fam": "Up Close",
   "set": "Up Close",
   "drop": 6,
   "supply": 1024,
   "brief": "A bubble from a wand above lands on felt and squashes, wobbles and bounces, its rainbow film draining and swirling and its thin ring of shadow on the felt. The light, the bubble size and the draught change every mint. Tap beside it to puff it along, hold or drag to blow a stream of air, or tap the bubble to pop it and the wand blows another.",
   "species": [
    [
     480,
     "Bubble Bounce",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-009",
   "name": "Pop-Up Book",
   "fam": "Pictures",
   "set": "Pictures",
   "drop": 6,
   "supply": 1024,
   "brief": "A pop-up book open under a lamp, with a little paper world standing up off the page and tabs that actually work. The world on the page (a harbour town, a lighthouse, a viaduct), the paper, the season, the hidden room and how the lamp sits change every mint. Pull the top tab to turn day into night, pull the side tab, spin the season wheel or drag the little wall open.",
   "species": [
    [
     9,
     "Pop-Up Book",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-046",
   "name": "Watercolours",
   "fam": "Pictures",
   "set": "Pictures",
   "drop": 6,
   "supply": 512,
   "brief": "A drawing board on a desk at night with watercolour paper, a glass of rinse water, a tin of paints and a jar of brushes. The paint spreads and dries with a dark rim, while an unseen hand paints a landscape. The paints and the painting change every mint. Tap a pan to load the brush and drag to paint, hold still to drop clean water, or tap the glass to rinse.",
   "species": [
    [
     46,
     "Watercolours",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-093",
   "name": "Typewriter",
   "fam": "Pictures",
   "set": "Pictures",
   "drop": 6,
   "supply": 2048,
   "brief": "An old manual typewriter on a desk with little marks on the keys instead of letters. Each strike swings a bar up through the ribbon and stamps its mark, and the bell rings near the margin. The marks change every mint. Tap a key to strike it, tap or hold the space bar, drag the carriage lever right to start a new line, or tap a jammed bar to free it.",
   "species": [
    [
     93,
     "Typewriter",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-151",
   "name": "Harmonograph",
   "fam": "Pictures",
   "set": "Pictures",
   "drop": 6,
   "supply": 512,
   "brief": "A Victorian harmonograph: one pendulum rocks the paper, another swings the pen, and as both die down the pen lays down a looping figure. The ratio of the swings changes every mint. Drag a pendulum back and let go to set its swing, hold to slide a weight up or down its rod and change the figure live, or tap to lift the pen and tap again for a fresh sheet.",
   "species": [
    [
     151,
     "Harmonograph",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-153",
   "name": "Drawing Gears",
   "fam": "Pictures",
   "set": "Pictures",
   "drop": 6,
   "supply": 512,
   "brief": "The old drawing toy: a toothed wheel rolling round inside a toothed ring with a gel pen in one of its holes, so the pattern comes from the real tooth counts. The gears and the inks change every mint. Drag round the ring to draw (drag back to retrace), tap the wheel for the next pen hole or the paper for the next colour, or hold to swap to a different wheel.",
   "species": [
    [
     153,
     "Drawing Gears",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-267",
   "name": "Silver Photo",
   "fam": "Pictures",
   "set": "Pictures",
   "drop": 6,
   "supply": 512,
   "brief": "A small 1840s photo on a silver plate in an open leather case, which only looks like a picture while it reflects the dark room. The subject (a waterfall, ships at a quay, the pyramids, the moon or rarely an eclipse) and the tarnish change every mint. Drag to tilt it until the window catches it and it flips to a negative, tap to breathe on the glass, or hold to bring a candle close.",
   "species": [
    [
     267,
     "Silver Photo",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-320",
   "name": "Instant Film",
   "fam": "Pictures",
   "set": "Pictures",
   "drop": 6,
   "supply": 512,
   "brief": "A photo on long-expired instant film developing on a table, half lost to the old chemicals, with bare brown patches, roller streaks, bubbles and frosty patterns creeping in from a corner. The scene (a seaside dusk, a beach at noon, a wheat field, snow, harbour lights) and how it failed change every mint. Drag to throw it aside and take another, tap to shake it (it does nothing), or hold to warm it in your hand so the colours come up.",
   "species": [
    [
     320,
     "Instant Film",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-349",
   "name": "Dust Plume",
   "fam": "Space",
   "set": "Space",
   "drop": 6,
   "supply": 512,
   "brief": "A satellite pass over a dust storm pouring off a desert coast out over a dark ocean, carried by real wind so it curls round, eddies and leaves clear wakes behind any islands. The storm, where the coast is and the clouds change every mint. Drag to follow the plume, tap for the next day's pass, or hold to see a map of how thick the dust is.",
   "species": [
    [
     349,
     "Dust Plume",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-358",
   "name": "Hurricane Eye",
   "fam": "Space",
   "set": "Space",
   "drop": 6,
   "supply": 256,
   "brief": "A satellite looking straight down into the eye of a hurricane, with the stadium of cloud around the eye and the spiral bands all lit and shadowed by the sun. How strong it is and the kind of eye change every mint. Drag to pan across the storm, tap to run it on to the next pass, or hold to bring the sun down so the shadows stretch.",
   "species": [
    [
     358,
     "Hurricane Eye",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-515",
   "name": "Moon Crater",
   "fam": "Space",
   "set": "Space",
   "drop": 6,
   "supply": 512,
   "brief": "The edge of a crater on the Moon in hard sunlight, black sky and black shadows, with the small blue Earth low over the hills. The spot, how high the sun is and the Earth's phase change every mint, and rare ones get old rover tracks. Tap the ground to kick up dust that flies in clean arcs with no air to slow it, drag to swing the sun so the shadows and the Earth's phase turn, or hold to walk and leave your own boot prints.",
   "species": [
    [
     515,
     "Moon Crater",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-008",
   "name": "Windy Meadow",
   "fam": "Weather",
   "set": "Weather",
   "drop": 6,
   "supply": 1024,
   "brief": "A meadow on rolling hills, and you're the wind. The air really flows, so the grass, seeds, birds, flags and chimes all react to it. The season, sky, land, flowers and birds change every mint. Drag to blow a gust, hold in the sky to build a big one and let go, or tap to toss a handful of seeds.",
   "species": [
    [
     8,
     "Windy Meadow",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-413",
   "name": "First Rain",
   "fam": "Weather",
   "set": "Weather",
   "drop": 6,
   "supply": 512,
   "brief": "Big first drops of a storm landing on dry ground: each one makes a little dent, throws out wet crumbs and a puff of dust, then soaks into a ragged dark spot. The ground, the light, the wind and the view change every mint. Tap to drop one big raindrop (tap the same spot again for a puddle), hold for a shower that eases when you let go, or drag to scuff a groove in the dust or smear the mud.",
   "species": [
    [
     413,
     "First Rain",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-503",
   "name": "Prairie Storm",
   "fam": "Weather",
   "set": "Weather",
   "drop": 6,
   "supply": 2048,
   "brief": "Flat prairie at dusk under a big spinning storm: the striped updraft turns, the anvil spreads out, a rain and hail curtain hangs to one side and the grass streams in toward it. The storm's shape, how far off it is and where the sun is change every mint. Tap the storm and its next bolt comes there, drag to push a gust through the grass, or hold to let the storm come closer, with the wind rising and the lightning coming faster.",
   "species": [
    [
     503,
     "Prairie Storm",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-519",
   "name": "Waterspout",
   "fam": "Weather",
   "set": "Weather",
   "drop": 6,
   "supply": 256,
   "brief": "A flat grey sea, usually in the late afternoon, under a dark line of cloud, with a pale waterspout bending down to a ring of spray and rain falling nearby. How many spouts there are, the light and the rain change every mint. Tap the cloud base or the sea under it and a funnel tends to form near there a bit later, drag to shift the wind so the spouts lean and break up, or hold to bring the squall closer with its rain hissing over the water.",
   "species": [
    [
     519,
     "Waterspout",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-531",
   "name": "Fire Cloud",
   "fam": "Weather",
   "set": "Weather",
   "drop": 6,
   "supply": 256,
   "brief": "Watching from a grassy hill as a wildfire burns along a forested ridge a few kilometres away, drawing its smoke into one tall column that blooms into a big white cap. The size of the fire, the hour and the wind change every mint. The fire flares up on its own, and you can tap the ridge for a gust that thickens the smoke, drag sideways to swing the wind and lean the plume, or hold to let dusk fall.",
   "species": [
    [
     531,
     "Fire Cloud",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-553",
   "name": "Savanna Storm",
   "fam": "Weather",
   "set": "Weather",
   "drop": 6,
   "supply": 1024,
   "brief": "An open savanna in the last hour before sunset as the rains start, with a towering storm lit gold by the low sun, acacias and a baobab across the grass and dust glowing in the air. The storm's shape and stage, how far off it is and the trees change every mint. Tap under the storm and its next lightning strikes near there, drag to send a gust through the grass, or hold to bring the rain over you until the sun breaks through.",
   "species": [
    [
     553,
     "Savanna Storm",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-167",
   "name": "Bats at Dusk",
   "fam": "Sky Lights",
   "set": "Sky Lights",
   "drop": 6,
   "supply": 256,
   "brief": "A cave mouth at dusk, with bats pouring out in a spiral and streaming off over the land in a ribbon. The cave, the hour and the path the ribbon takes change every mint. Tap to send a falcon diving in and a kink runs down the ribbon, drag to push it with wind, or hold to bring the night on faster.",
   "species": [
    [
     167,
     "Bats at Dusk",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-256",
   "name": "Night Clouds",
   "fam": "Sky Lights",
   "set": "Sky Lights",
   "drop": 6,
   "supply": 256,
   "brief": "A long exposure at a summer midnight looking north over still water, with silver-blue clouds so high they still catch the sun, drifting in waves and swirls. The clouds, the foreground and the twilight change every mint, and rare ones get an aurora or a big wave marching through. Drag to pan along the horizon, tap to step the time-lapse forward, or hold to play it fast and watch the waves march.",
   "species": [
    [
     256,
     "Night Clouds",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-394",
   "name": "Moon Rings",
   "fam": "Sky Lights",
   "set": "Sky Lights",
   "drop": 6,
   "supply": 256,
   "brief": "A night photo of the moon behind a thin veil of cloud, with soft rings of colour around it that come from the real size of the cloud droplets. The cloud, the droplets and what's below (a roofline, a tall skyline or open water) change every mint. Drag to pan the sky, tap for a gust that brings in cloud with different droplets so the rings grow or shrink, or hold to let the veil thicken until the rings wash out.",
   "species": [
    [
     394,
     "Moon Rings",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-414",
   "name": "Hose Rainbow",
   "fam": "Sky Lights",
   "set": "Sky Lights",
   "drop": 6,
   "supply": 256,
   "brief": "A hose nozzle on a garden stake, or sometimes a soaker hose, sprays across a shaded wall with the low sun at your back, and the rainbow sits where a real one would, with a faint second bow outside it. The spray, the wall and the breeze change every mint. Drag to swing the nozzle (or roll the soaker hose) and the bow holds its place, or tap to twist the nozzle from shower to mist to fog to jet, or turn the soaker's tap up.",
   "species": [
    [
     414,
     "Hose Rainbow",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-529",
   "name": "Hole-Punch Cloud",
   "fam": "Sky Lights",
   "set": "Sky Lights",
   "drop": 6,
   "supply": 512,
   "brief": "Standing on wet sand under a flat layer of cloud with a hole in it, where ice falls out in a glowing curtain, all mirrored in the wet beach. The hole, the light and the tide change every mint. Tap the cloud or its reflection to seed a bit of ice that slowly opens a small hole of its own, drag to blow a gust that bends the falling ice, or hold to let the ice fall and the holes grow.",
   "species": [
    [
     529,
     "Hole-Punch Cloud",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-633",
   "name": "Fog Bow",
   "fam": "Sky Lights",
   "set": "Sky Lights",
   "drop": 6,
   "supply": 256,
   "brief": "A shingle spit on the Svalbard coast as the sea fog thins, with a huge white fogbow on the fog bank, grey water lapping the stones and broken icebergs half lost in the white. How high the sun is, the fog, the bow, the spit, what's standing in the fog, where you stand and the sea change every mint. Nothing to press, just watch the water creep up the stones.",
   "species": [
    [
     633,
     "Fog Bow",
     ""
    ]
   ],
   "rt": "drop06"
  },
  {
   "key": "drop06-166",
   "name": "Bait Ball",
   "fam": "Underwater",
   "set": "Underwater",
   "drop": 6,
   "supply": 512,
   "brief": "Tens of thousands of silver fish herded up against the surface, each flashing when it catches the sun, so a startle sweeps across the school as a sheet of light. The school's shape changes every mint, and rarely it's torn in two or down to the last few. Drag through it to hunt (fast drags split it), tap for a strike, or hold to push the ball up against the surface.",
   "species": [
    [
     166,
     "Bait Ball",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-532",
   "name": "Under the Ice",
   "fam": "Underwater",
   "set": "Underwater",
   "drop": 6,
   "supply": 256,
   "brief": "Under two metres of sea ice in spring, where the light comes through green-blue, cracks show as lines of light and a seal's hole sends rays fanning down. The snow on top, the algae, the cracks and where you float change every mint. Tap to breathe out bubbles that pool under the ice like wobbly silver mirrors, drag to stir a slow current, or hold to let the sun come out.",
   "species": [
    [
     532,
     "Under the Ice",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-541",
   "name": "Under the Surf",
   "fam": "Underwater",
   "set": "Underwater",
   "drop": 6,
   "supply": 1024,
   "brief": "A few metres down in the surf on a bright morning, looking up at the underside of the waves with a bright circle of sky and broken sun in the middle. Each wave breaks right over you, driving foam and bubbles down that rise again in curtains. The moment, where you sit and the swell change every mint. Tap overhead to pick where the next wave breaks, drag to slosh the surge back and forth, or hold to bring in a bigger set.",
   "species": [
    [
     541,
     "Under the Surf",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-544",
   "name": "Open Ocean",
   "fam": "Underwater",
   "set": "Underwater",
   "drop": 6,
   "supply": 1024,
   "brief": "Hanging in the open ocean with nothing around but light and water, sunbeams fanning down from a glittering surface into the deep. The weather, the sea and the depth change every mint, and now and then a whale sings somewhere far off. Tap to breathe out bubbles that grow, wobble and flash as they rise through the beams, drag to roll a swell over, or hold to bring a cloud over the sun and watch the beams go out.",
   "species": [
    [
     544,
     "Open Ocean",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-580",
   "name": "Night Dive",
   "fam": "Underwater",
   "set": "Underwater",
   "drop": 6,
   "supply": 256,
   "brief": "Hovering over seagrass or a little seaweed forest at night, where your torch finds ribbon leaves swaying in the surge, a starfish on the sand and plankton glittering in the beam. Where you hover, what grows on the bottom and the moon change every mint. Drag to sweep the torch and the stirred water flares with green sparks, tap a spot to point the torch there, or hold to switch it off and let your eyes slowly get used to the sparks and the moonlit water.",
   "species": [
    [
     580,
     "Night Dive",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-582",
   "name": "Shipwreck",
   "fam": "Underwater",
   "set": "Underwater",
   "drop": 6,
   "supply": 1024,
   "brief": "An old cargo ship lying on the sand in the clear Red Sea, mostly around midday, grown over with soft corals, with sunbeams through the rigging and batfish far off in the haze. Where you hover, the ship, how far it leans and the fish change every mint. Tap to breathe out bubbles that slide up the hull and part the school, drag to send a current along the wreck, or hold to let a cloud drift over the sun until the light slowly comes back.",
   "species": [
    [
     582,
     "Shipwreck",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-583",
   "name": "Overwater Hut",
   "fam": "Underwater",
   "set": "Underwater",
   "drop": 6,
   "supply": 256,
   "brief": "The deck of an overwater hut in a Pacific lagoon at night, with the light making a turquoise pool in the dark water and the sand clear underneath, while the rest of the lagoon mirrors the sky and the neighbours' lamps. The night, the visitors and the floor change every mint. Tap the water and whatever's close darts off, drag to send a breeze across, or hold to switch the light off and watch sparks flash wherever a fish moves.",
   "species": [
    [
     583,
     "Overwater Hut",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-628",
   "name": "Clear Rift",
   "fam": "Underwater",
   "set": "Underwater",
   "drop": 6,
   "supply": 512,
   "brief": "Floating in the Silfra fissure in glacier water, between black lava walls with moss and algae on the ledges and fallen boulders on the floor, the surface a silver mirror overhead. The light, how clear it is, the moss and the shape of the crack change every mint, and some float half in and half out of the water. Nothing to do but look while the light moves.",
   "species": [
    [
     628,
     "Clear Rift",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1
  },
  {
   "key": "drop06-629",
   "name": "Brine Pool",
   "fam": "Underwater",
   "set": "Underwater",
   "drop": 6,
   "supply": 512,
   "brief": "The floor of the Gulf of Mexico seen from your own little sub, with a pool of brine so heavy it sits there like a lake, ringed by brown mussels, marine snow drifting through your lamps and another sub's lights across the water. The lamp colours, the size of the pool, the shore, the snow, where you are and the state of the brine change every mint. No controls, just look.",
   "species": [
    [
     629,
     "Brine Pool",
     ""
    ]
   ],
   "rt": "drop06"
  },
  {
   "key": "drop06-039",
   "name": "Skipping Stones",
   "fam": "Shorelines",
   "set": "Shorelines",
   "drop": 6,
   "supply": 512,
   "brief": "A pebble beach on a still lake at dusk where the stones skip by real physics, and every throw gets laid out in pebbles on a stone on the shore. The water, the light and the shore change every mint. Drag back and let go to throw (about 20 degrees of tilt skips best, and a fast flick spins it), tap to pick another stone, or hold to wait for dark.",
   "species": [
    [
     39,
     "Skipping Stones",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-042",
   "name": "Low Tide",
   "fam": "Shorelines",
   "set": "Shorelines",
   "drop": 6,
   "supply": 256,
   "brief": "A patch of tidal sand in low sun, where the water floods the ripples, drains back through channels it cuts and wipes out the tracks birds and crabs left behind. What lives there and the tide change every mint. Drag down to push the tide in or up to let it go out, tap to drop a shell or pebble, or hold to bring the sun down through gold to pink.",
   "species": [
    [
     42,
     "Low Tide",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-052",
   "name": "Paper Boats",
   "fam": "Shorelines",
   "set": "Shorelines",
   "drop": 6,
   "supply": 512,
   "brief": "Kerb height in a stone gutter after a summer rain, where the water flows round the stones to the drain. Paper boats float on it, spin, run aground and sink, and pile up on the drain until a surge floats them over. Tap to set a boat on the water, drag slowly to build a leaf dam, drag fast to send a wave, or hold for rain.",
   "species": [
    [
     52,
     "Paper Boats",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-350",
   "name": "Pond Skaters",
   "fam": "Shorelines",
   "set": "Shorelines",
   "drop": 6,
   "supply": 1024,
   "brief": "Pond skaters on a clear stream seen from above, keeping to the edge of the shade from the bank. Every foot dents the water and throws a dark round shadow with a ring of light onto the bed. The depth, the light and how many there are change every mint, and rarely there's a mating pair. Tap to drop a struggling fly they race to, or drag a twig through the water to scatter them.",
   "species": [
    [
     350,
     "Pond Skaters",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-356",
   "name": "Dry Ring",
   "fam": "Shorelines",
   "set": "Shorelines",
   "drop": 6,
   "supply": 1024,
   "brief": "Wet beach sand in low sun, with a flat stone pressed into it. Push and the sand around it sucks the water down and goes pale in a growing ring, then glazes back over when you let up. The sand, the sun and the surface change every mint. Hold to press the stone in (it hops to your finger), drag to plough it along, let go to watch the ring glaze over, or tap to drop a pebble.",
   "species": [
    [
     356,
     "Dry Ring",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-442",
   "name": "Stream Table",
   "fam": "Shorelines",
   "set": "Shorelines",
   "drop": 6,
   "supply": 256,
   "brief": "A lab tray of wet sand in a dim room with a tiny river that actually carves bends, drops sand on the inside of turns and undercuts banks until they slump. The sand, the tilt, the flow and where you're looking from change every mint. Tap to drop a pebble in, drag to draw a groove with your finger, or hold still to open the tap and flood the table.",
   "species": [
    [
     442,
     "Stream Table",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-501",
   "name": "Salt Mirror",
   "fam": "Shorelines",
   "set": "Shorelines",
   "drop": 6,
   "supply": 512,
   "brief": "A flooded salt flat around dusk where the sky is mirrored all around, clouds above and below, and far islands and peaks float on their reflections. The time, the clouds and the wind change every mint, and about one in twenty has flamingos feeding in the shallows. Tap the water to toss a lump of salt and watch its rings run out across the mirror.",
   "species": [
    [
     501,
     "Salt Mirror",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-571",
   "name": "Incoming Tide",
   "fam": "Shorelines",
   "set": "Shorelines",
   "drop": 6,
   "supply": 1024,
   "brief": "Huge sand flats at dusk with a spring tide sliding in silently, filling the creeks first, then joining the pools until it's all one mirror around a rocky island with an abbey on top. The light, how far the tide has come and where you stand change every mint. Tap the water to drop a pebble or the sand to leave a footprint that fills up, drag to set the wind and break the mirror, or hold to bring the flood all the way in.",
   "species": [
    [
     571,
     "Incoming Tide",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-587",
   "name": "Lava Shore",
   "fam": "Shorelines",
   "set": "Shorelines",
   "drop": 6,
   "supply": 512,
   "brief": "A volcanic coast, usually at night, where glowing lava crosses a low shelf and spills into the surf, and the waves blow up into steam that rolls off on the wind. The hour, the swell and where you stand change every mint. Tap the sea to raise a bigger wave that bursts the plume, drag across the shelf to spread a new flow of lava that skins over as it cools, or hold to let the plume die down so the moon and stars clear.",
   "species": [
    [
     587,
     "Lava Shore",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-273",
   "name": "Pancake Ice",
   "fam": "Ice & Snow",
   "set": "Ice & Snow",
   "drop": 6,
   "supply": 512,
   "brief": "A polar sea freezing in a long swell, where rimmed discs of young ice bump around on real waves in a slushy soup. The size of the pans, how packed they are and the swell change every mint. Drag to send a swell through (faster for longer waves), hold to chill so the pans grow and climb onto each other, or tap a pan so it dips and takes the sea over its rim.",
   "species": [
    [
     273,
     "Pancake Ice",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-502",
   "name": "Iceberg Lagoon",
   "fam": "Ice & Snow",
   "set": "Ice & Snow",
   "drop": 6,
   "supply": 512,
   "brief": "Sitting in a little boat on a glacier lagoon in the long northern dusk, with blue and white bergs drifting under the glacier front and seals popping up. The light, the shape of the big berg and the mist change every mint. Tap a berg to rock it (one near its balance may roll over), tap the glacier to make the next calving come sooner, or tap the water for ripples. Drag to send a breeze across, or hold to drift slowly forward.",
   "species": [
    [
     502,
     "Iceberg Lagoon",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-555",
   "name": "Arctic Harbour",
   "fam": "Ice & Snow",
   "set": "Ice & Snow",
   "drop": 6,
   "supply": 512,
   "brief": "The snowy quay of a small fishing harbour in the polar twilight, with red cabins on stilts, racks of drying cod and boats on water so still it mirrors the peaks. The peaks, the cabins and the boats change every mint, and rare ones get a night of aurora. Tap the water to drop a pebble, drag to send a breath of wind across so the reflection breaks up, or hold to let the short day run out into stars and a thin green aurora.",
   "species": [
    [
     555,
     "Arctic Harbour",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-561",
   "name": "Hot Spring",
   "fam": "Ice & Snow",
   "set": "Ice & Snow",
   "drop": 6,
   "supply": 2048,
   "brief": "The rocky edge of an outdoor hot spring in winter, with lanterns glowing in the steam, snow on the bamboo fence and the cedars, and an inn lit across the valley. The hour, how deep the snow is and how thick the steam is change every mint. Tap the water to toss a pebble, drag to blow the steam aside, or hold and the sky slowly turns: the snow stops and the moon comes out, or on clear nights and sunny days it clouds over and snows again.",
   "species": [
    [
     561,
     "Hot Spring",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-566",
   "name": "Narwhals",
   "fam": "Ice & Snow",
   "set": "Ice & Snow",
   "drop": 6,
   "supply": 1024,
   "brief": "Standing at the edge of the sea ice in June, looking over a strip of still black water between the floes with a pod of narwhals milling in it, tusks lying along the water and calves beside their mums. The sun, the weather and what the pod is doing change every mint, and rare ones get males sparring with their tusks. Tap the water to drop a lump of snow in, drag to send a gust across the mirror, or hold to let the midnight sun dip and climb again without setting.",
   "species": [
    [
     566,
     "Narwhals",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-596",
   "name": "Drift Ice",
   "fam": "Ice & Snow",
   "set": "Ice & Snow",
   "drop": 6,
   "supply": 512,
   "brief": "A shore of dark rock and crusted snow looking out over sea ice that goes all the way to the horizon, from round pancakes to broken plates piled into ridges. Where you stand, the light and weather, how tight the ice is and the sea smoke change every mint. There's nothing to press, just watch the ice ride the swell.",
   "species": [
    [
     596,
     "Drift Ice",
     ""
    ]
   ],
   "rt": "drop06",
   "music": 1
  },
  {
   "key": "drop06-607",
   "name": "Frozen Bubbles",
   "fam": "Ice & Snow",
   "set": "Ice & Snow",
   "drop": 6,
   "supply": 256,
   "brief": "Standing on wind-swept lake ice on a clear January evening, looking down through it at towers of frozen methane bubbles and white cracks running deep, with thin snow snaking past. The hour, the bubbles, the snow cover, the cracks, the ice colour, the far mountains and the wind change every mint. No controls, just look.",
   "species": [
    [
     607,
     "Frozen Bubbles",
     ""
    ]
   ],
   "rt": "drop06",
   "music": 1
  },
  {
   "key": "drop06-617",
   "name": "Wall in Snow",
   "fam": "Ice & Snow",
   "set": "Ice & Snow",
   "drop": 6,
   "supply": 1024,
   "brief": "The walkway of the Great Wall after a snowy night, mostly at first light in thin fog, with battlements and square towers running along the ridges until they fade out. Where you stand, the sky, the snow and the wind change every mint. No controls, just look.",
   "species": [
    [
     617,
     "Wall in Snow",
     ""
    ]
   ],
   "rt": "drop06"
  },
  {
   "key": "drop06-624",
   "name": "Glacier Ice",
   "fam": "Ice & Snow",
   "set": "Ice & Snow",
   "drop": 6,
   "supply": 1024,
   "brief": "Wind-polished old ice deep in Antarctica, scalloped into shallow cups and cracked with white veins, with thin snow streamers and black peaks far off. The hour, the wind, the ice colour, the cracks, the snow, the sky (rarely a flat white overcast) and where you stand (from crouched by a crack to looking straight down into the ice) change every mint. No controls, just look.",
   "species": [
    [
     624,
     "Glacier Ice",
     ""
    ]
   ],
   "rt": "drop06"
  },
  {
   "key": "drop06-511",
   "name": "Peat Bog",
   "fam": "Golden Hour",
   "set": "Golden Hour",
   "drop": 6,
   "supply": 1024,
   "brief": "A wide flat bog at dawn, with mist over the moss, dew everywhere and a bird calling somewhere far off. The light, the mist, the pools and the season change every mint, and rare ones get a red sun in haze or a frost with ice on the pools. Tap a pool to drop a little puff of wind on it, drag to send a breeze across the bog, or hold to let the sun climb and burn the mist off.",
   "species": [
    [
     511,
     "Peat Bog",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-556",
   "name": "Steppe Night",
   "fam": "Golden Hour",
   "set": "Golden Hour",
   "drop": 6,
   "supply": 512,
   "brief": "Out in the feather grass of the steppe on a June evening, with a white ger, its door open on the firelight, stove smoke drifting and horses grazing in the afterglow. The stars come out brightest first and the Milky Way climbs out of the east. The sky, the moon and the herd change every mint. Tap the grass to part it or tap the ger to feed the stove, drag to send a gust through the grass, or hold to run the night on.",
   "species": [
    [
     556,
     "Steppe Night",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-564",
   "name": "Red Dune",
   "fam": "Golden Hour",
   "set": "Golden Hour",
   "drop": 6,
   "supply": 256,
   "brief": "A cracked white clay pan with camelthorn trees that died centuries ago, in front of a red dune whose top burns orange while the rest sits in blue shadow. The dune, the trees and the hour change every mint, and rare ones get a single tree or a gale smoking off the crests. Tap a crest to blow a glowing plume of sand off it, drag left or right to move the sun so the shadow slides down the dune, or hold for full morning, when the pan glares white and the trees turn bleached grey.",
   "species": [
    [
     564,
     "Red Dune",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-569",
   "name": "Roaring Stag",
   "fam": "Golden Hour",
   "set": "Golden Hour",
   "drop": 6,
   "supply": 512,
   "brief": "A heather slope above a glen at dawn, where the valley floor is a sea of mist with the loch glinting through, and a stag in the rut roars below you with his breath steaming. The light, the mist and his antlers change every mint, and rare ones get a hard frost or no hinds at all. He roars when he likes and a rival sometimes answers. Drag left or right to pour the mist along the glen, or hold to let the sun climb and lift the mist off the loch.",
   "species": [
    [
     569,
     "Roaring Stag",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-570",
   "name": "Lavender Field",
   "fam": "Golden Hour",
   "set": "Golden Hour",
   "drop": 6,
   "supply": 1024,
   "brief": "A furrow in a lavender field, mostly on a July sunset, with violet rows running away toward a lone tree, an old stone farmhouse far off and blue hills on the rim. The weather and the hour, where you stand and how far along the lavender is change every mint. Drag to send a breeze rolling across the rows, or hold to let the sun go down (at dawn it comes up instead, and at night the moon rises).",
   "species": [
    [
     570,
     "Lavender Field",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-575",
   "name": "Temple Pond",
   "fam": "Golden Hour",
   "set": "Golden Hour",
   "drop": 6,
   "supply": 512,
   "brief": "The edge of a lotus pond before a great stone temple, with five bud-shaped towers dark against the sky and doubled in the water among the lotus leaves and flowers. The hour and weather, the lotus and the mist change every mint. Tap the pond or the temple's reflection to send rings across the mirror, drag to send a breath of wind over it, or hold to bring the sun slowly up (on the night ones, the first light).",
   "species": [
    [
     575,
     "Temple Pond",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-585",
   "name": "Evening Sails",
   "fam": "Golden Hour",
   "set": "Golden Hour",
   "drop": 6,
   "supply": 512,
   "brief": "A granite boulder at the edge of the Nile at Aswan late in the day, with white feluccas crossing a mirror-flat river below golden dunes and a cliff cut with old tomb doors. Where you stand, what the nearest boat is doing and the breeze change every mint. Tap a boat to make it go about or tap the water for a ripple, drag to send a breeze down the river so the sails fill, or hold to bring the sun down into a pink and grey dusk with lanterns coming on.",
   "species": [
    [
     585,
     "Evening Sails",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-588",
   "name": "Midsummer Fire",
   "fam": "Golden Hour",
   "set": "Golden Hour",
   "drop": 6,
   "supply": 1024,
   "brief": "The granite shore of a lake on Midsummer Eve, with a pile of logs burning on a little rock island under a sky that never gets dark, and a red sauna with a lit window up the slope. The hour, the sky and the neighbours' fires change every mint. Tap to stir the fire so a log slumps in and sparks climb, drag to send a breeze across the lake, or hold to let the night run on as the fire burns down and the sun comes back up.",
   "species": [
    [
     588,
     "Midsummer Fire",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-595",
   "name": "Golden Larches",
   "fam": "Golden Hour",
   "set": "Golden Hour",
   "drop": 6,
   "supply": 512,
   "brief": "The rocky edge of a high mountain lake in the Engadine in autumn, with larch slopes gone gold above their blue shadows. The hour and weather, where you stand, how far the larches have turned and the snow line change every mint. Drag to send a breath of air across the water, or hold and the hour moves on, with the light climbing off the mountain or cloud shadows going by.",
   "species": [
    [
     595,
     "Golden Larches",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-169",
   "name": "Glowworm Cave",
   "fam": "Far Places",
   "set": "Far Places",
   "drop": 6,
   "supply": 512,
   "brief": "A limestone cave over still black water, seen from a drifting boat. Thousands of glowworms hang from the ceiling, and a noise or a light makes them fade in a slow wave. How crowded the ceiling is and the glow colour change every mint. Drag to paddle, tap the water to drop a pebble, or hold for a dim torch that shows the rock while the glow nearby goes out.",
   "species": [
    [
     169,
     "Glowworm Cave",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-550",
   "name": "Limestone River",
   "fam": "Far Places",
   "set": "Far Places",
   "drop": 6,
   "supply": 1024,
   "brief": "A wide green river winding between steep limestone peaks, each one fainter and bluer in the mist, mostly at dawn and sometimes in rain, at dusk or under the moon. The light, the mist and the rafts change every mint. Tap the water to send a ring through the reflections, drag to pole across the river so the towers slide past each other, or hold to bring the sun up and lift the mist.",
   "species": [
    [
     550,
     "Limestone River",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-551",
   "name": "Prayer Flags",
   "fam": "Far Places",
   "set": "Far Places",
   "drop": 6,
   "supply": 1024,
   "brief": "A high pass with strings of five-colour flags running from a stone cairn, flapping like real cloth, with snowy peaks behind. How the strings are hung, the wind and how old the flags are change every mint, and sometimes there's a sea of cloud below. Tap a string to send a gust down it, drag sideways to turn the wind, or hold to bring a cloud bank boiling up through the pass.",
   "species": [
    [
     551,
     "Prayer Flags",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-552",
   "name": "Night Canoe",
   "fam": "Far Places",
   "set": "Far Places",
   "drop": 6,
   "supply": 256,
   "brief": "The front of a dugout canoe on a rainforest river at night, mostly with no moon, with fireflies along the banks and the stars mirrored in the water. Where you drift and look, the lamp and how the fireflies flash change every mint. Drag to sweep your headtorch over the banks and catch the caiman eyes, tap the water to dip the paddle, or hold to switch the torch off so your eyes adjust and the stars blaze.",
   "species": [
    [
     552,
     "Night Canoe",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-560",
   "name": "Redwood Grove",
   "fam": "Far Places",
   "set": "Far Places",
   "drop": 6,
   "supply": 1024,
   "brief": "A coast redwood grove, mostly on a summer morning as the sea fog burns off, with trunks metres across, sword ferns, a mossy fallen giant and a creek. The light, the fog and the grove change every mint. Tap a sunbeam to swirl fog through it, drag to drift the fog so the beams sweep across the trunks, or hold to let the sun burn through (let go and the fog rolls back).",
   "species": [
    [
     560,
     "Redwood Grove",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-577",
   "name": "Cave Jungle",
   "fam": "Far Places",
   "set": "Far Places",
   "drop": 6,
   "supply": 256,
   "brief": "Deep in a huge cave, with sunlight falling from a collapsed hole in the roof onto a little jungle on the floor, headlamps crossing the boulders and swifts flicking through the beam. The light, the shape of the hole, where you stand and the cave cloud change every mint. Drag to push the cloud across the hole so the beam breaks up and comes back, or hold to move the hour on slowly.",
   "species": [
    [
     577,
     "Cave Jungle",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-584",
   "name": "Stone Heads",
   "fam": "Far Places",
   "set": "Far Places",
   "drop": 6,
   "supply": 256,
   "brief": "The south coast of Rapa Nui on a night that's usually moonless, with up to fifteen moai on a stone platform, backs to the sea, under the real southern sky for that date and hour. The setting, where you stand, the hour and the cloud change every mint. Drag to send wind through the grass and spray off the surf, or hold to run the night on toward dawn.",
   "species": [
    [
     584,
     "Stone Heads",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-623",
   "name": "Chalk Desert",
   "fam": "Far Places",
   "set": "Far Places",
   "drop": 6,
   "supply": 256,
   "brief": "The White Desert of Farafra on a full moon night, standing among chalk mushrooms, sugarloaf cones and humps on cream sand scattered with black stones, with low mist on the plain and hills far off. Where you stand, how high the moon is and the haze change every mint. Nothing to touch, just watch the dust drift, the mist breathe, the shadows creep and now and then a meteor go over.",
   "species": [
    [
     623,
     "Chalk Desert",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1
  },
  {
   "key": "drop06-038",
   "name": "Stone Church",
   "fam": "Great Halls",
   "set": "Great Halls",
   "drop": 6,
   "supply": 1024,
   "brief": "An empty stone church where the coloured light from the windows lands exactly where it would on the floor, pillars, pews and walls. The church, the glass, the season and where you're standing change every mint. Drag to move the sun, hold for a cloud to pass over, or tap a window to make it glow and ring.",
   "species": [
    [
     38,
     "Stone Church",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-066",
   "name": "Drip Cave",
   "fam": "Great Halls",
   "set": "Great Halls",
   "drop": 6,
   "supply": 512,
   "brief": "A still limestone cave lit by one lamp on a ledge. Drops fall from the stalactites into a clear pool, each one ringing the water with a note, so the cave plays slow music. Tap a stalactite to shake a drop loose, drag to carry the lamp, tap the lamp to put it out or light it, or hold to run time so the formations grow and meet.",
   "species": [
    [
     66,
     "Drip Cave",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-601",
   "name": "Sand Rooms",
   "fam": "Great Halls",
   "set": "Great Halls",
   "drop": 6,
   "supply": 512,
   "brief": "Inside an abandoned house in an old diamond mining town, mostly late in the afternoon, with pale sand drifted through the doorways in sharp ridges and each room beyond lit its own way. Some mints come at white noon, by moonlight or in a sandstorm, and some are a long passage of doorways. No controls, just look.",
   "species": [
    [
     601,
     "Sand Rooms",
     ""
    ]
   ],
   "rt": "drop06"
  },
  {
   "key": "drop06-606",
   "name": "Flooded Cistern",
   "fam": "Great Halls",
   "set": "Great Halls",
   "drop": 6,
   "supply": 256,
   "brief": "A low walkway in a vast old underground cistern, with hundreds of mismatched marble columns standing in still water under brick arches, each with a hooded lamp at its foot, and drips breaking the mirror now and then. Where you stand, the lamps and the water level change every mint, and rare ones have a shaft of daylight. No controls, just look.",
   "species": [
    [
     606,
     "Flooded Cistern",
     ""
    ]
   ],
   "rt": "drop06"
  },
  {
   "key": "drop06-627",
   "name": "Old Baths",
   "fam": "Great Halls",
   "set": "Great Halls",
   "drop": 6,
   "supply": 2048,
   "brief": "Inside a closed-down public baths in winter, with a pool of still pale-green water, cracked cream and green tiles and flaking cubicle doors, some swung open or hanging off. The hour, how much water is left, the light and how much of the roof is left change every mint. No controls, just look.",
   "species": [
    [
     627,
     "Old Baths",
     ""
    ]
   ],
   "rt": "drop06"
  },
  {
   "key": "drop06-632",
   "name": "Reading Room",
   "fam": "Great Halls",
   "set": "Great Halls",
   "drop": 6,
   "supply": 256,
   "brief": "A great domed reading room through a winter afternoon and evening, with curved rows of desks, shaded lamps, books up to the galleries and a ring of tall windows. The lamps and how many are lit, the hour, where you sit or stand and what readers left behind change every mint. It's a quiet room with nothing to press: dust hangs in the lamplight, a lamp sometimes falters and the windows slowly darken.",
   "species": [
    [
     632,
     "Reading Room",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1
  },
  {
   "key": "drop06-639",
   "name": "Striped Arches",
   "fam": "Great Halls",
   "set": "Great Halls",
   "drop": 6,
   "supply": 512,
   "brief": "A great hall of slender mismatched columns carrying two tiers of striped horseshoe arches, rank behind rank into the dark, over a pale polished floor. The lamp colour, the stone, the doors (one open, a row open on a sunny courtyard, or all shut), where you stand and how the bays are built change every mint. No controls, just look.",
   "species": [
    [
     639,
     "Striped Arches",
     ""
    ]
   ],
   "rt": "drop06"
  },
  {
   "key": "drop06-025",
   "name": "Sleeper Train",
   "fam": "Sleeper Train",
   "set": "Sleeper Train",
   "drop": 6,
   "supply": 128,
   "brief": "A window seat on a sleeper train at night, with the country rolling past. At each junction you can send it to the coast, mountains, a river or a sleeping town. The season and the country change every mint. Tap at a junction to pick the line, drag to pull the blind, hold to stop at a little station, or tap the lamp to switch it off.",
   "species": [
    [
     25,
     "Sleeper Train",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-036",
   "name": "Candle",
   "fam": "Candle",
   "set": "Candle",
   "drop": 6,
   "supply": 128,
   "brief": "One candle burning in a dark room lit by nothing else. The wax melts into a pool that spills over the low side and runs down in drips that set into layers. The candle and the draught change every mint. Drag toward the flame to blow on it (blow hard and it goes out), tap to relight it, hold near it to shield it, or tap the pool to spill a drip.",
   "species": [
    [
     36,
     "Candle",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-196",
   "name": "Billiards",
   "fam": "Billiards",
   "set": "Billiards",
   "drop": 6,
   "supply": 128,
   "brief": "A billiards table under one low lamp, with real spin. The cloth, the balls and where the camera stands change every mint. Drag out from the cue ball to aim and let go to shoot (further is harder, back to the ball cancels), press on the ball up close to set the spin, tap to move the camera, or hold while they roll to slow time.",
   "species": [
    [
     196,
     "Billiards",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-124",
   "name": "Ball Cradle",
   "fam": "Ball Cradle",
   "set": "Ball Cradle",
   "drop": 6,
   "supply": 128,
   "brief": "Polished balls hanging on threads in a row. They really pass the knock along, one out and one out, until the clicks fade into the whole group swaying. How many there are changes every mint. Drag a ball out to lift it (slide along the row first to grab more), tap to catch and steady one, or hold to slow time and watch the knock pass through.",
   "species": [
    [
     124,
     "Ball Cradle",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-204",
   "name": "Gold Crystals",
   "fam": "Gold Crystals",
   "set": "Gold Crystals",
   "drop": 6,
   "supply": 128,
   "brief": "A flask of hot clear solution in a dark lab. As it cools, thin gold plates form and drift down, dark until they catch the lamp and flash, settling into a glittering bed. The flask, the lamp, the crystal size and the colour of the gold change every mint. Hold to light the burner and melt them away (let go and they form again), or drag to swirl the flask.",
   "species": [
    [
     204,
     "Gold Crystals",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-465",
   "name": "Jar Aurora",
   "fam": "Jar Aurora",
   "set": "Jar Aurora",
   "drop": 6,
   "supply": 128,
   "brief": "A magnetised ball in a glass vacuum jar gathers a glow into two rings round its poles, and sometimes into a belt round its middle like a planet's rings. Which way the magnet points and the gas and its colour (violet air, blue argon, orange neon) change every mint. Drag to turn the ball, tap to pulse the voltage so the rings flare and ripple, or hold to let gas in so the glow spreads into a haze.",
   "species": [
    [
     465,
     "Jar Aurora",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-237",
   "name": "Night Vision",
   "fam": "Night Vision",
   "set": "Night Vision",
   "drop": 6,
   "supply": 128,
   "brief": "The night sky through a night vision tube, a round grainy field full of stars, the Milky Way, satellites and meteors over a dark wood. The tube colour and the sky change every mint. Drag to aim the tube, tap to switch the infrared lamp on or off, or hold to swing onto the bright planet or the Moon and watch the glare pull the field down (let go and it swings back).",
   "species": [
    [
     237,
     "Night Vision",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-322",
   "name": "Tintype Sea",
   "fam": "Tintype Sea",
   "set": "Tintype Sea",
   "drop": 6,
   "supply": 64,
   "brief": "A wet-plate photo of a rocky coast on a small black iron plate, with the swirly blur of an old brass lens. The spot (rocks in the surf, a cove, an island in the mist, tide flats, a breakwater) and the flaws change every mint. Tap to pour the developer and watch the picture rise, drag to set up a new plate on another bit of coast, or hold to tilt it into the window light so it flips to a negative.",
   "species": [
    [
     322,
     "Tintype Sea",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-334",
   "name": "Mars Sunset",
   "fam": "Mars Sunset",
   "set": "Mars Sunset",
   "drop": 6,
   "supply": 128,
   "brief": "A rover's camera on Mars as the sun sets, with a small white sun in a cold blue glow, a dull butterscotch sky and rocks in silhouette. The spot and the odd thing in the sky (Earth, a moon crossing the sun, an icy cloud) change every mint. Drag to pan the camera, tap to take the next shot a few minutes later, or hold to let a dust storm thicken until it goes dark.",
   "species": [
    [
     334,
     "Mars Sunset",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-522",
   "name": "Methane Sea",
   "fam": "Methane Sea",
   "set": "Methane Sea",
   "drop": 6,
   "supply": 64,
   "brief": "The shore of a methane sea on Titan, with orange haze for a sky and slow heavy swells rolling onto a beach of round ice cobbles. The weather, the beach and the sea change every mint. Tap to throw one of the cobbles, which tumbles up slowly and splashes down in a tall slow crown or skids to a stop on the stones, drag across the sea for a gust and big slow waves, or hold to bring a rain shaft drifting in over you.",
   "species": [
    [
     522,
     "Methane Sea",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-524",
   "name": "Cloud Balloon",
   "fam": "Cloud Balloon",
   "set": "Cloud Balloon",
   "drop": 6,
   "supply": 64,
   "brief": "A balloon drifting over an endless sea of yellow cloud on Venus, with long rolls streaming past in the wind, rifts glowing dull orange from the heat far below and a small white sun in a cream sky. The time of day, the kind of clouds and how high you float change every mint. Tap the cloud tops to make a bump of cloud swell up and slump back, drag to slide the clouds under the balloon, or hold to sink into the yellow fog (let go and you rise again).",
   "species": [
    [
     524,
     "Cloud Balloon",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-317",
   "name": "Slow Lightning",
   "fam": "Slow Lightning",
   "set": "Slow Lightning",
   "drop": 6,
   "supply": 64,
   "brief": "A lightning strike in slow motion. A branching leader steps down out of the cloud, sparks climb off a mast or a tree to meet it, and when one touches, a bright stroke lights up the cloud and the ground. What's standing in the field and how far away it is change every mint. Tap to send a new strike down there, drag sideways to scrub through it, or hold to freeze it.",
   "species": [
    [
     317,
     "Slow Lightning",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-533",
   "name": "Heat Lightning",
   "fam": "Heat Lightning",
   "set": "Heat Lightning",
   "drop": 6,
   "supply": 128,
   "brief": "A calm lake at night with a storm way across the water lighting up from inside, mirrored in the lake under the stars. What the storm looks like, how far off it is and the flash colour change every mint. Tap the cloud or its reflection and the next flashes come from there, drag across the lake to ruffle the reflection, or hold to build the storm until it flashes fast and crawls along the top.",
   "species": [
    [
     533,
     "Heat Lightning",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-035",
   "name": "Aurora Lake",
   "fam": "Aurora Lake",
   "set": "Aurora Lake",
   "drop": 6,
   "supply": 128,
   "brief": "A frozen lake in the far north at night under an aurora that hangs and folds like the real thing. The black ice mirrors the sky. The storm's colour and shape change every mint. Drag across the sky to send a surge along the curtains, hold to break them into a crown overhead, tap the sky for fast rays or tap the ice to make it sing.",
   "species": [
    [
     35,
     "Aurora Lake",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-262",
   "name": "Light Pillars",
   "fam": "Light Pillars",
   "set": "Light Pillars",
   "drop": 6,
   "supply": 64,
   "brief": "A long exposure on a freezing night toward a snowy town, where ice crystals in the air throw a pillar of light above every lamp, tall for near lamps and short for far ones. The town and the lamps change every mint, and rare ones get an aurora. Drag to pan, tap to send a breath of wind through so the pillars smear and settle, or hold to let the ice cloud thicken.",
   "species": [
    [
     262,
     "Light Pillars",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-539",
   "name": "Desert Arch",
   "fam": "Desert Arch",
   "set": "Desert Arch",
   "drop": 6,
   "supply": 128,
   "brief": "A sandstone arch framing the middle of the Milky Way over far mesas, with little pools in the rock reflecting the stars. The arch, where you stand, the moon and the hour change every mint. Drag to sweep a warm torch beam over the rock, tap a pool to break up its stars or tap the rock to blink the torch, or hold to run the night forward so the Milky Way swings up toward dawn.",
   "species": [
    [
     539,
     "Desert Arch",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-162",
   "name": "Sand Circle",
   "fam": "Sand Circle",
   "set": "Sand Circle",
   "drop": 6,
   "supply": 64,
   "brief": "A tiny male pufferfish digs a round nest into the seabed while the current wears it down. How far along it is and the shells he decorates with change every mint, with a rare visiting female. Drag to cut a groove and he comes and repairs it, tap to drop a bit of shell and he sets it on a ridge, or hold for a current that smooths it out.",
   "species": [
    [
     162,
     "Sand Circle",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-183",
   "name": "Koi Pond",
   "fam": "Koi Pond",
   "set": "Koi Pond",
   "drop": 6,
   "supply": 128,
   "brief": "A garden koi pond seen through the water from above, where the real waves bend the fish, mirror the trees and throw moving light on the stones. The koi and how many there are, the season, the water, the light, the bottom and the weather change every mint. Tap to drop pellets, drag a finger through the water and the fish shy away, or hold for rain and the koi sink.",
   "species": [
    [
     183,
     "Koi Pond",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-513",
   "name": "Sea Cave",
   "fam": "Sea Cave",
   "set": "Sea Cave",
   "drop": 6,
   "supply": 128,
   "brief": "Inside a sea cave where sunlight gets in under a low arch and lights the pool from below, throwing rippling light onto the rock roof. The cave, the swell, the water and the day outside change every mint. Tap the water to drop a pebble that sinks glowing silver, drag to push a swell in through the arch, or hold to let the tide rise so the arch narrows and the blue gets deeper.",
   "species": [
    [
     513,
     "Sea Cave",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-559",
   "name": "Sunset Surf",
   "fam": "Sunset Surf",
   "set": "Sunset Surf",
   "drop": 6,
   "supply": 128,
   "brief": "A tropical beach around sunset, where waves stand up with the light shining through them, break white and slide up the sand as thin lace, with palms dark behind you. The sky, the tide and where the sun sets change every mint. Drag to send in a set of bigger waves, or hold to set the sun and turn the sky red.",
   "species": [
    [
     559,
     "Sunset Surf",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "drop06-568",
   "name": "Salt Pans",
   "fam": "Salt Pans",
   "set": "Salt Pans",
   "drop": 6,
   "supply": 128,
   "brief": "A patchwork of shallow salt pans at sunset, each tinted from grey-blue to deep rose by how salty it is, with a stone windmill, salt heaps, flamingos far out and the sea beyond. Where you stand, the hour and the colours change every mint. Tap a pan to drop a pebble, drag sideways to turn the wind and spin the sails, or hold to let the sun go down (hold again to bring it back).",
   "species": [
    [
     568,
     "Salt Pans",
     ""
    ]
   ],
   "rt": "drop06",
   "touch": 1,
   "music": 1
  },
  {
   "key": "game:pyxcards",
   "game": "pyxcards",
   "species": []
  },
  {
   "key": "game:humdrum",
   "game": "humdrum",
   "species": []
  },
  {
   "key": "pyx:secrets",
   "award": "secrets",
   "species": []
  },
  {
   "key": "drop07-001",
   "name": "Humwhere Polaroid",
   "fam": "Hello, Humdrum!",
   "set": "Humwhere",
   "drop": 7,
   "brief": "A polaroid someone took in Humdrum during launch week: a real spot in the town, at some hour, in some weather, with whoever wandered into frame. Now and then something odd wanders in too.",
   "species": [
    [
     1,
     "Humwhere Polaroid",
     ""
    ]
   ],
   "rt": "drop07",
   "touch": 1,
   "inkless": true,
   "omniPiece": "humwhere-polaroid",
   "traitsOff": [
    "Mirrored"
   ]
  },
  {
   "key": "di-501",
   "name": "Snow Dome",
   "fam": "Shelf Treasures",
   "set": "Shelf Treasures",
   "brief": "A snow globe on a study table, frosty windowsill, bookshelf, brick mantel or attic beam: a cabin with chimney smoke, village, lighthouse, town square, turning windmill, snowman or chugging viaduct train under a glass dome on a turned plinth, wind-up music box, stepped pedestal or clawfoot stand. Tap to shake and burst snow; drag inside the glass to stir a swirling vortex. In homage to the Little Blizzard collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     501,
     "Snow Dome",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-502",
   "name": "Mirror Tube",
   "fam": "Shelf Treasures",
   "set": "Shelf Treasures",
   "brief": "Looking down a kaleidoscope: beads, faceted gems, filigree rings or ribbon swirls tumble inside six-, eight-, ten-, twelve-fold or chiral pinwheel mirrors, framed in a brass barrel, octagonal box, open teleidoscope, tabletop stand or star bezel. Tap to tumble with a prism flash; drag to twist the mirrors and steer the glass.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     502,
     "Mirror Tube",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-503",
   "name": "Record Player",
   "fam": "Shelf Treasures",
   "set": "Shelf Treasures",
   "brief": "A spinning turntable seen at a slant: mid-century Hi-Fi plinth, open portable suitcase player, club DJ deck with strobe tower, sleek minimalist slab or retro speaker console, playing 12\" LPs or 7\" singles on black, coloured, splatter, split or bullseye vinyl. Tap to lift/drop the needle or scratch-pop; drag across the disc to scratch or cue.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     503,
     "Record Player",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-504",
   "name": "Noodle Soup",
   "fam": "Teahouse",
   "set": "Teahouse",
   "brief": "A steaming bowl of noodle soup seen from above in varied dining settings — classic counter, bento tray, square bowl, or gyoza set — with rich broths, signature toppings, and shifting lamp or midnight neon light. Tap to lift noodles right where you touch; drag to stir the broth.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     504,
     "Noodle Soup",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-505",
   "name": "Hot Air Balloons",
   "fam": "Skyward",
   "set": "Skyward",
   "brief": "Hot air balloons in varied fleets (festivals, close-ups, convoys, solo drifts or a vintage dirigible) rise over river valleys, red-rock canyons, alpine peaks, sea cliffs or cloud seas at dawn, morning, golden hour, dusk or night glow. Tap to fire a burner burst; hold and drag to steer the wind thermal.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     505,
     "Hot Air Balloons",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-506",
   "name": "Rocket Launch",
   "fam": "Skyward",
   "set": "Skyward",
   "brief": "Classic, heavy tri-booster, slender needle, retro-finned or twin-pod rockets launch from coastal pads, desert mesas, snowy tundra, mountain highlands or offshore barges across dusk, floodlit night, dawn, day or eclipse skies. Tap to launch or fire a boost; hold to rev on the pad or drag in flight to steer. In homage to the Liftoff collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     506,
     "Rocket Launch",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-507",
   "name": "Blossom Season",
   "fam": "Skyward",
   "set": "Skyward",
   "brief": "Cherry trees in full or weeping blossom atop a hill, along a bridged canal, beside a garden path, in a stone courtyard or overhanging a moon pond, across morning, golden hour, misty dawn, evening or starlit night. Tap to shake loose a shower of petals or ripple water; drag to sweep a petal-swirling gust.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     507,
     "Blossom Season",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-508",
   "name": "Gutter Regatta",
   "fam": "Outdoors",
   "set": "Outdoors",
   "brief": "Folded paper boats — classic sails, twin-sail schooners, steamers or flotillas — afloat in a rain puddle by a kerb, cobbles, park grass, winding stream or wooden boardwalk. Tap to drop another boat; drag to push a wake and herd them.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     508,
     "Gutter Regatta",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-509",
   "name": "Laundry Day",
   "fam": "Outdoors",
   "set": "Outdoors",
   "brief": "A line of washing in the wind — sheets, shirts, dresses, towels, trousers, socks or bunting — pegged out in a garden, between balconies, above seaside dunes or on a hillside at noon, golden hour, morning mist or dusk. Drag to blow gusts; tap a garment to flick it.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     509,
     "Laundry Day",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-510",
   "name": "Beehive",
   "fam": "Outdoors",
   "set": "Outdoors",
   "brief": "A beehive in a sunlit garden: stacked painted boxes, a coiled straw skep, an open honeycomb cutaway, or an orchard tree hollow, with lavender, poppies, daisies or sunflowers. Tap to bloom a flower and summon bees; drag to lead the swarm.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     510,
     "Beehive",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-511",
   "name": "Volcano",
   "fam": "Small Hours",
   "set": "Small Hours",
   "brief": "An island volcano at night: tall fountains, a wide caldera lake, an ash plume with lightning, or a rare twin peak, framed by open sea, jungle palms, a coastal village, or basalt sea stacks. Tap to erupt or call lightning; hold and drag to bend the wind and embers. In homage to the Lava Lake collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     511,
     "Volcano",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-512",
   "name": "Night Tram",
   "fam": "Small Hours",
   "set": "Small Hours",
   "brief": "A lit tram glides through a night city: classic single car, double set, tall double-decker, or open-air streetcar passing neon downtown shops, a moonlit canal, park trees, stone viaduct arches, or festive market garlands in rain, snow, fog, or amber dusk. Tap to ring or hail; drag to control speed.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     512,
     "Night Tram",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-513",
   "name": "Night Stall",
   "fam": "Small Hours",
   "set": "Small Hours",
   "brief": "A glowing street food cart in a dark night alley: noodles, glowing charcoal skewers, stacked bamboo dumpling steamers, or a sizzling griddle under a striped awning or swaying noren curtains, with rain, snow, clear stars, or drifting autumn leaves and an occasional alley cat or parked bicycle. Tap to lift the lid or swing the lantern; drag to steer the breeze.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     513,
     "Night Stall",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-514",
   "name": "Pancake Stack",
   "fam": "Kitchen",
   "set": "Kitchen",
   "brief": "A warm stack of pancakes across four breakfast settings (Morning Sun, Diner Booth, Porch Breeze, Midnight Snack) with berries, banana, honeycomb, whipped cream or matcha glaze, melting butter, glossy syrup drips and steam. Tap to drop a fresh butter pat and syrup splash; hold and drag to steer a live syrup stream across the stack.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     514,
     "Pancake Stack",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-515",
   "name": "Tea Kettle",
   "fam": "Kitchen",
   "set": "Kitchen",
   "brief": "A kettle heating on the stove across four kitchen backdrops (Tiled Wall, Window Sill, Copper Rack, Wood Stove) with gas flames or glowing coils, rising steam that builds to a rattling whistle, and an oven mitt that lifts it off the heat. Tap to trigger a whistle burst or lift; hold and drag up to lift the kettle or sideways to dial the burner.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     515,
     "Tea Kettle",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-516",
   "name": "Bakery Window",
   "fam": "Kitchen",
   "set": "Kitchen",
   "brief": "A cosy neighbourhood bakery window from the street across seasons (Winter, Rain, Spring, Autumn), times of day (Dawn, Evening, Golden Hour, Midnight) and storefronts (Classic Awning, Arched Timber, Artisan Brick), with loaves, cakes, croissants or a napping window cat. Tap to summon a fresh steaming tray; hold and drag to wipe condensation off the glass.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     516,
     "Bakery Window",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-517",
   "name": "Beach Huts",
   "fam": "Seaside",
   "set": "Seaside",
   "brief": "A row of painted beach huts on the promenade, sand, or timber stilts, with bunting or twilight string-lights strung from roof to roof. Doors swing open to show deckchairs, kettles, and towels while waves roll in and gulls glide by. Tap huts, sky, or sea, or drag to whip a breeze.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     517,
     "Beach Huts",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-518",
   "name": "Sandcastle",
   "fam": "Seaside",
   "set": "Seaside",
   "brief": "A sandcastle close up on the beach—bucket towers, drip spires, twin-tower fortress, or tiered citadel—with shells, starfish, or a scuttling beach crab beside the moat. The tide creeps in and wears the walls down before rebuilding. Tap sea for waves, tap castle to mend, or drag to sculpt.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     518,
     "Sandcastle",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-519",
   "name": "Harbour Boats",
   "fam": "Seaside",
   "set": "Seaside",
   "brief": "Small trawlers, rigged sailboats, tugboats, or regatta-flagged craft bobbing at their moorings beside a stone quay, lighthouse, or timber boathouse, with cottages reflected in the ripples and gulls perching on masts. Tap boats, water, or sky, or drag a wake across the harbour.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     519,
     "Harbour Boats",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-520",
   "name": "Pumpkin Patch",
   "fam": "Turn of the Year",
   "set": "Turn of the Year",
   "brief": "Pumpkins on the vine in a field at dusk, twilight, midnight, harvest moon or storm, arranged in a classic patch, heirloom row, stacked trio, harvest wagon or ghost patch. Carved jack-o-lanterns flicker in the breeze beside a scarecrow, fence, corn shocks, barn or oak, visited by fireflies, bats, an owl or a black cat. Tap a pumpkin to light or blow it out, tap the sky for a shooting star, or drag to swirl an autumn gust.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     520,
     "Pumpkin Patch",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-521",
   "name": "Autumn Leaves",
   "fam": "Turn of the Year",
   "set": "Turn of the Year",
   "brief": "A maple, oak, birch, weeping willow or golden ginkgo in full autumn colour beside a park bench, winding path, stone bridge, Victorian lamp or picnic blanket, in golden hour, crisp morning, misty dawn, twilight or sunshower. Leaves spiral down and heap up while squirrels, songbirds, hedgehogs or a red fox visit. Tap to shake the tree or pop the pile; drag to sweep a swirling autumn vortex. In homage to the Leaf Heap collection from Drop 04.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     521,
     "Autumn Leaves",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-522",
   "name": "Snowman",
   "fam": "Turn of the Year",
   "set": "Turn of the Year",
   "brief": "A snowman in a cottage garden, lamp-lit park, pine woods, frozen pond or fairy-lit village square, at dusk, starry night, snowy day, aurora or pink dawn, wearing a top hat, bobble hat, bucket, earmuffs, Santa cap or winter crown, with robins, cardinals, a snow pup, mini snowman or glowing hand-lantern. Tap him to throw a snowball or pop his hat, tap elsewhere to call a bird, or drag to swirl a blizzard. In homage to the Ice Bits collection from Drop 02.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     522,
     "Snowman",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-523",
   "name": "Penguins on Ice",
   "fam": "Critter Call",
   "set": "Critter Call",
   "brief": "A lively penguin colony on drifting ice floes, rocky shores, twin floes, or sculpted glacier arches under midday sun, golden low sun, polar dawn, snowstorms or swaying aurora. Kings, gentoos, rockhoppers, chinstraps and emperors waddle, toboggan and dive, with rare sightings of fishing holes, orca fins or ice lanterns. Tap the sea to toss a fish, tap a penguin to launch a slide or dive, or hold and drag a fish lure or snow breeze.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     523,
     "Penguins on Ice",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-524",
   "name": "Moonlit Owl",
   "fam": "Critter Call",
   "set": "Critter Call",
   "brief": "A nocturnal owl perched on an oak bough, pine branch, fence post, tree hollow or mossy stone arch beneath a silver, gold, amber, misty or aurora moon: barn, tawny, snowy, great horned or spectacled, occasionally joined by a tiny fluffy owlet. It swivels its head, blinks, ruffles and hoots cold breath puffs. Tap to hoot and launch a luna moth, or hold and drag a glowing lure for the owl to follow.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     524,
     "Moonlit Owl",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-525",
   "name": "Frog Pond",
   "fam": "Critter Call",
   "set": "Critter Call",
   "brief": "Pond frogs lounging on lily pads, mossy logs, wet stepping stones, or beneath hanging willows across golden evenings, misty mornings, purple dusks, moonlit nights and sunshowers. They puff their throats, croak, and leap between pads while dragonflies, fireflies, tadpoles or koi drift by. Tap water to make ripples and jump frogs, tap near a frog to snap its tongue, or drag a glowing bug or pond wake. In homage to the Pond Pocket collection from Drop 02.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     525,
     "Frog Pond",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-526",
   "name": "Train Window",
   "fam": "Journeys",
   "set": "Journeys",
   "brief": "Looking out of a train window, a cup trembling on the little table as posts, bushes, villages and far ridges glide past in parallax. Fields, coast, mountains, snow or red canyon; morning, dawn, golden hour, starry night or aurora; classic, timber sleeper, maroon, navy express or Pullman dining carriage; plus rare Starlight Express, Submarine Rail and Ion Slipstream editions. In homage to the Lower Berth collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     526,
     "Train Window",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-527",
   "name": "Paper Planes",
   "fam": "Journeys",
   "set": "Journeys",
   "brief": "Folded paper planes glide, swoop and loop the loop across a sunny classroom, over attic rooftops, through a sunlit library or across an arched stone courtyard, leaving trails as they go. White, lined, coloured, newsprint or metallic foil paper; morning, golden hour, dusk or rainy light; plus rare Circuit Gliders, Damascus Darts and Eclipse Wings editions.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     527,
     "Paper Planes",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-528",
   "name": "Cable Car",
   "fam": "Journeys",
   "set": "Journeys",
   "brief": "A cable car cabin glides up its cable over a valley town, high peaks above clouds, a blue glacier or a stone-bridge gorge, swinging over the pylon while another car descends behind. Spring, summer, autumn or winter; day, dawn, sunset or starry night with lit cabins; plus rare Cryo Lift, Aurora Ice and Cloud Kingdom editions.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     528,
     "Cable Car",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-529",
   "name": "Fish Bowl",
   "fam": "Home Comforts",
   "set": "Home Comforts",
   "brief": "A goldfish bowl (round, drum, tall vase or stemmed pedestal) on a sill or shelf under morning, golden, rainy or lamp light, with waving kelp, a tiny castle, driftwood, treasure chest or floating lotus. Tap to feed or ripple the glass; hold and drag to guide the fish. Rare Legendary editions: Cosmic Orb, Vector Reef, Platinum Vault.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     529,
     "Fish Bowl",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-530",
   "name": "Cat Window",
   "fam": "Home Comforts",
   "set": "Home Comforts",
   "brief": "A cat (or cat and kitten!) sits on the inside window sill watching snow dusk, rain, morning sun, starry night or sunset through transom, arched, mullioned or attic dormer windows. Tap the glass for a visitor, tap the cat to make it purr, or drag a laser dot it tracks. Rare Legendary editions: Neon Overlook, Starship Portal, Hexlight Arena.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     530,
     "Cat Window",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-531",
   "name": "Bath Bubbles",
   "fam": "Home Comforts",
   "set": "Home Comforts",
   "brief": "A clawfoot, sunken tile, hammered copper or cedar ofuro bath heaped with breathing foam (snow white, lavender, rose petal or ocean fizz) and bobbing bath toys (rubber duck, crowned duck, toy boat, bath frog or mini sub). Tap bubbles to pop, tap the faucet for a splash, or drag to blow shimmering bubbles. Rare Legendary editions: Hot Spring Onsen, Cauldron Brew, Galaxy Soak.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     531,
     "Bath Bubbles",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-532",
   "name": "Moon Lander",
   "fam": "Countdown",
   "set": "Countdown",
   "brief": "A four-legged foil lander descends onto cratered moon terrain beneath Earth or a ringed giant, blowing dust sideways as it settles. The hatch opens and a suited explorer hops out across the surface. Hold and drag to fire manual thrusters and steer the craft; tap the ground for beacons and hops, or tap the sky for meteors. In homage to the Far Rover collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     532,
     "Moon Lander",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-533",
   "name": "Observatory Dome",
   "fam": "Last Light",
   "set": "Last Light",
   "brief": "An observatory dome perched on a hilltop under a starlit sky, with a warm lamp glowing in its doorway and a winding mountain path below. The dome rotates, slides open its shutter, and aims its telescope across the heavens. Hold and drag to steer the telescope and shine a guide beam; tap the sky for shooting stars and constellations.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     533,
     "Observatory Dome",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-534",
   "name": "Ice Cream Cones",
   "fam": "Treats",
   "set": "Treats",
   "brief": "Chunky pixel ice cream cones piled with flavoured scoops and toppers across beach, boardwalk, park and parlour backdrops in shifting summer light, melting with juicy drips. Tap a cone to bounce it and scatter sprinkles, or hold and drag a warm sunbeam to melt scoops.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     534,
     "Ice Cream Cones",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-535",
   "name": "Popcorn",
   "fam": "Treats",
   "set": "Treats",
   "brief": "A glowing glass popcorn machine with a tilting steel kettle, hinged lids, and tumbling puffs pouring into striped cups or carnival buckets across fairground, cinema, retro diner, and movie night backdrops. Tap anywhere to pop a burst or drag to steer the kettle and swirl puffs. In homage to the Kettle Pop collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     535,
     "Popcorn",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-536",
   "name": "Dumplings",
   "fam": "Treats",
   "set": "Treats",
   "brief": "A woven bamboo steamer on a lit table across noodle bar, tea house, morning dim sum and lantern alley settings: the lid lifts in curling steam over plump dumplings with dipping sauce, chopsticks, and optional tea. Tap dumplings to jiggle them or hold and drag to slide the lid and swirl the steam. In homage to the Little Steamers collection from Drop 02.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     536,
     "Dumplings",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-537",
   "name": "Windmill",
   "fam": "Country",
   "set": "Country",
   "brief": "An old windmill on a hill above the fields — brick, whitewashed, weatherboarded or stone — its four sails turning in the country wind across seasons and skies from noon to moonlit night and storm. Tap to burst a gust and scatter seeds; hold and drag to steer the wind and spin the sails. In homage to the Mill Mound collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     537,
     "Windmill",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-538",
   "name": "Crow Scarer",
   "fam": "Country",
   "set": "Country",
   "brief": "A scarecrow in a straw hat and patched coat standing in wheat, corn, sunflowers or pumpkins under golden light, sunset, overcast drizzle or harvest moon. Crows — and sometimes a barn owl or field cat — keep him company. Tap to startle the crows and bounce his hat; hold and drag to sway him. In homage to the Scarecrow collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     538,
     "Crow Scarer",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-539",
   "name": "Duck Pond",
   "fam": "Country",
   "set": "Country",
   "brief": "A village duck pond with a willow or blossom bough trailing its fronds, reeds in the near corner, and a wooden footbridge, stone arch, stepping stones or landing pier at the far bank. A mother duck or swan leads her ducklings in a loop while a drake tips up for bread. Tap to toss bread; hold and drag to ripple the pond.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     539,
     "Duck Pond",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-540",
   "name": "Rainbow Umbrellas",
   "fam": "Out and About",
   "set": "Out and About",
   "brief": "A rainy square seen from straight above: bright umbrellas drifting over wet cobbles, a zebra crossing, a circular courtyard, a canal bridge or flagstones, with puddles, leaves, paper boats or ducklings. Tap umbrellas to twirl them, tap the ground for ripples, or drag to swirl the wind.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     540,
     "Rainbow Umbrellas",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-541",
   "name": "Sledge Run",
   "fam": "Out and About",
   "set": "Out and About",
   "brief": "A snowy hill at the end of the day: children in bobble hats whizz down on wooden sledges, plastic runners, toboggans or snow tubes past a cottage, snowman, ski jump, pine lodge or windmill, and trudge back up. Tap to launch or boost a rider, or drag to sculpt a jump. In homage to the Sledging Hill collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     541,
     "Sledge Run",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-542",
   "name": "Ice Skating Pond",
   "fam": "Out and About",
   "set": "Out and About",
   "brief": "A frozen pond on a winter evening: skaters in bobble hats glide in loops, figure-eights, pairs or hockey games beneath a lakeside hut, park gazebo, stone bridge, town square or crackling bonfire, mirrored in glossy ice. Tap skaters to twirl them, or drag on the ice to carve glowing tracks. In homage to the Open Rink collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     542,
     "Ice Skating Pond",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-543",
   "name": "Flower Stall",
   "fam": "Market Day",
   "set": "Market Day",
   "brief": "A close-up street flower stall with buckets of tulips, sunflowers, roses and daisies under a striped awning, varying from sunlit mornings to lantern-lit night markets and garden carts. Tap blooms for a petal burst, tap the seller to wrap a bouquet, or hold and drag to steer the wind.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     543,
     "Flower Stall",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-544",
   "name": "Lemonade Stand",
   "fam": "Market Day",
   "set": "Market Day",
   "brief": "A close-up summer lemonade stand with a glass pitcher of citrus slices and floating ice pouring into a cup, set against gardens, boardwalk beaches, town streets or twilight porches. Tap the jug to pour on demand, tap anywhere to beckon the visitor, or hold and drag to guide it.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     544,
     "Lemonade Stand",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-545",
   "name": "Food Truck",
   "fam": "Market Day",
   "set": "Market Day",
   "brief": "A close-up street food truck with its side hatch propped open on a glowing kitchen, serving burgers, tacos, ramen, pancakes or pizza under sunset, rainy or starry skies. Tap the grill to toss food high, tap the lights to pulse them, or hold and drag to bend the steam.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     545,
     "Food Truck",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-546",
   "name": "Knitting",
   "fam": "Handmade",
   "set": "Handmade",
   "brief": "A handmade scarf growing stitch by stitch on two needles across four cozy settings (wingback armchair, hearthside, window nook, or porch rocker), with varied knit patterns (stockinette, fair isle, cable, lace) and a curious companion batting the yarn ball. Tap to stitch or swat; hold and drag to dangle the yarn. Includes 3 transformative 1/400 Legendary editions.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     546,
     "Knitting",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-547",
   "name": "Sewing Machine",
   "fam": "Handmade",
   "set": "Handmade",
   "brief": "A classic unbranded sewing machine in four workshops (window, tailor atelier, spool wall, or glass conservatory), feeding patterned cloth under a glowing bulb with bold stitches, spinning wheel, and scissors. Tap to switch stitch patterns or snip scraps; hold and drag to steer live seams. Includes 3 transformative 1/400 Legendary editions.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     547,
     "Sewing Machine",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-548",
   "name": "Pottery Wheel",
   "fam": "Handmade",
   "set": "Handmade",
   "brief": "Clay spinning on a potter's wheel across four workshops (sunlit shelves, kiln room, garden doorway, or tea barn) as two wet hands centre, open, pull and shape a bowl, vase, jug, jar or bottle. Tap to kick and stamp decorative rings; hold and drag to sculpt the live silhouette. Includes 3 transformative 1/400 Legendary editions.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     548,
     "Pottery Wheel",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-549",
   "name": "Butterflies",
   "fam": "Buttercup Patch",
   "set": "Buttercup Patch",
   "brief": "A summer garden bush close up — buddleia cones, lavender spikes, sunflowers or wild roses against a hedge, picket fence or stone wall — with butterflies basking and fluttering in noon sun, morning mist, golden hour, sunshowers or firefly twilight. Tap to burst pollen and startle them; hold and drag a sunbeam lure they gather around. In homage to the Wing Dome collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     549,
     "Butterflies",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-550",
   "name": "Snail Race",
   "fam": "Buttercup Patch",
   "set": "Buttercup Patch",
   "brief": "Down at snail height on a wet garden path, terracotta saucer, mossy board, stepping stones or brick wall, two numbered garden snails creep toward a leaning chalk line and a strawberry, curly lettuce, peach or mushroom prize. Tap a snail to cheer it on; hold and drag ahead of it to dangle a lure. In homage to the Snail Ring collection from Drop 04.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     550,
     "Snail Race",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-551",
   "name": "Dandelion Clocks",
   "fam": "Buttercup Patch",
   "set": "Buttercup Patch",
   "brief": "Dandelion clocks close up in a meadow, hillside ridge, garden fence or hilltop vista at golden hour, morning dew, crimson dusk, overcast mist or starlit night. Gusts lift parachute seeds away while heads go bald and fresh flowers rise. Tap to blow a cloud of seeds; hold and drag to paint swirling wind.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     551,
     "Dandelion Clocks",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-552",
   "name": "Night Bus",
   "fam": "Late Night",
   "set": "Late Night",
   "brief": "A lit night coach — single-deck, double-deck, articulated, or tram — pulls into a late stop in rain, fog, snow, or starlight, with warm windows, sleepy passengers, and a waiting commuter, couple, dog walker, or stray cat. Tap to ring the bell, flash the horn, wave at riders, or splash puddles; hold and drag to sweep a torch beam and blow the rain. In homage to the Top Deck collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     552,
     "Night Bus",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-553",
   "name": "Laundromat at Night",
   "fam": "Late Night",
   "set": "Late Night",
   "brief": "A glowing laundromat window on a dark street late at night: stacked or mega-drum machines tumbling colourful wash, a folding table or neon OPEN door, and a night-owl reading, dozing over coffee, chatting, or sharing the warmth with a curled cat. Tap machines to turbo-spin with suds; drag across the glass to wipe rain and trail bubbles. In homage to the Spin Cycle collection from Drop 04.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     553,
     "Laundromat at Night",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-554",
   "name": "Drive-in Screen",
   "fam": "Late Night",
   "set": "Late Night",
   "brief": "A drive-in cinema under stars, meteors, or fireflies: near cars, convertibles, or pickup trucks facing a glowing outdoor screen playing Sunset, Balloon, Island, Space, or Western reels that cut in close, with flickering screen light along the roofs and a warm snack or popcorn hut. Tap the screen to cut reels, cars to flash headlights, or the sky for shooting stars; drag to sweep a projector beam. In homage to the Second Feature collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     554,
     "Drive-in Screen",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-555",
   "name": "Seagulls",
   "fam": "Harbour Wall",
   "set": "Harbour Wall",
   "brief": "Herring gulls close up at the water’s edge, squabbling over a paper cone of chips, ice cream, or seaside tray—across sunlit promenades, timber jetties, stone seawalls, and breezy boardwalks. Tap anywhere to toss a chip for the flock; hold and drag to lure the gulls. In homage to the Gull Escort collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     555,
     "Seagulls",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-556",
   "name": "Ferry Crossing",
   "fam": "Harbour Wall",
   "set": "Harbour Wall",
   "brief": "A car ferry, double-ender, paddle steamer, or island mail ship crossing the sound—wake arms fanning out behind while gulls, buoys, yachts, or leaping dolphins share the crossing against sliding villages, fjords, lighthouses, and suspension bridges. Tap to blast the horn or splash the water; hold and drag to aim a beam and rev the engines. In homage to the Gull Escort collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     556,
     "Ferry Crossing",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-557",
   "name": "Pier Fishing",
   "fam": "Harbour Wall",
   "set": "Harbour Wall",
   "brief": "Someone on a stool at the end of a coastal pier—timber, lantern-lit, bait-hut, or granite jetty—rod out over the swell with a terrier, collie, pier cat, or waiting gull beside the bucket. Tap to cast and trigger an instant bite at that spot; hold and drag to jiggle the float and reel in.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     557,
     "Pier Fishing",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-558",
   "name": "Fireplace",
   "fam": "Fireside",
   "set": "Fireside",
   "brief": "A brick, stone, painted, copper or cast-iron hearth at night with snow, rain, starlight, aurora or solstice garlands. A rocking chair with a throw rocks gently beside a curled dog, cat or fox, and stepped firelight breathes across the room. Tap to poke the fire, wake the pet or push the chair; hold and drag to fan the flames.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     558,
     "Fireplace",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-559",
   "name": "Bedside Radio",
   "fam": "Fireside",
   "set": "Fireside",
   "brief": "A wooden or enamel valve radio on a bedside table late at night, its dial glowing while notes rise from the speaker and water shivers in the glass beside it. Tap to change station or switch the lamp; drag across the dial to tune manually.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     559,
     "Bedside Radio",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-560",
   "name": "Houseplants",
   "fam": "Fireside",
   "set": "Fireside",
   "brief": "A sunlit, rainy or twilight windowsill crowded with potted houseplants—monstera, ribbed cactus, snake plant, blooming geraniums and trailing ivy—swaying in the breeze while a watering can visits to pour shimmering drops. Tap a pot to water and bloom it, or drag to steer the watering can. In homage to the Sill Folk collection from Drop 02.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     560,
     "Houseplants",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-561",
   "name": "Toaster",
   "fam": "Cookout",
   "set": "Cookout",
   "brief": "A breakfast toaster on a lit kitchen counter with toast, bagels, or waffles popping from glowing slots, fresh butter or jam spreading on the plate, and changing morning, rainy, or midnight windows. Tap to pop or toast, or drag to heat and spread.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     561,
     "Toaster",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-562",
   "name": "Pizza Oven",
   "fam": "Cookout",
   "set": "Cookout",
   "brief": "A domed wood-fired oven in a twilight, snowy, or rainy garden, its arched mouth glowing. Flames curl under the dome while a pizza slides in and out on a wooden peel; tap to toss a log or slide the peel, or drag to fan the flames.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     562,
     "Pizza Oven",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-563",
   "name": "Picnic",
   "fam": "Cookout",
   "set": "Cookout",
   "brief": "A picnic blanket spread across a sunlit meadow, cherry grove, autumn park, lakeside, or lantern-lit twilight lawn, set with a wicker hamper, fresh feast, and cool drinks. Ants, butterflies, ladybugs, or a robin visit; tap to drop crumbs or drag to sweep the breeze.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     563,
     "Picnic",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-564",
   "name": "Rice Terraces",
   "fam": "Picking Time",
   "set": "Picking Time",
   "brief": "Stepped hillside rice terraces mirroring morning, noon, golden, monsoon or moonlit skies. A straw-hatted farmer wades along the nearest step pushing seedlings into the mud while egrets, ducks, water buffalo or a stilt hut animate the upper pools. Tap to splash & plant, or drag a breeze across the water. In homage to the Paddy Steps collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     564,
     "Rice Terraces",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-565",
   "name": "Vineyard Harvest",
   "fam": "Picking Time",
   "set": "Picking Time",
   "brief": "Rows of sunlit or twilight vines heavy with purple, green, ruby or frost grapes below a hillside farmhouse, windmill, bell tower or stone aqueduct. A picker snips bunches into a basket and tips them into the cart; tap bunches to pop loose berries or drag to sweep a harvest gust.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     565,
     "Vineyard Harvest",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-566",
   "name": "Apple Orchard",
   "fam": "Picking Time",
   "set": "Picking Time",
   "brief": "A big apple tree in afternoon, morning, golden, autumn or blossom light, hung with red, golden, blush or green apples and a wooden ladder leaning in. A picker drops apples into the basket while a hedgehog, songbird, cider crate or split fence animates the orchard. Tap to shake branches or drag a breeze. In homage to the Windfalls collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     566,
     "Apple Orchard",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-567",
   "name": "Wind Chimes",
   "fam": "Trinkets",
   "set": "Trinkets",
   "brief": "Wind chimes hanging from a porch beam, pagoda arch or driftwood bar against sunny, golden, misty, rainy or moonlit gardens. Tubes swing and ring with musical arcs and notes, while petals, fireflies or hummingbirds drift past. Tap to strike or send a gust; drag across to strum.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     567,
     "Wind Chimes",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-568",
   "name": "Pocket Watch",
   "fam": "Trinkets",
   "set": "Trinkets",
   "brief": "A pocket watch lying on its chain under a warm desk lamp: open face, hunter lid, skeleton gearwork, moonphase or chronograph, on velvet, walnut, antique chart or a watchmaker mat. Tap to wind and spin time; hold and drag to scrub the hands and tilt the gleam. In homage to the Under the Loupe collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     568,
     "Pocket Watch",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-569",
   "name": "Bubble Wand",
   "fam": "Trinkets",
   "set": "Trinkets",
   "brief": "A hand waving a round, star, heart, double-ring or giant-hoop bubble wand across flower gardens, picket fences, seaside piers, meadows or twilight rooftops. Iridescent soap bubbles swell, wobble and pop into droplets. Tap to pop or aim a fresh bubble; hold and drag to wave the wand and stream a ribbon of bubbles.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     569,
     "Bubble Wand",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-570",
   "name": "Toy Train",
   "fam": "Playroom",
   "set": "Playroom",
   "brief": "A chunky toy steam train rolls round its oval track on the playroom floor, puffing cotton-wool smoke past a wooden station, toy trees and a picture-book tunnel, block bridge or circus tent. Standard prints vary the engine, layout, consist, light and make; rare editions turn the railway into a Starlight Express, a futuristic Starport Maglev or an electric Arc-Grid Runner. Tap to blow the whistle or drag to drive the throttle.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     570,
     "Toy Train",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-571",
   "name": "Dolls' House",
   "fam": "Playroom",
   "set": "Playroom",
   "brief": "A wooden dolls' house with its front swung open on a quiet evening in the playroom, every little room lit by its own tiny lamp while peg dolls potter between floors and a house cat naps by the hearth. Standard prints vary the architecture, paint, time of day, wallpapers and cast; rare editions transform it into a Haunted Manor, a laser-wireframe Neon Gridhouse or a zero-G Orbital Penthouse. Tap a room to switch its lamp or drag to sweep a lantern beam.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     571,
     "Dolls' House",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-572",
   "name": "Rocking Horse",
   "fam": "Playroom",
   "set": "Playroom",
   "brief": "A carved wooden rocking horse with a painted saddle and a swinging wool mane in a bright nursery. Standard prints vary the coat, build (bow rocker, swing stand, carousel pole or rare unicorn), saddle, nursery decor and light; rare editions reimagine it as a midnight Carousel Night steed, a molten Magma Ironhorse or a glowing Constellation star-chart horse. Tap to give it a push or drag left and right to rock it by hand.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     572,
     "Rocking Horse",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-573",
   "name": "Hedgehog",
   "fam": "Backyard Callers",
   "set": "Backyard Callers",
   "brief": "A hedgehog trundling across a dusk garden lawn beneath a cottage window, garden lantern, fairy-lit archway, glowing greenhouse or mossy hollow log. It sniffs, munches, and rustles leaves—sometimes trailed by a tiny hoglet, fireflies, mushrooms or dewy rain. Tap the hedgehog to curl it up, tap the grass to toss a treat it runs to eat, or drag a warm torchlight across the garden.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     573,
     "Hedgehog",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-574",
   "name": "Squirrel",
   "fam": "Backyard Callers",
   "set": "Backyard Callers",
   "brief": "A squirrel perched on an oak bough, garden fence, birch fork, mossy stone wall or tree hollow across autumn, golden dusk, spring blossom, winter frost or misty dawn. It nibbles a nut, scampers along, climbs down head-first to bury one in the ground and races back up. Tap anywhere to toss it a nut, tap the squirrel for a tail-flick chatter, or drag to rustle leaves.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     574,
     "Squirrel",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-575",
   "name": "Christmas Lights",
   "fam": "Festive",
   "set": "Festive",
   "brief": "A winter holiday scene lit by strings of jewel-bright bulbs and a glowing gold star: a snowy town square, a canal footbridge with shimmering reflections, a cozy lantern-canopied alley or a festive market plaza, with walkers, carollers, a sleigh or a rare reindeer.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     575,
     "Christmas Lights",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-576",
   "name": "Gingerbread House",
   "fam": "Festive",
   "set": "Festive",
   "brief": "A handcrafted gingerbread cottage, chalet, turret tower or twin-gable manor on a plate, lit from within by a flickering candle behind boiled-sweet windows. Delicate icing sugar drifts down, chimney steam curls up, and every print bakes its own build, roof, kitchen setting, sweets and plate charm.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     576,
     "Gingerbread House",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-577",
   "name": "Terrarium",
   "fam": "Specimen Shelf",
   "set": "Specimen Shelf",
   "brief": "A miniature glass garden on a sunlit, rainy, moonlit, or lamp-lit sill: six distinct vessels, moss or desert flora, bonsai, orchids, mushrooms, and a living snail, ladybird, frog, or beetle inside. Mist gathers and beads run down the glass. Tap to spritz water droplets or wake the creature; drag to wipe the glass clear.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     577,
     "Terrarium",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-578",
   "name": "Satellite",
   "fam": "Specimen Shelf",
   "set": "Specimen Shelf",
   "brief": "A miniature spacecraft—relay, space telescope, modular station, or deep probe—orbiting above night cities, a ringed gas giant, polar auroras, red dunes, or ocean cyclones. Tap anywhere to send a targeted ping; hold and drag to steer the tracking beam.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     578,
     "Satellite",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-579",
   "name": "Ant Farm",
   "fam": "Specimen Shelf",
   "set": "Specimen Shelf",
   "brief": "A slim glass ant farm—wooden, terracotta, lab-ruled, or greenhouse-capped—filled with layered, desert, rainbow, volcanic, or translucent aqua gel. Ants dig tunnels to rooms with eggs and stores, and forage oak leaves, berries, blossoms, or sugar cubes. Tap to drop crumbs; drag through the sand to carve custom tunnels. In homage to the Formicary collection from Drop 01.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     579,
     "Ant Farm",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-580",
   "name": "Puddle Jumping",
   "fam": "Rainy Day",
   "set": "Rainy Day",
   "brief": "A child in a raincoat and wellies leaping in a big puddle across country lanes, village cobbles, park paths, harbour piers and stone bridges, with a companion dog, ducklings, dry cat or frogs and floating puddle toys. Tap for a giant splash jump or ripple burst; hold and drag to steer them splashing across the water and tilt the rain.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     580,
     "Puddle Jumping",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-581",
   "name": "Cake Stand",
   "fam": "Café",
   "set": "Café",
   "brief": "A patisserie cake stand under a glass bell dome on a café counter, with varied tiers, time-of-day light, counter companions and garnish. The dome lifts to serve a slice onto a plate with falling crumbs and a fork taking bites; tap to serve, bite or sprinkle sugar, hold and drag to steer the dome. In homage to the Cut Cake collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     581,
     "Cake Stand",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-582",
   "name": "Milkshake Bar",
   "fam": "Café",
   "set": "Café",
   "brief": "A frosty milkshake on a diner counter with whipped cream, cherry and striped straw across classic counter, soda fountain, double-date and corner-booth scenes. The blender whirs, bubbles rise on every sip; tap to sip and fizz, hold and drag to steer the straw and stir.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     582,
     "Milkshake Bar",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-583",
   "name": "Waffle Iron",
   "fam": "Café",
   "set": "Café",
   "brief": "A hinged waffle iron on a gas stove beside a plated waffle stack, with varied iron shapes, toppings, syrups and kitchen light. The lid swings open on a golden grid waffle in a puff of steam as berries drop and syrup fills the squares; tap to flip the lid or add toppings, hold and drag to drizzle syrup.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     583,
     "Waffle Iron",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-584",
   "name": "Meteor Shower",
   "fam": "Under the Stars",
   "set": "Under the Stars",
   "brief": "Two friends lying on a blanket on a hilltop at night watching meteors streak across the sky above a distant valley, lighthouse cove, alpine ridge, or pine clearing. Tap the sky to launch a wish bolide or hold and drag to paint a stardust trail that the watcher tracks.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     584,
     "Meteor Shower",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-585",
   "name": "Stargazing Tent",
   "fam": "Under the Stars",
   "set": "Under the Stars",
   "brief": "A glowing tent (ridge, dome, or bell) pitched in a night meadow, lakeside, desert mesa, or snowy ridge, with a silhouette moving inside and a tripod telescope sweeping the stars. Tap the sky to aim the scope, tap the tent to wake the camper, or drag to sweep the starlight beam.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     585,
     "Stargazing Tent",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-586",
   "name": "Campervan",
   "fam": "Under the Stars",
   "set": "Under the Stars",
   "brief": "A cosy rounded campervan parked by a lake at dusk (with classic, pop-top, kayak, or cargo rack roof), its sliding door open on a warm lit room, fairy lights twinkling under a striped awning, and a kettle steaming on a camp stove. Tap the van for lights & headlights, tap the kettle for steam, or drag across the water for ripples.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     586,
     "Campervan",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-587",
   "name": "Lambs",
   "fam": "April Showers",
   "set": "April Showers",
   "brief": "Spring lambs close up in a meadow below a stone wall, timber gate, hedgerow or shepherd hut: one nursing at its mother while the others graze and spring about on stiff legs. Tap to make them leap or shake blossoms; hold and drag to beckon the flock.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     587,
     "Lambs",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-588",
   "name": "Tulip Field",
   "fam": "April Showers",
   "set": "April Showers",
   "brief": "A tulip field in spring, its beds in bold perspective bands running away to a farmhouse, spinning windmill, poplars or glasshouse under a big sky. Tap to send a gust and shower of petals; hold and drag to part the flowers.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     588,
     "Tulip Field",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-589",
   "name": "Bird's Nest",
   "fam": "April Showers",
   "set": "April Showers",
   "brief": "A nest in a blossoming branch fork, cherry arch, mossy oak or pine cradle: eggs wobble, crack and hatch into fluffy chicks with gaping beaks while a parent bird brings worms. Tap eggs to hatch early or summon the parent; hold and drag a berry to steer the chicks.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     589,
     "Bird's Nest",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-590",
   "name": "Hammock",
   "fam": "Summer Days",
   "set": "Summer Days",
   "brief": "A woven hammock slung between trees across a garden, palm beach, pine camp or orchard, rocking gently through afternoon, morning, golden hour, dusk or moonlit fireflies, with a reader, straw-hat napper, cat, dog or twin kittens asleep inside. Tap to push and scatter petals; drag to rock.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     590,
     "Hammock",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-591",
   "name": "Ice Lolly",
   "fam": "Summer Days",
   "set": "Summer Days",
   "brief": "A big ice lolly held up against a summer sky — classic bar, rocket pop, twin stick, twist or watermelon wedge — melting fast as drips splash onto the pavement below and bites reveal the wooden stick. Midday, golden hour, cloudburst, dusk or heatwave over street, seafront, park or poolside. Tap to bite; drag to tilt.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     591,
     "Ice Lolly",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-592",
   "name": "Garden Sprinkler",
   "fam": "Summer Days",
   "set": "Summer Days",
   "brief": "A garden sprinkler on a striped summer lawn — whirly arms, oscillating fan, daisy crown or frog fountain — throwing arcing jets of water with a shimmering rainbow as a kid, dog, ducklings or lawn flamingo splash in the mist. High noon, golden evening, morning dew or summer shower. Tap to surge; drag to aim the jet.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     592,
     "Garden Sprinkler",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-593",
   "name": "Chestnut Roaster",
   "fam": "Autumn Days",
   "set": "Autumn Days",
   "brief": "A street vendor's chestnut roaster on a chilly evening: a drum, cart, tripod brazier, or miniature locomotive of glowing coals under a pan of chestnuts that hop and split open, with a mittened scoop filling pointed paper cones along varied autumn streets. Tap coals to stoke sparks, tap pan to pop chestnuts, or drag to fan the flames. In homage to the Chestnut Corner collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     593,
     "Chestnut Roaster",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-594",
   "name": "Rowing Boat",
   "fam": "Autumn Days",
   "set": "Autumn Days",
   "brief": "A wooden rowing boat on a still autumn lake across dawn, sunrise, dusk, or moonrise: varied shorelines with pines, birches, a boathouse, mountain cove, or weeping willows; solo rower, couple, fisher, or bow dog pulling rhythmic oar strokes whose rings drift astern. Tap water to leap a fish, tap the boat for a stroke, or drag to trail ripples. In homage to the Glass Lake collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     594,
     "Rowing Boat",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-595",
   "name": "Hayride",
   "fam": "Autumn Days",
   "set": "Autumn Days",
   "brief": "A hay wagon trundling down an autumn country lane at golden hour, sunset, crisp noon, or harvest moon: pulled by a horse, twin ponies, or chunky vintage tractor; carrying hay, pumpkins, apple crates, or a glowing lantern rig past rolling hills, a red barn, orchard, or windmill. Tap to cheer or trot, drag to steer speed and leaves.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     595,
     "Hayride",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-596",
   "name": "Igloo",
   "fam": "Far North",
   "set": "Far North",
   "brief": "A snow-block igloo close up on a cold evening, from solo domes to twin-dome camps, glowing ice lanterns, campfires, and arctic visitors under blue-hour, aurora, twilight, or blizzard skies. Tap the sky for shooting stars, stoke the glowing doorway, wave to the figure, or drag to swirl drifting snow.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     596,
     "Igloo",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-597",
   "name": "Husky Sled",
   "fam": "Festive",
   "set": "Festive",
   "brief": "A husky team pulling a sled across a snowy plain, alpine peaks, frozen river, or ridge trail under low winter sun, alpenglow, northern lights, or squall skies. Tap to call the team into a bounding sprint with snow spray and barks, or drag to steer across the snow. In homage to the Checkpoint collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     597,
     "Husky Sled",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-598",
   "name": "Street Musician",
   "fam": "On the Pavement",
   "set": "On the Pavement",
   "brief": "A busker on a street corner, subway arch, or canal bridge playing guitar, accordion, banjo, saxophone, or cello by warm lamplight while a passer-by strolls past to tip and notes float into the night. Tap to toss coins; hold and drag to conduct the melody.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     598,
     "Street Musician",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-599",
   "name": "Newsstand",
   "fam": "On the Pavement",
   "set": "On the Pavement",
   "brief": "A corner newsstand with varied tin, striped-awning, cupola-dome, or glowing-gable roofs, rows of magazines, comics, postcards, or art prints clipped on wires, a vendor handing over papers beside steaming coffee, street extras, and pigeons on the pavement. Tap for a gust; hold and drag to steer the wind.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     599,
     "Newsstand",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-600",
   "name": "Street Artist",
   "fam": "On the Pavement",
   "set": "On the Pavement",
   "brief": "A pavement artist kneeling beside a big chalk mural — a seaside cat, a lighthouse cove, a koi pond, a balloon meadow, or a cosmic whale — filling it in stroke by stroke while a watcher stops by, until rain washes the colours down the flagstones and a new picture begins. Tap to stamp chalk stars or summon rain; hold and drag to draw on the pavement yourself.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     600,
     "Street Artist",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-601",
   "name": "Barber Shop",
   "fam": "Shop Bells",
   "set": "Shop Bells",
   "brief": "Looking into a neighbourhood barber shop across changing skies, weather, and architectural layouts: warm globe lamps over the leather chair, snipping scissors, spinning striped pole, and waiting guests. Tap to spin the chair and cycle haircuts; drag to sweep a warm hairdryer breeze.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     601,
     "Barber Shop",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-602",
   "name": "Corner Shop",
   "fam": "Shop Bells",
   "set": "Shop Bells",
   "brief": "The neighbourhood corner shop glowing on the street across changing weather, times of day, and storefronts: crisp sweet jars, a pyramid of oranges and fresh produce under a striped awning, the shopkeeper restacking, and a companion watching from the step. Tap to send fruit bouncing down the street; drag a warm lure for the companion to chase.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     602,
     "Corner Shop",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-603",
   "name": "Gondolier",
   "fam": "Voyages",
   "set": "Voyages",
   "brief": "A gondola glides along canals, grand stone arches, garden walls, or open lagoon quays from sunlit day to golden hour, twilight, moonlight, and misty dawn. Passengers, musicians, velvet canopies, and boat dogs ride beneath petals, rain, fireflies, or carnival bunting. Tap to serenade and ripple the canal, or hold and drag to steer the oar.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     603,
     "Gondolier",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-604",
   "name": "Paddle Steamer",
   "fam": "Voyages",
   "set": "Voyages",
   "brief": "Classic lake steamers, twin-stack excursion boats, sternwheelers, gilded showboats, and mail packets cross sunlit hills, alpine peaks, red bluffs, and harbour piers from day to twilight and storm. Tap to blow the steam whistle and splash the wake, or hold and drag to throttle full ahead or reverse.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     604,
     "Paddle Steamer",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-605",
   "name": "Tractor",
   "fam": "Open Road",
   "set": "Open Road",
   "brief": "A chunky old tractor close up, working the land in golden hour, misty dawn, clear morning, rain shower, or twilight with headlamp lit. Standard editions vary across open plough, glass cab, front hay loader, and vintage steam stack over stubble, meadow, lavender, or pumpkin rows. Tap to rev and scatter clods; drag to boost and guide the gulls. In homage to the Furrow Ride collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     605,
     "Tractor",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-606",
   "name": "Bicycle Ride",
   "fam": "Open Road",
   "set": "Open Road",
   "brief": "A step-through bicycle with a wicker basket of flowers, bread, apples, books, or a curious kitten, ridden along a country lane, canal towpath, cherry blossom avenue, coastal boardwalk, or lantern-lit street from morning to starry dusk. Tap to ring the bell with musical notes; drag to sprint and trail drifting petals.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     606,
     "Bicycle Ride",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-607",
   "name": "Coast Road",
   "fam": "Open Road",
   "set": "Open Road",
   "brief": "A rounded open-top car cruising a cliff-top road past a lighthouse headland, sea stacks, a harbour village, a palm cove, or stormy cliffs from morning to moonlit night. Sometimes a dog, co-pilot, or retro surfboard rides along. Tap to toot the horn or splash the sea; drag for overdrive.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     607,
     "Coast Road",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-608",
   "name": "Sea Otters",
   "fam": "Sea Floor",
   "set": "Sea Floor",
   "brief": "Sea otters floating on their backs in a calm cove, holding paws or cradling a pup in bull kelp while one knocks a shell on a stone and another washes its face. Raft layout, coat, light, shoreline and rare Legendaries transform each print.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     608,
     "Sea Otters",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-609",
   "name": "Sea Turtle",
   "fam": "Sea Floor",
   "set": "Sea Floor",
   "brief": "A sea turtle gliding through sunlit ocean currents with stroking paddle flippers and companion reef life. Habitat, shell palette, escort cast, swimming pitch and 3 transformative Legendaries make every print distinct.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     609,
     "Sea Turtle",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-610",
   "name": "Submarine Window",
   "fam": "Sea Floor",
   "set": "Sea Floor",
   "brief": "The porthole of a deep-sea submarine looking into the abyss. The headlight sweeps across drifting marine snow, curious sea creatures and seabed habitats while cabin dials, lamps and a depth readout glow inside. Built for ultra-fast phone rendering. In homage to the Deep Station collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     610,
     "Submarine Window",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-611",
   "name": "Puppy Basket",
   "fam": "Pets",
   "set": "Pets",
   "brief": "A basket or wooden crate full of puppies across sunlit rooms, fireside hearths, garden porches, and rainy nooks: chewing slippers, bones, or rope knots, yawning asleep, or bouncing with wagging tails. Tap to toss a biscuit treat or pop a pup up; hold and drag to dangle a squeaky toy or pet them.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     611,
     "Puppy Basket",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-612",
   "name": "Hamster Wheel",
   "fam": "Pets",
   "set": "Pets",
   "brief": "A hamster habitat close up — wire cage, naturalistic glass tank, habitrail tube castle, or timber attic hutch — with a round hamster sprinting in its wheel, stuffing its cheeks with seeds, and burrowing in the bedding. Tap to drop seeds or turbo-spin the wheel; hold and drag to lure it along the bedding.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     612,
     "Hamster Wheel",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-613",
   "name": "Budgie Cage",
   "fam": "Pets",
   "set": "Pets",
   "brief": "Two budgies in a brass dome, pagoda, wrought arch, or hanging cage beside a window overlooking gardens, rainy roofs, cherry blossoms, or starry dusk. One rides the swing while the other hops to peck its mirror, millet, or bell. Tap to ring and launch musical notes; hold and drag to swing the perch.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     613,
     "Budgie Cage",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-614",
   "name": "Tortoise",
   "fam": "Hutch and Hay",
   "set": "Hutch and Hay",
   "brief": "A tortoise out on a garden lawn, plodding toward strawberries, lettuce, peaches or dandelions while its patterned shell catches the light. Seeds shift the time of day, weather, garden backdrop, shell pattern and garden visitors—even a tiny hatchling. Tap to startle it or toss a berry, or drag to dangle a treat.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     614,
     "Tortoise",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-615",
   "name": "Rabbit Hutch",
   "fam": "Hutch and Hay",
   "set": "Hutch and Hay",
   "brief": "A wooden hutch and run in the garden with rabbits out on the grass: one nibbling a carrot and washing its face, the other hopping and flopping in the sun. Seeds shift the coats, hutch style, season, garden backdrop and rare baby kits. Tap for a joyful binky or toss a carrot, or drag to beckon them.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     615,
     "Rabbit Hutch",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-616",
   "name": "Guinea Pigs",
   "fam": "Hutch and Hay",
   "set": "Hutch and Hay",
   "brief": "Guinea pigs in a cosy pen with a hideout and bowl of crisp veggies. One pops out of the hideout door, one nibbles strands of hay, and another popcorns with joy. Seeds shift the coats, count, hideout style, bedding and light. Tap for a chorus of wheeks and popcorn hops, or drag to wave fresh greens.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     616,
     "Guinea Pigs",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-617",
   "name": "Hen Coop",
   "fam": "Farmyard",
   "set": "Farmyard",
   "brief": "A chunky wooden hen house (Gable, Barn, A-Frame, or Cottage) across four seasons with busy hens, a strutting cockerel, nest-box eggs, and yard props. Tap the yard to scatter grain, tap the coop to pop a fresh egg and wake the cockerel, or drag to lay a feed trail. 1/400 Legendary editions transform the scene into Quantum Hatchery, Moonlit Lantern, or Vector Roost. In homage to the Henhouse collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     617,
     "Hen Coop",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-618",
   "name": "Muddy Pigs",
   "fam": "Farmyard",
   "set": "Farmyard",
   "brief": "Chunky close-up pigs in a glossy mud wallow across varied farm settings and weather: one snuffling by the fence, one blissfully wallowing, one rolling legs-up, and bouncy piglets splashing. Tap anywhere for a mud splash and flop, or drag to stir wet ripples. 1/400 Legendary editions transform the sty into Hot Spring, Cloud Wallow, or Crucible Wallow.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     618,
     "Muddy Pigs",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-619",
   "name": "Sheepdog",
   "fam": "Farmyard",
   "set": "Farmyard",
   "brief": "A working sheepdog creeping low across varied hillside pastures (Stone Wall, Highland, Meadow, Misty Moor) to flank three lively sheep. Tap to whistle the dog to dash over, or drag to steer the dog and herd the flock live. 1/400 Legendary editions transform the trial into Starlight Flock, Ember Hound, or Maglev Flock.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     619,
     "Sheepdog",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-620",
   "name": "Bird Feeder",
   "fam": "Birds",
   "set": "Birds",
   "brief": "A hanging garden feeder suspended from a branch across frosty winter, snowstorms, dusk, spring blossoms, autumn leaves or moonlit nights. Small garden birds drop in, peck, squabble and spill seed below; tap to scatter seed or rock the feeder, hold and drag to swing it and lure a brave bird to hover.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     620,
     "Bird Feeder",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-621",
   "name": "Flamingos",
   "fam": "Birds",
   "set": "Birds",
   "brief": "A flock of pink flamingos wading in a lagoon across sunset, golden afternoon, turquoise tropics, dawn mist or moonrise. One stands on one leg, one feeds upside down, one spreads its crimson wings, each over its own shimmering reflection. Tap to ripple and trigger a cascading wing display; drag to stir wakes and lead their dance.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     621,
     "Flamingos",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-622",
   "name": "Swans",
   "fam": "Birds",
   "set": "Birds",
   "brief": "Swans gliding down a quiet river under a weeping willow, framed by a stone arch, wooden footbridge, boathouse or open reeds across morning mist, golden dusk, spring bloom, autumn gold or moonlight. Tap to toss breadcrumbs and watch the swans paddle over and raise their wings; hold and drag to guide them through shimmering wakes.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     622,
     "Swans",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-623",
   "name": "Sloth",
   "fam": "Tropical",
   "set": "Tropical",
   "brief": "A chunky rainforest sloth hanging upside down from a mossy canopy bough, sagging liana, or forked branch by a misty waterfall, sometimes cradling a tiny baby or sharing the limb with a heliconia, orchid, blue morpho, or toucan chick. Tap to toss a hibiscus treat it reaches for and nibbles; drag to sway the branch and guide its sleepy eyes.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     623,
     "Sloth",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-624",
   "name": "Tree Frog",
   "fam": "Tropical",
   "set": "Tropical",
   "brief": "A bright little tree frog on a glossy wet rainforest leaf, lily pad pond, bromeliad cup, or mossy twig at night, with huge wide eyes and pulsing vocal sac while rain rolls down the leaves and moths or dragonflies visit. Tap the air to zap bugs with its tongue, tap another leaf to leap, or drag a firefly lure.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     624,
     "Tree Frog",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-625",
   "name": "Parrots",
   "fam": "Tropical",
   "set": "Tropical",
   "brief": "Bright macaws, cockatoos, and hyacinth parrots on a canopy bough, V-branch, liana loop, or cliff overlook — preening, cracking jungle fruit, and swinging upside down. Tap to toss treats and burst colourful feathers and squawk notes; hold and drag to swing a lure the whole flock follows and dances to. In homage to the Page Parrots collection from Drop 02.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     625,
     "Parrots",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-626",
   "name": "Ladybird",
   "fam": "Tiny Things",
   "set": "Tiny Things",
   "brief": "Right down among the meadow, a spotted ladybird climbs a grass blade, broad leaf, dandelion clock or mossy twig, spreads its painted shell and takes wing. Varied skies, sunshowers and fireflies shift the mood, with three rare Legendary worlds: Hardlight Wing, Platinum Carapace and Bioluminescent. Tap to flick or pop wings; drag to shine a guiding sunbeam.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     626,
     "Ladybird",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-627",
   "name": "Spider Web",
   "fam": "Tiny Things",
   "set": "Tiny Things",
   "brief": "Close in on a spider web strung between stems, reeds or a weathered fence corner against dawn, golden, moonlit or stormbreak skies. Dewdrops twinkle as the breeze rocks the silk, and the spider darts out to wrap caught flies or cut loose drifting leaves — plus three rare Legendary worlds: Exo-Dome Grid, Constellation and Frost Lace. Tap to pluck; drag to stretch the web.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     627,
     "Spider Web",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-628",
   "name": "Caterpillar",
   "fam": "Tiny Things",
   "set": "Tiny Things",
   "brief": "Along the edge of a garden, oak, maple or variegated leaf, a plump segmented caterpillar munches scallops as it inches forward, curls into a chrysalis and emerges as a matching butterfly. Five species, varied skies and three rare Legendary worlds: Circuit Crawler, Voltaic Copper and Quasar Halo. Tap to crunch or startle; drag to dangle a berry lure.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     628,
     "Caterpillar",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-629",
   "name": "Drum Kit",
   "fam": "Music",
   "set": "Music",
   "brief": "A drum kit close up under a live spotlight in a garage, club stage, brick cellar, rooftop skyline or studio booth, with twin kicks, cowbells, gongs or stage sparks on rare prints. Tap any drum or cymbal to strike it directly, or hold and drag to launch a drumroll and steer the spotlight. Rare Legendary editions transform the stage into a storm-forged Thundercloud, a futuristic Gantry Rig mecha hangar, or a Neon Arcade holo-kit.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     629,
     "Drum Kit",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-630",
   "name": "Accordion",
   "fam": "Music",
   "set": "Music",
   "brief": "An accordion player close up from the waist up, in a café corner, on a sunny square with bunting, beside a lantern-lit canal bridge, at a train platform, in an autumn park or down a brick lane. Drag horizontally to pull or squeeze the bellows and vertically to walk the keys; tap for a burst of musical notes. Rare Legendary editions transform the scene into a Tron-lit Vector Bellows horizon, an iridescent Bismuth Chord crystal alloy, or a cosmic Supernova Waltz filament cloud.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     630,
     "Accordion",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-631",
   "name": "Violin Practice",
   "fam": "Music",
   "set": "Music",
   "brief": "A child practising the violin by a sunlit or moonlit window, with sheet music on a stand and a cat, sleepy dog, songbird or mug-holding parent listening. Drag to pull the bow across the strings yourself, tap the violin for a wobbly squeak that makes everyone wince, tap the stand to flip pages for a golden flourish, or tap the listener to make them react. Rare Legendary editions transform the room into a futuristic Nano Sonata hex-lattice chamber, a Tron-lit Pulse Cadenza shockwave arena, or a heavy gunmetal Tungsten Aria armored bay.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     631,
     "Violin Practice",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-632",
   "name": "Ping Pong",
   "fam": "Rally and Roll",
   "set": "Rally and Roll",
   "brief": "Two players rally across a ping pong table in a garage, sunlit park, wood-paneled rec room, dusk rooftop, or gym hall, with varied tables, rallies, and details like a ball-tracking cat or flip scoreboard. Tap for an instant power smash; hold and drag to curve the ball with spin.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     632,
     "Ping Pong",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-633",
   "name": "Bowling",
   "fam": "Rally and Roll",
   "set": "Rally and Roll",
   "brief": "Behind the bowler at the foul line looking down a polished lane—from classic maple and cosmic neon to vintage lodge, coastal pier, or royal parquet. Tap for an instant power throw or mid-lane turbo boost; hold and drag to steer the ball into the pocket.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     633,
     "Bowling",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-634",
   "name": "Mini Golf",
   "fam": "Rally and Roll",
   "set": "Rally and Roll",
   "brief": "One hole of crazy golf seen up close: a golfer putts through a turning windmill, ski ramp, loop-the-loop, mini castle, or beacon lighthouse across garden, coastal, boardwalk, or desert courses. Tap for an instant putt or kinetic boost; hold and drag to charge power and stir the breeze.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     634,
     "Mini Golf",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-635",
   "name": "Carousel",
   "fam": "Fun of the Fair",
   "set": "Fun of the Fair",
   "brief": "A fairground merry-go-round turning under warm chasing bulbs, with painted horses, unicorns, or carved swans bobbing on brass poles and a waving rider. Tap a mount or canopy to leap and shower sparks, or drag horizontally to spin the carousel by hand. Rare 1/400 Legendary editions transform it into Photon Steeds, Moonlit Ghost, or Quicksilver Mirage. In homage to the Roundabout collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     635,
     "Carousel",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-636",
   "name": "Candy Floss",
   "fam": "Fun of the Fair",
   "set": "Fun of the Fair",
   "brief": "A fairground candy floss stall or wheeled push-cart under warm evening bulbs: the stallholder twirls a wand inside the steel drum to spin pink, blue, swirl, or rainbow floss for waiting kids, siblings, or an eager puppy. Drag around the bowl to puff up a jumbo cloud, or tap for sugar sparkles and handover. Rare 1/400 Legendaries become Cosmic Nebula, Zero-G Spinner, or Sakura Lantern.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     636,
     "Candy Floss",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-637",
   "name": "Hook-a-Duck",
   "fam": "Fun of the Fair",
   "set": "Fun of the Fair",
   "brief": "A fairground hook-a-duck stall: yellow, pastel, crowned, or sailor ducks bob round a shimmering channel of water under warm bulbs while plush bears, bunnies, stars, or goldfish bowls wait on the prize shelves. Drag to steer the hook directly over any duck to snag it, or tap to hook fast and splash ripples. Rare 1/400 Legendaries become Koi Pond, Mercury Basin, or Arcade Neon. In homage to the Lucky Pond collection from Drop 04.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     637,
     "Hook-a-Duck",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-638",
   "name": "Spiral Slide",
   "fam": "Funfair",
   "set": "Funfair",
   "brief": "A striped helter skelter at a seaside fair, the flag snapping on top and gulls going over. Riders climb up inside past glowing windows, sit on a mat at the top, spiral down the chute and shoot onto the sand. Tap to launch a rider with confetti; drag to steer the wind and turbo-boost the ride. In homage to the Helter Skelter collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     638,
     "Spiral Slide",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-639",
   "name": "Bumper Cars",
   "fam": "Funfair",
   "set": "Funfair",
   "brief": "Bumper cars on a gleaming fairground floor under a grid of chasing bulbs: round cars with riders at the wheel whizz, bump, spin off and laugh as poles spark overhead. Tap to trigger a shockwave collision; hold and drag to drive the nearest car. In homage to the Dodgems collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     639,
     "Bumper Cars",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-640",
   "name": "Coconut Shy",
   "fam": "Funfair",
   "set": "Funfair",
   "brief": "A coconut shy at the fair, close up across the counter: hairy coconuts in cups on tall posts against a draped curtain under a bulb-lit striped canopy. A hand pitches wooden balls—misses, wobbles, and topples onto the sacking. Tap to pitch instantly; hold and drag to aim and charge a power throw.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     640,
     "Coconut Shy",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-641",
   "name": "Chemistry Set",
   "fam": "Study",
   "set": "Study",
   "brief": "A close-up laboratory chemistry set: bright liquids in a wooden tube rack and a bubbling flask over a flickering burner, with shelves, periodic charts, tiles or sunlit windows behind. A hand lifts a tube to pour and react colours in a puff of smoke. Tap the flask to fizz it over, tap a tube to react it, or drag to stoke the flame and swirl the vapours. In homage to the Alembic collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     641,
     "Chemistry Set",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-642",
   "name": "Chalkboard",
   "fam": "Study",
   "set": "Study",
   "brief": "A classroom chalkboard close up, with sunlight or an overhead lamp lying across it. A hand draws lessons—shapes, geometry, astronomy, music or botany—stroke by stroke while chalk dust trickles to the ledge, then wipes it clean with the rubber and starts anew. Drag to draw in chalk, tap to stamp stars, or tap the ledge to puff dust.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     642,
     "Chalkboard",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-643",
   "name": "Letter Writing",
   "fam": "Study",
   "set": "Study",
   "brief": "A cozy desk by a window with a candle, steaming tea and a fountain pen. A hand writes a letter line by line, folds it into an envelope, seals it with wax and turns it to show the stamp—under dusk, starry night, falling rain, snow, dawn or day. Tap tea, candle or window, or drag to sweep a breeze across the flame and steam. In homage to the Enclosed collection from Drop 04.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     643,
     "Letter Writing",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-644",
   "name": "Night Light",
   "fam": "Bedtime",
   "set": "Bedtime",
   "brief": "A glowing bedtime night light throwing turning stars, moons, and dream shapes across the ceiling while a child sleeps beside their plush friend or cat under a breathing quilt. Rooms vary from drawn curtains and starry or rainy windows to bookshelves and attic skylights. Tap to stamp dreams or cycle the stencil; hold and drag to steer the projector glow.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     644,
     "Night Light",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-645",
   "name": "Bunk Beds",
   "fam": "Bedtime",
   "set": "Bedtime",
   "brief": "Bunk beds long after lights out: a glowing blanket tent up top or a secret lower fort below, shadow puppets on the wall, midnight snack pulleys, and either a hall door ajar, a moonlit window, string lights, or a curious cat at the door. Tap to switch the torch off fast before anyone hears, or hold and drag to steer the glowing torchlight.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     645,
     "Bunk Beds",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-646",
   "name": "Cot Mobile",
   "fam": "Bedtime",
   "set": "Bedtime",
   "brief": "A cosy lamp-lit nursery cot with a turning mobile of felt moons, birds, origami boats, or ringed planets drifting above a reaching baby. Nurseries vary from warm bunting and storybook cloud murals to moonlit windows and draped canopies. Tap any charm to chime and bounce it, or hold and drag to spin the mobile yourself.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     646,
     "Cot Mobile",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-647",
   "name": "Jam Making",
   "fam": "Pantry",
   "set": "Pantry",
   "brief": "A wide copper preserving pan bubbles on the stove across cottage tile, timber shelf, stone hearth, or greenhouse kitchens. A wooden spoon stirs glossy fruit swirls while a ladle fills jars with gingham or wax seals. Tap the pan to toss berries in, tap jars to ladle, or drag to stir the spoon yourself.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     647,
     "Jam Making",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-648",
   "name": "Soup Pot",
   "fam": "Pantry",
   "set": "Pantry",
   "brief": "A simmering pot of soup on the hob across rainy, snowy, stormy, or golden-dawn windows. Enamel, terracotta, cast-iron, or copper vessels bubble with hearty veggies or ramen fixings. Tap to toss garnishes in, tap the window, or drag to stir with the ladle.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     648,
     "Soup Pot",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-649",
   "name": "Fried Eggs",
   "fam": "Pantry",
   "set": "Pantry",
   "brief": "A frying pan close up from above — cast iron, square griddle, copper skillet, enamel Dutch oven, or camp iron. Eggs crack in, set glossy white from the edges, crisp golden and lacy, with optional double yolks, sizzling bacon, or herbs. Tap to crack or poke yolks; drag the spatula to sizzle butter.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     649,
     "Fried Eggs",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-650",
   "name": "Bread Rising",
   "fam": "Bakehouse",
   "set": "Bakehouse",
   "brief": "Home dough rising on a kitchen sill across cottage, hearth, pantry and bay-window kitchens: the dough swells and lifts the towel, turns out onto the board, shapes and bakes into a steaming boule, batard, brioche or braid. Tap to poke and puff flour; hold and drag to dust flour and warm the loaf.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     650,
     "Bread Rising",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-651",
   "name": "Cookie Jar",
   "fam": "Bakehouse",
   "set": "Bakehouse",
   "brief": "A close-up cookie jar on the kitchen counter — glass apothecary, painted crock, vintage biscuit tin or cat jar — beside steaming treats. A small hand sneaks down to tip the lid and steal a cookie. Tap to pop the lid and toss cookies; hold and drag to tilt the lid and rattle the jar.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     651,
     "Cookie Jar",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-652",
   "name": "Pie Cooling",
   "fam": "Bakehouse",
   "set": "Bakehouse",
   "brief": "A warm fruit or meringue pie cooling on an open cottage window sill — casement, arched, shuttered or gable eave — steam curling in the breeze, curtains billowing, and a cat, robin or squirrel sneaking up to sniff. Tap for a gust and to lure the visitor; hold and drag to steer the breeze.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     652,
     "Pie Cooling",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-653",
   "name": "Sushi Train",
   "fam": "Takeaway Tour",
   "set": "Takeaway Tour",
   "brief": "Up close at a conveyor-belt sushi counter: colourful plates of nigiri, rolls and ikura glide past under noren curtains, shoji screens or glowing lanterns while green tea steams on the counter. Tap any plate to snatch a piece and dip it in soy, tap the tea for a steam puff, or drag left and right to drive the conveyor belt yourself.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     653,
     "Sushi Train",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-654",
   "name": "Tacos",
   "fam": "Takeaway Tour",
   "set": "Takeaway Tour",
   "brief": "Close up at a warm evening taqueria counter: crisp golden corn tacos overflowing with seared fillings, fresh cilantro, pico and crema lean on a dark platter while tortillas puff on the iron griddle behind. Tap a taco to squeeze fresh lime, tap the salsa to splash sauce, tap the griddle to flip a tortilla, or drag across the tacos to drizzle.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     654,
     "Tacos",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-655",
   "name": "Bubble Tea",
   "fam": "Takeaway Tour",
   "set": "Takeaway Tour",
   "brief": "A tall clear cup of bubble tea close up on a counter: brown sugar milk, taro, matcha, mango, strawberry or Thai tea with bobbing ice cubes, tapioca pearls heaped and swirling, cold condensation drops and a fat straw. Tap to slurp pearls up the straw, or hold and drag to stir a swirling vortex.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     655,
     "Bubble Tea",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-656",
   "name": "Waterfall",
   "fam": "Fountains and Falls",
   "set": "Fountains and Falls",
   "brief": "A forest waterfall tumbling over mossy boulders into a deep pool: wide curtains, two-step ledges, twin crag falls, or canyon chutes under summer sun, golden hour, misty highlands, or firefly dusk. Tap to toss a leaf over the lip or skip a pebble across the pool; drag to part the falling water.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     656,
     "Waterfall",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-657",
   "name": "Water Wheel",
   "fam": "Fountains and Falls",
   "set": "Fountains and Falls",
   "brief": "A waterside mill turning its big wheel beside the millstream: stone cottages, timber barns, red-brick mills, or turret mills fed by overshot flumes, sluice chutes, or rushing weirs. Tap the wheel to surge the water, tap the stream to feed ducks or swans, or drag directly to spin the wheel. In homage to the Mill Race collection from Drop 04.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     657,
     "Water Wheel",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-658",
   "name": "Fountain Square",
   "fam": "Fountains and Falls",
   "set": "Fountains and Falls",
   "brief": "A stone fountain in a lively town square: tiered bowls, tall plumes, lion pedestals, or dancing triple jets under sunlit ochre cafés, pastel piazzas, market bunting, or glowing lantern nights. Tap to toss a coin into the basin or flutter the pigeons; drag to sculpt the falling spray.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     658,
     "Fountain Square",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-659",
   "name": "Mountain Hut",
   "fam": "Mountains",
   "set": "Mountains",
   "brief": "A cosy alpine refuge on a high slope beneath glowing peaks, smoke curling from its chimney and warm lamplight spilling from the window while hikers climb the path. Varying twilight, seasons, hut styles (stone, timber, A-frame, watchtower), and trail visitors. Tap to open the door, stoke sparks, or launch shooting stars; drag to sweep a lantern and wind.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     659,
     "Mountain Hut",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-660",
   "name": "Mountain Goats",
   "fam": "Mountains",
   "set": "Mountains",
   "brief": "Mountain goats with curved horns leaping across dramatic crags high above a rolling sea of cloud. Varies terrain layouts (three ledges, twin spires, alpine ridge, natural arch), coats, rock types, skies, and herd size, with pre-baked sprites for silky performance. Tap for instant leaps and pebbles; drag to lift the cloud sea in an updraft.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     660,
     "Mountain Goats",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-661",
   "name": "Alpine Lake",
   "fam": "Mountains",
   "set": "Mountains",
   "brief": "A crystal-clear alpine lake beneath snowy peaks, reflecting the range until ripples break the mirror. Varies time of day (morning, alpenglow, golden autumn, starry night), water hues, layout views (side jetty, center pier, cove cabin, island tarn), and vessels. Tap for skipping ripples and leaping trout; drag to sweep live wakes.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     661,
     "Alpine Lake",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-662",
   "name": "Camel Caravan",
   "fam": "Dune Trail",
   "set": "Dune Trail",
   "brief": "Laden camels walking single file along a sweeping dune ridge, swaying with their pacing gait as long shadows stretch down the sand and wind lifts glowing wisps off the crest. Variations shift sky, formation, camel coats, pennants, lanterns and flocks. Tap a camel or drag to whip wind across the crest. In homage to the Market Arrival collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     662,
     "Camel Caravan",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-663",
   "name": "Palm Pool",
   "fam": "Dune Trail",
   "set": "Dune Trail",
   "brief": "A desert hollow holding a clear spring pool with leaning date palms reflected in the water, a camel visiting the bank, and darting birds. Variations span Noon, Golden, Morning and Moonlit skies, twin pools, shade canopies, wading flamingos and varied groves. Tap water or palms, or drag to stir ripples. In homage to the Oasis collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     663,
     "Palm Pool",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-664",
   "name": "Desert Camp",
   "fam": "Dune Trail",
   "set": "Dune Trail",
   "brief": "Striped cloth tents and pavilions pitched in the night dunes under stars, Milky Way, comets or floating sky lanterns, with glowing doorways, sitters by a campfire and a resting camel. Tap the sky for meteors, tap the fire to stoke sparks, or drag across the sky to trace stardust.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     664,
     "Desert Camp",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-665",
   "name": "Polar Bear",
   "fam": "Far North",
   "set": "Far North",
   "brief": "A mother polar bear and her cub crossing the arctic sea ice under shifting polar light — from rose-gold midnight sun to rippling aurora nights, past icebergs, glacier walls, or open water leads. The mother plods steadily while the cub sniffs, tumbles, gallops, and slides. Tap for an instant belly-slide and snowburst; hold and drag to whip up a gust and steer the cub.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     665,
     "Polar Bear",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-666",
   "name": "Ice Fishing",
   "fam": "Far North",
   "set": "Far North",
   "brief": "Someone ice fishing on a frozen northern lake across different shelters and hours — a painted shanty, glowing canvas tent, tip-up sled camp, or pine cove under gold sun, rose dusk, or aurora nights. Tap to hook a live flapping fish in a burst of icy water droplets; hold and drag to jig the rod, sway the line, and steer the breeze. In homage to the Through the Ice collection from Drop 03.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     666,
     "Ice Fishing",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-667",
   "name": "Fishmonger",
   "fam": "High Street",
   "set": "High Street",
   "brief": "Close up over a fishmonger's counter on crushed ice: bold coastal fish and shellfish (lobster, king crab, oysters or octopus) with lemon halves and parsley, while the fishmonger wraps a parcel in paper. Different stalls open onto harbour doors, wide quay windows, striped market awnings or tiled alcoves in bright sun, sunset, squall, fog or night catch. Rare legendary editions transform the shop into a bioluminescent deep-sea trench, a rain-slicked cyber-metropolis skydeck, or an obsidian optic-fiber wharf.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     667,
     "Fishmonger",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-668",
   "name": "Sweet Shop",
   "fam": "High Street",
   "set": "High Street",
   "brief": "Over an old sweet shop counter: tall jars and apothecary globes line the shelves, each filled with its own bright sweets, while the shopkeeper scoops from an open jar into brass scales and tips them into a striped paper bag. Victorian shelves, apothecary arches, striped parlours and bay windows pair with lollipop crocks, gumball globes or a curious shop cat. Rare legendary editions transform the shop into a Sugar Crystal geode, a solid 24k gold Bullion Mint vault, or an Earthrise Sweets lunar crater outpost.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     668,
     "Sweet Shop",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-669",
   "name": "Bicycle Repair",
   "fam": "Shop Bells",
   "set": "Shop Bells",
   "brief": "A bicycle tuned in a working shop — upside down in a timber shed, brick alley or garden veranda, or clamped upright in a garage repair stand. Road, Cruiser, BMX and High-Wheeler frames spin while a punctured tube bubbles in an enamel basin alongside a radio, floor pump, shop cat or robin. Tap or drag wheels, bowl, and props. Rare 1/400 Legendaries: Solspire Velodrome, Damascus Torque, Midnight Neon.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     669,
     "Bicycle Repair",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-670",
   "name": "Birthday Cake",
   "fam": "Party",
   "set": "Party",
   "brief": "A birthday cake close up on a party table in its own lit room or dusk garden: flickering candles or sparklers on piped icing, party-hatted guests leaning in, then a big breath, curling smoke and confetti. Tap individual candles to snuff or relight them, or drag across the flames to blow a gust of breath.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     670,
     "Birthday Cake",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-671",
   "name": "Helium Bunch",
   "fam": "Party",
   "set": "Party",
   "brief": "A bunch of glossy balloons tied to a garden chair, gate, mailbox, picnic basket or bicycle, bobbing on their ribbons under bunting across shifting skies. Tap a balloon to pop it in a burst of confetti, tap the tie to set one free, or drag across the sky to blow a playful gust of wind.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     671,
     "Helium Bunch",
     ""
    ]
   ],
   "touch": 1,
   "lg": 400
  },
  {
   "key": "di-l2-020",
   "name": "Weightless",
   "fam": "Countdown",
   "set": "Countdown",
   "brief": "An astronaut's kit pouch unzipped inside a small capsule with no gravity: a few things to all eight drift out and keep drifting, out of about fifty kinds, each drawn in the colour it comes in: freeze-dried ice cream, a tortilla, a space pen, a spoon, a stray sock, a photo from home, a mouth organ, toothpaste, a wristwatch, a wobbling bubble of water, a coffee pouch, a screwdriver, a notebook, a mission patch, food tubes, drink pouches, an apple or orange, a banana, a cloud of chocolate beans, biscuits, a chocolate bar, a sauce bottle, a torch, scissors, a roll of tape, a spanner, a clipboard, a pencil, a camera, headphones, glasses, a comb, a loose bolt, a cassette, a teddy bear, a child's drawing, a letter, a paperback, a chess piece, a playing card, a yo-yo, a juggling ball, a toothbrush, a sleep mask, a slipper, a bandage, a seed packet, a test tube; rarer a rubber duck, a seedling in a bag or a spacesuit glove, rarer still a moon rock, a gold record or Fair Weight's brass balance, which won't settle up here. Some things show their make (vacuum-packed in a clear bag, a velcro patch, a spare tag, a test sticker, signed, lucky), a few have flown before, and once in a long while one has a name. We are inside the module: its walls run past the edges of the picture, a handrail and a loose strap close by, the window the key light (a shaft of sun or earthlight falls across the cabin), the corners dark. The capsule, where you look, the view and the cabin light vary, and very rarely someone on a tether drifts past the window.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     20,
     "Weightless",
     ""
    ]
   ],
   "rt": "drop05",
   "touch": 1,
   "music": 1,
   "lg": 400
  },
  {
   "key": "di-l2-159",
   "name": "Swapsies",
   "fam": "Desk Drawer",
   "set": "Desk Drawer",
   "brief": "An invented sticker album lying open on a table under a hanging lamp, seen from the chair or from above, every sticker, word and prop drawn as pixel art at one size: one of twelve (Thunder Lizard Gulch, Wonders of the Air, Moon Colony, The Flower Show, Safari Plains, Dogs in the Park, Under the Sea, Kite Day, Fireworks Night, Cup Final, Spooky Hollow or Pirate Cove), each in one of two prints, with one panorama printed pale across both pages and eight to twelve numbered spaces, each a piece of the picture (a smoking mountain, a grand airship, a rocket on the pad, a prize sunflower, a hippo wallowing, the bandstand, the blue whale, the dragon kite, the great starburst, the golden cup, the haunted house, the jolly roger and the rest). The album is a hardback with a ribbon, a ring binder, a scrapbook of sugar paper tied with cord (its stickers in photo corners), a stapled annual or a spiral-bound book. Usually a third to two thirds are stuck in, a complete page rarely, each listed by its number and name; a packet of five has just been torn open (some new, some doubles), the five lying beside it, with a rubber-banded wad of swaps nearby and, about half the time, a small critter by the packet (a guinea pig, puppy, fox cub, raccoon, hedgehog, ladybird, kitten, koala or hamster) napping, nibbling or watching. A shiny sticker is rarer, a gold one rarer still, and very rarely the set's big sticker is alive; the tag names what you point at in its tier colour. Now and then a swap from somewhere else lies on the table: the astronaut from Weightless, drifting on a scrap of starry sky. The album, its print, which stickers you have, the packet, the swaps, the album’s wear and format, the table and the wall vary; rarely a friend next door sends swaps by paper plane. In homage to the Booster collection from Drop 04.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     159,
     "Swapsies",
     ""
    ]
   ],
   "rt": "drop05",
   "touch": 1,
   "music": 1,
   "lg": 400
  },
  {
   "key": "di-l2-276",
   "name": "Rubber Stamps",
   "fam": "Desk Drawer",
   "set": "Desk Drawer",
   "brief": "A set of chubby rubber stamps on a desk after hours (turned knobs, tall office pegs, mushroom caps, bar grips or plain blocks), in a wooden box, a painted tin, a toy printing set or office bakelite, the best of them pressed big on its test sheet, seen from above with the wall behind: two to eight stamps, never two alike, out of forty-four pictures (an anchor, a sun, an oak leaf, a mackerel, a cottage, a teacup, a bee, a snail, a star, a moon, a heart, a sitting cat, an owl, a rabbit, a sparrow, a butterfly, a toadstool, a daisy, an oak and a fir tree, a key, a crown, a sailing ship, a bicycle, an umbrella, an apple, a pear, an acorn, a cloud, a feather, a scallop shell, a whale, a mouse, a kettle, a bell, a horseshoe, a clover, a lighthouse, a windmill, an envelope, a carrot, a rocket, a balloon, a hedgehog), each cut plain, in a circle, in a square or as an outline, and some bought somewhere (the craft fair, the corner post office, a Christmas cracker). They sit in a deep box, a tall box, a stepped rack or a box with its index lid open, with an ink pad in its tin and the test sheet, tried out with each stamp. Rarer stamps are hand-carved (they print in two inks) or have a name of their own, rarer still signed by their carver or with prints that come alive, and very rarely one has a mind of its own and stamps by itself when you leave it; the foot of the sheet names the stamp you hold in its tier colour. Now and then one stamp is cut with the floatplane from Bush Mail. Now and then a small night critter (a frog, a tortoise, a gecko, a spider, a caterpillar, a bat, a moth or a firefly) is about the desk, napping, sitting or circling the lamp. The ink, the paper, the wood, the wall and the light (a desk lamp, the window at first light, a late table lamp) vary.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     276,
     "Rubber Stamps",
     ""
    ]
   ],
   "rt": "drop05",
   "touch": 1,
   "music": 1,
   "lg": 400
  },
  {
   "key": "di-l2-305",
   "name": "Lap Prizes",
   "fam": "Rainy Day",
   "set": "Rainy Day",
   "brief": "A slot-car set laid out at home and the cars that came in its box. The track is the hero, built from real pieces and different on every token: a banked oval, a figure of eight over a bridge, a grand-prix circuit of hairpins, chicanes and sweepers, an over-and-under, rarely a loop-the-loop; in one of eighteen track kits (grey, black, orange or blue plastic, wooden track, gravel rally, neon night, snow, tinplate and more); laid on a living-room rug, a dining table, playroom mats or a loft board in a room of its own (wallpapers, boards, parquet, lino or carpet), in morning sun, a rainy afternoon, winter noon or lamplight. The rarest car in the box stands big in the near corner on a display stand lettered with the name of the set and its Grade. Two to six cars (six is rare) out of eighteen bodies, each its own 3D model: saloons, stock coupés, minis, pickups, vans, bubble coupés, formula cars, GTs, rally cars with their lamps, hot rods and dragsters; now and then an endurance prototype or a six-wheeler, rarely a streamliner, and very rarely a chrome or gold jet car that is far faster than the rest. A car's tag is written in its tier's colour (white, blue, gold or pink) and the rare ones glint. Two race; the rest wait in the pit bays. Rarely a bandsman from Tin Regiment stands at the line with the chequered flag, waving it at every lap.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     305,
     "Lap Prizes",
     ""
    ]
   ],
   "rt": "drop05",
   "touch": 1,
   "music": 1,
   "lg": 400
  },
  {
   "key": "di-l2-367",
   "name": "Pearl Tea",
   "fam": "Teahouse",
   "set": "Teahouse",
   "brief": "One tall cup of tea per token: its tea (milk tea, taro, jasmine green, Thai tea, matcha, oolong, honeydew, rose milk, brown sugar with its stripes, butterfly pea and more, rarely a gold oolong) and one to six toppings out of nearly fifty kinds, each its own shape that sinks, floats or settles by its weight: tapioca, brown sugar and mini pearls, popping pearls in a dozen flavours, coconut, grass, coffee and lychee jelly, egg pudding, red beans, taro balls, sago, basil seeds, mango chunks, a slice of lemon or lime, kiwi, lychees, grapes, peach slices, osmanthus, mint, purple rice, almond tofu, sesame rice balls; some Fresh-Made, Homemade, Honey-Soaked or Frozen. Rarer cups hold crystal pearls, heart jellies, mochi, gummy bears or sakura jelly, then golden pearls or star jellies, and once in a long while gold-leaf pearls, pearls as big as marbles or snow rabbit jellies; the best one is named on the card in its tier colour. Now and then a sea pearl from Lungful lies in its open oyster at the bottom. The cup is chubby and squat, some with a printed band under the rim. A big round light stands behind it: a moon or a paper lantern over a night market, a round window in a corner shop, the sun over a park kiosk, a street lamp through a rainy window, or a lit doorway. On about half the prints a critter keeps it company, now and then two (a cat, a panda, a shiba, a red panda, a penguin, a frog, a capybara or a hamster): sitting and watching, napping, riding the lid, peeking from behind the cup, or sipping its own tiny tea, which it sips along with you while you drink. The sweetness, the ice, the cup and how close we are vary. Sometimes a sparrow comes for the spills; very rarely the cup is bottomless.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     367,
     "Pearl Tea",
     ""
    ]
   ],
   "rt": "drop05",
   "touch": 1,
   "music": 1,
   "lg": 400
  },
  {
   "key": "di-l2-400",
   "name": "Swing",
   "fam": "Last Light",
   "set": "Last Light",
   "brief": "One empty swing per token, drawn big where it hangs in one strong light: what it is (a plank swing, a chair swing, a porch bench or a log seat in oak, pine, ash, elm or weathered grey; a painted board, a painted horse or a painted rocket in one of seven paints; a tyre swing or a flat tyre on three ropes; a disc seat, a rope ladder or a trapeze bar; a knotted climbing rope or a bosun’s chair; an old iron seat or a tractor seat; a rubber strap seat or a saucer seat; a baby seat or a bucket seat) and what it hangs from (hemp, nylon in blue, green or yellow, old grey, white cotton or red climbing rope, orange baler twine, or a rusty, galvanised, black or green coated chain), where (under an old limb, in an apple orchard, from a barn’s beam, over a cliff edge, from a willow over the pond, a back garden frame, a playground frame, low in the long grass, or a driftwood frame on the beach), the light and the season, what is carved or painted on the seat, and what is stuck up in the tree or on the shed roof: a ball, a frisbee, a paper plane, a shuttlecock, a tennis ball, a football, a cricket ball, a kite, a bobble hat, one trainer, a teddy, a mitten, a sock, a work glove, a carrier bag, a toy plane, a long scarf, a balloon on its string, a sun hat, a cap, a flip-flop, a wellington boot, a hula hoop, a skipping rope, a rag doll, a toy parachute man, a beach ball, a pinwheel, a yo-yo, a woolly jumper, a badminton racquet, a school tie or a bird’s nest, each in the colours it comes in; now and then a red squirrel lives up there, rarely a handful of Wind Booth’s banknotes are caught in the leaves, and very rarely fireflies come out at dusk. Leave it still and a small bird comes to ride the seat. A tag names the swing and anything rare in its rarity colour.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     400,
     "Swing",
     ""
    ]
   ],
   "rt": "drop05",
   "touch": 1,
   "music": 1,
   "lg": 400
  },
  {
   "key": "di-l2-432",
   "name": "Lazy Susan",
   "fam": "Teahouse",
   "set": "Teahouse",
   "brief": "The turning centre of a round banquet table, seen from straight above or low from your seat: five to seven glazed plates on a turntable of glass, lacquered wood or marble round a centrepiece, and on most of them one of forty-seven dishes, each drawn: a whole steamed fish, roast duck, har gow in a bamboo steamer, siu mai, egg tarts, mapo tofu, salt and pepper squid, tea eggs, mooncakes, lychees, pork belly, sticky rice in a lotus leaf and the rest. Most come several ways and the way shows: chilli flakes, slivers of ginger, rings of spring onion, a shine of glaze, the filling of a bun. Each full plate is ringed in its dish's tier colour (white, blue, gold or pink) and the grade is written in the colour of the best. Rarely there are golden coin pastries, peach buns or bird's nest soup, very rarely a dragon-scale fish or a roast suckling pig, and now and then the turntable is the painted wheel from Lucky Spin. The cloth, the room, the plates' glaze and the other places at the table vary.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     432,
     "Lazy Susan",
     ""
    ]
   ],
   "rt": "drop05",
   "touch": 1,
   "music": 1,
   "lg": 400
  },
  {
   "key": "di-l2-492",
   "name": "Pencil Stub",
   "fam": "Desk Drawer",
   "set": "Desk Drawer",
   "brief": "One pencil per token, worn down and lying on the sheet it was last used on, seen down the desk at a slant under a jointed desk lamp (or by a window in the day, or late at night with only the lamp): its maker and the name stamped in gold or silver foil on its side, its paint (yellow, green, red, black, striped, sky blue or bare cedar), its shape (hexagonal, round, rarely a carpenter’s flat pencil or a gilt one), its grade (4H to 6B), how much is left, its point and its end, the shavings, the paper (now and then a BLU3PRINTS drafting sheet) and what it was last used for (rarely a fat Filaments strand, or a doodled snail that has come alive). Round the sheet lie two to five of the desk's odds and ends out of over forty kinds, each drawn: erasers, sharpeners, rulers, paper clips, drawing pins, a bulldog clip, bottles of ink, fountain and dip pens, compasses, a protractor, a set square, crayons, chalk, an ink pad, stamps, envelopes, string, elastic bands, sealing wax, a magnifying glass, a tape measure, coppers, a key, tins, a paste pot, scissors, an apple core, a cup of tea gone cold, a biscuit, reading glasses, a wristwatch, a candle stub, a conker, a paper dart, sweet wrappers, a quill, tickets, matches, buttons, marbles. Rarer desks have a silver propelling pencil, a pocket watch or a brass inkwell, then a tin of twenty-four colours or a silver paperknife, and once in a long while Grandfather's mahogany pencil box or a gold propelling pencil; the name of what you point at shows in its tier colour. Now and then the sheet is a page out of Ledger Page, ruled in columns, totted up in green and red. Very rarely a mouse lives behind the pencil pot.",
   "drop": 5,
   "supply": null,
   "species": [
    [
     492,
     "Pencil Stub",
     ""
    ]
   ],
   "rt": "drop05",
   "touch": 1,
   "music": 1,
   "lg": 400
  }
 ],
 "runtimes": {
  "drop03": "ProtoD03",
  "drop04": "ProtoD04",
  "drop70": "ProtoMaq",
  "drop06": "ProtoD06",
  "drop07": "ProtoHum",
  "drop05": "ProtoD05"
 },
 "grids": {
  "pfp1": {
   "1": 24,
   "2": 32,
   "3": 32,
   "4": 44,
   "5": 40,
   "7": 28,
   "8": 28,
   "9": 20,
   "36": 64,
   "41": 64,
   "44": 64,
   "47": 64,
   "51": 48,
   "56": 48,
   "57": 64,
   "58": 48,
   "61": 0,
   "69": 0,
   "82": 0,
   "83": 64,
   "85": 0,
   "101": 32,
   "102": 32,
   "103": 32,
   "105": 40,
   "107": 12,
   "110": 48,
   "201": 58,
   "204": 64,
   "205": 48,
   "206": 32,
   "208": 64
  },
  "drop03": {
   "1": 160,
   "2": 160,
   "3": 160,
   "4": 160,
   "5": 100,
   "6": 128,
   "7": 128,
   "8": 128,
   "10": 160,
   "11": 128,
   "12": 128,
   "13": 128,
   "14": 128,
   "15": 128,
   "16": 128,
   "20": 144,
   "21": 108,
   "23": 128,
   "26": 120,
   "35": 112,
   "37": 96,
   "38": 144,
   "41": 128,
   "42": 144,
   "43": 160,
   "44": 150,
   "46": 160,
   "47": 160,
   "48": 150,
   "50": 150,
   "51": 128,
   "52": 160,
   "53": 128,
   "54": 128,
   "55": 144,
   "57": 160,
   "58": 128,
   "60": 128,
   "61": 200,
   "63": 200,
   "64": 200,
   "65": 200,
   "66": 200,
   "68": 200,
   "69": 200,
   "72": 128,
   "73": 128,
   "74": 128,
   "76": 128,
   "77": 128,
   "83": 160,
   "89": 176,
   "91": 100,
   "94": 128,
   "95": 160,
   "96": 128,
   "97": 160,
   "98": 128,
   "100": 128,
   "101": 120,
   "102": 128,
   "103": 176,
   "104": 160,
   "105": 128,
   "106": 144,
   "109": 160,
   "111": 128,
   "112": 128,
   "113": 128,
   "114": 128,
   "115": 128,
   "118": 128,
   "120": 128,
   "122": 104,
   "126": 128,
   "131": 96,
   "134": 128,
   "135": 128,
   "136": 96,
   "138": 96,
   "141": 144,
   "142": 112,
   "146": 160,
   "147": 128,
   "148": 128,
   "151": 96,
   "156": 120,
   "157": 128,
   "159": 120,
   "161": 128,
   "163": 128,
   "164": 128,
   "165": 144,
   "168": 144,
   "169": 100,
   "174": 128,
   "175": 120,
   "176": 176,
   "177": 128,
   "178": 120,
   "179": 112,
   "180": 128,
   "191": 96,
   "196": 96,
   "197": 112,
   "199": 128,
   "207": 160,
   "208": 128,
   "209": 128,
   "210": 160,
   "213": 120,
   "214": 128,
   "215": 128,
   "218": 100,
   "220": 112,
   "221": 160,
   "224": 216,
   "225": 216,
   "227": 216,
   "229": 160,
   "231": 128,
   "232": 128,
   "233": 128,
   "234": 128,
   "235": 128,
   "236": 128,
   "237": 120,
   "238": 128,
   "239": 128,
   "240": 128,
   "242": 128,
   "244": 160,
   "245": 160,
   "246": 160,
   "248": 144,
   "249": 104,
   "250": 96,
   "251": 128,
   "252": 100,
   "253": 120,
   "254": 100,
   "255": 96,
   "256": 100,
   "257": 96,
   "262": 144,
   "266": 128,
   "267": 160,
   "269": 144,
   "271": 96,
   "274": 144,
   "275": 128,
   "281": 144,
   "285": 112,
   "288": 160,
   "289": 160
  },
  "drop04": {
   "1": 200,
   "19": 125,
   "31": 125,
   "33": 125,
   "52": 160,
   "56": 125,
   "61": 200,
   "62": 200,
   "66": 200,
   "67": 200,
   "68": 200,
   "71": 200,
   "75": 200,
   "80": 160,
   "87": 125,
   "91": 100,
   "92": 100,
   "94": 125,
   "95": 125,
   "96": 125,
   "98": 125,
   "99": 125,
   "100": 125,
   "101": 125,
   "102": 125,
   "103": 160,
   "105": 160,
   "117": 160,
   "118": 160,
   "133": 200,
   "141": 125,
   "143": 120,
   "151": 240,
   "154": 200,
   "156": 160,
   "158": 200,
   "162": 128,
   "165": 96,
   "166": 160,
   "167": 100,
   "168": 125,
   "172": 112,
   "173": 125,
   "175": 125,
   "177": 125,
   "179": 125,
   "180": 125,
   "186": 200,
   "189": 160,
   "191": 120,
   "192": 125,
   "197": 128,
   "222": 160,
   "240": 125,
   "243": 100,
   "263": 120,
   "264": 125,
   "265": 136,
   "291": 160,
   "292": 160,
   "295": 120,
   "299": 112,
   "301": 200,
   "304": 160,
   "308": 200,
   "309": 200,
   "314": 100,
   "319": 100,
   "336": 100,
   "341": 160,
   "343": 128,
   "348": 80,
   "386": 125,
   "387": 125,
   "482": 125,
   "484": 125,
   "489": 125
  },
  "drop06": {
   "8": 0,
   "9": 0,
   "10": 0,
   "25": 0,
   "27": 0,
   "29": 0,
   "35": 0,
   "36": 0,
   "37": 0,
   "38": 0,
   "39": 0,
   "42": 0,
   "46": 0,
   "50": 0,
   "52": 0,
   "56": 0,
   "66": 0,
   "70": 0,
   "72": 0,
   "79": 0,
   "80": 0,
   "83": 0,
   "84": 0,
   "85": 0,
   "91": 0,
   "92": 0,
   "93": 0,
   "121": 0,
   "124": 0,
   "126": 0,
   "140": 0,
   "147": 0,
   "151": 0,
   "153": 0,
   "162": 0,
   "166": 0,
   "167": 0,
   "169": 0,
   "171": 0,
   "173": 0,
   "183": 0,
   "186": 0,
   "189": 0,
   "196": 0,
   "197": 0,
   "204": 0,
   "205": 0,
   "209": 0,
   "211": 0,
   "212": 0,
   "213": 0,
   "214": 0,
   "215": 0,
   "218": 0,
   "221": 0,
   "225": 0,
   "233": 0,
   "237": 0,
   "254": 0,
   "255": 0,
   "256": 0,
   "262": 0,
   "266": 0,
   "267": 0,
   "273": 0,
   "276": 0,
   "280": 0,
   "296": 0,
   "317": 0,
   "320": 0,
   "322": 0,
   "334": 0,
   "349": 0,
   "350": 0,
   "356": 0,
   "357": 0,
   "358": 0,
   "386": 0,
   "387": 0,
   "394": 0,
   "405": 0,
   "413": 0,
   "414": 0,
   "442": 0,
   "446": 0,
   "450": 0,
   "465": 0,
   "480": 0,
   "501": 0,
   "502": 0,
   "503": 0,
   "511": 0,
   "513": 0,
   "515": 0,
   "519": 0,
   "522": 0,
   "524": 0,
   "529": 0,
   "531": 0,
   "532": 0,
   "533": 0,
   "539": 0,
   "541": 0,
   "544": 0,
   "550": 0,
   "551": 0,
   "552": 0,
   "553": 0,
   "555": 0,
   "556": 0,
   "559": 0,
   "560": 0,
   "561": 0,
   "564": 0,
   "566": 0,
   "568": 0,
   "569": 0,
   "570": 0,
   "571": 0,
   "572": 0,
   "575": 0,
   "577": 0,
   "580": 0,
   "582": 0,
   "583": 0,
   "584": 0,
   "585": 0,
   "587": 0,
   "588": 0,
   "595": 0,
   "596": 0,
   "601": 0,
   "606": 0,
   "607": 0,
   "616": 0,
   "617": 0,
   "618": 0,
   "623": 0,
   "624": 0,
   "627": 0,
   "628": 0,
   "629": 0,
   "632": 0,
   "633": 0,
   "639": 0
  },
  "drop07": {
   "1": 200
  }
 },
 "art": {
  "drop06": {
   "gl": true,
   "stillAt": 4,
   "big": 1000,
   "tile": true,
   "split": true
  }
 }
};

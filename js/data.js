// Every tunable number of the game lives here (design document, sections 1 to 5 and 7).

export const LANE_X = [-2.2, 0, 2.2];
export const TRACK_HALF = 3.6;
export const DECOR_EDGE = 7.2;
export const DECOR_EDGE_MOVER = 9.5;
export const FIRST_ROW = 36;
export const LAST_STRETCH = 46;
export const STOP_DISTANCE = 6;

export const MOVE = {
  jumpHeight: 1.6,
  jumpTime: 0.7,
  slideTime: 0.75,
  laneTime: 0.18,
  buffer: 0.15,
  fastFall: 18,
};

export const HIT = {
  hearts: 3,
  protect: 1.5,
  slowFactor: 0.45,
  slowHold: 0.25,
  slowRamp: 0.75,
  shake: 0.15,
  shakeTime: 0.25,
  sitTime: 0.9,
};

export const HERO_BOX = { w: 0.6, h: 1.6, hSlide: 0.8, d: 0.5 };

export const BOXES = {
  J: { w: 1.9, y0: 0, y1: 0.8, d: 1.2 },
  S: { w: 2.2, y0: 1.15, y1: 3.0, d: 0.8 },
  B: { w: 1.9, y0: 0, y1: 2.2, d: 1.2 },
  M: { w: 1.9, y0: 0, y1: 2.2, d: 1.4 },
};

// Real height of the jump obstacles that are lower than the maximum.
export const JUMP_HEIGHTS = {
  dateCrates: 0.7, ghadaBush: 0.75, waterChannel: 0.35,
  wheatSheaves: 0.7, roadBarrier: 0.8, cargoBoxes: 0.75, lowRock: 0.75, citrusCrates: 0.68,
};

export const PICKUP = { date: 0.7, kleija: 0.9, kleijaY: 0.95 };

export const VIEW = { fogNear: 60, fogFar: 110, spawn: 120, recycle: -10 };

export const STAR_DATES = 0.7;

// A row: cells | date lane | kleija lane | movers | boost lane.
export const patterns = {
  T_LANE: [".B.|R", "...|C"],
  T_JUMP: ["JJJ|C", "...|C"],
  T_SLIDE: ["SSS|C", "...|C"],
  T_MOVE: ["...|C", "...|R||lL", "...|R"],
  REST: ["...|C"],
  REST_K: ["...|C|C"],
  A1: ["B..|C", "..B|L", "...|C"],
  A2: ["J.B|C", "B.J|C", "...|L"],
  A3: [".J.|C", "S..|L", "...|C"],
  A4: ["BB.|R", "...|C", ".BB|L"],
  A5: ["S.S|C", "J.J|C", "...|R"],
  A6: ["B.B|C", "JJJ|C", "...|C"],
  M1: ["...|C", "...|R||lC", "...|L"],
  M2: ["...|C", "...|L||rR,rC", "...|C"],
  M3: ["...|C", "J..|L||RC", "...|R"],
  M4: ["...|R", "B..|C||CR", "...|C"],
  M5: ["...|L", "S..|L||rR,rC", "...|C"],
  B1: ["JJJ|C", "B.B|C", "SSS|C"],
  B2: ["BBJ|R", "...|C", "JBB|L"],
  B3: ["BSB|C", "S.B|C", "BJB|C"],
  B4: [".BB|L", "BB.|R", "B.B|C"],
  B5: ["SSS|L", "JJJ|L", "..B|L"],
  B6: ["BJS|C", "SBJ|R", "JSB|L"],
  B7: ["JBJ|L", "SBS|R", "B.B|C"],
  C1: ["JJJ|C", "SSS|C", "JJJ|C"],
  C2: ["BBS|R", "SBB|L", "BBJ|R"],
  C3: ["BJB|C", "SSS|C", "JBB|L", "B.B|C"],
  C4: ["SBB|L", "JJJ|C", "BBS|R"],
  C5: ["SJB|L", "BSJ|C", "JBS|R"],
  C6: ["JJJ|R", "BBS|R", "SSS|R"],
  C7: ["JBB|L", "SSS|C", "BBJ|R"],
  T_GO: [".B.|R", "JJJ|C", "...|C", "SSS|C", "...|C", "...|R||lL"],
  GO: ["...|C|||R"],
  D1: ["JB.|R", "B.J|C", ".BJ|L"],
  D2: ["B.B|C", "SBS|L", "BJB|C"],
  D3: [".BB|L", "BB.|R", ".BB|L"],
  D4: ["JJJ|C", "B.B|C", "SSS|R", "BB.|R"],
  D5: ["SSB|L", "BSS|R", "JBB|L"],
  D6: ["J.B|C", "S.B|L", "B.J|R"],
  M6: ["...|C", "B..|R||rC"],
  M7: ["...|L", "S.J|L||lC"],
  M8: ["...|C", ".B.|L||rR"],
  M9: ["...|C", "BJ.|C||rR"],
  M10: ["...|L", "BS.|C||rR"],
};

// "Normal" mode: the seven cities exactly as they were published before the fast mode. Do not retune them.
export const levels = {
  buraydah:   { v0: 12, v1: 16,   gap: 20,   seq: "T_GO A1 A3 M8 GO A2 A5 REST_K D6 M1 A6 GO~ A4 M4 D1 REST_K B2 M8~ A2~ D6~ B1" },
  unaizah:    { v0: 13, v1: 17.5, gap: 20.5, seq: "A2 D6 M1 A5 GO D1 M8 A6 REST_K B2 M4 D6~ B4 GO~ D1~ M3 B1 REST_K A4 M6 D2 A2~ B2~ D1" },
  bukayriyah: { v0: 14, v1: 18.5, gap: 20.5, seq: "D6 M6 D1 B1 GO A5 M7 D2 B4 REST_K D4 M4~ D6~ B5 GO~ D3 M8 B2 D1~ REST_K M6~ D2 A4 M7~ B7 B1 D6" },
  arrass:     { v0: 15, v1: 19.5, gap: 21,   seq: "D1 M2 D4 B2 GO B1 D5 M7 B5 REST_K D3 M6 D2 B7 GO~ D1~ M2~ D4~ B4 REST_K B6 M7~ D5~ C1 D3~ M6~ B1 D2~" },
  riyadh:     { v0: 16, v1: 20.5, gap: 21.5, seq: "D2 M6 B7 D4 GO B3 M5 D5 C1 REST_K B6 M7 D3 B1 GO~ D1 M6~ C2 D4~ REST_K M5~ B7~ D5~ B3~ C1 M7~ D3~ B4 D2" },
  jeddah:     { v0: 17, v1: 21.5, gap: 22,   seq: "B6 M7 D5 C1 GO B3 M6 D4 C2 D3 REST_K M5 B7 D2 C4 GO~ D5~ M6~ B6~ C3 D1 M7~ D4~ C1 B3~ D3~ M5~ C2~ B7 D5 B4" },
  alula:      { v0: 18, v1: 22.5, gap: 22.5, seq: "D4 M6 C2 B7 GO D5 M5 C3 D3 B6 M7 C1 D2~ REST_K C4 M6~ D5~ B3 GO~ C2~ M5~ D4~ C1 B7~ M7~ D3~ C3~ D1 M6 D5 C4~ B6~ D2" },
  najran:     { v0: 17.5, v1: 22, gap: 22.3,  seq: "B7 M9 D5 C1 GO D4 M10 B3 C5 REST_K M9~ C4 D2 B6 M6 C2 GO~ D5~ M10~ C1~ B7~ D3 M9 C4~ B3~ REST_K C6 M10 D4~ C3 M9~ D5 B6~ B4 D2" },
};

// "Fast" mode: every city runs at the speed of Najran, as the owner asked; the cities differ by their rows (docs/06-update-2-najran.md, section 9).
// settle: metres before the hero at which a moving obstacle stands in its lane; without it the city's own number counts.
const PACE = { v0: 22.4, v1: 25.7, gap: 22.3, settle: 45 };
export const fastLevels = {
  buraydah:   { ...PACE, seq: "T_GO A1 A3 M8 GO A2 D6 A5 REST_K D1 M1 A6 D6~ GO~ A4 M4 D1~ A6~ REST_K B2 M8~ A2~ A5~ D1~ A5 M1~ D6~ A6 B1~ REST_K A4~ D1 D6 D1 B1" },
  unaizah:    { ...PACE, seq: "A2 D6 M1 A5 D1 GO D2 M8 A6 B5 REST_K B2 M4 D6~ B4 D4 GO~ D1~ M3 B1 D2~ REST_K A4 M6 D2 A2~ D6 M8~ B5~ D1~ B4~ D4~ B7 B2~ D1" },
  bukayriyah: { ...PACE, seq: "D6 M6 D1 B1 B7 GO D4 M7 D2 B4 B3 REST_K D5 M9 D6~ B5 GO~ D3 M7~ B7~ D1~ B3~ REST_K M6~ D2~ D4~ B2 M7~ D4 M9~ B7 D2 B6 B1 D6" },
  arrass:     { ...PACE, seq: "D1 M2 D4 B2 B7 GO B1 D5 M7 B5 B3 REST_K D3 M9 D2 B7~ C1 GO~ D1~ M2~ D4~ B4 C4 REST_K B6 M7~ D5~ C1~ D2 M9~ D3~ B7 C1~ B6~ B1 D2~" },
  riyadh:     { ...PACE, seq: "D2 M9 B7 D4 C5 GO B3 M5 D5 C1 B6 REST_K C4 M7 D2 B1 C7 GO~ B6 M9~ C2 D4~ REST_K M5~ B7~ D5~ B3~ C1 M7~ D3~ C6 B4 D2" },
  jeddah:     { ...PACE, seq: "B6 M7 D5 C1 C5 GO B3 M9 D4 C2 C6 REST_K M5 B7 C7 C4 GO~ D5~ M10 B6~ C3 C1~ C5~ M7~ D4~ C2~ B3~ B1~ M5~ B5~ B7 C6~ D5 B4" },
  alula:      { ...PACE, seq: "D4 M9 C2 B7 C5 GO D5 M5 C3 C6 B6 M7 C1 C7 REST_K C4 M10~ D5~ B3 C5~ GO~ C2~ M5~ D4~ C1 B7~ C4~ M7~ B6 C3~ C6~ M9~ C1 C2 D5 C4~ B6~ D2" },
  najran:     { ...PACE, seq: "C1 M9 B7 C5 GO D5 M10 C2 C6 B3 M9~ C4 REST_K C7 D4 M10~ B6 C3 GO~ C1~ M9 C5~ D5~ M6 C2~ B7~ C6~ REST_K M10 C4~ B3~ M9~ C7~ D4~ C1 B6~ D3" },
};

// The choice above the cities on the map. The first visit starts with defaultMode.
export const modes = { normal: { name: "عادي", levels }, fast: { name: "سريع", levels: fastLevels } };
export const defaultMode = "fast";

// The last rows run faster; the date arcs follow because the factor is part of course.speed.
// Bars to slide under reach up to the camera: they are drawn until the hero is this many metres past them, so that they
// never cover him and the road. Their hit boxes know nothing about it.
export const BAR_GONE = 0.8;
export const FINAL = { factor: 1.10, rows: 9, rampIn: 20, rampOut: 30 };

// Score. It never changes the stars.
export const REWARD = {
  date: 10, near: 50, nearWindow: 0.55, boost: 100, fullKleija: 150,
  steps: [{ streak: 0, x: 1 }, { streak: 20, x: 2 }, { streak: 50, x: 3 }],
};
export const BOOST = { factor: 1.15, hold: 2.4, ramp: 0.6, catchX: 0.9 };

// Shown on the level map as text and dots.
export const difficulty = {
  buraydah: { level: 1, text: "سهلة" }, unaizah: { level: 2, text: "متوسطة" }, bukayriyah: { level: 2, text: "متوسطة" },
  arrass: { level: 3, text: "صعبة" }, riyadh: { level: 3, text: "صعبة" },
  jeddah: { level: 4, text: "صعبة جدا" }, alula: { level: 4, text: "صعبة جدا" },
  najran: { level: 4, text: "صعبة جدا" },
};

export const levelMeta = [
  { id: "buraydah", seed: 1, region: "qassim", name: "بريدة", J: ["dateCrates"], S: ["lowFronds"], B: ["crateStack"], mover: "camel", motion: "cross", settle: 28, finish: "buraydahWaterTower", dEnd: 34 },
  { id: "unaizah", seed: 2, region: "qassim", name: "عنيزة", J: ["ghadaBush"], S: ["souqAwning"], B: ["parkedGoods"], mover: "goodsCart", motion: "cross", settle: 31, finish: "bassamHouse", dEnd: 26 },
  { id: "bukayriyah", seed: 7, region: "qassim", name: "البكيرية", J: ["wheatSheaves"], S: ["gateBeam"], B: ["clayJars"], mover: "donkeyCart", motion: "cross", settle: 32, finish: "suwailemCabin", dEnd: 30 },
  { id: "arrass", seed: 3, region: "qassim", name: "الرس", J: ["waterChannel"], S: ["lowFronds", "woodBeam"], B: ["hayStack"], mover: "camel", motion: "cross", settle: 34, finish: "shananahTower", dEnd: 34 },
  { id: "riyadh", seed: 4, region: "cities", name: "الرياض", J: ["roadBarrier"], S: ["khokhaDoor"], B: ["roadSign"], mover: "goldBall", motion: "roll", settle: 36, finish: "kingdomCentre", dEnd: 48 },
  { id: "jeddah", seed: 5, region: "cities", name: "جدة", J: ["cargoBoxes"], S: ["lowRoshan"], B: ["spiceSacks"], mover: "waterSpray", motion: "spray", settle: 38, finish: "kingFahdFountain", dEnd: 85 },
  { id: "alula", seed: 6, region: "cities", name: "العلا", J: ["lowRock"], S: ["rockArch"], B: ["tallRock"], mover: "rollingRock", motion: "roll", settle: 39, finish: "maraya", dEnd: 40 },
  { id: "najran", seed: 8, region: "cities", name: "نجران", J: ["citrusCrates"], S: ["mudGate"], B: ["ukhdudStones"], mover: "teacherChase", motion: "cross", settle: 38, finish: "najranSchool", dEnd: 36 },
];

// Water jets: metres ahead of the settled jet at which the first one shows, and at which it changes lanes.
export const SPRAY = { show: 7, change: 4 };

// The play order is the order of the list. "seed" fixes the scenery of a level and never changes.
levelMeta.forEach((m, i) => { m.order = i + 1; });

export const nextLevel = (id) => levelMeta[levelMeta.findIndex((m) => m.id === id) + 1] ?? null;
export const metaOf = (id) => levelMeta.find((m) => m.id === id);

// Colours and light of each level (design 7.1).
export const mood = {
  buraydah: { top: 0x3fa7e0, fog: 0xcdebf7, road: 0x8c8f94, side: 0xd9c39a, sun: 0xfff6dc, power: 1.1 },
  unaizah: { top: 0xf0a04b, fog: 0xffe0a8, road: 0xd9a766, side: 0xe2a95b, sun: 0xffd08a, power: 1.2 },
  bukayriyah: { top: 0x2f8f8a, fog: 0xd4ecd9, road: 0xb58a5c, side: 0x8fa05a, sun: 0xffefc8, power: 1.05 },
  arrass: { top: 0x4c6fa5, fog: 0xf6c9b8, road: 0x8a6446, side: 0x6f9a45, sun: 0xffd9c2, power: 0.9 },
  riyadh: { top: 0x1d2350, fog: 0x7c5c9c, road: 0x4a4e5c, side: 0x5b5f70, sun: 0xc9ccff, power: 0.9 },
  jeddah: { top: 0x34458c, fog: 0xff9e7a, road: 0xc9b79c, side: 0xd8c7aa, sun: 0xffc29a, power: 1.0 },
  alula: { top: 0x2c7fc4, fog: 0xf3d9bd, road: 0xd9a878, side: 0xc9743f, sun: 0xffebd0, power: 1.2 },
  najran: { top: 0x4f9fc9, fog: 0xf5e6c4, road: 0xb9a07c, side: 0x9da25a, sun: 0xfff0cc, power: 1.15 },
};

// Night of lights: every city is played after sunset (docs/07-update-3-night-lights.md); ?night=0 shows the day.
// Only the picture changes: speed, rows, hit boxes, sounds and stars stay the same.
// mood: as above. air: light from the sky, from the ground, and its strength. party: bulb colours of the city.
// veil: the curtain of light in the sky, low and high. reach: metres ahead of the hero at which the first bulbs wake.
// lantern: strength of the light he carries. sparse: palms stand close together, so only some are lit.
export const nights = {
  buraydah: { // a festival of all colours
    mood: { top: 0x0a1036, fog: 0x43315f, road: 0x43465f, side: 0x7a6467, sun: 0xaebcff, power: 0.5 },
    air: { sky: 0x6f7fd0, ground: 0xc07a4a, power: 1.35 }, reach: 48, lantern: 26, veil: [0x1a8c9e, 0x5c3db8], sparse: false,
    party: [0xffc966, 0xff5a48, 0xffc966, 0x5df08f, 0xffc966, 0x58c4ff, 0xffc966, 0xff72d2],
  },
  unaizah: { // amber and embers
    mood: { top: 0x190f33, fog: 0x6b3b3c, road: 0x6b4a43, side: 0x8a5a40, sun: 0xffd0a0, power: 0.5 },
    air: { sky: 0x8a74b8, ground: 0xd0803c, power: 1.35 }, reach: 48, lantern: 26, veil: [0xb0582a, 0x7a2f5c], sparse: true,
    party: [0xffb03a, 0xff6b35, 0xffe0a0],
  },
  bukayriyah: { // green of the farms and gold of the wheat
    mood: { top: 0x04202b, fog: 0x23504d, road: 0x54513f, side: 0x4f6440, sun: 0xb8ffe0, power: 0.5 },
    air: { sky: 0x5fa8a0, ground: 0xa88a44, power: 1.3 }, reach: 48, lantern: 26, veil: [0x24a870, 0x1c6c8c], sparse: true,
    party: [0x62f08a, 0xffd24a, 0xc4f56a],
  },
  arrass: { // turquoise of the water channels
    mood: { top: 0x081a3e, fog: 0x31507c, road: 0x4f4a50, side: 0x46603f, sun: 0xa8d0ff, power: 0.5 },
    air: { sky: 0x6a9ad8, ground: 0xa87a4c, power: 1.3 }, reach: 48, lantern: 26, veil: [0x1fa0b8, 0x2b56b0], sparse: true,
    party: [0x55e6e0, 0xffd58a, 0x5aa8ff],
  },
  riyadh: { // violet city lights
    mood: { top: 0x0d0a2e, fog: 0x4d2f7c, road: 0x383b52, side: 0x50506a, sun: 0xc0b8ff, power: 0.55 },
    air: { sky: 0x7a70d8, ground: 0x9a6a8a, power: 1.35 }, reach: 48, lantern: 26, veil: [0x6a3fd0, 0x2f5fd0], sparse: true,
    party: [0xb48cff, 0xfff0d0, 0x5cc8ff],
  },
  jeddah: { // coral and sea
    mood: { top: 0x0a1a3e, fog: 0x74405c, road: 0x6a6266, side: 0x7e7070, sun: 0xffc8b8, power: 0.5 },
    air: { sky: 0x7488d0, ground: 0xc8806c, power: 1.35 }, reach: 48, lantern: 26, veil: [0xc05a6a, 0x3a4fa8], sparse: true,
    party: [0xff8468, 0x58ecd8, 0xfff0d0],
  },
  alula: { // rose and copper on the rocks
    mood: { top: 0x070a22, fog: 0x55304a, road: 0x71503f, side: 0x74462f, sun: 0xffc0b0, power: 0.45 },
    air: { sky: 0x6a62a8, ground: 0xb8643c, power: 1.25 }, reach: 48, lantern: 26, veil: [0x9c3f78, 0x3a2f90], sparse: true,
    party: [0xff8f4d, 0xff6c95, 0xffd9a0],
  },
  najran: { // orange and lime of the citrus farms
    mood: { top: 0x0a1c30, fog: 0x46503f, road: 0x5c5244, side: 0x56603a, sun: 0xffe8b0, power: 0.5 },
    air: { sky: 0x7490b0, ground: 0xb88844, power: 1.35 }, reach: 48, lantern: 26, veil: [0x7aa034, 0x246a80], sparse: true,
    party: [0xff9a2e, 0xc8f25a, 0xfff0d0],
  },
};
for (const { mood: m } of Object.values(nights)) m.night = true;
export const padColors = [0xffd84a, 0x4df08c, 0x4cc0ff, 0xff66d0]; // in this order, again and again

// Drum rhythm, our own composition. 16 steps in a bar, 4 to a beat; digits are levels from 1 to 9, dots are silence.
// Every groove has three layers of two alternating bars.
const level = (t) => [...t].map((c) => (c === "." ? 0 : Number(c) / 9));
const beat = (doum, tak, ka) => ({ doum: level(doum), tak: level(tak), ka: level(ka) });
const grooves = {
  square: [ // Buraydah, Riyadh
    [beat("9.......7.......", "....5.......5...", "................"), beat("9.......7.......", "....5.......5.4.", "................")],
    [beat("9.......8.......", "..6...6.....7...", "....2.....2...2."), beat("9.......8.....5.", "..6...6.....7...", "....2.....2.2...")],
    [beat("9.....5.8.......", "..7...6.....8...", "3...3.3.3.3.3.3."), beat("9.....5.8...6...", "..7...6...6.8.7.", "3...3...3.3...33")],
  ],
  rolling: [ // Unaizah, Jeddah
    [beat("9.....6.........", "............6...", "...3......3....."), beat("9.....6.........", "..........4.6...", "...3............")],
    [beat("9.....7...6.....", "...5........7...", ".....2..2.....2."), beat("9.....7...6.....", "...5........7.5.", ".....2..2.......")],
    [beat("9.....8...7.....", "...6....5...8...", "..3.3..3..3...3."), beat("9.....8...7...6.", "...6....5...8.6.", "..3.3..3..3..3.3")],
  ],
  walking: [ // Al Bukayriyah, Ar Rass, AlUla
    [beat("9.....6.8.......", "..........5.....", "................"), beat("9.....6.8.......", "..........5...4.", "................")],
    [beat("9.....7.9.......", "..6.........7...", "....3.....3...2."), beat("9.....7.9.......", "..6.......5.7...", "....3.........32")],
    [beat("9..5..7.9.......", "..7.......6.8...", "3...3.3...3.3.33"), beat("9..5..7.9.....7.", "..7.......6.8.7.", "3...3.3..33...33")],
  ],
};
export const drums = {
  steps: 16, perBeat: 4, level: 0.34,
  // Speeds that give the slowest and the fastest beat. The end is the fastest city with a boost.
  range: { normal: [12, 26], fast: [14.4, 30.3] },
  tempo(v, mode = "normal") { const [from, to] = this.range[mode]; return Math.max(100, Math.min(168, 100 + (v - from) * 68 / (to - from))); },
  groove: { buraydah: "square", unaizah: "rolling", bukayriyah: "walking", arrass: "walking", riyadh: "square", jeddah: "rolling", alula: "walking", najran: "square" },
  layer: (s, course) => (s >= course.finalFrom ? 2 : s >= 0.35 * course.L ? 1 : 0),
  grooves,
  fill: { steps: 7, ...beat("9.9.9.9", ".6.6.79", "..3.3.3") },
};

// Tutorial rows of the first level.
export const hints = {
  distance: { normal: 28, fast: 50 },
  rows: {
    0: { touch: "اسحب يمين أو يسار", keys: "اضغط السهم الأيمن أو الأيسر" },
    1: { touch: "اسحب لأعلى واقفز", keys: "اضغط السهم الأعلى واقفز" },
    3: { touch: "اسحب لأسفل وانزلق", keys: "اضغط السهم الأسفل وانزلق" },
    5: { touch: "انتبه للجمل، غيّر حارتك", keys: "انتبه للجمل، غيّر حارتك" },
  },
};

// Qassimi words chosen by the owner of the game: keep the spelling. The key names the recordings, audio/words/<key>-<1..3>.wav.
export const words = {
  awlah: "أولاه!", ibtil: "إبتل", infahdiz: "إنفهدز", ijgham: "إجغم", shagal: "شقل", tikanah: "تكانه",
  nitaq: "نتق!", yabtarim: "أبو سليمان!", shangal: "شنقل!", indizla: "إندزلع!", sarbout: "سربوت!", samalliji: "سملجي!",
};
// What the hero says. The jump is frequent, so it is quieter and its pitch varies more.
export const heroWords = {
  jump: { key: "awlah", level: 0.45, vary: 0.06 }, near: { key: "nitaq", level: 0.75 },
  boost: { key: "yabtarim", level: 0.75 }, hit: { key: "shangal", level: 0.8 },
};
export const JUMP_WORD_TIME = 0.5;
// Bystander words: least seconds on screen, seconds between them in a souq and elsewhere, distance ahead of the speaker,
// largest share of jokes, when a joke may follow a hit (after "شنقل!" has gone), and loudness far and beside the hero.
export const talk = { time: 1.6, gapSouq: [3, 4], gap: [6, 9], far: 36, near: 17, jokeShare: 0.12, afterHit: [1.3, 4], level: [0.25, 0.6] };
export const cheers = { double: "تمرك ×2", triple: "تمرك ×3", final: "قربت، شد حيلك!" };

// People beside the road. from, to: share of the level; at: models they gather at; scenes: groups by model;
// walk: metres between walkers on one side.
export const crowds = {
  buraydah: [
    { souq: true, dates: true, from: 0, to: 0.40, at: ["marketTent", "truck", "truckBlue"], walk: 17,
      scenes: { marketTent: ["buying", "bargain", "coffee", "family"], any: ["load", "deal"] } },
    { from: 0.41, to: 0.53, at: ["cityHouse"], walk: 30, scenes: { any: ["load", null] } },
    { souq: true, from: 0.55, to: 0.85, at: ["camelPen"], walk: 26, scenes: { any: ["load", "deal", "talking"] } },
  ],
  unaizah: [
    { from: 0, to: 0.10, at: ["mudHouse", "palm"], walk: 24, scenes: { mudHouse: ["talking", "load"], any: [null] } },
    { souq: true, from: 0.12, to: 0.40, at: ["shop"], walk: 17, scenes: { any: ["shopping", "talking", "visit", "coffeeShop"] } },
    { from: 0.44, to: 0.85, at: ["ghada"], walk: 40, scenes: { any: ["load", null, null, "picnic", null, null] } },
    { from: 0.87, to: 0.97, at: ["mudHouse"], walk: 30, scenes: { any: ["talking", null] } },
  ],
  bukayriyah: [
    { from: 0, to: 0.15, at: ["wheat", "palm"], walk: 30, scenes: { wheat: ["harvest"], any: ["load", null] } },
    { souq: true, from: 0.17, to: 0.27, at: ["townWall"], walk: 20, scenes: { any: ["shopping", "talking", null, "coffeeShop"] } },
    { souq: true, from: 0.27, to: 0.42, at: ["shop", "mudHouse"], walk: 17, scenes: { shop: ["shopping", "visit"], any: ["talking", "coffeeShop", "load"] } },
    { from: 0.46, to: 0.80, at: ["palm"], walk: 34, scenes: { any: ["harvest", null, "load", null, "picnic", null] } },
    { from: 0.83, to: 0.96, at: ["mudHouse", "palm"], walk: 30, scenes: { any: ["talking", null] } },
  ],
  arrass: [
    { from: 0, to: 0.34, at: ["palm"], walk: 26, scenes: { any: ["harvest", null, "talking", null, "load", "picnic", null] } },
    { souq: true, from: 0.36, to: 0.65, at: ["mudHouse", "palm"], walk: 18, scenes: { any: ["shopping", "talking", "coffeeShop", "visit"] } },
    { from: 0.67, to: 0.95, at: ["crops", "palm"], walk: 34, scenes: { crops: ["harvest"], any: ["load", null] } },
  ],
};
export const finishCrowd = { side: 6, who: ["manGhutra", "woman", "child", "manShemagh", "elderBisht", "manGhutra"], from: 2, to: 17, x: [6.4, 7.6] };

// Najran: students run after their teacher to hand in their homework (docs/06-update-2-najran.md, sections 4 and 8).
export const chase = {
  packs: [0x2f6fd6, 0xf28c1e, 0x8a3fb0, 0x17a589], books: [0xffffff, 0xffe35a, 0xbdf0ff],
  cross: 3,                                    // students in the group that crosses the road
  scale: 1.14,                                 // on the way they are drawn a little larger, to be read at full speed
  side: {                                      // chases beside the road, in the hero's direction
    students: [4, 3, 5], pace: 0.85,           // pace: their share of the hero's speed
    x: 4.7, sway: 0.25, gap: 1.7, lead: 3.4,   // lead: the teacher's distance before the first student
    first: 132, every: 140, until: 60,         // metres: first meeting, between meetings, and before the finish
    start: 21, least: 16, search: 80,          // they set off when the hero is this near, so he runs beside them for 3 to 4 s
    ahead: 96, behind: 8, clear: 7,            // seen from and to; free space around the rows that cross from their side
  },
  finish: { at: 11, x: [0.95, -1.05, 2.1, -2.15, 3.2, -3.25] }, // the teacher first
};
// Najrani words chosen by the owner of the game: keep the spelling. Recordings: audio/words/<key>-1.wav,
// played whole and unchanged, in the owner's own voice.
export const chaseWords = { wenghadi: "وين غادي؟", kubbah: "كبه!", aqdayt: "اقديت!" };
// A student asks and the teacher answers. gap: seconds between questions; time: least seconds on screen; pause: before the answer;
// range: metres to the speaker when a question starts, beside the road and in a crossing row; until: the teacher still answers
// from here on; last: a bubble goes; top: height of the bubble's tail.
// The recording of "اقديت!" begins with a second of other sounds, so it starts "early" seconds before the arch, and the word
// comes with the first notebooks. The win sound and the result wait for its end, "wait" seconds at most.
export const chaseTalk = {
  ask: "wenghadi", answer: "kubbah", finish: { key: "aqdayt", early: 0.75, time: 1.9, wait: 3 },
  gap: [2, 3], time: 1.3, pause: 0.15, range: { side: [11, 38], row: [38, 60] }, until: { side: 11, row: 50 }, last: 4,
  top: { student: 2.3, teacher: 2.15 },
};

export const facts = {
  buraydah: { title: "برج مياه بريدة", text: "يبلغ ارتفاع البرج 66 مترا." },
  unaizah: { title: "منتزه الغضا", text: "مسجل في غينيس كأكبر حديقة نباتية للغضا." },
  bukayriyah: { title: "مقصورة السويلم", text: "دورها الأرضي للتخزين والطعام، والعلوي لسكن العائلة." },
  arrass: { title: "برج الشنانة", text: "برج طيني مخروطي من عشرة أدوار." },
  riyadh: { title: "قصر المصمك", text: "في باب القصر فتحة صغيرة تسمى الخوخة." },
  jeddah: { title: "نافورة الملك فهد", text: "يصل ماء النافورة إلى نحو 312 مترا." },
  alula: { title: "مرايا", text: "واجهة المبنى من 9740 لوحا عاكسا." },
  najran: { title: "قصر العان", text: "قصر من الطين يتكون من أربعة أدوار، وحوله سور وأبراج مراقبة." },
};

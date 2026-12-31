// Turns the pattern text of a level into positioned rows, obstacles and collectibles.
import {
  LANE_X, FIRST_ROW, LAST_STRETCH, MOVE, BOXES, JUMP_HEIGHTS, PICKUP, FINAL, SPRAY,
  patterns, modes, metaOf,
} from "./data.js";

const LANES = "LCR";
const SWAP = { L: "R", R: "L", C: "C", l: "r", r: "l" };
const clamp01 = (v) => Math.min(1, Math.max(0, v));

export const smoothstep = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };

export function jumpY(t) {
  const k = t / MOVE.jumpTime;
  return k <= 0 || k >= 1 ? 0 : 4 * MOVE.jumpHeight * k * (1 - k);
}

export function parseRow(text, mirrored = false) {
  let [cells, date, kleija = "", movers = "", boost = ""] = text.split("|");
  let pairs = movers ? movers.split(",") : [];
  if (mirrored) {
    cells = [...cells].reverse().join("");
    date = SWAP[date];
    kleija = kleija && SWAP[kleija];
    boost = boost && SWAP[boost];
    pairs = pairs.map((p) => SWAP[p[0]] + SWAP[p[1]]);
  }
  return {
    cells: [...cells],
    dateLane: LANES.indexOf(date),
    kleijaLane: kleija ? LANES.indexOf(kleija) : -1,
    boostLane: boost ? LANES.indexOf(boost) : -1,
    movers: pairs.map((p) => ({ from: p[0], to: LANES.indexOf(p[1]) })),
  };
}

export function expandPattern(token) {
  const mirrored = token.endsWith("~");
  const name = mirrored ? token.slice(0, -1) : token;
  if (!patterns[name]) throw new Error(`Unknown pattern ${token}`);
  return patterns[name].map((r) => ({ ...parseRow(r, mirrored), pattern: token }));
}

export const speedAt = (level, L, s) =>
  level.v0 + (level.v1 - level.v0) * clamp01(s / (0.8 * L));

function moverPaths(movers, motion) {
  const paths = movers.map((m) => {
    const outside = m.from === "l" || m.from === "r";
    const side = m.from === "l" ? -1 : 1;
    const toX = LANE_X[m.to];
    let fromX = outside ? side * 5.5 : LANE_X[LANES.indexOf(m.from)];
    // Rolling balls and water jets never enter from outside the track.
    if (outside && motion !== "cross") fromX = toX;
    return { outside, side, toLane: m.to, toX, fromX };
  });
  if (motion === "cross") {
    for (const side of [-1, 1]) {
      const same = paths.filter((p) => p.outside && p.side === side)
        .sort((a, b) => Math.abs(b.toX - b.fromX) - Math.abs(a.toX - a.fromX));
      same.slice(1).forEach((p) => { p.fromX = side * 8; });
    }
  }
  return paths;
}

export function moverX(m, d) {
  if (m.motion === "spray") return d > m.settle + SPRAY.change ? m.fromX : m.toX;
  return m.fromX + (m.toX - m.fromX) * smoothstep((m.settle + 24 - d) / 24);
}

export function buildCourse(id, mode = "normal") {
  const level = modes[mode].levels[id];
  const meta = metaOf(id), settle = level.settle ?? meta.settle;
  const rows = level.seq.split(" ").flatMap(expandPattern);
  const N = rows.length;
  const L = FIRST_ROW + (N - 1) * level.gap + LAST_STRETCH;
  const finalFrom = FIRST_ROW + (N - FINAL.rows - 1) * level.gap;
  const final = (s) => 1 + (FINAL.factor - 1) * clamp01((s - finalFrom) / FINAL.rampIn) * clamp01((L - s) / FINAL.rampOut);
  const course = {
    id, mode, level, meta, rows, L, N, obstacles: [], movers: [], dates: [], kleijas: [],
    finalFrom,
    coast: id === "jeddah" ? 0.55 * L : Infinity, // from here the left side is sea
    speed: (s) => speedAt(level, L, s) * final(s),
  };

  rows.forEach((row, i) => {
    row.index = i;
    row.s = FIRST_ROW + i * level.gap;
    row.obstacles = []; row.moving = []; row.dates = []; row.kleija = null;

    row.cells.forEach((kind, lane) => {
      if (kind === ".") return;
      const types = meta[kind];
      const type = types[i % types.length];
      const box = { ...BOXES[kind] };
      if (kind === "J") box.y1 = JUMP_HEIGHTS[type] ?? box.y1;
      const o = { type, kind, lane, s: row.s, x: LANE_X[lane], box, row: i };
      row.obstacles.push(o); course.obstacles.push(o);
    });

    moverPaths(row.movers, meta.motion).forEach((p, k) => {
      const m = { ...p, type: meta.mover, motion: meta.motion, settle,
        kind: "M", s: row.s, box: BOXES.M, row: i, variant: (i + k) % 3 };
      row.moving.push(m); course.movers.push(m);
    });

    const lane = row.dateLane;
    const x = LANE_X[lane];
    if (row.kleijaLane >= 0) {
      row.kleija = { s: row.s, x: LANE_X[row.kleijaLane], y: PICKUP.kleijaY, taken: false };
      course.kleijas.push(row.kleija);
      return;
    }
    const v = course.speed(row.s);
    const add = (s, y) => {
      const d = { s, x, y, taken: false, index: course.dates.length };
      row.dates.push(d); course.dates.push(d);
    };
    const cell = row.cells[lane];
    if (cell === ".") for (let k = -2; k <= 2; k++) add(row.s + k * 1.5, 0.8);
    if (cell === "J") for (let k = -2; k <= 2; k++) add(row.s + k * 0.12 * v, jumpY(0.35 + k * 0.12) + 0.8);
    if (cell === "S") for (let k = -1; k <= 1; k++) add(row.s + k, 0.45);
  });
  course.boosts = rows.filter((r) => r.boostLane >= 0).map((r) => ({ s: r.s, x: LANE_X[r.boostLane] }));
  course.moverRows = rows.filter((r) => r.moving.length).map((r) => r.s);
  return course;
}

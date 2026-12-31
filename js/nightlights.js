// Where the lights hang on every roadside model, landmark and finish (docs/07-update-3-night-lights.md).
// Positions are in the model's own space, front towards +Z. put(x, y, z) gives the place in the road.
// Every entry is fn({ bulbs, quads, put, n, party }): n is a running number, party the bulb colours of the city.
import { seeded } from "./geo.js";

const { PI, sin, cos, max, abs, floor } = Math;
export const WARM = 0xffc966, GOLD = 0xffa53a, GREEN = 0x5df08f, RED = 0xff5a48, BLUE = 0x58c4ff, PINK = 0xff72d2;
export const POOL = 0, WINDOW = 1, PAD = 2; // kinds of quads
const FLAME = 0xff9a3c;

export function string(bulbs, put, a, b, n, sag, colors, size = 0.42, delay = 0.3) {
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = a.map((v, k) => v + (b[k] - v) * t);
    p[1] -= sag * 4 * t * (1 - t);
    bulbs.add(put(...p), colors[i % colors.length], size, delay + 0.2 * abs(t - 0.5));
  }
}
// An upright patch facing the model's front; w and h are half sides.
function patch({ quads, put }, x, y, z, w, h, hex, kind, power) {
  const c = put(x, y, z), e = put(x + 1, y, z), top = put(x, y + 1, z);
  quads.add(c, [(e[0] - c[0]) * w, 0, (e[2] - c[2]) * w], [0, (top[1] - c[1]) * h, 0], hex, kind, power);
}
const wash = (o, x, y, z, w, h, power = 0.5, hex = FLAME) => patch(o, x, y, z, w, h, hex, POOL, power); // light on a wall
function pool({ quads, put }, x, z, w, d, power = 0.6, hex = FLAME) {
  const [a, , b] = put(x, 0, z);
  quads.ground(a, b, w, d, hex, POOL, power);
}
// Windows, one in four stays dark.
function windows(o, spots, z, w, h) {
  spots.forEach(([x, y], i) => { if ((i + o.n) % 4 !== 3) patch(o, x, y, z, w, h, (i + o.n) % 3 ? 0xffb75e : 0xffd990, WINDOW, 0.85); });
}
function lantern({ bulbs, put }, x, y, z, delay = 0.2, hex = GOLD) {
  bulbs.add(put(x, y, z), hex, 0.62, delay); bulbs.add(put(x, y, z), hex, 2.6, delay);
}
function circle({ bulbs, put }, x, y, z, r, count, colors, size = 0.42, delay = 0.5) {
  for (let i = 0; i < count; i++) bulbs.add(put(x + sin(i / count * PI * 2) * r, y, z + cos(i / count * PI * 2) * r), colors[i % colors.length], size, delay);
}
function fireflies({ bulbs, put, n, party }, count, w, y, h, d, size = 0.34) {
  const rnd = seeded(n + 11);
  for (let i = 0; i < count; i++) bulbs.add(put((rnd() * 2 - 1) * w, y + rnd() * h, (rnd() * 2 - 1) * d), party[(i + n) % party.length], size, rnd() * 0.6);
}
// Mud houses of Najran: the same places as in mudBlock().
function facade(o, w, h, d, floors, count, from, x0 = 0, z0 = 0, y0 = 0) {
  const slope = 0.88, step = h / floors, spots = [];
  for (let f = from; f < floors; f++) for (let i = 0; i < count; i++) {
    const v = (f + 0.55) * step;
    if ((f * count + i + o.n) % 4 !== 3) patch(o, x0 + (i - (count - 1) / 2) * (w * slope / count), y0 + v, z0 + d / 2 * (1 - (1 - slope) * v / h) + 0.17, 0.31, 0.42, spots.length % 2 ? 0xffb75e : 0xffd990, WINDOW, 0.9);
    spots.push(v);
  }
  const e = w * slope / 2, z = z0 + d * slope / 2 + 0.2;
  string(o.bulbs, o.put, [x0 - e, y0 + h - 0.35, z], [x0 + e, y0 + h - 0.35, z], Math.round(w * 2), 0.3, o.party, 0.42, 0.5);
}
const wrapPalm = (h) => ({ bulbs, put, n, party, sparse }) => {
  if (sparse && (n >> 1) % 2) return; // where palms stand close together every second pair is lit
  const hex = sparse ? party[(n >> 2) % party.length] : WARM;
  for (let i = 0; i < 26; i++) bulbs.add(put(cos(i * 0.9) * 0.27, 0.3 + i / 26 * (h - 0.5), sin(i * 0.9) * 0.27), hex, 0.4, i / 26 * 0.7);
  for (let i = 0; i < 9; i++) for (const t of [0.35, 0.65, 0.95]) {
    const a = i / 9 * PI * 2, rise = i % 2 ? 1.1 : 0.45;
    bulbs.add(put(sin(a) * t * 2.5, h + rise * t * 1.25 - 1.7 * t * t * 0.875, cos(a) * t * 2.5), i % 2 ? GREEN : hex, 0.38, 0.75 + t * 0.25);
  }
};
const balad = (columns) => (o) => {
  const spots = (list, f = [4.6, 7.6, 10.6]) => list.flatMap((x) => f.map((y) => [x, y]));
  windows(o, spots(columns), 3.92, 0.74, 0.92);
  windows(o, spots([-1.5, 0, 1.5].filter((x) => !columns.some((c) => abs(c - x) < 1.45))), 3.08, 0.34, 0.62);
  string(o.bulbs, o.put, [-3, 3.3, 3.2], [3, 3.3, 3.2], 11, 0.35, o.party);
  lantern(o, 0, 2.9, 3.4);
  pool(o, 0, 4, 3, 2.6);
};
const cliff = (w, h, z) => (o) => {
  const { n, party } = o;
  for (const x of [-w * 0.27, w * 0.27]) { wash(o, x, h * 0.3, z, w * 0.33, h * 0.52, 0.62, party[(n + (x > 0)) % 2]); lantern(o, x, 0.35, z + 0.5, 0.1, party[(n + (x > 0)) % 2]); }
  pool(o, 0, z, w * 0.4, 2.6, 0.45, party[n % 2]);
};

export const fixtures = {
  marketTent(o) {
    string(o.bulbs, o.put, [-2.4, 2.72, 1.95], [2.4, 2.72, 1.95], 11, 0.22, [WARM]);
    for (const x of [-1.2, 1.2]) lantern(o, x, 2.15, 1.2);
    pool(o, 0, 1.6, 3.8, 4, 0.75);
  },
  truck({ bulbs, put, party }) { string(bulbs, put, [-0.98, 1.5, 2.2], [0.98, 1.5, 2.2], 5, 0.12, party, 0.36); },
  palm: wrapPalm(5),
  palmTall: wrapPalm(6.4),
  cityHouse(o) {
    windows(o, [[-2.6, 1.7], [2.6, 1.7], [-2.6, 4.6], [0, 4.6], [2.6, 4.6]], 3.62, 0.62, 0.72);
    string(o.bulbs, o.put, [-4.1, 6.55, 3.7], [4.1, 6.55, 3.7], 16, 0.35, o.n % 2 ? [WARM] : o.party, 0.44, 0.5);
  },
  mudHouse(o) {
    patch(o, 1.4, 1.9, 3.1, 0.34, 0.4, 0xffb75e, WINDOW, 0.85);
    string(o.bulbs, o.put, [-3, 4.35, 3.1], [3, 4.35, 3.1], 12, 0.3, o.sparse && o.n % 2 ? o.party : [WARM], 0.42, 0.5);
    if (o.sparse) { lantern(o, -2.1, 2.3, 3.25); pool(o, -1.2, 4, 2.8, 2.4); }
  },
  shop(o) {
    patch(o, -1.3, 1.6, 2.56, 1.25, 0.95, 0xffa94a, POOL, 0.9);
    string(o.bulbs, o.put, [-2.9, 2.7, 3.6], [0.3, 2.7, 3.6], 8, 0.15, o.party);
    string(o.bulbs, o.put, [-3, 3.9, 2.65], [3, 3.9, 2.65], 12, 0.25, [WARM], 0.42, 0.5);
    lantern(o, 1.7, 2.6, 2.8);
    pool(o, -1, 4, 3.2, 2.8, 0.75);
  },
  camelPen(o) {
    const colors = o.n % 2 ? [WARM] : o.party;
    string(o.bulbs, o.put, [-4, 1.35, 2.65], [0, 1.35, 2.65], 9, 0.18, colors);
    string(o.bulbs, o.put, [0, 1.35, 2.65], [4, 1.35, 2.65], 9, 0.18, colors);
    pool(o, 0, 1.4, 4.4, 5);
  },
  lamp(o) {
    o.bulbs.add(o.put(0, 6.1, 1), WARM, 0.8, 0); o.bulbs.add(o.put(0, 6.1, 1), WARM, 3.4, 0);
    pool(o, 0, 1.6, 3, 3.4, 0.5, 0xffb45e);
  },
  tree({ bulbs, put, n, party }) {
    for (let i = 0; i < 24; i++) {
      const y = 1 - 2 * (i + 0.5) / 24, r = Math.sqrt(1 - y * y), a = i * 2.4;
      bulbs.add(put(cos(a) * r * 1.5, 3.4 + y * 1.35, sin(a) * r * 1.4), party[(i + n) % party.length], 0.42, 0.3 + (y + 1) * 0.35);
    }
  },
  // Unaizah: the ghada park glows like embers, with a small camp fire here and there.
  ghada(o) {
    fireflies(o, 9, 1.2, 0.5, 1.7, 1);
    if (o.n % 5 === 0) { lantern(o, 0, 0.5, 2, 0.1, 0xff7a2e); pool(o, 0, 2, 3.4, 3.2, 0.8, 0xff7a2e); }
  },
  townWall(o) {
    for (const x of [-1.8, 1.8]) { lantern(o, x, 2.3, 0.8); wash(o, x, 1.8, 0.62, 1.7, 1.7, 0.6); }
    string(o.bulbs, o.put, [-3.5, 3.3, 0.7], [3.5, 3.3, 0.7], 12, 0.3, o.party);
  },
  canal({ bulbs, put, n, party }) { for (let i = 0; i < 7; i++) bulbs.add(put(-5.1 + i * 1.7, 0.24, 0), party[(i + n) % party.length], 0.55, 0.15); },
  crops(o) { fireflies(o, 7, 2.8, 0.6, 0.8, 1.8); },
  wheat(o) { fireflies(o, 9, 2.8, 0.9, 0.7, 1.8); },
  glassTower(o) {
    for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) if ((i * 7 + k * 5) % 4) patch(o, -2.7 + k * 1.8, 0.9 + i, 4.1, 0.65, 0.17, (i + k) % 3 ? 0xffdf9c : o.party[(i + o.n) % o.party.length], WINDOW, 0.95);
    o.bulbs.add(o.put(0, 10.6, 0), RED, 1.4, 1);
  },
  balad0: balad([-1.4, 1.4]),
  balad1: balad([0]),
  balad2: balad([-1.5]),
  umbrella(o) { circle(o, 0, 2.25, 0, 1.7, 14, o.party); lantern(o, 0, 1.9, 0); pool(o, 0, 0.6, 2.6, 2.6); },
  fence({ bulbs, put, n, party }) { for (let i = 0; i < 6; i++) bulbs.add(put(-2.5 + i, 1.02, 0), party[(i + n) % party.length], 0.42, 0.2); },
  cliff: cliff(14, 10, 5.6),
  cliffBig: cliff(18, 12.5, 6.1),
  boulder(o) { lantern(o, -1.4, 0.3, 1.2, 0.1, o.party[o.n % 2]); pool(o, -0.6, 1.2, 2.6, 2.4, 0.5, o.party[o.n % 2]); },
  desertBush(o) { if (o.n % 2) fireflies(o, 5, 0.6, 0.3, 0.7, 0.6); },
  najranHouse(o) { facade(o, 5.4, 9.6, 5, 3, 2, 1); lantern(o, -1, 2.6, 2.75); pool(o, 0, 3.6, 2.8, 2.6); },
  najranHouseLow(o) { facade(o, 6, 5.8, 5.4, 2, 3, 1); lantern(o, -2.2, 2.6, 2.95); pool(o, -1.2, 3.8, 2.8, 2.6); },
};
fixtures.truckBlue = fixtures.truck;

// Single landmarks beside or above the road.
export const landmarkLights = {
  musawkafGate(o) {
    for (const y of [6.2, 9.5]) string(o.bulbs, o.put, [-4.7, y, 0.75], [4.7, y, 0.75], 18, y > 7 ? 0 : 0.35, o.party, 0.5, 0.6);
    for (const k of [-1, 1]) { for (const y of [2.5, 5, 7.6]) circle(o, k * 6.6, y, 0, 2.15 - y * 0.04, 14, [WARM], 0.42, y / 12); pool(o, k * 6.2, 2.5, 3.4, 3); }
  },
  wallGate(o) {
    string(o.bulbs, o.put, [-4.8, 5.25, 1.2], [4.8, 5.25, 1.2], 18, 0.2, o.party, 0.5, 0.6);
    string(o.bulbs, o.put, [-7.4, 6.6, 1.2], [7.4, 6.6, 1.2], 26, 0, [WARM], 0.46, 0.7);
    for (const k of [-1, 1]) { lantern(o, k * 6.1, 3.6, 1.4); wash(o, k * 6.1, 3, 1.16, 1.3, 2.6); pool(o, k * 6, 2.6, 2.6, 2.6); }
  },
  masmak(o) {
    string(o.bulbs, o.put, [-8.4, 6.4, 8.3], [8.4, 6.4, 8.3], 30, 0.4, o.party, 0.6, 0.5);
    for (const x of [-11, 11]) { circle(o, x, 10.8, 8, 2.7, 16, [WARM], 0.6, 0.9); wash(o, x, 4.5, 11.2, 2.8, 5, 0.7); }
    for (const x of [-5.5, 0, 5.5]) wash(o, x, 2.6, 8.5, 3.2, 3.4, 0.7);
    for (const x of [-2.2, 2.2]) lantern(o, x, 3, 8.5);
  },
  nassifHouse(o) {
    windows(o, [-4.4, 0, 4.4].flatMap((x) => [6.2, 10.2, 14.2].map((y) => [x, y])), 6.95, 0.85, 1.5);
    windows(o, [-2.2, 2.2].flatMap((x) => [2, 6, 10, 14].map((y) => [x, y])), 6.12, 0.42, 0.65);
    string(o.bulbs, o.put, [-6.4, 16, 6.2], [6.4, 16, 6.2], 26, 0.5, o.party, 0.5, 0.9);
    pool(o, 0, 8, 6, 4);
  },
  neemTree(o) { fireflies(o, 40, 2.4, 3.6, 4, 2, 0.46); pool(o, 0, 1, 4, 4); },
  elephantRock(o) {
    for (const [x, y, w, h] of [[2.5, 6, 4, 8], [12, 9, 7, 10], [20, 8, 7, 9]]) wash(o, x, y, 4.75, w, h, 0.6, o.party[x > 10 && x < 15 ? 1 : 0]);
    for (const x of [1, 9, 13, 17, 21, 25]) lantern(o, x, 0.8, 6.5, 0.1, o.party[0]);
  },
  ukhdudRuins(o) {
    for (const [x, z] of [[-6, 6.5], [-1.4, 1.6], [1.4, 1.6], [4, 6.5], [7, 2]]) { lantern(o, x, 0.6, z, 0.2); pool(o, x, z, 3, 3); }
    for (const x of [-4, 5]) wash(o, x, 1.8, 5.75, 3.4, 2.4);
  },
  qasrAlAn(o) {
    facade(o, 8.4, 13, 7.4, 4, 3, 0, 0.6, -1.2, 5);
    facade(o, 4.4, 9.6, 5, 3, 1, 1, -4.2, -1.6, 5);
    for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * PI * 2; circle(o, sin(a) * 8.6, 9.6, cos(a) * 8.6, 1.25, 8, o.party, 0.55, 0.6); }
    for (const x of [-5, 0, 5]) wash(o, x, 2.8, 12.6 - abs(x) * 0.4, 4.4, 3.6, 0.55);
  },
};

// The landmark at the finish. put is the identity here.
export const finishLights = {
  // Ribs of the shaft, then rings around the ball.
  buraydah({ bulbs }) {
    for (let k = 0; k < 10; k++) for (let i = 0; i < 9; i++) bulbs.add([sin(k / 10 * PI * 2) * 2.8, 0.8 + i, cos(k / 10 * PI * 2) * 2.8], WARM, 0.7, i / 9 * 0.4);
    const rnd = seeded(3);
    for (const [y, hex] of [[12.2, GOLD], [15, WARM], [18, GREEN], [20, WARM], [22, GREEN], [25, WARM], [28, GOLD]]) {
      const r = Math.sqrt(max(0, 10.25 ** 2 - (y - 20) ** 2)), n = floor(r * 4.4);
      for (let i = 0; i < n; i++) bulbs.add([sin(i / n * PI * 2) * r, y, cos(i / n * PI * 2) * r], hex, 0.75 + rnd() * 0.1, 0.4 + (y - 12) / 16 * 0.6);
    }
    bulbs.add([0, 31.5, 0], RED, 1.6, 1);
  },
  unaizah(o) {
    windows(o, [[-14.6, 3], [-11.2, 3], [-3.6, 3]], 4.82, 0.6, 0.6);
    windows(o, Array.from({ length: 6 }, (_, i) => [1 + i * 2.8, 7.2]), 4.3, 0.33, 0.48);
    windows(o, [[7.6, 3], [11, 3], [14.4, 3]], 4.3, 0.55, 0.65);
    string(o.bulbs, o.put, [-17, 5.9, 4.8], [-1, 5.9, 4.8], 30, 0.3, o.party, 0.6, 0.5);
    string(o.bulbs, o.put, [-1, 9.9, 4.4], [17, 9.9, 4.4], 34, 0.3, o.party, 0.6, 0.9);
    for (const x of [-9.2, -5.8, 0.9, 4.1]) { lantern(o, x, 3.4, 5, 0.3); wash(o, x, 2.6, 4.75, 2, 2.8); }
    pool(o, -7.5, 8, 6, 5); pool(o, 5, 8, 7, 5);
  },
  bukayriyah(o) {
    windows(o, [[3.4, 5.7], [7.8, 5.7]], 2.5, 0.37, 0.47);
    string(o.bulbs, o.put, [-10.3, 6.4, 4.95], [-0.1, 6.4, 4.95], 22, 0.3, o.party, 0.6, 0.6);
    string(o.bulbs, o.put, [0.4, 9.8, 2.4], [10.8, 9.8, 2.4], 22, 0.3, o.party, 0.6, 0.9);
    string(o.bulbs, o.put, [-19.8, 3.7, 0], [-11.4, 3.7, 0], 18, 0.2, [WARM], 0.55, 0.4);
    for (const x of [-9, -5.2, -1.4]) wash(o, x, 2.6, 5.2, 2.6, 3.2); // foot of the front block
    for (const x of [1.7, 4.3]) lantern(o, x, 2.8, 2.9, 0.3);
    for (let i = 0; i < 5; i++) lantern(o, -19.6 + i * 2, 2.2, 0, 0.2);
    pool(o, 0, 7, 9, 5);
  },
  arrass(o) {
    const r = (y) => 4.4 - 2.2 * y / 31;
    for (let i = 0; i < 190; i++) { const y = 1.6 + i / 190 * 29, a = i * 0.21; o.bulbs.add([sin(a) * r(y), y, cos(a) * r(y)], o.party[floor(i / 6) % o.party.length], 0.7, y / 31 * 0.95); }
    for (const y of [31.2, 32.5]) circle(o, 0, y, 0, 2.7, 18, [WARM], 0.7, 1);
    circle(o, 0, 1.55, 0, 9.2, 44, o.party, 0.55, 0.1);
    for (const x of [-2, 2]) wash(o, x, 4, 4.6, 3, 5);
    pool(o, 0, 10, 10, 6);
  },
  riyadh(o) {
    const outer = (y) => (y < 30 ? 8 + y / 30 : 9 - (y - 30) / 30);
    for (const k of [-1, 1]) {
      for (let i = 0; i <= 44; i++) { const y = 4 + i / 44 * 55; o.bulbs.add([k * outer(y), y, 2.7], o.party[floor(i / 5) % o.party.length], 1, y / 60 * 0.95); }
      for (let i = 0; i <= 26; i++) { const t = i / 26; o.bulbs.add([k * 6.6 * t, 41 + 19 * t * t, 2.9], 0xfff0d0, 1.1, 0.7 + t * 0.3); }
    }
    for (let y = 8; y < 40; y += 4) for (const x of [-4.5, -1.5, 1.5, 4.5]) if ((y / 4 + x * 2) % 4 !== 1) patch(o, x, y, 2.62, 1.1, 0.4, 0xffdf9c, WINDOW, 0.75);
    string(o.bulbs, o.put, [-6.6, 59.4, 1.4], [6.6, 59.4, 1.4], 14, 0, [0xfff0d0], 1, 1);
    string(o.bulbs, o.put, [-15, 4.2, 6.2], [15, 4.2, 6.2], 36, 0.3, o.party, 0.7, 0.2);
  },
  jeddah(o) { // coloured light climbs inside the water
    for (let i = 0; i < 22; i++) o.bulbs.add([-10, 2 + i * 2.8, 0.6], o.party[floor(i / 3) % o.party.length], 11, i / 22 * 0.95);
    circle(o, -10, 0.6, 0, 5.2, 26, o.party, 0.9, 0.1); circle(o, -10, 0.4, 0, 7.6, 34, [WARM], 0.8, 0.1);
  },
  alula(o) { // the edges of the mirror hall
    for (const y of [0.35, 9.1]) string(o.bulbs, o.put, [-19, y, 11.2], [19, y, 11.2], 60, 0, y > 1 ? o.party : [WARM], 0.6, y > 1 ? 0.9 : 0.1);
    for (const x of [-19, 19]) string(o.bulbs, o.put, [x, 0.4, 11.2], [x, 9.1, 11.2], 13, 0, o.party, 0.6, 0.5);
    for (const [x, y, z] of [[-26, 8, -17], [-8, 14, -17], [14, 14, -17], [32, 9, -19]]) wash(o, x, y, z, 13, 12, 0.5, o.party[0]);
    pool(o, 0, 16, 20, 7);
  },
  najran(o) {
    for (const k of [-1, 1]) facade(o, 10.5, 7.6, 7, 2, 4, 0, k * 10.4, -0.6);
    windows(o, [[-4.2, 2.6], [4.2, 2.6], [-4.2, 5.6], [4.2, 5.6]], 4.2, 0.42, 0.57);
    string(o.bulbs, o.put, [-5.2, 11.8, 3.9], [5.2, 11.8, 3.9], 22, 0.3, o.party, 0.6, 1);
    for (const k of [-1, 1]) {
      string(o.bulbs, o.put, [k * 5.4, 1.75, 15.2], [k * 16, 1.75, 15.2], 20, 0.15, o.party, 0.5, 0.1);
      lantern(o, k * 4.6, 5, 15, 0.1); lantern(o, k * 2.3, 3.4, 4.5, 0.4);
    }
    pool(o, 0, 9, 12, 6);
  },
};

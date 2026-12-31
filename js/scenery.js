// Plans what stands beside the road in each level. Pure data: no meshes are created here.
import { DECOR_EDGE, DECOR_EDGE_MOVER } from "./data.js";
import { seeded } from "./geo.js";
import { decor } from "./decor.js";

const LEFT = -1, RIGHT = 1;

const FINISH_NAMES = {
  buraydah: "برج مياه بريدة", unaizah: "بيت البسام", bukayriyah: "مقصورة السويلم", arrass: "برج الشنانة",
  riyadh: "برج المملكة", jeddah: "نافورة الملك فهد", alula: "مرايا", najran: "مدرسة نجران",
};

export function planScenery(course) {
  const { L, id, meta } = course;
  const rnd = seeded(meta.seed);
  const items = {};    // decor type => [{ s, x, ry, sx, sy, sz, thin }]
  const props = [];    // single landmarks beside the road
  const signs = [];    // name boards
  const names = [];    // on-screen landmark names: { s, name }
  const blocked = [];  // [side, from, to]
  let count = 0;

  const isBlocked = (side, a, b) => blocked.some((k) => k[0] === side && a < k[2] && b > k[1]);
  const edge = (s, half) => (course.moverRows.some((m) => s + half > m - 5 && s - half < m + 5) ? DECOR_EDGE_MOVER : DECOR_EDGE);

  function put(type, side, s, o = {}) {
    const m = decor[type];
    const scale = o.scale ?? 1;
    const half = m.half * scale;
    if (!o.free && isBlocked(side, s - half, s + half)) return;
    const from = Math.max(edge(s, half), o.edge ?? 0);
    // The sign of the turn makes the model face the road.
    (items[type] ??= []).push({
      s, x: side * (from + m.reach * scale), ry: -side * (Math.PI / 2) + (o.turn ?? 0),
      sx: scale, sy: scale * (o.tall ?? 1), sz: scale, thin: !o.keep && count++ % 2 === 1,
    });
  }

  // Repeats pick(i) along one side; pick returns a type, or [type, options].
  function line(side, from, to, step, pick, jitter = 1.5) {
    let i = 0;
    for (let s = from; s < to; s += step, i++) {
      const r = pick(i, side);
      if (!r) continue;
      const [type, o] = Array.isArray(r) ? r : [r, {}];
      put(type, side, s + (rnd() * 2 - 1) * jitter, o);
    }
  }
  const both = (...args) => { line(LEFT, ...args); line(RIGHT, ...args); };

  function sign(name, side, s, announce = true) {
    while (course.moverRows.some((m) => Math.abs(m - s) < 5.5)) s -= 1;
    signs.push({ name, x: side * 7.6, s });
    blocked.push([side, s - 9, s + 4]); // nothing between the player and the board
    if (announce) names.push({ name, s });
  }
  function prop(model, x, s, half, o = {}) {
    props.push({ model, x, s, ry: o.ry ?? 0, half });
    if (half) blocked.push([Math.sign(x), s - half, s + half]);
  }
  const at = (f) => f * L;

  if (id === "buraydah") {
    prop("najr", 13, at(0.45), 5.5);
    prop("dateCluster", -11, at(0.5), 4);
    sign("سوق التمور", RIGHT, 27, false);
    names.push({ name: "سوق التمور", s: at(0.085) });
    sign("مجسم النجر", RIGHT, at(0.45) - 9);
    sign("سوق الإبل", LEFT, at(0.555));
    sign(FINISH_NAMES[id], RIGHT, L - 30, false);
    // The souq starts with the level: two stalls, then a loaded pickup.
    both(3, at(0.4), 7.2, (i, k) => ((i + (k > 0)) % 3 < 2 ? "marketTent" : i % 2 ? "truck" : "truckBlue"), 0.4);
    both(-6, at(0.4), 21, () => ["palmTall", { edge: 13 }]);
    both(at(0.41), at(0.53), 10, (i) => (i % 3 === 1 ? "palm" : "cityHouse"), 0.5);
    both(at(0.55), at(0.85), 12, () => "camelPen", 0.5);
    both(at(0.55), at(0.85), 24, (i) => [i % 2 ? "palmTall" : "mudHouse", { edge: 15 }]);
    both(at(0.86), L - 8, 7, (i) => (i % 3 === 2 ? "lamp" : "tree"), 0.6);
    both(-8, L - 20, 26, (i) => (i % 2 ? ["cityHouse", { edge: 22 }] : null));
  }

  if (id === "unaizah") {
    prop("musawkafGate", 0, at(0.12), 0);
    for (const k of [LEFT, RIGHT]) blocked.push([k, at(0.12) - 4, at(0.12) + 4]);
    sign("سوق المسوكف", RIGHT, at(0.12) - 9);
    sign("منتزه الغضا", LEFT, at(0.42));
    sign(FINISH_NAMES[id], RIGHT, L - 30, false);
    names.push({ name: "مئذنة الجامع الكبير", s: at(0.06) + 40 });
    both(-8, at(0.1), 9, (i) => (i % 2 ? "palm" : "mudHouse"), 0.5);
    both(at(0.12) + 6, at(0.4), 7, () => "shop", 0.2);
    both(at(0.14), at(0.4), 23, () => ["palmTall", { edge: 14 }]);
    both(at(0.42) + 6, at(0.85), 7, () => ["ghada", { edge: 8, scale: 0.75 + rnd() * 0.35 }]);
    both(at(0.4), at(0.86), 20, () => ["dune", { tall: 0.8 + rnd() * 0.5, edge: 10.5, free: true }], 3);
    both(at(0.86), L - 12, 7, (i) => (i % 4 === 3 ? "palm" : "mudHouse"), 0.3);
  }

  if (id === "bukayriyah") {
    prop("wallGate", 0, at(0.16), 0);
    for (const k of [LEFT, RIGHT]) blocked.push([k, at(0.16) - 5, at(0.16) + 5]);
    sign("سور البكيرية", RIGHT, at(0.16) - 14);
    sign("جادة السواقي", LEFT, at(0.44));
    sign(FINISH_NAMES[id], RIGHT, L - 30, false);
    both(-8, at(0.15), 14, (i) => (i % 2 ? "palm" : ["wheat", { edge: 8 }]), 0.6);
    both(at(0.16) + 9, at(0.27), 7, () => "townWall", 0);
    both(at(0.27) + 4, at(0.42), 7, (i) => (i % 3 === 1 ? "shop" : "mudHouse"), 0.3);
    both(at(0.44) + 8, at(0.8), 6.5, () => "palm", 0.3);
    both(at(0.44) + 5, at(0.8), 6.5, () => ["palmTall", { edge: 13 }], 0.5);
    both(at(0.46), at(0.8), 12, () => ["canal", { keep: true, free: true }], 0);
    both(at(0.82), L - 14, 11, (i) => (i % 3 === 2 ? "mudHouse" : "palm"), 0.8);
  }

  if (id === "arrass") {
    sign("برج الشنانة", RIGHT, at(0.1));
    sign("برج الشنانة", LEFT, at(0.8));
    both(-8, at(0.35), 7, () => "palm", 0.2);
    both(-5, at(0.35), 7, () => ["palm", { edge: 13 }], 0.2);
    both(0, at(0.35), 14, () => ["crops", { edge: 19 }], 0.2);
    both(at(0.35), at(0.65), 12, () => ["canal", { keep: true }], 0);
    both(at(0.35) + 3, at(0.65), 9, (i) => [i % 3 === 2 ? "palm" : "mudHouse", { edge: 11.2 }], 0.4);
    both(at(0.65), L - 8, 14, (i) => (i % 3 === 1 ? "crops" : "palm"), 1.5);
    both(at(0.65), L - 8, 30, () => ["palm", { edge: 18 }], 4);
  }

  if (id === "riyadh") {
    prop("masmak", -23, at(0.3), 13);
    sign("قصر المصمك", LEFT, at(0.3) - 19);
    sign(FINISH_NAMES[id], RIGHT, L - 30, false);
    names.push({ name: "برج الفيصلية", s: at(0.05) + 40 });
    both(-8, at(0.2), 7, (i) => (i % 2 ? "palm" : "lamp"), 0.3);
    both(at(0.21), at(0.45), 8, (i) => (i % 4 === 3 ? "palm" : "mudHouse"), 0.4);
    both(at(0.46), L - 10, 7, (i) => (i % 2 ? "palm" : "lamp"), 0.3);
    // The right side stays lower so that Al Faisaliah is always visible.
    line(LEFT, at(0.46), L - 30, 17, () => ["glassTower", { edge: 14, tall: 2 + rnd() * 1.5 }]);
    line(RIGHT, at(0.46), L - 30, 26, () => ["glassTower", { edge: 24, tall: 1.5 + rnd() * 0.2 }]);
    line(LEFT, -8, at(0.18), 20, () => ["glassTower", { edge: 15, tall: 1.6 + rnd() }]);
  }

  if (id === "jeddah") {
    prop("nassifHouse", 9 + 6.5, at(0.32), 9);
    prop("neemTree", 10.4, at(0.32) - 9.6, 3);
    sign("جدة التاريخية", RIGHT, at(0.03));
    sign("بيت نصيف", RIGHT, at(0.32) - 17);
    sign(FINISH_NAMES[id], RIGHT, L - 30, false);
    both(-8, at(0.03), 8, () => "palm");
    both(at(0.03) + 5, at(0.5), 8, (i, k) => [`balad${(i * 2 + (k > 0)) % 3}`, { tall: 0.8 + rnd() * 0.36 }], 0.4);
    both(at(0.5), course.coast - 4, 7, () => "palm");
    line(RIGHT, at(0.55), L + 8, 7, (i) => ["palm", "umbrella", "lamp"][i % 3], 0.4);
    line(RIGHT, at(0.58), L - 10, 24, (i) => [`balad${i % 3}`, { edge: 20, tall: 0.8 }]);
    for (let s = course.coast + 3; s < L + 14; s += 6) put("fence", LEFT, s, { keep: true, free: true });
  }

  if (id === "alula") {
    prop("elephantRock", 9, at(0.4), 6);
    blocked.push([RIGHT, at(0.4) - 34, at(0.4) + 8]);
    sign("جبل الفيل", LEFT, at(0.4) - 16);
    sign(FINISH_NAMES[id], RIGHT, L - 30, false);
    names.push({ name: "قصر الفريد", s: at(0.57) + 40 });
    const cliffs = (i) => [i % 2 ? "cliff" : "cliffBig", { turn: rnd() * 0.3 - 0.15, edge: 8.5 }];
    both(-8, at(0.3), 16, cliffs);
    both(at(0.3), at(0.5), 7, (i) => (i % 3 ? "desertBush" : "boulder"));
    line(LEFT, at(0.3), at(0.52), 26, () => ["cliffBig", { edge: 32 }]);
    line(RIGHT, at(0.52), at(0.88), 16, cliffs);
    line(LEFT, at(0.55), at(0.88), 7, (i) => (i % 2 ? "boulder" : "desertBush"));
    both(at(0.88), L - 10, 7, (i) => (i % 3 ? "desertBush" : "boulder"));
  }

  if (id === "najran") {
    prop("ukhdudRuins", 17, at(0.3), 10, { ry: -0.25 });
    prop("qasrAlAn", -22, at(0.62), 15, { ry: 0.3 });
    sign("الأخدود", RIGHT, at(0.3) - 13);
    sign("قصر العان", LEFT, at(0.62) - 18);
    sign(FINISH_NAMES[id], RIGHT, L - 30, false);
    const houses = (i) => (i % 4 === 3 ? "palm" : i % 2 ? "najranHouseLow" : "najranHouse");
    both(-8, at(0.2), 8, houses, 0.4);
    both(at(0.2), at(0.42), 7, () => "palm", 0.6);
    both(at(0.2), at(0.42), 14, () => ["crops", { edge: 13 }], 0.4);
    both(at(0.42), at(0.55), 8, houses, 0.4);
    both(at(0.55), at(0.76), 8, (i) => (i % 3 === 2 ? "crops" : "palm"), 0.6);
    both(at(0.76), L - 10, 8, houses, 0.4);
    both(-8, L - 20, 27, () => ["palmTall", { edge: 14 }], 3);
  }

  names.push({ name: FINISH_NAMES[id], s: L });
  names.sort((a, b) => a.s - b.s);
  for (const list of Object.values(items)) list.sort((a, b) => a.s - b.s);
  return { items, props, signs, names, blocked };
}

// Landmarks that stay at a fixed far distance (design 6.2).
export const backdrops = {
  unaizah: { model: "unaizahMinaret", x: -46, d: 170, from: 0.05, to: 0.6 },
  // Farther than the 180 m of the design, so that the whole tower fits under the top edge of the picture.
  riyadh: { model: "faisaliah", x: 62, d: 255, from: -1, to: 2 },
  alula: { model: "qasrAlFarid", x: -44, d: 160, from: 0.55, to: 0.85 },
  najran: { model: "najranMountains", x: 0, d: 260, from: -1, to: 2 },
};

// Najran: students run after their teacher to hand in their homework, and he runs away from all the marking.
// They run beside the road, cross it as the moving obstacle of the city, and meet at the school at the end.
// The dagger is part of the dress: a sheathed ornament on the belt, drawn with the body, so nothing can ever move it.
import * as THREE from "../vendor/three/three.module.js";
import { chase as plan, chaseTalk } from "./data.js";
import { make } from "./geo.js";
import { pool, finish } from "./instances.js";

const { PI, sin, cos, abs, min, max, atan2 } = Math;
const clamp01 = (v) => min(1, max(0, v));
const smooth = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

// --- models: feet at y = 0, facing +Z ---------------------------------------------
const SKIN = 0xd09a6c, HAIR = 0x2a1a12, WHITE = 0xf8f4ea;
export const DAGGER = { silver: 0xb4bfc8, gold: 0xf0c040, hilt: 0x3a2115 };

// Curved sheath with the hilt above the belt. y: height of the belt, z: its front.
export function dagger(b, y, z, k = 1) {
  const tube = (p, q, r, c, r2 = r) => b.beam([p[0] * k, y + p[1] * k, z + p[2]], [q[0] * k, y + q[1] * k, z + q[2]], r * k, c, 5, r2 * k);
  tube([0, 0.05, 0.03], [0, -0.13, 0.05], 0.05, DAGGER.silver);
  tube([0, -0.12, 0.05], [0.07, -0.21, 0.05], 0.05, DAGGER.silver);
  tube([0.065, -0.21, 0.05], [0.17, -0.19, 0.04], 0.048, DAGGER.silver, 0.034);
  tube([0.165, -0.195, 0.04], [0.21, -0.12, 0.03], 0.036, DAGGER.gold, 0.02);
  b.cyl(0.058 * k, 0.058 * k, 0.04 * k, 6, DAGGER.gold, 0, y + 0.045 * k, z + 0.03);
  tube([0, 0.06, 0.03], [0, 0.17, 0.03], 0.026, DAGGER.hilt);
  b.box(0.13 * k, 0.045 * k, 0.05 * k, DAGGER.hilt, 0, y + 0.19 * k, z + 0.03);
}

// Wide ornamented belt.
function belt(b, y, r, h) {
  b.cyl(r, r + 0.015, h, 12, 0x5a2d1a, 0, y, 0, { open: true });
  for (const k of [-1, 1]) b.cyl(r + 0.006, r + 0.006, h * 0.16, 12, DAGGER.gold, 0, y + k * h * 0.4, 0, { open: true });
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) / 8 * PI * 2;
    b.box(0.05, 0.05, 0.02, i % 2 ? DAGGER.gold : 0x2f8f83, sin(a) * (r + 0.01), y, cos(a) * (r + 0.01), { ry: a });
  }
}

function face(b, r, y, beard) {
  b.sph(r, SKIN, 0, y, 0, { ws: 9, hs: 6 });
  for (const k of [-1, 1]) {
    b.sph(r * 0.22, 0xffffff, k * r * 0.4, y + r * 0.1, r * 0.83, { ws: 6, hs: 3, sz: 0.5 });
    b.sph(r * 0.13, HAIR, k * r * 0.38, y + r * 0.1, r * 0.95, { ws: 5, hs: 3, sz: 0.5 });
  }
  if (!beard) { b.add(new THREE.CircleGeometry(r * 0.32, 8, PI, PI), 0x6b2a1e, 0, y - r * 0.3, r * 0.99, { rx: 0.25 }); return; }
  b.sph(r * 0.72, HAIR, 0, y - r * 0.55, r * 0.26, { ws: 7, hs: 4, sy: 0.6, sz: 0.92 });
  b.box(r * 0.5, r * 0.14, 0.02, 0xfffaf0, 0, y - r * 0.42, r * 0.95);
}

function headcloth(b, r, y, c) {
  // Pushed back and up, so that the whole face stays free.
  b.sph(r * 1.18, c, 0, y + r * 0.42, -r * 0.42, { ws: 8, hs: 4 });
  b.cyl(r * 1.05, r * 1.35, r * 1.7, 9, c, 0, y - r * 0.5, -r * 0.92, { open: true, sz: 0.7 });
  b.ring(r * 1.04, r * 0.12, 0x1b1b1b, 0, y + r * 0.8, -r * 0.3, { ts: 3, rs: 8 });
}

export const parts = {
  studentBody(b) {
    b.cyl(0.18, 0.28, 0.7, 10, WHITE, 0, 0.7, 0);
    b.sph(0.21, WHITE, 0, 1.03, 0, { ws: 8, hs: 4, sy: 0.5 });
    belt(b, 0.7, 0.245, 0.13);
    dagger(b, 0.7, 0.245, 0.95);
  },
  studentHead(b) { face(b, 0.18, 0.17); headcloth(b, 0.18, 0.17, 0xb9524a); },
  // White; the instance colour makes every bag different.
  pack(b) {
    b.box(0.44, 0.5, 0.2, 0xffffff, 0, 0.86, -0.33);
    b.cyl(0.22, 0.22, 0.2, 10, 0xffffff, 0, 1.09, -0.33, { rx: PI / 2, sz: 0.5 });
    b.box(0.32, 0.23, 0.09, 0xd8d8d8, 0, 0.75, -0.46);
    b.box(0.33, 0.035, 0.1, 0x4a4a4a, 0, 0.86, -0.46);
    b.box(0.3, 0.03, 0.02, 0x4a4a4a, 0, 1.0, -0.44);
    b.box(0.12, 0.05, 0.04, 0x4a4a4a, 0, 1.22, -0.33);
    for (const k of [-1, 1]) {
      b.beam([k * 0.12, 0.8, 0.21], [k * 0.13, 1.14, 0.03], 0.03, 0xbdbdbd, 4);
      b.beam([k * 0.13, 1.14, 0.03], [k * 0.13, 1.1, -0.24], 0.03, 0xbdbdbd, 4);
    }
  },
  // The homework: an exercise book with lines on both sides, large enough to read from afar.
  book(b) {
    b.box(0.32, 0.42, 0.045, 0xffffff, 0, 0, 0);
    b.box(0.05, 0.43, 0.055, 0xc0392b, -0.15, 0, 0);
    for (const k of [-1, 1]) for (let i = 0; i < 4; i++) b.box(0.2, 0.025, 0.004, 0x3a5f8a, 0.03, 0.12 - i * 0.08, k * 0.026);
  },
  teacherBody(b) {
    const robe = 0xc9d6dd;
    b.cyl(0.21, 0.31, 0.92, 10, robe, 0, 0.92, 0);
    b.sph(0.25, robe, 0, 1.36, 0, { ws: 8, hs: 3, sy: 0.5 });
    belt(b, 0.94, 0.275, 0.14);
    dagger(b, 0.94, 0.275, 0.9);
    // One arm holds a pile of exercise books against his side.
    b.beam([0.25, 1.34, 0], [0.45, 1.06, -0.02], 0.075, robe, 6);
    b.beam([0.45, 1.07, -0.02], [0.36, 0.97, 0.26], 0.06, robe, 6);
    b.sph(0.07, SKIN, 0.34, 0.97, 0.28, { ws: 5, hs: 3 });
    [0xe3b23c, 0x3e7c74, 0xf7f3ea, 0xb5442f].forEach((c, i) => b.box(0.05, 0.34, 0.44, c, 0.27 + i * 0.053, 1.14 + (i % 2) * 0.03, 0.06, { rz: -0.12 }));
  },
  teacherHead(b) {
    face(b, 0.185, 0.17, true);
    headcloth(b, 0.185, 0.17, 0xfdfcf8);
    for (const k of [-1, 1]) {
      b.add(new THREE.TorusGeometry(0.072, 0.012, 3, 8), 0x111111, k * 0.08, 0.19, 0.19);
      b.beam([k * 0.14, 0.2, 0.18], [k * 0.19, 0.21, 0.02], 0.012, 0x111111, 4);
    }
    b.box(0.05, 0.018, 0.02, 0x111111, 0, 0.2, 0.2);
  },
  // Limbs hang from their pivot.
  arm(b) { b.cyl(0.058, 0.075, 0.34, 6, WHITE, 0, -0.17, 0); b.sph(0.068, SKIN, 0, -0.38, 0, { ws: 6, hs: 4 }); },
  leg(b) { b.cyl(0.075, 0.06, 0.36, 6, 0xe9e2d2, 0, -0.18, 0); b.box(0.13, 0.08, 0.26, 0x5a3b22, 0, -0.37, 0.05); },
};

export const BODY = {
  student: { neck: 1.12, shoulder: [0.23, 1.02], hip: [0.1, 0.42], limb: 1 },
  teacher: { neck: 1.47, shoulder: [0.27, 1.34], hip: [0.12, 0.56], limb: 1.34 },
};

// Angles of one person. run: 1 running, 0 standing; wave: 1 while everybody waves at the finish.
// up: the arm that holds up the homework (students only); down: the empty arm, which the teacher waves with.
export function pose(kind, t, i, { run = 1, wave = 0, calm = false } = {}) {
  const a = calm ? 0.9 : t * 12 + i * 1.9, swing = run * sin(a), shake = calm ? 0.5 : 0.5 + 0.5 * sin(t * 9 + i);
  const down = kind === "teacher" && wave ? { rx: -PI, rz: -0.15 - 0.45 * shake } : { rx: -0.75 * swing, rz: -0.24 };
  const up = kind === "student" ? { rx: -PI + (run ? 0.12 + 0.12 * sin(a * 0.5) : 0), rz: 0.1 + 0.45 * wave * shake } : null;
  const hop = run ? 0.07 * abs(cos(a)) : calm ? 0 : 0.05 * abs(sin(t * 6 + i));
  return { legs: [0.95 * swing, -0.95 * swing], up, down, hop, lean: 0.13 * run };
}

// Where a hand is, in the space of the body. side: 1 the raised arm, -1 the other.
export function handAt(kind, side, { rx, rz }) {
  const { shoulder: [x, y], limb } = BODY[kind];
  const v = new THREE.Vector3(0, -0.38 * limb, 0).applyEuler(new THREE.Euler(rx, 0, rz, "YXZ"));
  return [side * x + v.x, y + v.y, v.z];
}

// --- places -------------------------------------------------------------------------
// While a group stays in one spot, they run round and round. n: people, i: 0 is the teacher; long, wide: half axes.
// Returns the offset along the heading and to its side, and the turn away from the heading.
export function ring(n, i, t, long, wide) {
  const a = t * 4.2 - i / n * PI * 2;
  return { along: long * cos(a), aside: wide * sin(a), turn: atan2(wide * cos(a), -long * sin(a)) };
}
// The crossing group: the teacher in front, a gap, and the students weaving behind him. It fills the hit box BOXES.M.
// Returns the offset along the heading and to its side, and the turn away from the heading.
export const CROSS = { along: [0.6, -0.2, -0.42, -0.62], weave: 0.36 };
export function weave(i, t) {
  const a = t * (i ? 3.4 : 2.6) + i * PI * 2 / 3;
  return { along: CROSS.along[i], aside: CROSS.weave * sin(a), turn: 0.5 * cos(a) };
}

// Chases beside the road. meet: distance at which the hero passes them; from: where they wait for him.
export function planChases(course, { blocked }) {
  const { side } = plan, { L, movers, obstacles } = course, list = [];
  if (course.meta.mover !== "teacherChase") return list;
  const free = (k, a, b) => !movers.some((m) => m.side === k && b > m.s - side.clear && a < m.s + side.clear)
    && !blocked.some((o) => o[0] === k && b > o[1] && a < o[2]);
  const tail = (n) => side.lead + side.gap * (n - 1) + 1, reach = side.behind + 2;
  // A gate in the middle or on their side would hide them while the camera passes it.
  const hidden = (k, a, b) => obstacles.filter((o) => o.kind === "S" && o.x * k >= 0 && o.s > a && o.s < b).length;
  let next = side.first, k = 1;
  while (next < L - side.until) {
    const n = side.students[list.length % side.students.length];
    // The best place in the next stretch: few gates, then soon, then the other side than the last time.
    let best = null;
    for (let meet = next; meet < min(next + side.search, L - side.until); meet += 4) for (const s of [k, -k]) for (let d = side.start; d >= side.least; d -= 1) {
      const from = meet - d / (1 - side.pace) * side.pace;
      if (from < 14 || !free(s, from - tail(n), meet + reach)) continue;
      const cost = hidden(s, meet - d / (1 - side.pace), meet + 6) + (meet - next) / 60 + (s === k ? 0 : 0.8) + (side.start - d) / 10;
      if (!best || cost < best.cost) best = { cost, meet, from, side: s, students: n, z: list.length };
      break;
    }
    if (best) { list.push(best); k = -best.side; }
    next = best ? best.meet + side.every : next + side.search;
  }
  return list;
}
export const chaseAt = (c, s) => max(c.from, c.meet + plan.side.pace * (s - c.meet));

// --- picture ------------------------------------------------------------------------
const root = new THREE.Matrix4(), part = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
const p = new THREE.Vector3(), size = new THREE.Vector3(), hand = new THREE.Vector3(), pile = new THREE.Vector3();
const place = (m, x, y, z, rx = 0, ry = 0, rz = 0, k = 1) => m.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, "YXZ")), size.setScalar(k));
const STUDENTS = 32, TEACHERS = 8;

export class Chase {
  constructor(course, scenery, material, parent) {
    this.course = course;
    this.list = planChases(course, scenery);
    const caps = {
      studentBody: STUDENTS, studentHead: STUDENTS, pack: STUDENTS, book: STUDENTS, teacherBody: TEACHERS, teacherHead: TEACHERS,
      arm: STUDENTS * 2 + TEACHERS, leg: (STUDENTS + TEACHERS) * 2,
    };
    this.pools = Object.fromEntries(Object.entries(caps).map(([k, cap]) => [k, pool(make(parts[k]), material, cap, parent)]));
    this.packs = plan.packs.map((c) => new THREE.Color(c));
    this.books = plan.books.map((c) => new THREE.Color(c));
    this.speakers = new Map(); // one lasting object for every person, so that a bubble follows him
    this.last = -1; this.still = 0; this.since = 0;
  }

  // Starts a picture; the movers are drawn next, then update() adds the rest. shadow(x, z, rx, rz) in scene space.
  begin(s, dt, time, calm, shadow) {
    Object.assign(this, { s, dt, calm, shadow, time: calm ? 0 : time });
    this.count = Object.fromEntries(Object.keys(this.pools).map((k) => [k, 0]));
    this.seen = []; // people who can speak
  }

  put(name, matrix, color) {
    const mesh = this.pools[name], n = this.count[name];
    if (n >= mesh.instanceMatrix.count) return;
    mesh.setMatrixAt(n, matrix);
    if (color) mesh.setColorAt(n, color);
    this.count[name] = n + 1;
  }

  // i: 0 is the teacher; z: number of the group. give: 0 the homework is in the hand, 1 it lies on the teacher's pile.
  person({ i, z, place: where, side, x, at, ry, scale = plan.scale, run = 1, wave = 0, look = 0, give = 0, to }) {
    const kind = i ? "student" : "teacher", body = BODY[kind], { time, calm } = this;
    const ps = pose(kind, time, i + z * 0.7, { run, wave, calm });
    const add = (name, ...a) => this.put(name, place(part, ...a).premultiply(root));
    place(root, x, ps.hop, -at, ps.lean, ry, 0, scale);
    this.put(`${kind}Body`, root);
    add(`${kind}Head`, 0, body.neck, 0, run || calm ? -ps.lean : 0.12 * sin(time * 8 + i), look);
    [1, -1].forEach((k, n) => add("leg", k * body.hip[0], body.hip[1], 0, ps.legs[n], 0, 0, body.limb * 1.05));
    const [sx, sy] = body.shoulder;
    add("arm", -sx, sy, 0, ps.down.rx, 0, ps.down.rz, body.limb);
    if (i) {
      const tint = this.books[(i + z) % this.books.length], [hx, hy, hz] = handAt(kind, 1, ps.up);
      this.put("pack", root, this.packs[(i + z) % this.packs.length]);
      add("arm", sx, sy, 0, ps.up.rx, 0, ps.up.rz, body.limb);
      place(part, hx, hy + 0.2, hz, 0, 0, 0.12).premultiply(root);
      if (give > 0) {
        hand.setFromMatrixPosition(part).lerp(pile.set(...to), give);
        place(part, hand.x, hand.y + 0.4 * sin(PI * give), hand.z, -PI / 2 * give, 0.2 * (i - 2) * give);
      }
      this.put("book", part, tint);
    }
    this.shadow(x, this.s - at, 0.38 * scale, 0.32 * scale);
    const group = `${where} ${z}`, id = `${group} ${i}`;
    if (!this.speakers.has(id)) this.speakers.set(id, { who: kind, group, place: where, side, top: chaseTalk.top[kind], end: !run });
    this.seen.push(Object.assign(this.speakers.get(id), { x, s: at }));
  }

  // The teacher looks back over his shoulder again and again.
  glance(z) { return this.calm ? 1.2 : 1.9 * smooth(sin(this.time * 2.4 + z) * 2 + 0.6); }

  // The group of one moving obstacle; x from moverX, d: metres before the hero.
  cross(m, x, d) {
    const dir = Math.sign(m.toX - m.fromX) || 1;
    for (let i = 0; i <= plan.cross; i++) {
      const o = weave(i, this.time);
      this.person({ i, z: m.row, place: "row", side: m.side, x: x + dir * o.along, at: m.s + o.aside, ry: dir * (PI / 2 + o.turn), look: i ? 0 : this.glance(m.row) });
    }
  }

  beside(c, at) {
    const { side } = plan, n = c.students + 1, k = max(this.still, 1 - smooth((at - c.from) / 12));
    const path = (v) => c.side * side.x + side.sway * sin(v * 0.25 + c.z);
    for (let i = 0; i < n; i++) {
      const own = at + 1.4 - (i ? side.lead + side.gap * (i - 1) : 0), o = ring(n, i, this.time, 3, 0.4);
      const bend = atan2(side.sway * 0.25 * cos(own * 0.25 + c.z), 1);
      this.person({
        i, z: c.z, place: "side", side: c.side, x: path(own) + (c.side * side.x + o.aside - path(own)) * k, at: own + (at - 1.2 + o.along - own) * k,
        ry: PI - bend * (1 - k) - o.turn * k, look: i ? 0 : -c.side * this.glance(c.z),
      });
    }
  }

  // At the school the teacher takes every notebook, and then everybody waves.
  arrive(heroX) {
    const { at: ahead, x: places } = plan.finish, { L } = this.course, at = L + ahead, here = this.s >= L;
    this.since = here ? this.since + this.dt : 0;
    places.forEach((x, i) => {
      const give = i && here ? (this.calm ? 1 : smooth((this.since - 0.2 - i * 0.15) / 0.4)) : 0;
      this.person({
        i, z: 0, place: "end", side: Math.sign(x), x, at: at - 0.12 * i, scale: 1, run: 0, give, wave: i ? Number(give === 1) : 1,
        ry: atan2(heroX - x, ahead) * 0.7, to: [places[0] + 0.3, 1.38 + 0.05 * i, -at + 0.1],
      });
    });
  }

  update(heroX) {
    const { side } = plan, { s } = this;
    this.still += ((s === this.last ? 1 : 0) - this.still) * (1 - Math.exp(-this.dt / 0.3));
    this.last = s;
    for (const c of this.list) {
      const at = chaseAt(c, s), d = at - s;
      if (d > -side.behind - 6 && d < side.ahead + 4) this.beside(c, at);
    }
    if (this.course.L - s < side.ahead) this.arrive(heroX);
    for (const [name, mesh] of Object.entries(this.pools)) {
      finish(mesh, this.count[name]);
      if (this.count[name] && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
}

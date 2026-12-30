// People beside the road in the Qassim cities. They are never obstacles and never leave the shoulder.
import * as THREE from "../vendor/three/three.module.js";
import { crowds, finishCrowd } from "./data.js";
import { MUD } from "./landmarks.js";
import { make, seeded } from "./geo.js";
import { pool, finish } from "./instances.js";

const WALK = 1.1, RANGE = 6, TURN = 0.4;
const NEAR_MOVER = 8, EDGE = 5.8;
const SEE = 96, SEE_LOW = 45, SHADOW = 50, LOOK = 26;
const { PI, sin, abs, min, max } = Math;

// Models (design update 1, section 6.2), split into body and head so that heads can turn.
// Feet at y = 0, facing +Z. No collision box, no red band and no ground mark.
const SKIN = 0xb98058;
function robe(b, h, color, w = 0.27) {
  b.cyl(w * 0.62, w, h * 0.72, 8, color, 0, h * 0.4, 0);
  b.sph(w * 0.64, color, 0, h * 0.75, 0, { ws: 8, hs: 4, sy: 0.55 });
  for (const x of [-0.08, 0.08]) b.box(0.09, 0.06, 0.2, 0x5a3b22, x, 0.03, 0.05);
}
const armDown = (b, h, color, x) => b.beam([x * h * 0.115, h * 0.76, 0], [x * h * 0.17, h * 0.45, 0.06], h * 0.032, color, 5);
const reach = (b, h, color, x) => {
  b.beam([x * h * 0.11, h * 0.76, 0], [x * h * 0.1, h * 0.6, 0.42], h * 0.035, color, 5);
  b.sph(0.05, SKIN, x * h * 0.1, h * 0.59, 0.46, { ws: 5, hs: 4 });
};
function head(b, h, cloth, iqal = true) {
  b.sph(0.115, SKIN, 0, h * 0.91, 0.02, { ws: 8, hs: 6 });
  b.sph(0.14, cloth, 0, h * 0.94, -0.015, { ws: 8, hs: 4 });
  b.cyl(0.13, 0.19, 0.26, 8, cloth, 0, h * 0.84, -0.06, { open: true });
  if (iqal) b.ring(0.125, 0.018, 0x1b1b1b, 0, h * 0.965, -0.01, { ts: 4, rs: 10 });
}

// arm: height of the right shoulder; that arm is drawn apart, so it can move. voice: speed of the recording.
export const people = {
  manShemagh: { arm: 1.33, voice: 1.04, body(b) { robe(b, 1.74, 0xf5f2ea); armDown(b, 1.74, 0xf5f2ea, -1); }, head(b) { head(b, 1.74, 0xb9524a); } },
  manGhutra: { arm: 1.31, voice: 1, body(b) { robe(b, 1.72, 0xe9e2d2); armDown(b, 1.72, 0xe9e2d2, -1); }, head(b) { head(b, 1.72, 0xfbfaf6); } },
  seller: { arm: 1.3, voice: 0.97, // waistcoat, one hand on the counter
    body(b) { robe(b, 1.7, 0xe4d8bf); b.cyl(0.19, 0.25, 0.62, 8, 0x6b4a35, 0, 1.0, 0, { open: true }); reach(b, 1.7, 0xe4d8bf, -1); },
    head(b) { head(b, 1.7, 0xfbfaf6, false); } },
  buyer: { voice: 1.06, // picks dates from the counter, bag in the other hand
    body(b) { robe(b, 1.7, 0xf5f2ea); reach(b, 1.7, 0xf5f2ea, 1); armDown(b, 1.7, 0xf5f2ea, -1); b.box(0.12, 0.26, 0.24, 0xd9c08a, -0.31, 0.56, 0.08); },
    head(b) { head(b, 1.7, 0xb9524a); } },
  elderBisht: { voice: 0.93,
    body(b) {
      robe(b, 1.68, 0xf5f2ea);
      b.cyl(0.23, 0.33, 1.12, 9, 0x5b3d28, 0, 0.76, -0.045, { open: true });
      for (const x of [-0.07, 0.07]) b.box(0.025, 1.0, 0.02, 0xd9a441, x, 0.8, 0.3, { rx: -0.09 });
      b.beam([0.34, 0, 0.18], [0.3, 0.92, 0.12], 0.02, 0x7a5230, 5);
    },
    head(b) { head(b, 1.68, 0xfbfaf6); b.sph(0.07, 0xe8e4dc, 0, 1.45, 0.1, { ws: 6, hs: 4 }); } },
  woman: {
    body(b) {
      const black = 0x24222a;
      robe(b, 1.62, black, 0.3); armDown(b, 1.62, black, -1); armDown(b, 1.62, black, 1);
      b.cyl(0.13, 0.25, 0.3, 8, black, 0, 1.3, -0.01);
      b.cyl(0.17, 0.13, 0.22, 7, 0xc49a5a, 0.36, 0.66, 0.08);
      b.sph(0.13, 0x8f4a18, 0.36, 0.78, 0.08, { ws: 6, hs: 3, sy: 0.5 });
    },
    head(b) { b.sph(0.15, 0x24222a, 0, 1.49, 0, { ws: 8, hs: 6 }); } },
  child: {
    body(b) { robe(b, 1.12, 0xf5f2ea, 0.2); armDown(b, 1.12, 0xf5f2ea, -1); armDown(b, 1.12, 0xf5f2ea, 1); },
    head(b) { b.sph(0.12, SKIN, 0, 1.0, 0, { ws: 8, hs: 6 }); b.sph(0.125, 0xfbfaf6, 0, 1.04, -0.005, { ws: 8, hs: 3 }); } },
  sitting: { voice: 0.95, // on a bench with a coffee cup
    body(b) {
      b.box(1.7, 0.42, 0.6, MUD.wall, 0, 0.21, -0.12);
      b.cyl(0.18, 0.25, 0.62, 8, 0xe9e2d2, 0, 0.72, -0.1);
      b.box(0.42, 0.2, 0.5, 0xe9e2d2, 0, 0.5, 0.14); b.box(0.4, 0.42, 0.14, 0xe9e2d2, 0, 0.22, 0.36);
      b.cyl(0.05, 0.035, 0.07, 7, 0xfdf7ea, 0.3, 0.72, 0.25);
      b.beam([0.17, 0.95, -0.05], [0.3, 0.7, 0.22], 0.05, 0xe9e2d2, 5);
      b.cyl(0.05, 0.08, 0.2, 7, 0xc9a23f, 0.66, 0.52, -0.08); b.cyl(0, 0.06, 0.1, 7, 0xc9a23f, 0.66, 0.67, -0.08); // coffee pot
    },
    head(b) { b.at({ y: -0.3, z: -0.1 }, () => head(b, 1.68, 0xb9524a)); } },
  farmer: { voice: 1.02, still: true, // bent over his work: the head stays with the body
    body(b) {
      b.at({ y: 0.02, rx: 0.42 }, () => { robe(b, 1.7, 0xd6c49a); head(b, 1.7, 0xfbfaf6, false); });
      b.beam([-0.16, 1.05, 0.5], [-0.05, 0.75, 0.75], 0.05, 0xd6c49a, 5);
      b.beam([0.1, 1.35, 0.35], [-0.12, 0.02, 1.15], 0.022, 0x7a5230, 5);
      b.box(0.26, 0.05, 0.12, 0x6d7378, -0.12, 0.04, 1.18);
    } },
};
// Sleeve and hand. Pivot at the shoulder.
export function arm(b) {
  b.beam([0, 0, 0], [0.14, 0.46, 0.05], 0.07, 0xf5f2ea, 6, 0.05);
  b.sph(0.065, SKIN, 0.16, 0.53, 0.05, { ws: 6, hs: 4 });
}

// Small scenes in front of a stall, a house or a palm.
// [who, act, distance from the centre, metres along the road, facing: road, stall, on (away from the player), back (towards him)]
const S = "seller";
const scenes = {
  buying: [[S, "talk", 9.45, 0.7, "road"], ["buyer", "stand", 7.05, 0.9, "stall"], ["manGhutra", "talk", 6.85, -0.3, "stall"], ["manShemagh", "stand", 7.0, 1.9, "stall"]],
  bargain: [[S, "stand", 9.45, -0.8, "road"], ["manGhutra", "chat", 6.5, 0.55, "on"], ["manShemagh", "chat", 6.6, 1.75, "back"]],
  coffee: [[S, "stand", 9.45, 1.0, "road"], ["sitting", "sit", 6.95, -1.1, "road"], ["manShemagh", "talk", 6.35, 0.45, "back"]],
  family: [[S, "talk", 9.45, 0.2, "road"], ["woman", "stand", 7.0, 0.5, "stall"], ["child", "stand", 6.9, 1.25, "stall"]],
  load: [["manShemagh", "talk", 6.7, 1.35, "back"], ["elderBisht", "stand", 6.75, 0.15, "on"]],
  talking: [["manGhutra", "chat", 6.5, -0.5, "on"], ["manShemagh", "chat", 6.6, 0.7, "back"], ["sitting", "sit", 6.95, 2.2, "road"]],
  shopping: [["buyer", "stand", 6.85, 1.35, "stall"], ["manGhutra", "talk", 6.75, 0.25, "stall"], ["woman", "stand", 6.95, -1.1, "stall"]],
  visit: [["elderBisht", "stand", 6.75, -0.3, "road"], ["woman", "stand", 6.9, 1.2, "stall"], ["child", "stand", 6.8, 1.95, "stall"]],
  coffeeShop: [["sitting", "sit", 6.95, 1.2, "road"], ["manShemagh", "talk", 6.35, -0.35, "on"], ["manGhutra", "stand", 6.9, -1.1, "road"]],
  picnic: [["sitting", "sit", 6.95, 0, "road"], ["manGhutra", "talk", 6.5, 1.55, "back"]],
  harvest: [["farmer", "farm", 6.8, 0, "stall"], ["manGhutra", "talk", 6.5, 1.5, "back"]],
  deal: [["buyer", "stand", 6.75, 0.5, "stall"], ["manGhutra", "talk", 6.7, -0.75, "stall"]],
};

// Who stands where. Pure data: tests check the distances. items, blocked: from planScenery.
export function planPeople(course, { items, blocked }) {
  const { id, L, moverRows, meta } = course, list = [], rnd = seeded(meta.seed + 50);
  const free = (side, from, to) => !moverRows.some((m) => to > m - NEAR_MOVER && from < m + NEAR_MOVER)
    && !blocked.some((k) => k[0] === side && to > k[1] && from < k[2]);
  const add = (o) => { o.i = list.length; o.tone = Math.floor(rnd() * 5); o.size = 0.95 + rnd() * 0.09; list.push(o); };

  (crowds[id] ?? []).forEach((zone, z) => {
    const inside = (s) => s >= zone.from * L && s < zone.to * L;
    for (const side of [-1, 1]) {
      const spots = zone.at.flatMap((type) => (items[type] ?? []).filter((o) => Math.sign(o.x) === side && inside(o.s)).map((o) => ({ s: o.s, type })))
        .sort((a, b) => a.s - b.s);
      spots.forEach((spot, n) => {
        const names = zone.scenes[spot.type] ?? zone.scenes.any, name = names[(n + (side > 0 ? 1 : 0)) % names.length];
        if (!name || !free(side, spot.s - 1.8, spot.s + 2.6)) return;
        if (scenes[name].some((k) => list.some((o) => o.side === side && o.act !== "walk" && Math.hypot(abs(o.x) - k[2], o.s - spot.s - k[3]) < 0.9))) return;
        for (const [who, act, x, ds, face] of scenes[name]) add({ s: spot.s + ds, side, x: side * x, who, act, face, zone, z });
      });
      // Walkers use the strip between the groups and the road.
      let n = 0;
      for (let s = zone.from * L + (side > 0 ? zone.walk / 2 : 3); s < zone.to * L; s += zone.walk, n++) {
        if (free(side, s - RANGE / 2, s + RANGE / 2)) add({ s, side, x: side * EDGE, who: ["manShemagh", "woman", "manGhutra"][(n + (side > 0 ? 1 : 0)) % 3], act: "walk", zone, z });
      }
    }
  });
  if (crowds[id]) for (const side of [-1, 1]) for (let k = 0; k < finishCrowd.side; k++) {
    const { from, to, x, who } = finishCrowd;
    add({ s: L + from + (to - from) * k / (finishCrowd.side - 1), side, x: side * x[k % 2], who: who[(k + (side > 0 ? 3 : 0)) % who.length], act: "cheer", end: true });
  }
  return list.sort((a, b) => a.s - b.s);
}

const root = new THREE.Matrix4(), part = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
const p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), size = new THREE.Vector3();
const place = (m, x, y, z, rx, ry, rz, k = one) => m.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, "YXZ")), k);
const wrap = (a) => a - 2 * PI * Math.round(a / (2 * PI));
const TONES = [0xffffff, 0xfff0d8, 0xe6eef2, 0xf0e2cb, 0xdfe5dc].map((c) => new THREE.Color(c)); // light thobe shades

export class People {
  constructor(course, plan, material, parent) {
    this.list = planPeople(course, plan);
    this.pools = {};
    this.seen = [];
    for (const who of new Set(this.list.map((o) => o.who))) {
      const cap = this.most((o) => o.who === who), { body, head: top } = people[who];
      this.pools[who] = { body: pool(make(body), material, cap, parent), head: top ? pool(make(top), material, cap, parent) : null };
    }
    if (this.list.length) this.arms = pool(make(arm), material, this.most((o) => people[o.who].arm), parent);
  }

  // Largest number of matching people in view at once.
  most(match) {
    const at = this.list.filter(match).map((o) => o.s);
    return at.reduce((n, s, i) => { let k = i; while (k < at.length && at[k] <= s + SEE + 8) k++; return max(n, k - i); }, 0);
  }

  // shadow(x, z, rx, rz) in scene space.
  update(s, heroX, time, { calm, low }, shadow) {
    if (!this.list.length) return;
    const count = {}, t = calm ? 0 : time, set = (mesh, n, m, tone) => { mesh.setMatrixAt(n, m); mesh.setColorAt(n, TONES[tone]); };
    let arms = 0;
    this.seen = [];
    for (const o of this.list) {
      const d = o.s - s;
      if (d < -8 || d > (low && !o.end ? SEE_LOW : SEE)) continue;
      const kind = people[o.who], speaking = o.greet, toHero = Math.atan2(heroX - o.x, d);
      let y = 0, along = 0, rx = 0, rz = 0, ry = -o.side * 0.5;
      if (o.face === "road") ry = -o.side * 1.25;
      if (o.face === "stall") ry = o.side * 1.35;
      if (o.face === "on") ry = PI + o.side * 0.45;
      if (o.face === "back") ry = -o.side * 0.25;
      if (o.act === "walk") {
        const leg = RANGE / WALK, half = leg + TURN, u = (t + o.i * 1.7) % (2 * half), v = u % half, back = u >= half;
        const done = min(1, v / leg), turn = max(0, v - leg) / TURN;
        along = (back ? 1 - done : done) * RANGE - RANGE / 2;
        ry = PI * (1 + (back ? 1 : 0) + turn);
        if (!calm && turn === 0) { y = 0.03 * abs(sin(t * 7)); rz = 0.035 * sin(t * 7); }
      } else if (o.act === "cheer") { ry = toHero; y = calm ? 0 : 0.12 * abs(sin(t * 5 + o.i)); }
      else if (o.act === "farm") rx = 0.1 * sin(t * 2.2);
      else if (o.act !== "sit") { ry += 0.06 * sin(t * 0.8 + o.i); rz = o.act === "stand" ? 0 : 0.02 * sin(t * 2.3 + o.i); }
      const n = count[o.who] ?? 0, { body, head: top } = this.pools[o.who];
      if (n >= body.instanceMatrix.count) continue;
      count[o.who] = n + 1;
      place(root, o.x, y, -(o.s + along), rx, ry, rz, size.setScalar(o.size));
      set(body, n, root, o.tone);
      // Heads turn to the hero as he comes near; otherwise they nod with the talk.
      if (top) {
        const near = max(0, min(1, (LOOK - d) / 6)) * (d > -3 ? 1 : 0);
        const look = max(-1.25, min(1.25, wrap(toHero - ry))) * (speaking ? 1 : near);
        place(part, 0, 0, 0, 0, look + (1 - near) * 0.18 * sin(t * 1.3 + o.i), 0);
        set(top, n, part.premultiply(root), 0);
      }
      if (kind.arm && arms < this.arms.instanceMatrix.count) {
        if (speaking || o.act === "cheer") place(part, 0.2, kind.arm, 0, 0, 0, calm ? 0 : 0.35 * sin(t * 9));                 // friendly wave
        else if (o.act === "talk" || (o.act === "chat" && (o.who === "manGhutra") === (sin(t * 0.7 + o.z) > 0)))
          place(part, 0.19, kind.arm, 0.02, 1.45 + 0.4 * sin(t * 4.2 + o.i), 0.25 * sin(t * 2.6 + o.i), -0.25);              // talks with his hand
        else place(part, 0.2, kind.arm, 0, 0, 0, -2.75);
        set(this.arms, arms++, part.premultiply(root), o.tone);
      }
      if (d < SHADOW) shadow(o.x, -(o.s + along) + s, 0.36, 0.3);
      o.at = o.s + along;
      this.seen.push(o);
    }
    const done = (mesh, n) => { finish(mesh, n); if (n) mesh.instanceColor.needsUpdate = true; };
    for (const [who, { body, head: top }] of Object.entries(this.pools)) { done(body, count[who] ?? 0); if (top) done(top, count[who] ?? 0); }
    done(this.arms, arms);
  }
}

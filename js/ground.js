// Sky dome, road and roadside ground, sea, and drifting particles of a level.
import * as THREE from "../vendor/three/three.module.js";
import { TRACK_HALF, LANE_X } from "./data.js";
import { make, mix, seeded } from "./geo.js";
import { dotTexture } from "./textures.js";

const { PI } = Math;
const SEG = 44, SEGS = 4;

export function skyDome(top, horizon) {
  const g = new THREE.SphereGeometry(400, 24, 24);
  const a = new THREE.Color(horizon), b = new THREE.Color(top), c = new THREE.Color();
  const p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) {
    const h = Math.max(0, p.getY(i) / 400);
    const t = Math.min(1, Math.max(0, (h - 0.02) / 0.42));
    c.copy(a).lerp(b, 1 - (1 - t) ** 1.6);
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return mesh;
}

// Sun or moon with its glow, clouds and stars. az, el: degrees from straight ahead and above the horizon.
const heaven = {
  buraydah: { sun: [15, 11.5], color: 0xfff3d2, cloud: 0xffffff }, unaizah: { sun: [-10, 12], color: 0xfff0c4 },
  bukayriyah: { sun: [-11, 12], color: 0xfff6dc, cloud: 0xe9f6f0 }, arrass: { sun: [9, 6.5], color: 0xffe9d8, cloud: 0xf3dccf },
  riyadh: { sun: [-12, 13], color: 0xf1f0ff, stars: 60 }, jeddah: { sun: [-13, 5], color: 0xffe2b8 }, alula: { sun: [-11, 12], color: 0xfff3d2, cloud: 0xffffff },
  najran: { sun: [12, 14], color: 0xffefc2, cloud: 0xfff6e4 },
  night: { sun: [-9, 7.5], color: 0xfff2cf, stars: 170, crescent: true },
};
export function heavens(id) {
  const { sun, color, cloud, stars = 0, crescent } = heaven[id], R = 390, pos = [], col = [], c = new THREE.Color();
  const at = (az, el, x, y) => { // a flat patch facing the player, x and y in degrees from its centre
    const a = (az + x) * PI / 180, e = (el + y) * PI / 180;
    return [Math.sin(a) * Math.cos(e) * R, Math.sin(e) * R, -Math.cos(a) * Math.cos(e) * R];
  };
  const point = (p, hex, alpha) => { c.setHex(hex); pos.push(...p); col.push(c.r, c.g, c.b, alpha); };
  const disc = (az, el, x, y, r, hex, inner, outer = inner, half = false, n = 28) => {
    for (let i = 0; i < n; i++) {
      const a = i / n * PI * (half ? 1 : 2), b = (i + 1) / n * PI * (half ? 1 : 2);
      point(at(az, el, x, y), hex, inner);
      point(at(az, el, x + Math.cos(a) * r, y + Math.sin(a) * r), hex, outer);
      point(at(az, el, x + Math.cos(b) * r, y + Math.sin(b) * r), hex, outer);
    }
  };
  disc(sun[0], sun[1], 0, 0, 6.2, color, 0.5, 0);
  if (!crescent) disc(sun[0], sun[1], 0, 0, 2.3, color, 1);
  else for (let i = 0; i < 24; i++) { // between a circle and a flatter arc, leaning to the right
    const edge = (k, inner) => {
      const a = (k / 24 - 0.5) * PI, x = Math.cos(a) * (inner ? 0.9 : 2), y = Math.sin(a) * 2, t = -0.6;
      return at(sun[0], sun[1], x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t));
    };
    const [p, q, r, u] = [edge(i), edge(i + 1), edge(i + 1, true), edge(i, true)];
    for (const v of [p, q, r, p, r, u]) point(v, color, 1);
  }
  if (cloud) for (const [az, el, k] of [[-14, 8, 1], [6, 16, 0.7], [17, 6.5, 0.9], [-31, 12, 1.2], [33, 11, 1.1], [-46, 7, 1], [48, 8, 1]])
    for (const [x, r] of [[-1.7, 0.9], [-0.3, 1.5], [1.4, 1.1], [2.5, 0.6]]) disc(az, el, x * k, 0, r * k, cloud, 0.92, 0.92, true, 12);
  const rnd = seeded(8);
  for (let i = 0; i < stars; i++) disc(rnd() * 110 - 55, 5 + rnd() * 28, 0, 0, 0.05 + rnd() * 0.08, 0xffffff, 0.8, 0.8, false, 5);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4));
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, fog: false, depthWrite: false, depthTest: false }));
  mesh.renderOrder = -9;
  mesh.frustumCulled = false;
  return mesh;
}

const flat = (b, w, d, c, x, y, z) => b.quad(w, d, c, x, y, z, { rx: -PI / 2 });

// What the road surface looks like in each level.
const style = {
  buraydah: { edge: 0xf1efe6, dash: 0xf4f4ef, kerb: 0xd8d2c2 },
  unaizah: { edge: 0xf6e2b8, dash: 0xfdf0d2, tracks: 0xc8945a, pebbles: 0xb98a55 },
  bukayriyah: { edge: 0xefdfba, dash: 0xf8ecd0, tracks: 0xa47a4d, pebbles: 0xcdb08a },
  arrass: { edge: 0xd9c7b0, dash: 0xe9dccb, tracks: 0x755036, pebbles: 0xa98363 },
  riyadh: { edge: 0xffd76a, dash: 0xe9ebf2, kerb: 0x8b90a3 },
  jeddah: { edge: 0xf6efe2, dash: 0xffffff, tiles: 0xb3a083 },
  alula: { edge: 0xf8e3cf, dash: 0xfdeedd, tracks: 0xc99466, pebbles: 0xa96540 },
  najran: { edge: 0xf4ead0, dash: 0xfbf3df, tracks: 0xa58b67, pebbles: 0x8d7454 },
};

function segment(b, id, mood) {
  const st = { ...style[id] }, rnd = seeded(31), H = TRACK_HALF, mid = -SEG / 2;
  if (mood.night) for (const k of ["tracks", "pebbles", "tiles"]) if (st[k]) st[k] = mix(mood.road, st[k], 0.22); // calmer in the dark
  flat(b, 520, SEG, mood.side, 0, -0.03, mid);
  // Patches keep the roadside visibly moving.
  for (let i = 0; i < 46; i++) {
    const x = (H + 1 + rnd() ** 1.6 * 34) * (i % 2 ? 1 : -1), r = 0.25 + rnd() * 0.9;
    b.add(new THREE.CircleGeometry(r, 6), mix(mood.side, i % 3 ? 0x4a3a28 : 0xffffff, 0.1 + rnd() * 0.08), x, -0.015, -rnd() * SEG, { rx: -PI / 2, sx: 1 + rnd() });
  }
  flat(b, H * 2, SEG, mood.road, 0, 0, mid);
  const lines = [(LANE_X[0] + LANE_X[1]) / 2, (LANE_X[1] + LANE_X[2]) / 2];
  for (const k of [-1, 1]) {
    flat(b, 0.14, SEG, st.edge, k * (H - 0.12), 0.012, mid);
    if (st.kerb) b.box(0.25, 0.14, SEG, st.kerb, k * (H + 0.12), 0.03, mid);
  }
  for (const x of lines) for (let i = 0; i < SEG / 4; i++) {
    const z = -i * 4 - 1;
    flat(b, 0.14, 2.2, mix(mood.road, st.dash, 0.68), x, 0.012, z);
  }
  if (st.tracks) for (const x of LANE_X) for (const k of [-0.42, 0.42]) flat(b, 0.24, SEG, st.tracks, x + k, 0.006, mid);
  if (st.pebbles) for (let i = 0; i < 40; i++) flat(b, 0.1 + rnd() * 0.12, 0.1, st.pebbles, (rnd() * 2 - 1) * (H - 0.3), 0.012, -rnd() * SEG);
  if (st.tiles) {
    for (let i = 0; i < SEG / 2; i++) flat(b, H * 2, 0.05, st.tiles, 0, 0.008, -i * 2);
    for (let x = -3; x <= 3; x += 1.1) flat(b, 0.04, SEG, st.tiles, x, 0.008, mid);
  }
  if (st.kerb) for (let i = 0; i < 30; i++) flat(b, 0.12, 0.12, mix(mood.road, 0x000000, 0.18), (rnd() * 2 - 1) * (H - 0.3), 0.008, -rnd() * SEG);
}

export class Ground {
  constructor(course, mood, material, parent) {
    const g = make(segment, course.id, mood);
    this.parts = Array.from({ length: SEGS }, () => {
      const o = new THREE.Mesh(g, material);
      o.frustumCulled = false;
      parent.add(o);
      return o;
    });
  }

  // Parts live in road space; the parent group carries the travelled distance.
  update(s) {
    const first = Math.floor((s - 14) / SEG);
    this.parts.forEach((o, i) => { o.position.z = -(first + i) * SEG; });
  }
}

export function sea(course) {
  const from = course.coast, end = course.L + 14;
  return make((b) => {
    const deep = 0x2f7f98, light = 0xffc7a6;
    flat(b, 260, end - from, deep, -7.3 - 130, 0.05, -(from + end) / 2);
    flat(b, 520, 300, deep, 0, 0.05, -(end + 150));
    const rnd = seeded(5);
    for (let i = 0; i < 900; i++) {
      const s = from + rnd() * (end + 110 - from);
      const x = s > end ? (rnd() * 2 - 1) * 70 : -8 - rnd() ** 1.5 * 70;
      flat(b, 0.8 + rnd() * 2.4, 0.07 + rnd() * 0.1, mix(deep, light, 0.3 + rnd() * 0.5), x, 0.07, -s);
    }
  });
}

const drift = {
  buraydah: { color: 0xfff6dd, size: 0.06, n: 40, v: [0.6, 0.05] },
  unaizah: { color: 0xffe3b0, size: 0.09, n: 90, v: [2.4, 0.1] },
  bukayriyah: { color: 0xf6ffd6, size: 0.08, n: 50, v: [0.5, 0.2] },
  arrass: { color: 0xfff2a0, size: 0.13, n: 50, v: [0.3, 0.25] },
  riyadh: { color: 0xffe9b0, size: 0.05, n: 40, v: [0.2, 0.1] },
  jeddah: { color: 0xffffff, size: 0.06, n: 40, v: [-0.8, 0.1] },
  alula: { color: 0xffe6c8, size: 0.07, n: 60, v: [1.2, 0.08] },
  najran: { color: 0xfff0c0, size: 0.07, n: 50, v: [0.7, 0.15] },
};

export class Drift {
  constructor(id, parent, night = false) {
    this.o = night ? { ...drift[id], size: drift[id].size / 2 } : drift[id]; // bright specks look larger in the dark
    const rnd = seeded(77);
    this.seed = Array.from({ length: this.o.n }, () => [rnd() * 24, rnd() * 5 + 0.2, rnd() * 40, rnd() * 6]);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.o.n * 3), 3));
    this.mesh = new THREE.Points(g, new THREE.PointsMaterial({ color: this.o.color, size: this.o.size, map: dotTexture(), depthWrite: false, transparent: true, opacity: 0.8 }));
    this.mesh.frustumCulled = false;
    parent.add(this.mesh);
  }

  update(s, time) {
    const a = this.mesh.geometry.attributes.position, wrap = (v, n) => ((v % n) + n) % n;
    this.seed.forEach(([x, y, z, k], i) => a.setXYZ(i,
      wrap(x + time * this.o.v[0], 24) - 12, y + Math.sin(time * 0.9 + k) * this.o.v[1] * 2, wrap(z + s, 40) - 36));
    a.needsUpdate = true;
  }
}

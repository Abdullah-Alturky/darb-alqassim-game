// Reusable roadside models. Front faces +Z; the planner turns them towards the road.
// reach = half depth towards the road, half = half length along the road.
import * as THREE from "../vendor/three/three.module.js";
import { mix } from "./geo.js";
import { MUD, mudBlock, palm, rawashin, townWall } from "./landmarks.js";
import { camel } from "./obstacles.js";

const { PI, sin, cos } = Math;

function mudBody(b, w, h, d) {
  b.box(w, h, d, (x, y) => mix(MUD.shade, MUD.wall, Math.min(1, 0.3 + y / h)), 0, h / 2, 0);
  const n = Math.round(w / 0.9);
  for (let i = 0; i < n; i++) b.merlon(0.62, 0.7, 0.3, MUD.light, -w / 2 + (w / n) * (i + 0.5), h, d / 2 - 0.15);
  for (const k of [-1, 1]) for (let i = 0; i < 5; i++) b.merlon(0.62, 0.7, 0.3, MUD.light, k * (w / 2 - 0.15), h, -d / 2 + 0.6 + i * ((d - 1.2) / 4), { ry: PI / 2 });
}

const models = {
  palm: { reach: 2.4, half: 2.4, fn: palm },
  palmTall: { reach: 2.4, half: 2.4, fn: (b) => palm(b, { h: 6.4, dates: false }) },

  mudHouse: { reach: 3, half: 3, fn(b) {
    mudBody(b, 6, 4.5, 6);
    b.box(1.3, 2.3, 0.12, MUD.wood, -1.2, 1.15, 3.02);
    b.box(1.6, 0.18, 0.2, 0x4e2f1a, -1.2, 2.4, 3.02);
    for (let i = 0; i < 6; i++) b.tri(0.4, 0.48, MUD.hole, -2.2 + i * 0.88, 3.45, 3.03);
    b.box(0.7, 0.8, 0.08, 0x4e2f1a, 1.4, 1.9, 3.02);
  } },

  // Tall mud houses of Najran with white edges.
  najranHouse: { reach: 2.7, half: 2.9, fn(b) {
    mudBlock(b, 5.4, 9.6, 5, 0, 0, { floors: 3, windows: 2, from: 1 });
    b.box(1.3, 2.2, 0.16, MUD.wood, 0, 1.1, 2.48);
    b.box(1.6, 0.22, 0.2, 0xf7f2e6, 0, 2.3, 2.48);
  } },
  najranHouseLow: { reach: 2.9, half: 3.2, fn(b) {
    mudBlock(b, 6, 5.8, 5.4, 0, 0, { floors: 2, windows: 3, from: 1 });
    b.box(1.4, 2.2, 0.16, 0x2f6f63, -1.2, 1.1, 2.66);
    b.box(1.7, 0.22, 0.2, 0xf7f2e6, -1.2, 2.3, 2.66);
    b.box(0.9, 1.0, 0.16, 0xf7f2e6, 1.4, 1.7, 2.62);
    b.box(0.55, 0.65, 0.18, MUD.hole, 1.4, 1.7, 2.64);
  } },

  shop: { reach: 2.5, half: 3, fn(b) {
    mudBody(b, 6, 4, 5);
    b.box(2.6, 2.4, 0.06, 0x3a2516, -1.3, 1.3, 2.5);
    b.box(2.5, 0.35, 0.7, 0xb5442f, -1.3, 0.35, 2.3);
    for (const x of [-2.1, -1.3, -0.5]) b.box(0.6, 0.35, 0.16, x === -1.3 ? 0x3e7c74 : 0xe3b23c, x, 0.75, 2.55);
    b.box(0.1, 2.6, 0.9, MUD.wood, -2.7, 1.3, 2.85, { ry: 0.5 });
    b.box(1.3, 2.3, 0.1, MUD.wood, 1.7, 1.15, 2.52);
    for (const y of [0.6, 1.2, 1.8]) b.box(1.3, 0.1, 0.06, 0x4e2f1a, 1.7, y, 2.58);
    b.box(3.2, 0.1, 1.2, 0xd8c59a, -1.3, 2.75, 3.0, { rx: 0.25 });
    for (let i = 0; i < 7; i++) b.tri(0.4, 0.42, MUD.hole, -2.5 + i * 0.83, 3.2, 2.53);
  } },

  lamp: { reach: 0.4, half: 0.4, fn(b) {
    b.cyl(0.06, 0.1, 6, 6, 0x5d666e, 0, 3, 0);
    b.beam([0, 5.9, 0], [0, 6.2, 0.9], 0.05, 0x5d666e, 4);
    b.sph(0.26, 0xfff3c4, 0, 6.1, 1.0, { ws: 8, hs: 6 });
  } },

  // Small pickup seen from its open tail, loaded with dates.
  truck: { reach: 2.3, half: 1.1, fn(b) { truck(b, 0xf1f1ee); } },
  truckBlue: { reach: 2.3, half: 1.1, fn(b) { truck(b, 0xc9d3d8); } },

  marketTent: { reach: 2, half: 2.5, fn(b) {
    for (const x of [-2.4, 2.4]) for (const z of [-1.8, 1.8]) b.cyl(0.05, 0.05, z > 0 ? 2.6 : 3, 5, 0x8a6a45, x, z > 0 ? 1.3 : 1.5, z);
    b.box(5, 0.08, 4, 0xe8d9b5, 0, 2.84, 0, { rx: 0.11 });
    for (let i = 0; i < 5; i++) b.box(0.5, 0.09, 4.02, 0xcdb98c, -2 + i, 2.845, 0, { rx: 0.11 });
    b.box(4.4, 0.7, 1.2, 0x8a5a2b, 0, 0.35, 0.8);
    for (let i = 0; i < 4; i++) {
      b.box(0.95, 0.25, 1.0, 0xa9743a, -1.6 + i * 1.07, 0.82, 0.8);
      b.sph(0.46, i % 2 ? 0x7a3e12 : 0xc58a2c, -1.6 + i * 1.07, 0.92, 0.8, { ws: 7, hs: 4, sy: 0.45 });
    }
  } },

  camelPen: { reach: 2.8, half: 4.1, fn(b) {
    const rail = 0x8a6a45;
    for (const y of [0.35, 0.72, 1.08]) {
      b.box(8, 0.1, 0.1, rail, 0, y, 2.6);
      for (const x of [-4, 4]) b.box(0.1, 0.1, 5.2, rail, x, y, 0);
    }
    for (let i = 0; i < 5; i++) b.box(0.16, 1.25, 0.16, 0x6e5335, -4 + i * 2, 0.62, 2.6);
    b.at({ x: -1.9, z: 0.6, ry: 0.4 }, () => camel(b, 0xb98a56, { strip: false }));
    b.at({ x: 1.5, z: 1.1, ry: PI - 0.3 }, () => camel(b, 0xe9dcc3, { strip: false }));
    b.at({ x: 0.4, z: -1.2, ry: -0.2 }, () => camel(b, 0x4a3527, { strip: false }));
    b.box(1.8, 0.4, 0.6, 0x9a6b43, 0, 0.2, 2.1);
    b.box(1.6, 0.1, 0.45, 0x8fa63a, 0, 0.42, 2.1);
  } },

  cityHouse: { reach: 3.5, half: 4, fn(b) {
    b.box(8, 6.5, 7, 0xe9dfc9, 0, 3.25, 0);
    b.box(8.3, 0.4, 7.3, 0xcdbd9a, 0, 6.6, 0);
    b.box(3, 1.6, 3, 0xd9ccb0, -2, 7.4, -1);
    for (const y of [1.7, 4.6]) for (const x of [-2.6, 0, 2.6]) {
      b.box(1.3, 1.5, 0.1, y < 2 && x === 0 ? 0x6b4a2f : 0x6d8da0, x, y, 3.52);
      b.box(1.5, 0.12, 0.2, 0xcdbd9a, x, y + 0.85, 3.54);
    }
  } },

  tree: { reach: 1.8, half: 1.8, fn(b) {
    b.cyl(0.16, 0.24, 2.4, 6, 0x6b4a2f, 0, 1.2, 0);
    [[0, 3.6, 0, 1.4], [0.8, 3.1, 0.4, 0.9], [-0.7, 3.2, -0.4, 1.0]].forEach(([x, y, z, r], i) =>
      b.rough(new THREE.IcosahedronGeometry(r, 1), 0.1, i, i ? 0x6f9f45 : 0x5d8c3c, x, y, z));
  } },

  dune: { reach: 14, half: 14, fn(b) {
    b.add(new THREE.SphereGeometry(14, 22, 8, 0, PI * 2, 0, PI / 2), (x, y, z) => mix(0xc98a41, 0xe9b56c, Math.min(1, Math.max(0, 0.5 + x / 22 + y / 12))), 0, -0.15, 0, { sy: 0.3 });
  } },

  ghada: { reach: 1.5, half: 1.5, fn(b) {
    [[0, 1.1, 0, 0.9], [0.7, 0.8, 0.3, 0.7], [-0.7, 0.85, -0.2, 0.7], [0.1, 1.7, -0.2, 0.6]].forEach(([x, y, z, r], i) =>
      b.rough(new THREE.IcosahedronGeometry(r, 1), 0.12, i, i % 2 ? 0x6f7d5a : 0x8a9874, x, y, z));
    for (let i = 0; i < 5; i++) b.beam([0, 0, 0], [cos(i * 1.3) * 0.7, 0.9, sin(i * 1.3) * 0.7], 0.05, 0x6b5636, 4);
  } },

  townWall: { reach: 0.65, half: 3.5, fn: townWall },

  // Side irrigation canal, long side along the road.
  canal: { reach: 0.7, half: 6, fn(b) {
    for (const z of [-0.55, 0.55]) b.box(12, 0.25, 0.25, 0x8f6440, 0, 0.12, z);
    b.box(12, 0.05, 0.9, 0x6cc3cf, 0, 0.1, 0);
    for (let i = 0; i < 8; i++) b.box(0.7, 0.02, 0.07, 0xdaf5f5, -5.2 + i * 1.5, 0.135, (i % 3) * 0.2 - 0.2);
  } },

  crops: { reach: 2, half: 3, fn(b) {
    b.box(6, 0.12, 4, 0x6a4a31, 0, 0.05, 0);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) {
      b.cyl(0.0, 0.3, 0.55, 5, (i + r) % 2 ? 0x7fb04e : 0x679a3d, -2.6 + i * 0.74, 0.36, -1.5 + r);
    }
  } },

  wheat: { reach: 2, half: 3, fn(b) {
    b.box(6, 0.12, 4, 0x8a6a3a, 0, 0.05, 0);
    for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) {
      const x = -2.7 + i * 0.67 + (r % 2) * 0.2, z = -1.7 + r * 0.68, c = (i + r) % 2 ? 0xd9b24c : 0xc89b3a;
      b.cyl(0.26, 0.12, 0.62, 5, c, x, 0.4, z);
      b.cyl(0, 0.26, 0.2, 5, 0xecd07a, x, 0.81, z);
    }
  } },

  glassTower: { reach: 4, half: 4, fn(b) {
    // Unit height of 10; the planner stretches it.
    b.box(8, 10, 8, (x, y) => mix(0x3c4d70, 0x6f86b0, y / 10), 0, 5, 0);
    for (let i = 0; i < 9; i++) for (const [ry, off] of [[0, 0], [PI / 2, 1], [-PI / 2, 2]]) {
      b.at({ ry }, () => {
        for (let k = 0; k < 4; k++) if ((i * 7 + k * 5 + off * 3) % 4 !== 0) b.box(1.3, 0.3, 0.05, (i + k) % 3 ? 0xffe9b0 : 0xbfd8f2, -2.7 + k * 1.8, 0.9 + i, 4.02);
      });
    }
    b.box(5, 0.5, 5, 0x55688f, 0, 10.2, 0);
  } },

  // Houses of historic Jeddah with their wooden bay windows.
  balad0: { reach: 3.9, half: 3, fn(b) { balad(b, 0xefe6d6, 0x6f4327, [-1.4, 1.4]); } },
  balad1: { reach: 3.9, half: 3, fn(b) { balad(b, 0xe7d3b8, 0x4f7c78, [0]); } },
  balad2: { reach: 3.9, half: 3, fn(b) { balad(b, 0xd9e4e0, 0x6f4327, [-1.5]); } },

  umbrella: { reach: 1.7, half: 1.7, fn(b) {
    b.cyl(0.05, 0.05, 2.6, 5, 0xf7f3ea, 0, 1.3, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2, c = ((i + 1) / 8) * PI * 2;
      b.raw([0, 0.7, 0, sin(a) * 1.7, 0, cos(a) * 1.7, sin(c) * 1.7, 0, cos(c) * 1.7], i % 2 ? 0xf7f3ea : 0x3e8fa0, 0, 2.2, 0);
    }
    b.box(1.8, 0.12, 0.6, 0x9c7b4f, 0, 0.5, 0.9);
    for (const x of [-0.7, 0.7]) b.box(0.1, 0.5, 0.5, 0x7a5a36, x, 0.25, 0.9);
  } },

  fence: { reach: 0.1, half: 3, fn(b) {
    for (const y of [0.45, 0.85]) b.box(6, 0.08, 0.08, 0xffffff, 0, y, 0);
    for (let i = 0; i < 3; i++) b.box(0.14, 0.95, 0.14, 0xf1ece0, -2 + i * 2, 0.47, 0);
    b.box(6, 0.18, 0.3, 0xd8c7aa, 0, 0.09, 0);
  } },

  cliff: { reach: 5.5, half: 7.5, fn(b) { cliff(b, 14, 10, 9, 1); } },
  cliffBig: { reach: 6, half: 9.5, fn(b) { cliff(b, 18, 12.5, 10, 2); } },
  boulder: { reach: 1.7, half: 1.7, fn(b) {
    b.rough(new THREE.DodecahedronGeometry(1.3, 1), 0.16, 1, (x, y) => (y > 1 ? 0xcf8154 : 0xb0623a), 0, 0.7, 0, { sy: 0.8 });
    b.rough(new THREE.DodecahedronGeometry(0.6, 0), 0.08, 2, 0xc4733f, 1.2, 0.3, 0.5);
  } },
  desertBush: { reach: 0.8, half: 0.8, fn(b) {
    b.rough(new THREE.IcosahedronGeometry(0.55, 1), 0.12, 4, 0x8d9a5b, 0, 0.35, 0, { sy: 0.8 });
    b.rough(new THREE.IcosahedronGeometry(0.4, 1), 0.1, 5, 0x76854a, 0.45, 0.25, 0.1, { sy: 0.8 });
  } },
};

function balad(b, wall, wood, columns) {
  const H = 12.5;
  b.box(6, H, 6, (x, y) => mix(mix(wall, 0x8a7a66, 0.25), wall, Math.min(1, y / 5)), 0, H / 2, 0);
  b.box(6.2, 0.3, 6.2, mix(wall, 0x8a7a66, 0.2), 0, H, 0);
  for (let i = 0; i < 6; i++) b.box(0.55, 0.6, 0.3, wall, -2.7 + i * 1.08, H + 0.4, 2.85);
  for (const x of columns) for (let f = 0; f < 3; f++) rawashin(b, x, 4.6 + f * 3, 3.4, wood);
  for (const x of [-1.5, 0, 1.5]) {
    if (columns.some((c) => Math.abs(c - x) < 1.45)) continue;
    for (let f = 0; f < 3; f++) b.box(0.8, 1.4, 0.1, wood, x, 4.6 + f * 3, 3.02);
  }
  for (const k of [-1, 1]) for (const z of [-1.4, 1.2]) for (let f = 0; f < 3; f++) {
    b.box(0.1, 1.5, 0.9, wood, k * 3.02, 4.6 + f * 3, z);
    b.box(0.2, 0.12, 1.2, mix(wood, 0xffffff, 0.25), k * 3.04, 5.45 + f * 3, z);
  }
  b.box(1.4, 2.5, 0.12, wood, 0, 1.25, 3.02);
  b.cyl(0.7, 0.7, 0.12, 12, mix(wood, 0xffffff, 0.2), 0, 2.5, 3.02, { rx: PI / 2 });
}

function truck(b, body) {
  const glass = 0x4a5a66;
  b.box(2.0, 0.6, 4.4, body, 0, 0.75, 0);
  b.box(1.9, 0.75, 1.5, body, 0, 1.42, -1.0);
  b.box(1.7, 0.5, 1.52, glass, 0, 1.45, -1.0);
  for (const x of [-0.95, 0.95]) b.box(0.1, 0.45, 2.2, body, x, 1.2, 1.05);
  b.box(1.8, 0.1, 2.2, 0x7d868c, 0, 1.0, 1.05);
  for (const x of [-0.95, 0.95]) for (const z of [-1.35, 1.35]) b.cyl(0.38, 0.38, 0.24, 12, 0x24282b, x, 0.38, z, { rz: PI / 2 });
  for (const x of [-0.8, 0.8]) b.box(0.22, 0.16, 0.05, 0xc0392b, x, 0.85, 2.21);
  for (let r = 0; r < 2; r++) for (const x of [-0.45, 0.45]) for (const z of [0.5, 1.5]) {
    b.box(0.82, 0.3, 0.85, r ? 0xb98547 : 0xa9743a, x, 1.2 + r * 0.32, z);
    if (r) b.sph(0.38, 0x7a3e12, x, 1.66, z, { ws: 7, hs: 4, sy: 0.4 });
  }
}

function cliff(b, w, h, d, seed) {
  const c = (x, y) => [0xb85f38, 0xd08a5c, 0xa85232, 0xc97a4c][Math.floor(y / 1.7 + 0.6 * sin(x * 0.4 + seed)) & 3];
  b.rough(new THREE.BoxGeometry(w, h, d, 7, 6, 3), 0.75, seed, c, 0, h / 2 - 0.6, 0);
  b.rough(new THREE.BoxGeometry(w * 0.55, h * 0.4, d * 0.6, 4, 2, 2), 0.5, seed + 5, c, seed % 2 ? 2 : -2.5, h * 1.05, -0.5);
}

export const decor = models;

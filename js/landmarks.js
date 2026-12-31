// Landmark models (design section 6.4). Local space: base centre at the origin, front towards +Z.
import * as THREE from "../vendor/three/three.module.js";
import { mix } from "./geo.js";

const { PI, sin, cos } = Math;
export const MUD = { wall: 0xc79a66, shade: 0xa97c4c, light: 0xddb987, hole: 0x5a3b22, wood: 0x7b4a2a };

const mudTone = (h) => (x, y) => mix(MUD.shade, MUD.light, Math.min(1, Math.max(0, y / h)));

function merlonRow(b, x0, x1, y, z, n, size, color, ry = 0) {
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    b.merlon(size, size * 1.25, 0.35, color, x0 + (x1 - x0) * t, y, z, { ry });
  }
}
function merlonRing(b, r, y, n, size, color) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI * 2;
    b.merlon(size, size * 1.3, 0.35, color, sin(a) * r, y, cos(a) * r, { ry: a });
  }
}

export function palm(b, { h = 5, dates = true } = {}) {
  b.cyl(0.16, 0.24, h, 6, 0x8a6a45, 0, h / 2, 0);
  for (let i = 1; i < 6; i++) b.cyl(0.2, 0.2, 0.08, 6, 0x6e5335, 0, (h * i) / 6, 0);
  for (let i = 0; i < 9; i++) {
    b.frond(2.5, 0.62, i % 2 ? 0x5e8c31 : 0x4d7a2a, 0, h, 0, (i / 9) * PI * 2, { rise: i % 2 ? 1.1 : 0.45, droop: 1.7 });
  }
  b.sph(0.28, 0x6b8f3a, 0, h, 0, { ws: 6, hs: 4 });
  if (dates) for (let i = 0; i < 3; i++) b.sph(0.2, 0xc58a2c, cos(i * 2.1) * 0.35, h - 0.45, sin(i * 2.1) * 0.35, { ws: 5, hs: 4, sy: 1.7 });
}

// --- Buraydah ---------------------------------------------------------------
export function buraydahWaterTower(b) {
  b.cyl(2.6, 2.6, 9.4, 20, 0xd9992e, 0, 4.7, 0);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * PI * 2;
    b.box(0.22, 9.4, 0.22, 0xb87a1f, sin(a) * 2.62, 4.7, cos(a) * 2.62, { ry: a });
  }
  b.cyl(7.0, 2.6, 3.0, 24, 0xc98524, 0, 10.9, 0, { open: true });
  b.sph(10, (x, y) => mix(0xcfc4b2, 0xf6f0e4, Math.min(1, Math.max(0, (y - 11) / 12))), 0, 20, 0, { ws: 32, hs: 20 });
  const band = (from, size, c) => b.add(new THREE.SphereGeometry(10.05, 32, 3, 0, PI * 2, from, size), c, 0, 20, 0);
  band(1.3, 0.19, 0x3a4148);
  band(1.01, 0.21, 0x241f1c);
  b.cyl(0.08, 0.08, 1.5, 5, 0x8a8a8a, 0, 30.6, 0);
  b.cyl(6, 6.4, 0.5, 24, 0xcabfa6, 0, 0.25, 0);
}

export function najr(b) {
  b.cyl(3.4, 3.4, 0.3, 24, 0x6e9a3a, 0, 0.15, 0);
  b.cyl(3.7, 3.7, 0.2, 24, 0xe8e2d2, 0, 0.1, 0);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2;
    b.sph(0.24, i % 2 ? 0xd9536b : 0xf1c84b, sin(a) * 2.8, 0.42, cos(a) * 2.8, { ws: 6, hs: 4 });
  }
  b.at({ y: 0.25 }, () => {
    b.cyl(0.7, 1.15, 0.9, 14, 0x6b4526, 0, 0.45, 0);
    b.cyl(0.75, 0.7, 1.0, 14, 0x7a5230, 0, 1.4, 0);
    b.cyl(1.45, 0.75, 2.9, 16, 0x7a5230, 0, 3.3, 0, { open: true });
    b.cyl(1.0, 1.0, 0.05, 14, 0x2f1c0e, 0, 4.1, 0);
    b.ring(1.5, 0.16, 0x8f6238, 0, 4.75, 0, { ts: 6 });
    for (const y of [2.4, 3.6]) b.ring(y < 3 ? 1.0 : 1.27, 0.07, 0xa87a48, 0, y, 0);
    b.cyl(0.42, 0.26, 4.2, 12, 0x6b4526, -0.55, 5.8, 0, { rz: 0.26 });
    b.sph(0.46, 0x8f6238, -1.09, 7.82, 0, { ws: 10, hs: 6, sy: 0.6 });
  });
}

export function dateCluster(b) {
  b.cyl(2.2, 2.4, 0.4, 18, 0xe8e2d2, 0, 0.2, 0);
  const stem = [[0, 0.4, 0], [-0.25, 2.2, 0], [0, 3.8, 0], [0.7, 4.8, 0], [1.5, 4.7, 0]];
  for (let i = 1; i < stem.length; i++) b.beam(stem[i - 1], stem[i], 0.2 - i * 0.02, 0x8a6a35, 7);
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * PI * 2, x = 1.5 + cos(a) * 0.45, z = sin(a) * 0.45;
    b.beam([1.5, 4.7, 0], [x, 2.3, z], 0.035, 0xb58a3c, 4);
    for (let i = 0; i < 7; i++) {
      const s = i % 2 ? 0.16 : -0.14;
      b.sph(0.21, i % 3 ? 0xc58a2c : 0xe0a83e, x + s * cos(a + 1), 4.0 - i * 0.29, z + s, { ws: 6, hs: 5, sy: 1.3 });
    }
  }
}

// --- Unaizah ----------------------------------------------------------------
export function musawkafGate(b) {
  const trim = 0xe6c594, dark = 0x5a3b22;
  for (const k of [-1, 1]) {
    b.cyl(1.7, 2.1, 10, 18, (x, y) => mix(0xb98d58, 0xd9b27c, y / 10), k * 6.6, 5, 0, { hs: 4 });
    for (let i = 0; i < 5; i++) {
      const y = 1.5 + i * 1.75;
      b.ring(2.08 - y * 0.04, 0.09, 0xb98d58, k * 6.6, y, 0);
    }
    b.cyl(1.95, 1.75, 0.5, 18, trim, k * 6.6, 10.1, 0);
    b.at({ x: k * 6.6 }, () => merlonRing(b, 1.65, 10.3, 8, 0.7, trim));
    b.at({ x: k * 6.6, y: 6, z: 1.92 }, () => {
      b.box(1.1, 1.1, 0.1, 0xffffff, 0, 0, 0);
      b.box(0.9, 0.9, 0.1, 0xa33327, 0, 0, 0.03);
      b.box(0.42, 0.42, 0.1, 0xffffff, 0, 0, 0.05, { rz: PI / 4 });
      b.box(0.24, 0.24, 0.1, 0x3e7c74, 0, 0, 0.07, { rz: PI / 4 });
    });
    b.at({ x: k * 4.5, y: 2.75, z: -1.4 }, () => {
      b.box(0.15, 5.5, 2.0, MUD.wood, 0, 0, 0);
      for (const y of [-2, 0, 2]) b.box(0.2, 0.18, 2.0, 0x4e2f1a, 0, y, 0);
    });
  }
  b.box(9.6, 3.2, 1.2, 0xd2a871, 0, 7.8, 0);
  b.box(9.6, 0.25, 1.3, 0x7b4a2a, 0, 6.3, 0);
  for (const y of [8.3, 8.9]) for (let i = 0; i < 12; i++) {
    const x = -4.4 + i * 0.8;
    b.tri(0.5, 0.42, dark, x, y, 0.62);
    b.tri(0.5, 0.42, dark, x, y, -0.62, { ry: PI });
  }
  b.box(5.2, 0.12, 0.1, trim, 0, 7.9, 0.62);
  merlonRow(b, -4.2, 4.2, 9.4, 0, 9, 0.75, trim);
}

export function unaizahMinaret(b) {
  b.cyl(1.5, 5.0, 26, 18, (x, y) => mix(0x9d7150, 0xc99a76, y / 26), 0, 13, 0, { hs: 6 });
  for (let i = 1; i <= 7; i++) {
    const y = i * 3.35;
    b.ring(5 - (3.5 * y) / 26 + 0.08, 0.22, 0xa37553, 0, y, 0);
  }
  for (let i = 0; i < 6; i++) {
    const y = 3 + i * 3.4, r = 5 - (3.5 * y) / 26;
    b.box(0.5, 1.1, 0.3, 0x5a3b22, sin(i * 0.5 - 0.4) * r, y + 1.4, cos(i * 0.5 - 0.4) * r, { ry: i * 0.5 - 0.4 });
  }
  merlonRing(b, 1.35, 25.9, 6, 0.9, 0xc99a76);
}

export function bassamHouse(b) {
  const plaster = 0xf7f3ea, red = 0x8e2f24, red2 = 0x7d2a22, dark = 0x3b2a20;
  b.box(16, 6, 9, 0xbc8a5a, -9, 3, 0);
  b.box(18, 10, 10, 0xb5814f, 8, 5, -1);
  b.box(16.1, 0.3, 9.1, 0x9b6c40, -9, 0.15, 0);
  b.box(18.1, 0.3, 10.1, 0x94663b, 8, 0.15, -1);
  // Hanging white triangles with a plaster line above.
  b.box(16, 0.35, 0.2, plaster, -9, 5.6, 4.6);
  for (let i = 0; i < 20; i++) b.tri(0.72, 0.7, plaster, -16.6 + i * 0.8, 5.45, 4.58, { down: true });
  b.box(18, 0.3, 0.2, plaster, 8, 9.55, 4.1);
  for (const x of [-0.6, 16.6]) for (const z of [-5.6, 3.6]) b.merlon(1.1, 1.3, 1.1, plaster, x, 10, z);
  merlonRow(b, 1.6, 14.4, 10, 3.8, 9, 0.55, 0xc79a66);

  const frame = (x, y, z, w, h, W, H, inner) => {
    b.box(W, H, 0.16, plaster, x, y, z);
    b.box(w, h, 0.12, inner, x, y, z + 0.08);
  };
  frame(-7.5, 1.95, 4.6, 1.6, 3.4, 2.4, 3.9, red);
  b.tri(2.4, 0.8, plaster, -7.5, 3.9, 4.68);
  for (const x of [-7.9, -7.1]) for (const y of [0.9, 2.0, 3.0]) b.box(0.5, 0.75, 0.06, 0xb5483a, x, y, 4.76);
  for (const x of [-14.6, -11.2, -3.6]) {
    frame(x, 3, 4.6, 1.2, 1.2, 1.8, 1.8, red2);
    b.box(0.06, 1.2, 0.06, plaster, x, 3, 4.76);
    for (const k of [-0.3, 0.3]) for (const y of [2.75, 3.25]) b.box(0.4, 0.36, 0.05, 0xa8453a, x + k, y, 4.76);
  }
  for (let i = 0; i < 6; i++) frame(1 + i * 2.8, 7.2, 4.08, 0.65, 0.95, 1.1, 1.4, dark);
  for (const x of [7.6, 11, 14.4]) frame(x, 3, 4.08, 1.1, 1.3, 1.7, 1.9, red2);
  frame(2.5, 1.8, 4.1, 1.7, 3.0, 2.4, 3.6, 0xc08a4a);
  for (const y of [0.9, 1.8, 2.7]) b.box(1.7, 0.12, 0.06, 0x7b4a2a, 2.5, y, 4.26);
}

// --- Ar Rass ----------------------------------------------------------------
// --- Al Bukayriyah: the cabin is drawn from photographs, the wall and gate are our own design --------
// Mud wall block, wider at the bottom. Front towards +Z.
function battered(b, w, h, d, x, z, slope = 0.92) {
  const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * slope, h / 2, p.getZ(i) * slope);
  g.computeVertexNormals();
  b.add(g, (px, y) => mix(MUD.shade, MUD.wall, Math.min(1, 0.25 + y / h)), x, h / 2, z);
}
// Three small openings in a white pointed frame, as in the photos.
function triplet(b, x, y, z) {
  b.tri(1.15, 1.3, 0xf4efe4, x, y, z);
  for (const [dx, dy] of [[0, 0.62], [-0.24, 0.16], [0.24, 0.16]]) b.tri(0.3, 0.34, MUD.hole, x + dx, y + dy, z + 0.02);
}
export function suwailemCabin(b) {
  const white = 0xf4efe4;
  // Front block with stepped white battlements.
  battered(b, 11, 6.6, 9, -5.2, 0.5);
  b.box(10.3, 0.35, 0.4, white, -5.2, 6.55, 4.6);
  merlonRow(b, -9.9, -0.5, 6.7, 4.6, 10, 0.85, white);
  for (const x of [-10.2, -0.2]) for (let i = 0; i < 7; i++) b.merlon(0.85, 1.05, 0.35, white, x, 6.7, 3.9 - i * 1.15, { ry: PI / 2 });
  for (const x of [-8.6, -6.9, -5.2, -3.5]) triplet(b, x, 4.5, 4.93);
  // Higher block: plain white edge, raised only at the corners, and a row of round vents.
  battered(b, 11.5, 10, 8, 5.6, -1.5, 0.9);
  b.box(10.5, 0.4, 0.45, white, 5.6, 9.95, 1.95);
  for (const x of [0.55, 10.65]) { b.box(0.45, 0.4, 7, white, x, 9.95, -1.5); b.merlon(1.3, 1.7, 0.5, white, x, 10, 1.85); }
  for (let i = 0; i < 6; i++) b.cyl(0.16, 0.16, 0.12, 8, white, 1.8 + i * 1.5, 7.4, 2.22, { rx: PI / 2 });
  for (const x of [3.4, 7.8]) { b.box(1.15, 1.35, 0.14, white, x, 5.7, 2.32); b.box(0.75, 0.95, 0.16, MUD.hole, x, 5.7, 2.34); }
  // Door between the two blocks, stone footing and roof spout.
  b.box(1.9, 2.9, 0.2, 0x4e2f1a, 3.0, 1.45, 2.5);
  b.box(1.6, 2.6, 0.22, MUD.wood, 3.0, 1.35, 2.52);
  b.box(11.6, 0.6, 0.5, 0xb59a6e, -5.2, 0.3, 5.0);
  b.box(12, 0.6, 0.5, 0xb59a6e, 5.6, 0.3, 2.55);
  b.box(0.22, 0.18, 1.3, 0x4e2f1a, 9.6, 8.9, 2.6);
  // Low guest wing with white columns.
  b.box(9, 2.9, 4, MUD.wall, -15.6, 1.45, -4);
  b.box(9.4, 0.9, 2, MUD.light, -15.6, 3.3, -1.2);
  for (let i = 0; i < 5; i++) b.cyl(0.24, 0.28, 2.9, 8, white, -19.6 + i * 2, 1.45, -0.4);
  merlonRow(b, -19.8, -11.4, 3.75, -0.3, 9, 0.75, white);
  // Palms behind the house.
  for (let i = 0; i < 10; i++) b.at({ x: -25 + i * 4.8 + (i > 4 ? 6 : 0), z: -13 - (i * 5) % 6, ry: i, s: 1.35 }, () => palm(b, { h: 6.4 + (i * 3) % 4 * 0.6, dates: false }));
}
// One 7 m piece of the old town wall. Front towards +Z. Shape is our own: no close photo of the original wall was found.
export function townWall(b) {
  b.box(7, 3.4, 1.1, (x, y) => mix(MUD.shade, MUD.wall, Math.min(1, 0.3 + y / 3.4)), 0, 1.7, 0);
  b.box(7.02, 0.5, 1.3, 0xb59a6e, 0, 0.25, 0);
  merlonRow(b, -3.05, 3.05, 3.4, 0.3, 7, 0.75, MUD.light);
}
// Gate that spans the road like finishArch: 9.6 m clear width, 5.2 m clear height, no towers.
export function wallGate(b) {
  const tone = (x, y) => mix(MUD.shade, MUD.light, Math.min(1, y / 7));
  for (const k of [-1, 1]) {
    b.box(2.6, 6.6, 2.2, tone, k * 6.1, 3.3, 0);
    b.box(0.16, 4.8, 2.3, MUD.wood, k * 4.7, 2.4, 1.3, { ry: k * 0.25 });
    for (let i = 0; i < 3; i++) b.tri(0.5, 0.55, MUD.hole, k * 6.1 - 0.65 + i * 0.65, 4.6, 1.12);
  }
  b.box(9.8, 1.3, 1.8, tone, 0, 5.95, 0);
  for (let i = 0; i < 8; i++) b.cyl(0.13, 0.13, 2.3, 6, 0x7a5230, -4 + i * 1.14, 5.38, 0, { rx: PI / 2 });
  merlonRow(b, -7, 7, 6.6, 0.7, 15, 0.75, 0xf4efe4);
}

export function shananahTower(b) {
  const r = (y) => 4.2 - (2.2 * y) / 31;
  b.cyl(2.0, 4.2, 31, 20, (x, y) => mix(0x9a6a42, 0xbc8656, (Math.floor(y / 3.1) % 2) * 0.35 + y / 60), 0, 15.5, 0, { hs: 10 });
  for (let i = 1; i <= 9; i++) b.ring(r(i * 3.1), 0.17, 0x96643b, 0, i * 3.1, 0, { rs: 20 });
  for (let i = 0; i < 10; i++) {
    const a = (i * 40 * PI) / 180 - 0.35, y = 1.55 + i * 3.1;
    for (const k of [0, PI / 2 + 0.3, PI + 0.2]) b.box(0.5, 0.8, 0.24, 0x3b2a20, sin(a + k) * r(y), y, cos(a + k) * r(y), { ry: a + k });
  }
  b.cyl(2.6, 2.0, 1.4, 20, 0xbc8656, 0, 31.7, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2;
    b.box(0.7, 1.4, 0.5, 0xbc8656, sin(a) * 2.3, 33.1, cos(a) * 2.3, { ry: a });
  }
  b.cyl(9, 9, 1.4, 28, 0xa58a6c, 0, 0.7, 0, { open: true });
  b.cyl(9.15, 9.15, 0.2, 28, 0xbda283, 0, 1.4, 0);
  b.box(1.4, 2.0, 0.4, 0x5a3b22, 0, 1.0, 4.15);
}

// --- Riyadh -----------------------------------------------------------------
export function faisaliah(b) {
  const steel = 0xdde3e8;
  for (const [x, z] of [[-10, -10], [10, -10], [10, 10], [-10, 10]]) {
    b.beam([x, 0, z], [x * 0.03, 75, z * 0.03], 0.55, steel, 6, 0.4);
  }
  b.add(new THREE.CylinderGeometry(4.5, 13.4, 50, 4, 1), (x, y) => mix(0x3f5262, 0x647c90, y / 50), 0, 25, 0, { ry: PI / 4, flat: true });
  const half = (y) => (13.4 - (8.9 * y) / 50) * 0.7071;
  for (let i = 1; i <= 16; i++) {
    const y = i * 3, w = half(y) * 2 + 0.12;
    b.box(w, 0.28, w, i % 4 === 0 ? 0xffe9b0 : 0xa9b8c4, 0, y, 0);
  }
  for (let f = 0; f < 4; f++) b.at({ ry: (f * PI) / 2 }, () => {
    for (const y of [16, 32, 48]) {
      const w0 = half(y - 7) + 0.1, w1 = half(y) + 0.12;
      b.beam([-w0, y - 7, w0 + 0.1], [0, y, w1 + 0.1], 0.3, steel, 4);
      b.beam([w0, y - 7, w0 + 0.1], [0, y, w1 + 0.1], 0.3, steel, 4);
      b.beam([-w1, y, w1], [w1, y, w1], 0.35, steel, 4);
    }
  });
  b.add(new THREE.IcosahedronGeometry(3.6, 2), (x, y, z) => ((Math.floor((x + z) * 1.2) + Math.floor(y * 1.2)) % 2 ? 0xe0a526 : 0xf3c65a), 0, 56, 0, { flat: true });
  b.cyl(0.3, 0.75, 8, 6, 0xf1f3f5, 0, 72, 0);
  b.box(30, 3, 26, 0x596b7a, 0, 1.5, 0);
}

export function masmak(b) {
  const w = 0xd0a06a, light = 0xe0b783, dark = 0x5a3b22;
  b.box(22, 6.5, 16, mudTone(8), 0, 3.25, 0);
  merlonRow(b, -8, 8, 6.5, 7.8, 13, 0.8, light);
  merlonRow(b, -8, 8, 6.5, -7.8, 13, 0.8, light);
  for (const k of [-1, 1]) for (let i = 0; i < 9; i++) b.merlon(0.8, 1.0, 0.35, light, k * 10.8, 6.5, -5 + i * 1.25, { ry: PI / 2 });
  for (const x of [-11, 11]) for (const z of [-8, 8]) b.at({ x, z }, () => {
    b.cyl(2.4, 3.0, 11, 18, (px, y) => mix(MUD.shade, light, y / 11), 0, 5.5, 0, { hs: 3 });
    b.cyl(2.55, 2.45, 0.4, 18, light, 0, 10.8, 0);
    merlonRing(b, 2.2, 11, 11, 0.8, light);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * PI * 2;
      b.tri(0.5, 0.6, dark, sin(a) * 2.6, 9, cos(a) * 2.6, { ry: a, rx: 0 });
    }
  });
  b.at({ z: 8.05 }, () => {
    b.box(3.6, 4.4, 0.16, light, 0, 2.2, 0);
    b.box(2.8, 3.6, 0.2, MUD.wood, 0, 1.8, 0.06);
    for (let i = 0; i < 4; i++) b.box(2.8, 0.14, 0.06, 0x4e2f1a, 0, 0.5 + i * 0.95, 0.18);
    b.box(0.8, 1.0, 0.25, 0x3b2a20, 0, 0.75, 0.1);
    for (const x of [-7, -4.4, 4.4, 7]) b.tri(0.5, 0.6, dark, x, 4.6, 0.02);
  });
  b.box(22, 0.25, 0.1, w, 0, 5.9, 8.05);
}

export function kingdomCentre(b) {
  const H = 60, Z = 2.5;
  const glass = (y) => mix(0x5f7a92, 0xb9cbd8, y / H);
  const outer = (y) => (y < 30 ? 8 + y / 30 : 9 - (y - 30) / 30);
  const inner = (y) => (y <= 41 ? 0 : 6.6 * Math.sqrt((y - 41) / 19));
  const band = (y0, y1, c, grow = 0) => {
    const o0 = outer(y0) + grow, o1 = outer(y1) + grow, i0 = inner(y0) + 0.02, i1 = inner(y1) + 0.02, z = Z + grow;
    for (const k of [1, -1]) {
      const P = (x, y) => (k > 0 ? [x, y, z] : [-x, y, -z]);
      b.face(P(-o0, y0), P(-i0, y0), P(-i1, y1), P(-o1, y1), c);
      b.face(P(i0, y0), P(o0, y0), P(o1, y1), P(i1, y1), c);
    }
    b.face([o0, y0, z], [o0, y0, -z], [o1, y1, -z], [o1, y1, z], mix(c, 0x24384a, 0.25));
    b.face([-o0, y0, -z], [-o0, y0, z], [-o1, y1, z], [-o1, y1, -z], mix(c, 0x24384a, 0.25));
  };
  for (let y = 0; y < H; y += 2) {
    band(y, y + 2, glass(y + 1));
    if (y >= 4) band(y + 0.8, y + 1.15, (y / 2) % 3 === 0 ? 0xffe9b0 : mix(glass(y), 0x34485a, 0.45), 0.03);
  }
  for (const x of [-6, -3, 3, 6]) b.box(0.12, 37, 0.1, 0x8fa6b8, x, 22.5, Z + 0.06);
  // Lit rim of the opening, and the inner walls.
  const n = 14;
  for (const k of [-1, 1]) for (let i = 0; i < n; i++) {
    const p = (t) => { const x = 6.6 * t; return [k * x, 41 + 19 * t * t]; };
    const [x0, y0] = p(i / n), [x1, y1] = p((i + 1) / n);
    b.beam([x0, y0, Z + 0.1], [x1, y1, Z + 0.1], 0.26, 0xf3efff, 4);
    b.beam([x0, y0, -Z], [x1, y1, -Z], 0.2, 0xf3efff, 4);
    b.face([x0, y0, Z], [x1, y1, Z], [x1, y1, -Z], [x0, y0, -Z], 0x9db1c2);
  }
  b.box(13.4, 1.2, 2.2, 0xe9eef2, 0, 58.6, 0);
  b.box(13.4, 0.25, 2.3, 0xffe9b0, 0, 58.4, 0);
  b.box(30, 4, 12, 0x8fa1af, 0, 2, 0);
  for (let i = 0; i < 12; i++) b.box(1.6, 1.8, 0.1, 0xffe9b0, -13.2 + i * 2.4, 2, 6.03);
  b.box(4, 3, 0.2, 0x2f4858, 0, 1.5, 6.08);
}

// --- Jeddah -----------------------------------------------------------------
export function rawashin(b, x, y, z, color, w = 1.8, h = 2.2, d = 0.9) {
  const line = mix(color, 0xffffff, 0.28), dark = mix(color, 0x000000, 0.45);
  b.box(w, h, d, color, x, y, z);
  b.box(w + 0.2, 0.14, d + 0.2, line, x, y + h / 2, z);
  b.box(w + 0.12, 0.12, d + 0.12, line, x, y - h / 2, z);
  for (const k of [-0.25, 0.25]) b.box(w * 0.4, h * 0.42, 0.04, dark, x + k * w, y + h * 0.12, z + d / 2 + 0.01);
  for (let i = 0; i < 5; i++) b.box(w * 0.92, 0.05, 0.05, line, x, y - h * 0.38 + i * h * 0.17, z + d / 2 + 0.03);
}

export function nassifHouse(b) {
  const wall = 0xf1e9da, brown = 0x5b3a26;
  b.box(13, 16, 12, wall, 0, 8, 0);
  b.box(8, 2.6, 8, 0xe7dcc6, -1.5, 17.3, -1.5);
  b.box(4, 1.8, 5, 0xf1e9da, 1.5, 19.5, -2.5);
  for (const y of [4.2, 8.2, 12.2]) b.box(13.2, 0.22, 12.2, 0xd9c9aa, 0, y, 0);
  for (let i = 0; i < 12; i++) b.box(0.6, 0.7, 0.3, wall, -6.1 + i * 1.11, 16.35, 5.85);
  for (let i = 0; i < 11; i++) b.box(0.3, 0.7, 0.6, wall, -6.35, 16.35, -5.5 + i * 1.11);
  const side = (fn) => { b.at({ z: 6 }, fn); b.at({ x: -6.5, ry: -PI / 2 }, fn); };
  side(() => {
    for (const x of [-4.4, 0, 4.4]) for (let f = 0; f < 3; f++) rawashin(b, x, 6.2 + f * 4, 0.4, brown, 2.1, 3.7, 0.9);
    for (const x of [-2.2, 2.2]) for (let f = 0; f < 4; f++) {
      const y = 2 + f * 4;
      b.box(1.0, 1.5, 0.1, brown, x, y, 0.02);
      b.cyl(0.5, 0.5, 0.1, 12, brown, x, y + 0.75, 0.02, { rx: PI / 2 });
      b.cyl(0.2, 0.2, 0.12, 10, 0x7fa9a4, x, y + 1.6, 0.02, { rx: PI / 2 });
    }
    b.box(2.2, 3, 0.14, brown, 0, 1.5, 0.03);
    b.cyl(1.1, 1.1, 0.14, 14, 0x7b4a2a, 0, 3, 0.03, { rx: PI / 2 });
  });
}

export function neemTree(b) {
  b.cyl(0.4, 0.6, 4, 8, 0x6b4a2f, 0, 2, 0);
  [[0, 5.6, 0, 2.1], [-1.5, 5.0, 0.5, 1.5], [1.5, 5.1, -0.3, 1.6], [0.3, 5.0, 1.4, 1.5], [-0.2, 6.9, -0.4, 1.4]]
    .forEach(([x, y, z, r], i) => b.rough(new THREE.IcosahedronGeometry(r, 1), 0.14, i, i % 2 ? 0x5d8c3c : 0x4f7a32, x, y, z));
}

export function corniche(b) {
  b.add(new THREE.CylinderGeometry(12, 12, 0.4, 32, 1, false, -PI / 2, PI), 0xe2d5bd, 0, -0.2, 0, { ry: PI });
  for (let i = 0; i <= 20; i++) {
    const a = (i / 20) * PI, x = cos(a) * 11.6, z = -sin(a) * 11.6;
    b.cyl(0.07, 0.07, 1.0, 5, 0xffffff, x, 0.5, z);
    if (i < 20) {
      const c = ((i + 1) / 20) * PI;
      for (const y of [0.55, 1.0]) b.beam([x, y, z], [cos(c) * 11.6, y, -sin(c) * 11.6], 0.045, 0xffffff, 4);
    }
  }
}

// --- AlUla ------------------------------------------------------------------
const ELEPHANT = [[0, 0], [0.6, 5], [0.8, 9], [2.5, 13], [6, 16.5], [10.5, 18.3], [15, 18], [21, 15.5], [25, 12.5], [25.6, 8], [26, 0],
  [7.6, 0], [7.8, 5], [7.9, 9.5], [6.6, 12.6], [5.0, 11.5], [4.3, 8], [3.9, 4], [4.2, 0]];

// x positions where the outline crosses height y, sorted: pairs are solid rock.
function crossings(points, y) {
  const xs = [];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    if ((p[1] <= y) !== (q[1] <= y)) xs.push(p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
  });
  return xs.sort((a, b) => a - b);
}

export function elephantRock(b) {
  const D = 4.5, step = 0.5;
  // Horizontal layers: exact outline, coloured strata, and slightly different depth per layer.
  for (let y = 0; y < 18.3; y += step) {
    const lo = crossings(ELEPHANT, y + 0.001), hi = crossings(ELEPHANT, Math.min(18.29, y + step - 0.001));
    const mid = crossings(ELEPHANT, y + step / 2);
    const pick = (list) => (list.length === mid.length ? list : mid);
    const L = pick(lo), H = pick(hi), k = Math.floor(y / 2);
    const c = y % 2 < 0.5 ? 0x9c5229 : mix(0xb8693a, k % 2 ? 0xd08650 : 0xa95c31, 0.35);
    const z = D - (y % 2 < 0.5 ? 0.3 : 0) - (y / 18.3) ** 3 * 1.6;
    for (let i = 0; i + 1 < mid.length; i += 2) {
      const a = [L[i], L[i + 1]], d = [H[i], H[i + 1]], y1 = y + step;
      b.face([a[0], y, z], [a[1], y, z], [d[1], y1, z], [d[0], y1, z], c);
      b.face([a[1], y, -z], [a[0], y, -z], [d[0], y1, -z], [d[1], y1, -z], c);
      b.face([a[0], y, -z], [a[0], y, z], [d[0], y1, z], [d[0], y1, -z], mix(c, 0x5b2c14, 0.25));
      b.face([a[1], y, z], [a[1], y, -z], [d[1], y1, -z], [d[1], y1, z], mix(c, 0x5b2c14, 0.35));
      b.face([d[0], y1, z], [d[1], y1, z], [d[1], y1, -z], [d[0], y1, -z], mix(c, 0xffffff, 0.12));
    }
  }
  b.sph(1, 0xe3be8e, 13, 0, 0, { ws: 24, hs: 6, sx: 17, sy: 0.5, sz: 9 });
  b.box(3.6, 1.0, 7, 0x9c5229, 6.0, 11.9, 0);
}

export function qasrAlFarid(b) {
  b.add(new THREE.SphereGeometry(11, 18, 14), (x, y) => (y < 9 ? (Math.floor(y * 1.5) % 2 ? 0xa86f3c : 0xba7d47) : mix(0xc98b52, 0xdca36c, (y - 9) / 14)), 0, 9.5, -3, { sx: 0.9, sy: 1.15, sz: 0.7, flat: true });
  b.at({ z: 4.4 }, () => {
    b.box(12, 17, 1.6, 0xd79b62, 0, 11.5, -0.6);
    for (const x of [-5.1, -1.8, 1.8, 5.1]) {
      b.box(1.0, 11, 0.5, 0xe5b07a, x, 9.2, 0.35);
      b.box(1.5, 0.6, 0.7, 0xefc08c, x, 14.8, 0.35);
    }
    b.box(12.4, 0.7, 0.9, 0xefc08c, 0, 15.6, 0.3);
    b.box(12.4, 0.5, 0.8, 0xc98b52, 0, 17.2, 0.3);
    for (const k of [-1, 1]) for (let i = 0; i < 5; i++) b.box(1.05, 0.62 * (i + 1), 0.8, 0xefc08c, k * (0.75 + i * 1.12), 17.5 + 0.31 * (i + 1), 0.2);
    b.box(2.2, 3.6, 0.2, 0x3b2314, 0, 6.6, 0.3);
    b.tri(3.2, 1.2, 0xefc08c, 0, 8.5, 0.35);
    b.rough(new THREE.BoxGeometry(13, 5, 2, 7, 4, 1), 0.35, 2, 0xb27643, 0, 2.6, -0.2);
  });
}

export function marayaCliff(b) {
  const c = (x, y) => (Math.floor(y / 2.2 + Math.sin(x * 0.2)) % 2 ? 0x8e3f26 : 0xa85032);
  b.rough(new THREE.BoxGeometry(50, 24, 12, 16, 8, 3), 1.1, 3, c, -4, 11, -24);
  b.rough(new THREE.BoxGeometry(34, 17, 12, 11, 6, 3), 1.0, 8, c, 36, 8, -26);
  b.rough(new THREE.BoxGeometry(30, 19, 12, 10, 6, 3), 1.0, 5, c, -40, 9, -28);
  // The parts of the building that are not mirror.
  b.box(38.4, 0.3, 22.4, 0xd8b48c, 0, 0.1, 0);
  for (const x of [-13, -8.4]) b.box(3.2, 3.4, 0.14, 0x2a2422, x, 1.9, 11.05);
  b.box(6.2, 4.6, 0.14, 0x2a2422, 11.5, 2.4, 11.05);
  b.box(5.4, 3.9, 0.16, 0x6b5548, 11.5, 2.1, 11.08);
  b.box(2.2, 3.0, 0.18, 0xffe2ae, 11.5, 1.6, 11.1);
}

// --- Najran -------------------------------------------------------------------
// Tall mud building: walls that lean inwards, visible mud courses, a white edge on top and white window frames.
// face(y): depth of the front at height y.
const NAJRAN = { white: 0xf7f2e6, course: 0x9a7046, wood: 0x2f6f63 };
export function mudBlock(b, w, h, d, x, z, { floors = 3, windows = 2, slope = 0.88, course = 0.95, y = 0, horns = true, from = 0 } = {}) {
  const at = (v) => 1 - (1 - slope) * v / h;
  b.at({ x, y, z }, () => {
    battered(b, w, h, d, 0, 0, slope);
    for (let v = course; v < h - 0.5; v += course) b.box(w * at(v) + 0.07, 0.09, d * at(v) + 0.07, NAJRAN.course, 0, v, 0);
    b.box(w * slope + 0.22, 0.5, d * slope + 0.22, NAJRAN.white, 0, h, 0);
    if (horns) for (const k of [-1, 1]) for (const n of [-1, 1]) b.merlon(0.9, 1.1, 0.5, NAJRAN.white, k * (w * slope / 2 - 0.4), h + 0.2, n * (d * slope / 2 - 0.2));
    const step = h / floors;
    for (let f = from; f < floors; f++) for (let i = 0; i < windows; i++) {
      const v = (f + 0.55) * step, px = (i - (windows - 1) / 2) * (w * slope / windows), front = d / 2 * at(v);
      b.box(1.0, 1.25, 0.16, NAJRAN.white, px, v, front + 0.03);
      b.box(0.62, 0.85, 0.18, f % 2 ? MUD.hole : NAJRAN.wood, px, v, front + 0.05);
    }
  });
}

// Low walls of large squared stones, and one standing doorway.
export function ukhdudStone(b, w, h, d, x, y, z, i, o) { b.box(w, h, d, [0x9c8f7c, 0xb0a28c, 0x8a7e6d, 0xa3947d][i % 4], x, y, z, o); }
export function ukhdudRuins(b) {
  let i = 0;
  const wall = (x0, z0, ry, heights) => b.at({ x: x0, z: z0, ry }, () => heights.forEach((n, k) => {
    for (let r = 0; r < n; r++) ukhdudStone(b, 1.44, 0.78, 1.1, k * 1.5 + (r % 2 ? 0.2 : 0), 0.39 + r * 0.8, 0, i++, { ry: ((i * 7) % 5 - 2) * 0.02 });
  }));
  wall(-7, 5, 0, [3, 4, 4, 3, 1]);
  wall(2.6, 5, 0, [2, 3, 4, 3]);
  wall(-7, 5, PI / 2, [4, 5, 5, 4, 3, 2, 2]);
  wall(7, 5, PI / 2, [4, 3, 3, 2, 1]);
  wall(-6, -4, 0, [2, 4, 5, 5, 4, 5, 3, 2]);
  for (const x of [-1.4, 1.4]) ukhdudStone(b, 0.95, 3.6, 0.95, x, 1.8, 0.5, 1);
  ukhdudStone(b, 4.2, 0.8, 1.1, 0, 4.0, 0.5, 3);
  [[-3.5, 1.5, 0.4], [3.8, 2, 1.1], [4.6, -1.4, 0.2], [-3.2, -1.5, 0.8], [0.4, 7, 0.5], [6, 7.4, 0.9]].forEach(([x, z, ry], k) => ukhdudStone(b, 1.3, 0.75, 1.0, x, 0.36, z, k, { ry }));
  b.box(17, 0.08, 14, 0xb79c6c, 0, 0.02, 0.5);
}

// Al-An Palace: four storeys of mud on a hill, inside a wall with watch towers (facts from docs/06, the drawing is ours).
export function qasrAlAn(b) {
  const top = 5;
  b.rough(new THREE.CylinderGeometry(9.5, 13.5, top + 0.6, 18, 3), 0.35, 4, (x, y) => (y > top - 0.6 ? 0xb99a6a : Math.floor(y * 1.3) % 2 ? 0x8a6a48 : 0x9b7853), 0, top / 2 - 0.3, 0, { keepY: true });
  mudBlock(b, 8.4, 13, 7.4, 0.6, -1.2, { y: top, floors: 4, windows: 3 });
  mudBlock(b, 4.4, 9.6, 5, -4.2, -1.6, { y: top, floors: 3, windows: 1, from: 1 });
  b.box(1.5, 2.4, 0.3, MUD.wood, 0.6, top + 1.2, 2.45);
  b.box(2.0, 0.3, 0.4, NAJRAN.white, 0.6, top + 2.55, 2.45);
  const R = 8.6, towers = 6;
  for (let i = 0; i < towers; i++) {
    const a = (i + 0.5) / towers * PI * 2, c = (i + 1.5) / towers * PI * 2, x = sin(a) * R, z = cos(a) * R;
    b.cyl(1.05, 1.35, 4.2, 12, mudTone(8), x, top + 2.1, z, { hs: 2 });
    b.cyl(1.17, 1.1, 0.45, 12, NAJRAN.white, x, top + 4.3, z);
    for (const y of [1.0, 2.0]) b.ring(1.34 - y * 0.065, 0.05, NAJRAN.course, x, top + y, z, { rs: 12, ts: 4 });
    b.box(0.35, 0.7, 0.2, MUD.hole, x + sin(a) * 1.05, top + 3.2, z + cos(a) * 1.05, { ry: a });
    // The front stays lower, so that the four storeys show.
    const mx = (x + sin(c) * R) / 2, mz = (z + cos(c) * R) / 2, len = 2 * R * sin(PI / towers), ry = (a + c) / 2, h = mz > 0 ? 1.1 : 2.4;
    b.box(len, h, 0.5, MUD.wall, mx, top + h / 2, mz, { ry });
    b.box(len, 0.22, 0.6, NAJRAN.white, mx, top + h, mz, { ry });
  }
}

// The finish: a school in the mud style of Najran, with a yard, a gate and a plain green flag. No real school.
export const SCHOOL_SIGN = { w: 9, h: 3, y: 9.3, z: 4.12, name: "مدرسة نجران" };
export function najranSchool(b) {
  const { white } = NAJRAN;
  for (const k of [-1, 1]) mudBlock(b, 10.5, 7.6, 7, k * 10.4, -0.6, { floors: 2, windows: 4 });
  mudBlock(b, 11.5, 12, 8, 0, 0, { floors: 3, windows: 0 });
  for (const x of [-4.2, 4.2]) for (const y of [2.6, 5.6]) { b.box(1.3, 1.6, 0.2, white, x, y, 4 - y * 0.04 + 0.03); b.box(0.85, 1.15, 0.22, NAJRAN.wood, x, y, 4 - y * 0.04 + 0.05); }
  // Door, steps and the frame of the name board.
  b.box(3.6, 4.4, 0.24, white, 0, 2.2, 3.98);
  b.cyl(1.8, 1.8, 0.24, 18, white, 0, 4.4, 3.98, { rx: PI / 2 });
  b.box(2.7, 3.9, 0.28, NAJRAN.wood, 0, 1.95, 4.0);
  b.box(0.12, 3.9, 0.3, white, 0, 1.95, 4.02);
  for (const x of [-0.7, 0.7]) for (const y of [1.0, 2.2, 3.3]) b.box(0.9, 0.7, 0.3, 0x3f8f80, x, y, 4.02);
  b.box(5, 0.24, 1.6, 0xd9c9a4, 0, 0.12, 4.8);
  b.box(9.5, 3.5, 0.3, 0x6e4a2b, 0, SCHOOL_SIGN.y, SCHOOL_SIGN.z - 0.2);
  // Yard with a low wall, gate posts, the flag and two trees.
  b.box(33, 0.1, 13, 0xdcc89a, 0, 0.03, 9.5);
  for (const k of [-1, 1]) {
    b.box(11, 1.3, 0.5, MUD.wall, k * 10.6, 0.65, 15);
    b.box(11, 0.24, 0.6, white, k * 10.6, 1.4, 15);
    b.box(1.2, 3.6, 1.2, MUD.light, k * 4.6, 1.8, 15);
    b.box(1.45, 0.4, 1.45, white, k * 4.6, 3.7, 15);
    b.merlon(1.1, 1.0, 1.1, white, k * 4.6, 3.9, 15);
    b.box(0.5, 1.3, 12, MUD.wall, k * 16, 0.65, 9.2);
    b.at({ x: k * 13, z: 9 }, () => palm(b, { h: 5.4 }));
  }
  b.cyl(0.09, 0.13, 13, 8, 0xe8ecef, 7.6, 6.5, 10);
  b.sph(0.2, 0xe3b23c, 7.6, 13.1, 10, { ws: 8, hs: 6 });
  const wave = (t) => sin(t * 5) * 0.28;
  for (let i = 0; i < 6; i++) { const u = i / 6, v = (i + 1) / 6, x = (t) => 7.7 + t * 3.6; b.face([x(u), 10.5, 10 + wave(u)], [x(v), 10.5, 10 + wave(v)], [x(v), 12.8, 10 + wave(v)], [x(u), 12.8, 10 + wave(u)], 0x1f8a4c); }
}

// Brown rock mountains on both sides of the valley.
export function najranMountains(b) {
  const c = (x, y) => mix(0x7a5a41, 0xb08a63, Math.min(1, Math.max(0, y / 46 + 0.12 * sin(x * 0.35 + y))));
  [[-205, 50, 62], [-158, 38, 46], [-118, 46, 50], [-78, 31, 36], [-46, 19, 26], [44, 18, 26], [74, 33, 38], [116, 42, 46], [160, 52, 56], [208, 44, 60]]
    .forEach(([x, h, r], i) => b.rough(new THREE.ConeGeometry(r, h, 9, 5), 3.2, i, c, x, h / 2 - 3, (i % 3) * -14));
}

// --- finish arch ------------------------------------------------------------
export function finishArch(b) {
  for (const k of [-1, 1]) {
    b.cyl(0.22, 0.3, 6.4, 8, 0x8a6a45, k * 4.6, 3.2, 0);
    b.sph(0.45, 0xe3a32b, k * 4.6, 6.6, 0, { ws: 8, hs: 6 });
    for (let i = 0; i < 6; i++) b.frond(1.9, 0.5, i % 2 ? 0x5e8c31 : 0x74a33e, k * 4.6, 6.4, 0, (i / 6) * PI * 2, { rise: 1.0, droop: 1.8 });
  }
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    pts.push([-4.6 + 9.2 * t, 6.3 + sin(PI * t) * 1.5, 0]);
  }
  const flags = [0xd9402f, 0xf1c84b, 0x3e7c74, 0xf7f3ea, 0x3fa7e0];
  for (let i = 0; i < 12; i++) {
    b.beam(pts[i], pts[i + 1], 0.13, 0x6b8f3a, 6);
    const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
    b.tri(0.62, 0.72, flags[i % 5], m[0], m[1] - 0.1, 0.06, { down: true });
    b.frond(0.9, 0.3, 0x5e8c31, m[0], m[1], 0, i % 2 ? 0.6 : -0.6, { rise: 1.6, droop: 0.8, n: 2 });
  }
}

export const finishModels = { buraydahWaterTower, bassamHouse, suwailemCabin, shananahTower, kingdomCentre, maraya: marayaCliff, najranSchool };

// Models of everything that can hurt, everything that can be collected, and the ground marks.
// Local space: centre of the lane at x = 0, ground at y = 0, the player looks from +Z.
import * as THREE from "../vendor/three/three.module.js";
import { Builder } from "./geo.js";
import { MUD, ukhdudStone } from "./landmarks.js";

const { PI } = Math;

function crate(b, w, h, d, x, y, z, wood = 0xa9743a, fill = 0x7a3e12, dates = 4) {
  const t = 0.05;
  b.box(w, h, t, wood, x, y + h / 2, z + d / 2 - t / 2);
  b.box(w, h, t, wood, x, y + h / 2, z - d / 2 + t / 2);
  b.box(t, h, d, 0x8a5a2b, x - w / 2 + t / 2, y + h / 2, z);
  b.box(t, h, d, 0x8a5a2b, x + w / 2 - t / 2, y + h / 2, z);
  b.box(w, 0.03, 0.02, 0x6e4a2b, x, y + h * 0.5, z + d / 2 + 0.01);
  if (fill === null) { b.box(w - 0.02, t, d - 0.02, wood, x, y + h - t / 2, z); return; }
  b.box(w - 0.08, h * 0.8, d - 0.08, fill, x, y + h * 0.44, z);
  for (let i = 0; i < dates; i++) {
    b.sph(0.1, i % 2 ? 0x8f4a18 : 0xb5651d, x + ((i % 3) - 1) * w * 0.27, y + h * 0.86, z + (i % 2 ? -1 : 1) * d * 0.2, { ws: 5, hs: 3, sy: 0.7 });
  }
}

function sack(b, w, h, d, x, y, z, c, tie = 0x9c7b4f) {
  b.sph(0.5, c, x, y + h * 0.48, z, { ws: 7, hs: 5, sx: w, sy: h * 0.96, sz: d });
  b.sph(0.12, tie, x, y + h * 0.94, z, { ws: 5, hs: 3 });
}

function post(b, x, h, c, r = 0.05) { b.cyl(r, r, h, 6, c, x, h / 2, 0); }

const builders = {
  dateCrates(b) {
    for (const x of [-0.635, 0, 0.635]) crate(b, 0.61, 0.62, 0.86, x, 0, 0);
    b.sedu(1.88, 0, 0.14, 0.46);
  },

  lowFronds(b) {
    for (const x of [-1.05, 1.05]) post(b, x, 2.75, 0x7a5230, 0.045);
    b.box(2.2, 0.12, 0.12, 0x7a5230, 0, 2.7, 0);
    for (let i = 0; i < 7; i++) {
      const x = -0.9 + i * 0.3;
      const c = i % 2 ? 0x5e8c31 : 0x74a33e;
      b.box(0.045, 1.35, 0.045, 0x8a7a3a, x, 2.0, 0.02);
      for (let k = 0; k < 5; k++) {
        const y = 2.55 - k * 0.27;
        b.raw([0, 0, 0, -0.17, -0.3, 0.05, 0, -0.12, 0.02, 0, 0, 0, 0, -0.12, 0.02, 0.17, -0.3, 0.05], c, x, y, 0.05);
      }
    }
    b.box(2.16, 0.07, 0.07, 0x7a5230, 0, 1.2, 0);
    b.sedu(2.16, 0, 1.29, 0.12);
  },

  crateStack(b) {
    for (let r = 0; r < 3; r++) for (const x of [-0.45, 0.45]) {
      crate(b, 0.86, 0.68, 0.94, x + (r === 1 ? 0.03 : 0), r * 0.7, 0, r % 2 ? 0x8a5a2b : 0xa9743a, r === 2 ? 0x7a3e12 : null, 1);
    }
    b.sedu(1.8, 0, 0.16, 0.51);
  },

  ghadaBush(b) {
    const g = (r) => new THREE.IcosahedronGeometry(r, 1);
    [[-0.6, 0.32, 0.05, 0.32], [-0.22, 0.42, -0.1, 0.36], [0.22, 0.38, 0.12, 0.35], [0.6, 0.31, -0.02, 0.31], [0, 0.32, 0.26, 0.28]]
      .forEach(([x, y, z, r], i) => b.rough(g(r), 0.045, i, i % 2 ? 0x5e6b4c : 0x7f8f6a, x, y, z));
    for (let i = 0; i < 7; i++) {
      const a = -0.75 + i * 0.25;
      b.beam([a * 0.5, 0.05, 0.1], [a * 1.05, 0.62 + (i % 3) * 0.05, 0.25], 0.014, 0x6b5636, 3);
    }
    b.sedu(1.7, 0, 0.14, 0.58);
  },

  souqAwning(b) {
    for (const x of [-1.05, 1.05]) post(b, x, 2.9, 0x7a5230, 0.045);
    const n = 6, w = 2.16 / n;
    for (let i = 0; i < n; i++) {
      const x0 = -1.08 + i * w, c = i % 2 ? 0x3e7c74 : 0xe8d9b5;
      b.face([x0, 1.42, 0.38], [x0 + w, 1.42, 0.38], [x0 + w, 2.85, -0.3], [x0, 2.85, -0.3], c);
      b.face([x0, 1.42, 0.37], [x0, 2.85, -0.31], [x0 + w, 2.85, -0.31], [x0 + w, 1.42, 0.37], c);
    }
    b.box(2.16, 0.27, 0.03, 0xe8d9b5, 0, 1.29, 0.38);
    b.sedu(2.16, 0, 1.29, 0.41);
  },

  parkedGoods(b) {
    const c = [0xc8a878, 0xb89561, 0xd4b88c];
    [[-0.45, 0, 0.1], [0.45, 0, 0.1], [0, 0, -0.2], [-0.42, 0.62, 0], [0.42, 0.62, 0], [0, 1.22, 0]]
      .forEach(([x, y, z], i) => sack(b, 0.95, 0.78, 0.9, x, y, z, c[i % 3]));
    b.sedu(1.75, 0, 0.17, 0.57);
  },

  waterChannel(b) {
    for (const z of [-0.45, 0.45]) b.box(2.2, 0.35, 0.3, 0x9a6b43, 0, 0.175, z);
    b.box(2.2, 0.2, 0.62, 0x4fb3bf, 0, 0.13, 0);
    for (let i = 0; i < 4; i++) b.box(0.3, 0.01, 0.05, 0xc9f0f2, -0.8 + i * 0.52, 0.24, (i % 2) * 0.24 - 0.12);
    b.sedu(2.16, 0, 0.17, 0.61);
  },

  woodBeam(b) {
    for (const x of [-1.05, 1.05]) {
      post(b, x, 1.4, 0x6e4a2b, 0.05);
      b.beam([x, 1.3, 0], [x * 0.92, 1.95, 0.12], 0.045, 0x6e4a2b);
      b.beam([x, 1.3, 0], [x * 1.0, 1.95, -0.14], 0.045, 0x6e4a2b);
    }
    b.cyl(0.24, 0.28, 2.18, 9, 0x6e4a2b, 0, 1.66, 0, { rz: PI / 2 });
    b.cyl(0.19, 0.22, 2.18, 8, 0x82593a, 0, 2.1, 0, { rz: PI / 2 });
    b.cyl(0.15, 0.17, 2.18, 8, 0x6e4a2b, 0, 2.45, 0, { rz: PI / 2 });
    b.box(2.16, 0.26, 0.05, 0x5d3e24, 0, 1.29, 0.24);
    b.sedu(2.16, 0, 1.29, 0.28);
  },

  hayStack(b) {
    const bale = (x, y, w) => {
      b.box(w, 0.92, 1.05, 0x8fa63a, x, y + 0.46, 0);
      for (let i = 0; i < 9; i++) b.box(0.05, 0.86, 0.02, i % 2 ? 0xa9bf52 : 0x778c2e, x - w / 2 + (w / 9) * (i + 0.5), y + 0.46, 0.535);
      for (const k of [-0.26, 0.26]) b.box(0.05, 0.95, 1.09, 0x6e4a2b, x + k * w, y + 0.46, 0);
    };
    bale(-0.46, 0, 0.88); bale(0.46, 0, 0.88); bale(0, 0.96, 1.3);
    b.sedu(1.8, 0, 0.16, 0.58);
  },

  wheatSheaves(b) {
    for (const [x, tilt] of [[-0.62, 0.08], [0, -0.05], [0.62, 0.06]]) b.at({ x, rz: tilt }, () => {
      b.cyl(0.2, 0.27, 0.42, 7, 0xd8b04a, 0, 0.21, 0);
      b.cyl(0.33, 0.2, 0.26, 7, 0xe6c667, 0, 0.55, 0);
      b.cyl(0.235, 0.235, 0.07, 7, 0x8a5a2b, 0, 0.42, 0);
    });
    b.box(1.86, 0.3, 0.06, 0x8a5a2b, 0, 0.16, 0.36);
    b.sedu(1.86, 0, 0.16, 0.41);
  },

  gateBeam(b) {
    for (const x of [-1.02, 1.02]) b.box(0.18, 2.9, 0.3, MUD.wall, x, 1.45, 0);
    b.box(2.2, 1.45, 0.26, MUD.shade, 0, 2.2, 0);
    for (let i = 0; i < 5; i++) b.tri(0.3, 0.36, 0xf4efe4, -0.8 + i * 0.4, 2.15, 0.14);
    for (let i = 0; i < 4; i++) b.cyl(0.07, 0.07, 0.5, 6, 0x7a5230, -0.75 + i * 0.5, 1.62, 0.1, { rx: PI / 2 });
    b.sedu(2.1, 0, 1.32, 0.15);
  },

  clayJars(b) {
    const jar = (x, y, z, s) => b.at({ x, y, z, s }, () => {
      b.cyl(0.4, 0.22, 0.5, 8, 0xb5673a, 0, 0.25, 0);
      b.cyl(0.2, 0.4, 0.34, 8, 0xc27a48, 0, 0.67, 0);
      b.cyl(0.24, 0.2, 0.14, 8, 0x8f4d28, 0, 0.91, 0);
    });
    b.box(1.86, 0.12, 0.95, 0x7a5230, 0, 0.06, 0);
    for (const x of [-0.47, 0.47]) jar(x, 0.12, 0.05, 1.05);
    b.box(1.8, 0.1, 0.9, 0x7a5230, 0, 1.2, 0);
    for (const x of [-0.85, 0.85]) for (const z of [-0.4, 0.4]) b.box(0.1, 1.2, 0.1, 0x7a5230, x, 0.6, z);
    for (const x of [-0.45, 0.45]) jar(x, 1.25, 0, 0.92);
    b.sedu(1.86, 0, 0.2, 0.49);
  },

  donkeyCart(b) { // heading +X, like goodsCart
    const grey = 0x8d857c;
    b.sph(0.3, grey, 0.52, 0.95, 0, { ws: 8, hs: 6, sx: 1.35 });
    for (const x of [0.28, 0.78]) for (const z of [-0.14, 0.14]) b.cyl(0.05, 0.045, 0.75, 5, 0x746c64, x, 0.38, z);
    b.beam([0.8, 1.05, 0], [1.02, 1.42, 0], 0.11, grey, 6);
    b.box(0.32, 0.17, 0.18, 0xa39b91, 1.1, 1.4, 0);
    for (const z of [-0.08, 0.08]) b.cyl(0.015, 0.045, 0.3, 4, grey, 0.97, 1.66, z);
    b.box(0.95, 0.12, 1.0, 0x8a5a2b, -0.45, 0.72, 0);
    for (const z of [-0.47, 0.47]) { b.box(0.95, 0.4, 0.06, 0xa9743a, -0.45, 0.95, z); b.cyl(0.38, 0.38, 0.09, 10, 0x5f4028, -0.45, 0.38, z * 1.18, { rx: PI / 2 }); b.box(1.0, 0.06, 0.06, 0x7a5230, 0.3, 0.8, z * 0.7); }
    for (let i = 0; i < 3; i++) b.sph(0.2, i % 2 ? 0x8f4a18 : 0xc58a2c, -0.72 + i * 0.27, 1.22, (i % 2 - 0.5) * 0.3, { ws: 6, hs: 4 });
    b.sedu(1.5, 0, 0.62, 0.68);
  },

  roadBarrier(b) {
    const c = 0xd5d8dc, d = 0xb9bec4, w = 0.95;
    const prof = [[0.3, 0], [0.3, 0.18], [0.13, 0.42], [0.09, 0.8]];
    for (let i = 0; i < 3; i++) {
      const [z0, y0] = prof[i], [z1, y1] = prof[i + 1];
      b.face([-w, y0, z0], [w, y0, z0], [w, y1, z1], [-w, y1, z1], i === 1 ? d : c);
      b.face([w, y0, -z0], [-w, y0, -z0], [-w, y1, -z1], [w, y1, -z1], d);
      for (const k of [-1, 1]) b.raw([k * w, y0, -k * z0, k * w, y1, -k * z1, k * w, y0, k * z0, k * w, y0, k * z0, k * w, y1, -k * z1, k * w, y1, k * z1], d);
    }
    b.face([-w, 0.8, 0.09], [w, 0.8, 0.09], [w, 0.8, -0.09], [-w, 0.8, -0.09], 0xf1f3f5);
    for (const x of [-0.6, 0.6]) b.sph(0.07, 0xffb703, x, 0.73, 0.13, { ws: 6, hs: 4 });
    b.sedu(1.88, 0, 0.13, 0.32);
  },

  khokhaDoor(b) {
    const wood = 0x7b4a2a, dark = 0x5f371e;
    b.box(2.2, 1.85, 0.16, wood, 0, 2.075, 0);
    for (const x of [-0.875, 0.875]) b.box(0.45, 1.15, 0.12, wood, x, 0.575, 0);
    for (let i = 1; i < 6; i++) b.box(0.03, 1.8, 0.02, dark, -1.1 + i * 0.366, 2.1, 0.09);
    for (const y of [1.62, 2.15, 2.7]) {
      b.box(2.16, 0.13, 0.04, dark, 0, y, 0.1);
      for (let i = 0; i < 8; i++) b.box(0.075, 0.075, 0.05, 0xd9b36c, -0.95 + i * 0.27, y, 0.13);
    }
    b.box(1.36, 0.06, 0.2, 0xd9b36c, 0, 1.17, 0);
    b.sedu(2.16, 0, 1.32, 0.13);
  },

  roadSign(b) {
    for (const x of [-0.7, 0.7]) b.box(0.1, 1.1, 0.1, 0x8a9299, x, 0.55, 0);
    b.box(1.8, 0.35, 0.36, 0x8a9299, 0, 0.17, 0);
    b.box(1.8, 1.3, 0.1, 0xf1f3f5, 0, 1.45, 0);
    b.box(1.68, 1.18, 0.06, 0x2f4858, 0, 1.45, 0.04);
    // A bent detour arrow, no text.
    b.box(0.16, 0.5, 0.02, 0xf1f3f5, -0.35, 1.22, 0.08);
    b.box(0.72, 0.16, 0.02, 0xf1f3f5, -0.07, 1.47, 0.08);
    b.raw([0, -0.25, 0, 0.36, 0, 0, 0, 0.25, 0], 0xf1f3f5, 0.27, 1.47, 0.08);
    b.sedu(1.8, 0, 0.17, 0.2);
  },

  cargoBoxes(b) {
    crate(b, 0.92, 0.72, 0.95, -0.48, 0, 0, 0xb07d4b, null);
    crate(b, 0.92, 0.62, 0.95, 0.48, 0, 0, 0xb07d4b, null);
    for (const x of [-0.48, 0.48]) b.box(0.07, 0.75, 0.99, 0xe0cfa8, x, 0.36, 0);
    b.ring(0.18, 0.05, 0xe0cfa8, 0.48, 0.67, 0, { rs: 12 });
    b.sedu(1.88, 0, 0.14, 0.51);
  },

  lowRoshan(b) {
    for (const x of [-1.05, 1.05]) post(b, x, 1.4, 0x4e2f1a, 0.045);
    b.box(2.18, 1.5, 0.5, 0x6f4327, 0, 2.05, 0);
    b.box(2.2, 0.12, 0.66, 0x8e5b35, 0, 2.86, 0);
    b.box(2.2, 0.1, 0.6, 0x8e5b35, 0, 1.5, 0);
    for (let i = 0; i < 4; i++) {
      const x = -0.81 + i * 0.54;
      b.box(0.42, 0.95, 0.03, 0x3b2314, x, 2.2, 0.26);
      for (let k = 0; k < 5; k++) b.box(0.42, 0.05, 0.03, 0xa9713f, x, 1.8 + k * 0.2, 0.28);
      b.box(0.04, 0.95, 0.03, 0xa9713f, x, 2.2, 0.285);
      b.tri(0.42, 0.16, 0x8e5b35, x, 2.68, 0.27);
    }
    b.sedu(2.16, 0, 1.29, 0.31);
    b.box(2.16, 0.27, 0.5, 0x5b3520, 0, 1.29, 0);
  },

  spiceSacks(b) {
    crate(b, 1.0, 0.8, 0.95, -0.4, 0, 0, 0xa9743a, null);
    sack(b, 0.85, 0.95, 0.9, 0.48, 0, 0.05, 0xc8a878);
    [[-0.48, 0.82, 0xd9822b], [0.35, 0.86, 0xb23a1e], [-0.05, 1.42, 0xe3b23c]].forEach(([x, y, spice]) => {
      b.cyl(0.36, 0.3, 0.5, 10, 0xc8a878, x, y + 0.25, 0);
      b.cyl(0.02, 0.33, 0.24, 10, spice, x, y + 0.6, 0);
    });
    b.sedu(1.8, 0, 0.16, 0.54);
  },

  lowRock(b) {
    const c = (x, y) => (y > 0.42 ? 0xc96a40 : 0xb5532f);
    b.rough(new THREE.DodecahedronGeometry(0.5, 1), 0.06, 3, c, -0.44, 0.27, 0, { sx: 1.0, sy: 0.88, sz: 0.95 });
    b.rough(new THREE.DodecahedronGeometry(0.46, 1), 0.06, 7, c, 0.46, 0.22, 0.05, { sx: 1.0, sy: 0.8, sz: 1 });
    b.sedu(1.8, 0, 0.14, 0.56);
  },

  rockArch(b) {
    const c = (x, y) => (Math.floor(y * 3) % 2 ? 0xc4683c : 0xa9532d);
    for (const x of [-1.02, 1.02]) b.rough(new THREE.BoxGeometry(0.14, 1.4, 0.4, 1, 3, 1), 0.02, x, c, x, 0.65, 0);
    b.rough(new THREE.BoxGeometry(2.1, 1.35, 0.7, 6, 4, 2), 0.06, 5, c, 0, 2.05, 0);
    b.rough(new THREE.BoxGeometry(1.3, 0.35, 0.6, 4, 1, 1), 0.05, 6, 0xd17a4c, -0.1, 2.8, 0);
    b.box(2.16, 0.27, 0.6, 0xa9532d, 0, 1.29, 0.05);
    b.sedu(2.16, 0, 1.29, 0.42);
  },

  tallRock(b) {
    const c = (x, y) => (Math.floor(y * 2.4) % 2 ? 0xa8492a : 0xc4633b);
    b.rough(new THREE.CylinderGeometry(0.6, 0.86, 2.2, 9, 5), 0.08, 9, c, 0, 1.08, 0, { sz: 0.66 });
    b.sedu(1.7, 0, 0.16, 0.6);
  },

  citrusCrates(b) {
    for (const x of [-0.635, 0, 0.635]) {
      crate(b, 0.61, 0.5, 0.86, x, 0, 0, 0xc09155, 0xd9771c, 0);
      for (let i = 0; i < 4; i++) b.sph(0.15, x ? 0xf2901d : 0xf5c832, x + (i % 2 ? 0.13 : -0.13), 0.53, (i > 1 ? 0.19 : -0.17) + (i % 2) * 0.05, { ws: 5, hs: 3 });
    }
    b.box(0.1, 0.02, 0.06, 0x4f8a3a, 0.1, 0.675, 0.12, { ry: 0.6 });
    b.sedu(1.88, 0, 0.14, 0.46);
  },

  mudGate(b) {
    const white = 0xf7f2e6;
    for (const x of [-1.0, 1.0]) { b.box(0.2, 1.4, 0.42, MUD.wall, x, 0.7, 0); b.box(0.24, 0.12, 0.46, MUD.shade, x, 0.06, 0); }
    b.box(2.2, 1.45, 0.4, (x, y) => (y > 2 ? MUD.light : MUD.wall), 0, 2.0, 0);
    for (const y of [1.62, 1.98, 2.34]) b.box(2.22, 0.06, 0.43, 0x9a7046, 0, y, 0);
    b.box(2.2, 0.2, 0.5, white, 0, 2.72, 0);
    for (const x of [-0.92, 0, 0.92]) b.merlon(0.34, 0.34, 0.4, white, x, 2.8, 0);
    for (const x of [-0.5, 0.5]) { b.box(0.44, 0.56, 0.04, white, x, 2.0, 0.21); b.box(0.24, 0.36, 0.05, MUD.hole, x, 2.0, 0.22); }
    b.sedu(2.16, 0, 1.29, 0.24);
  },

  ukhdudStones(b) {
    [[-0.46, 0, 0.92], [0.46, 0, 0.92], [-0.62, 1, 0.6], [0.3, 1, 1.2], [-0.4, 2, 1.0], [0.52, 2, 0.8]]
      .forEach(([x, r, w], i) => ukhdudStone(b, w - 0.03, 0.69, 1.08 - (i % 3) * 0.06, x, 0.35 + r * 0.71, 0, i, { ry: ((i * 3) % 4 - 1.5) * 0.02 }));
    b.sedu(1.8, 0, 0.17, 0.58);
  },

  // --- movers -------------------------------------------------------------
  goodsCart(b) {
    b.box(1.9, 0.1, 1.0, 0x8a5a2b, 0, 0.62, 0);
    for (const z of [-0.5, 0.5]) b.box(1.9, 0.34, 0.06, 0x8a5a2b, 0, 0.82, z);
    for (const x of [-0.92, 0.92]) b.box(0.06, 0.34, 1.0, 0x6e4a2b, x, 0.82, 0);
    [[-0.55, 0x3e7c74], [0, 0xb5442f], [0.55, 0xe3b23c]].forEach(([x, c], i) => {
      b.cyl(0.26, 0.26, 0.9, 7, c, x, 1.1, 0, { rx: PI / 2 });
      b.cyl(0.2, 0.2, 0.92, 7, i % 2 ? 0x3e7c74 : 0xe8d9b5, x * 0.6, 1.42, 0, { rx: PI / 2 });
    });
    for (const z of [-0.56, 0.56]) {
      b.ring(0.4, 0.05, 0x5b3a1e, 0.1, 0.42, z, { rx: 0, rs: 14, ts: 3 });
      for (let i = 0; i < 2; i++) b.box(0.05, 0.78, 0.04, 0x8a5a2b, 0.1, 0.42, z, { rz: (i * PI) / 2 + 0.4 });
      b.sedu(1.86, 0, 0.84, z > 0 ? 0.6 : -0.6, z > 0 ? 0 : PI);
    }
    for (const z of [-0.3, 0.3]) b.beam([-0.9, 0.62, z], [-1.25, 0.8, z], 0.035, 0x6e4a2b, 5, 0.035, true);
  },

  goldBall(b) { ball(b, 0xe0a526, 0xa87412, 1); },
  rollingRock(b) {
    const c = (x, y, z) => (Math.sin(x * 5 + y * 7 + z * 3) > 0.2 ? 0xc4633b : 0xa8492a);
    b.rough(new THREE.IcosahedronGeometry(0.88, 2), 0.045, 4, c, 0, 0, 0);
    belt(b, 0.93);
  },

  // A thin rising column that opens into falling arcs of drops, inside a marked ring.
  sprayJet(b) {
    b.cyl(0.2, 0.3, 2.0, 9, 0xdff6ff, 0, 1.0, 0, { open: true });
    b.cyl(0.09, 0.14, 2.35, 7, 0xffffff, 0, 1.18, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2, c = Math.cos(a), s = Math.sin(a);
      const arc = [[0.08, 2.1], [0.3, 2.36], [0.55, 2.2], [0.72, 1.75], [0.8, 1.15]];
      for (let k = 1; k < arc.length; k++) {
        b.beam([c * arc[k - 1][0], arc[k - 1][1], s * arc[k - 1][0]], [c * arc[k][0], arc[k][1], s * arc[k][0]], 0.075 - k * 0.012, k % 2 ? 0xffffff : 0xcdeffb, 4, undefined, true);
      }
      b.sph(0.06, 0xffffff, c * 0.82, 0.85, s * 0.82, { ws: 5, hs: 3 });
    }
    b.cyl(0.88, 0.88, 0.28, 20, 0x1b1b1b, 0, 0.14, 0, { open: true });
    b.cyl(0.9, 0.9, 0.21, 20, 0xc1121f, 0, 0.14, 0, { open: true });
    for (let i = 0; i < 20; i++) b.at({ ry: (i / 20) * PI * 2 }, () => b.tri(0.22, 0.17, 0xffffff, 0, 0.055, 0.915));
  },
};

function belt(b, r) {
  const o = { open: true, rz: PI / 2 };
  b.cyl(r, r, 0.4, 22, 0x1b1b1b, 0, 0, 0, o);
  b.cyl(r + 0.012, r + 0.012, 0.31, 22, 0xc1121f, 0, 0, 0, o);
  for (let i = 0; i < 16; i++) {
    b.at({ rx: (i / 16) * PI * 2 }, () => b.tri(0.26, 0.24, 0xffffff, 0, -0.12, r + 0.026));
  }
}

function ball(b, main, line) {
  b.add(new THREE.IcosahedronGeometry(0.88, 2), (x, y, z) => (Math.sin(x * 9) * Math.sin(y * 9 + z * 5) > 0.35 ? 0xf2c14e : main), 0, 0, 0, { flat: true });
  for (const a of [-0.55, 0.55]) {
    const r = Math.sqrt(0.9 * 0.9 - a * a);
    b.add(new THREE.TorusGeometry(r, 0.035, 3, 14), line, a, 0, 0, { ry: PI / 2 });
  }
  belt(b, 0.92);
}

// Camel seen from the side, walking towards +X. pose 0 or 1 changes the legs.
export function camel(b, coat, { strip = true, pose = 0 } = {}) {
  const dark = new THREE.Color(coat).multiplyScalar(0.72).getHex();
  const q = strip ? 1 : 3; // the pens use lighter camels
  b.sph(0.5, coat, -0.05, 1.22, 0, { ws: 9 - q, hs: 6 - q + 1, sx: 1.3, sy: 0.74, sz: 0.74 });
  if (!strip) b.sph(0.5, coat, -0.08, 1.6, 0, { ws: 9 - q, hs: 6 - q + 1, sx: 0.66, sy: 0.82, sz: 0.5 });
  if (!strip) b.sph(0.12, dark, -0.08, 1.95, 0, { ws: 5, hs: 3 });
  b.beam([0.42, 1.15, 0], [0.72, 1.32, 0], 0.17, coat, 7 - q, 0.13, true);
  b.beam([0.7, 1.28, 0], [0.86, 1.86, 0], 0.13, coat, 7 - q, 0.09, true);
  b.sph(0.5, coat, 0.93, 1.93, 0, { ws: 8 - q, hs: 6 - q, sx: 0.4, sy: 0.25, sz: 0.24 });
  b.box(0.1, 0.09, 0.12, dark, 1.09, 1.88, 0);
  for (const z of [-0.08, 0.08]) {
    b.box(0.05, 0.1, 0.05, dark, 0.82, 2.06, z);
    b.box(0.035, 0.035, 0.03, 0x15100c, 0.99, 1.97, z * 1.35);
  }
  b.beam([-0.66, 1.3, 0], [-0.78, 0.85, 0], 0.03, dark, 4);
  [[0.38, 0.2], [0.34, -0.2], [-0.44, 0.2], [-0.4, -0.2]].forEach(([x, z], i) => {
    const swing = (pose ? 1 : -1) * (i === 0 || i === 3 ? 1 : -1) * (strip ? 0.17 : 0.03);
    b.beam([x, 1.1, z], [x + swing * 0.5, 0.55, z], 0.085, coat, 5, 0.06, true);
    b.beam([x + swing * 0.5, 0.57, z], [x + swing, 0.05, z], 0.058, coat, 5, 0.05, true);
    b.box(0.16, 0.09, 0.14, dark, x + swing + 0.02, 0.045, z);
  });
  if (strip) {
    b.cyl(0.4, 0.4, 0.62, 10, 0x1b1b1b, -0.08, 1.26, 0, { rz: PI / 2, open: true, sx: 1.02 });
    b.sph(0.5, 0xc1121f, -0.08, 1.62, 0, { ws: 8, hs: 4, sx: 0.6, sy: 0.7, sz: 0.62 });
    for (const k of [1, -1]) {
      b.box(0.95, 0.42, 0.03, 0x1b1b1b, -0.08, 1.2, k * 0.4);
      b.sedu(0.95, -0.08, 1.24, k * 0.425, k > 0 ? 0 : PI, 0.3);
    }
  }
}

export const COATS = [0xb98a56, 0xe9dcc3, 0x4a3527];

export function buildObstacle(b, type) { builders[type](b); }
export const obstacleTypes = Object.keys(builders);

// --- collectibles -------------------------------------------------------------
export function date(b) {
  b.sph(0.2, (x, y, z) => (z > 0.07 && x > -0.02 && y > -0.02 ? 0xffe08a : 0xe3a32b), 0, 0, 0, { ws: 9, hs: 7, sx: 0.75, sy: 1.15, sz: 0.75 });
  b.cyl(0.03, 0.085, 0.08, 6, 0x7a5230, 0, 0.23, 0);
}

export function kleija(b) {
  const front = { rx: PI / 2 };
  b.cyl(0.34, 0.34, 0.12, 20, 0xc98a3d, 0, 0, 0, front);
  for (const k of [1, -1]) {
    for (const r of [0.28, 0.19, 0.1]) b.add(new THREE.TorusGeometry(r, 0.018, 4, 18), 0x8a5422, 0, 0, k * 0.062);
    for (let i = 0; i < 8; i++) b.sph(0.022, 0x8a5422, Math.cos(i * PI / 4) * 0.235, Math.sin(i * PI / 4) * 0.235, k * 0.062, { ws: 5, hs: 3 });
  }
  b.at({ y: 0.55 }, () => {
    for (const x of [-0.065, 0.065]) b.sph(0.095, 0xe63946, x, 0.04, 0, { ws: 8, hs: 6, sz: 0.6 });
    b.cyl(0.155, 0.0, 0.2, 10, 0xe63946, 0, -0.08, 0, { sz: 0.38 });
  });
}

// --- ground marks -------------------------------------------------------------
function flat(b, points, c, y) {
  const g = new THREE.ShapeGeometry(new THREE.Shape(points.map((p) => new THREE.Vector2(p[0], p[1]))));
  b.add(g, c, 0, y, 0, { rx: -PI / 2 }); // shape Y becomes "forward"
}
const chevron = (k, w, t, y0, grow = 0) => {
  const a = w / 2 + grow, th = t + grow * 2.4, y = y0 - grow * 1.2 * 1;
  const p = [[-a, y], [0, y + 0.62 * (a / 0.7)], [a, y], [a, y + th], [0, y + 0.62 * (a / 0.7) + th], [-a, y + th]];
  return k > 0 ? p : p.map(([x, v]) => [x, -v]).reverse();
};
const bar = (w, h, y) => [[-w / 2, y - h / 2], [w / 2, y - h / 2], [w / 2, y + h / 2], [-w / 2, y + h / 2]];
const turn = (pts, a) => pts.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);

// Stretched along the road to 1.4 x 2.2 m, so that they read from afar.
const fit = (fn) => (b) => {
  const m = new Builder(); fn(m);
  const range = (k) => { const v = m.pos.filter((_, i) => i % 3 === k); return [Math.min(...v), Math.max(...v)]; };
  const [x0, x1] = range(0), [z0, z1] = range(2), sx = 1.4 / (x1 - x0), sz = 2.2 / (z1 - z0);
  b.at({ x: -sx * (x0 + x1) / 2, z: -sz * (z0 + z1) / 2, sx, sy: 1, sz }, fn);
};

const signs = {
  J(b) {
    flat(b, chevron(1, 1.24, 0.34, -0.5, 0.08), 0x1b1b1b, 0.03);
    flat(b, chevron(1, 1.24, 0.34, -0.5), 0xffffff, 0.045);
  },
  S(b) {
    flat(b, chevron(-1, 1.24, 0.3, -0.24, 0.08), 0x1b1b1b, 0.03);
    flat(b, chevron(-1, 1.24, 0.3, -0.24), 0xffffff, 0.045);
    flat(b, bar(1.4, 0.36, 0.62), 0x1b1b1b, 0.03);
    flat(b, bar(1.24, 0.2, 0.62), 0xffffff, 0.045);
  },
  B(b) {
    for (const a of [PI / 4, -PI / 4]) {
      flat(b, turn(bar(1.8, 0.42, 0), a), 0x1b1b1b, 0.03);
      flat(b, turn(bar(1.64, 0.26, 0), a), 0xffffff, 0.045);
    }
  },
};
export const marks = {
  J: fit(signs.J), S: fit(signs.S), B: fit(signs.B),
  // Boost lane: three yellow arrows on green, unlike any hazard.
  boost(b) {
    flat(b, bar(1.6, 2.4, 0), 0x1f6f5c, 0.03);
    for (const y of [-0.95, -0.25, 0.45]) flat(b, chevron(1, 1.3, 0.26, y), 0xffe08a, 0.045);
  },
};

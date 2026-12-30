// Small modelling kit: collects coloured primitives and merges them into one geometry (one draw call).
import * as THREE from "../vendor/three/three.module.js";

const tmpColor = new THREE.Color();
const tmpMatrix = new THREE.Matrix4();
const tmpNormal = new THREE.Matrix3();
const tmpQuat = new THREE.Quaternion();
const tmpEuler = new THREE.Euler();
const vA = new THREE.Vector3();
const vB = new THREE.Vector3();
const vC = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

// Repeatable random numbers.
export function seeded(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mix(a, b, t) {
  const c = new THREE.Color(a).lerp(new THREE.Color(b), t);
  return c.getHex();
}

export class Builder {
  constructor() {
    this.pos = []; this.nor = []; this.col = []; this.idx = [];
    this.base = new THREE.Matrix4();
  }

  // Runs fn with everything it adds moved, turned and scaled together.
  at({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = s, sy = s, sz = s }, fn) {
    const old = this.base;
    this.base = old.clone().multiply(new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
      new THREE.Vector3(sx, sy, sz),
    ));
    fn(this);
    this.base = old;
    return this;
  }

  // color: number, or function (x, y, z in the local space of the current group) => number
  add(geometry, color, x = 0, y = 0, z = 0, o = {}) {
    let g = geometry;
    if (o.flat && g.index) g = g.toNonIndexed();
    if (o.flat) g.computeVertexNormals();
    const local = new THREE.Matrix4().compose(
      vA.set(x, y, z),
      o.q ?? tmpQuat.setFromEuler(tmpEuler.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0)),
      vB.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1),
    );
    tmpMatrix.multiplyMatrices(this.base, local);
    tmpNormal.getNormalMatrix(tmpMatrix);
    const start = this.pos.length / 3;
    const p = g.attributes.position, n = g.attributes.normal;
    const byFace = typeof color === "function" && !g.index;
    for (let i = 0; i < p.count; i++) {
      vA.fromBufferAttribute(p, i);
      if (typeof color === "function") {
        if (byFace) {
          if (i % 3 === 0) {
            vC.set(0, 0, 0);
            for (let k = 0; k < 3; k++) vC.add(vB.fromBufferAttribute(p, i + k));
            vC.multiplyScalar(1 / 3).applyMatrix4(local);
            tmpColor.setHex(color(vC.x, vC.y, vC.z));
          }
        } else {
          vC.copy(vA).applyMatrix4(local);
          tmpColor.setHex(color(vC.x, vC.y, vC.z));
        }
      } else if (i === 0) tmpColor.setHex(color);
      vA.applyMatrix4(tmpMatrix);
      this.pos.push(vA.x, vA.y, vA.z);
      vA.fromBufferAttribute(n, i).applyMatrix3(tmpNormal).normalize();
      this.nor.push(vA.x, vA.y, vA.z);
      this.col.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.idx.push(start + g.index.getX(i));
    else for (let i = 0; i < p.count; i++) this.idx.push(start + i);
    return this;
  }

  box(w, h, d, c, x, y, z, o) { return this.add(new THREE.BoxGeometry(w, h, d), c, x, y, z, o); }
  cyl(rt, rb, h, seg, c, x, y, z, o = {}) {
    return this.add(new THREE.CylinderGeometry(rt, rb, h, seg, o.hs ?? 1, o.open ?? false), c, x, y, z, o);
  }
  sph(r, c, x, y, z, o = {}) {
    return this.add(new THREE.SphereGeometry(r, o.ws ?? 10, o.hs ?? 7), c, x, y, z, o);
  }
  // A ring lying flat around the vertical axis.
  ring(R, t, c, x, y, z, o = {}) {
    return this.add(new THREE.TorusGeometry(R, t, o.ts ?? 5, o.rs ?? 18), c, x, y, z, { rx: Math.PI / 2, ...o });
  }
  quad(w, h, c, x, y, z, o) { return this.add(new THREE.PlaneGeometry(w, h), c, x, y, z, o); }

  // Flat triangle facing +Z, standing on y (or hanging from it).
  tri(w, h, c, x, y, z, o = {}) {
    const k = o.down ? -1 : 1;
    const pts = k > 0 ? [-w / 2, 0, 0, w / 2, 0, 0, 0, h, 0] : [w / 2, 0, 0, -w / 2, 0, 0, 0, -h, 0];
    return this.raw(pts, c, x, y, z, o);
  }

  raw(points, c, x, y, z, o) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    g.computeVertexNormals();
    return this.add(g, c, x, y, z, o);
  }

  // Four corners, counter-clockwise from the visible side.
  face(a, b, c, d, color) {
    return this.raw([...a, ...b, ...c, ...a, ...c, ...d], color);
  }

  // Pointed battlement block, width along X.
  merlon(w, h, d, c, x, y, z, o) {
    const a = w / 2, e = d / 2;
    const f = [[-a, 0], [a, 0], [a, h * 0.45], [0, h], [-a, h * 0.45]];
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(f.map((p) => new THREE.Vector2(...p))), { depth: d, bevelEnabled: false });
    g.translate(0, 0, -e);
    return this.add(g, c, x, y, z, o);
  }

  beam(p, q, r, c, seg = 5, r2 = r, open = false) {
    const a = new THREE.Vector3(...p), b = new THREE.Vector3(...q);
    const dir = b.clone().sub(a);
    const len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
    const m = a.add(b).multiplyScalar(0.5);
    return this.cyl(r2, r, len, seg, c, m.x, m.y, m.z, { q: quat, open });
  }

  // Lumpy flat-shaded solid used for rocks, cliffs and bushes.
  rough(geometry, amount, seed, c, x, y, z, o = {}) {
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      vA.fromBufferAttribute(p, i);
      const h = (k) => {
        const n = Math.sin(vA.x * 12.9898 + vA.y * 78.233 + vA.z * 37.719 + seed * 3.17 + k * 41.3) * 43758.5453;
        return (n - Math.floor(n) - 0.5) * 2 * amount;
      };
      const [a, b, d] = [h(0), h(1), h(2)];
      p.setXYZ(i, vA.x + a, vA.y + (o.keepY ? 0 : b), vA.z + d);
    }
    return this.add(geometry, c, x, y, z, { ...o, flat: true });
  }

  // The hazard mark: red band, black frame, white triangles (design section 3). Faces +Z.
  sedu(w, x, y, z, ry = 0, h = 0.25) {
    return this.at({ x, y, z, ry }, () => {
      this.quad(w, h, 0x1b1b1b, 0, 0, 0);
      this.quad(w - 0.05, h * 0.76, 0xc1121f, 0, 0, 0.012);
      const n = Math.max(3, Math.round(w / 0.21));
      const step = (w - 0.06) / n;
      for (let i = 0; i < n; i++) {
        this.tri(step * 0.86, h * 0.62, 0xffffff, -w / 2 + 0.03 + step * (i + 0.5), -h * 0.33, 0.024);
      }
    });
  }

  // One palm leaf: a folded, drooping strip from the given point.
  frond(len, width, c, x, y, z, ry, o = {}) {
    const rise = o.rise ?? 0.5, droop = o.droop ?? 1.6, n = o.n ?? 3;
    const at = (t) => [0, rise * t * len * 0.5 - droop * t * t * len * 0.35, t * len];
    const wide = (t) => width * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) * 0.5 + 0.02;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = at(i / n), b = at((i + 1) / n), wa = wide(i / n), wb = wide((i + 1) / n);
      for (const k of [-1, 1]) {
        const a2 = [k * wa, a[1] - wa * 0.5, a[2]], b2 = [k * wb, b[1] - wb * 0.5, b[2]];
        if (k > 0) pts.push(...a, ...b, ...a2, ...b, ...b2, ...a2);
        else pts.push(...a, ...a2, ...b, ...b, ...a2, ...b2);
      }
    }
    return this.raw(pts, c, x, y, z, { ry });
  }

  get triangles() { return this.idx.length / 3; }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.idx);
    g.computeBoundingSphere();
    return g;
  }
}

export const make = (fn, ...args) => { const b = new Builder(); fn(b, ...args); return b.build(); };

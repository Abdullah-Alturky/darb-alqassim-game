// Instanced rows of things fixed to the road. Only the window around the hero is uploaded.
import * as THREE from "../vendor/three/three.module.js";
import { VIEW } from "./data.js";

const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
const e = new THREE.Euler();

export function setInstance(mesh, i, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  m.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), sc.set(sx, sy, sz));
  mesh.setMatrixAt(i, m);
}

export function pool(geometry, material, cap, parent) {
  const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, cap));
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.visible = false;
  parent.add(mesh);
  return mesh;
}

export function finish(mesh, count) {
  mesh.count = count;
  mesh.visible = count > 0;
  if (count) mesh.instanceMatrix.needsUpdate = true;
}

// list: [{ s, x, y?, ry?, sx?, sy?, sz? }] sorted by s. The parent group is moved by the travelled distance.
export class Strip {
  constructor(geometry, material, list, parent, half = 1, behind = -VIEW.recycle + half) {
    this.list = list;
    this.behind = behind; // metres after which a passed thing is no longer drawn
    this.lo = this.hi = -1;
    let cap = 0;
    for (let a = 0, b = 0; b < list.length; b++) {
      while (list[b].s - list[a].s > VIEW.spawn + this.behind) a++;
      cap = Math.max(cap, b - a + 1);
    }
    this.mesh = pool(geometry, material, cap, parent);
  }

  update(s, half = false) {
    const { list } = this;
    let lo = 0;
    while (lo < list.length && list[lo].s < s - this.behind) lo++;
    let hi = lo;
    while (hi < list.length && list[hi].s <= s + VIEW.spawn) hi++;
    if (lo === this.lo && hi === this.hi && half === this.halved) return;
    this.lo = lo; this.hi = hi; this.halved = half;
    let n = 0;
    for (let i = lo; i < hi; i++) {
      const o = list[i];
      if (half && o.thin) continue;
      setInstance(this.mesh, n++, o.x, o.y ?? 0, -o.s, 0, o.ry ?? 0, 0, o.sx ?? 1, o.sy ?? 1, o.sz ?? 1);
    }
    finish(this.mesh, n);
  }
}

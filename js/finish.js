// The landmark at the end of each level, and the far fixed landmarks (design 6.2 to 6.4).
import * as THREE from "../vendor/three/three.module.js";
import { make, seeded } from "./geo.js";
import * as models from "./landmarks.js";
import { mirrorTexture, sprayTexture, boardAtlas, BOARD } from "./textures.js";
import { pool, setInstance, finish as commit } from "./instances.js";

const clamp01 = (v) => Math.min(1, Math.max(0, v));

export function shownDistance(rem, dEnd) {
  return dEnd + (rem <= 60 ? rem : 60 + 90 * (1 - Math.exp(-(rem - 60) / 90)));
}
export const hazeOf = (dVis, dEnd) => 0.45 * clamp01((dVis - dEnd - 60) / 90);

// Height, width and side position used to frame the finish shot.
export const finishFrame = {
  buraydah: { h: 36, w: 21, x: 0 }, unaizah: { h: 12, w: 39, x: 3 }, bukayriyah: { h: 13, w: 34, x: -2 }, arrass: { h: 39, w: 18, x: 0 },
  riyadh: { h: 61, w: 31, x: 0 }, jeddah: { h: 63, w: 24, x: -12 }, alula: { h: 17, w: 41, x: 0 }, najran: { h: 15, w: 32, x: 0 },
};

const solid = () => new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide });

function applyHaze(material, fog, haze) {
  material.color.setScalar(1 - haze);
  material.emissive.copy(fog).multiplyScalar(haze);
}

export class FinishLandmark {
  constructor(course, mood, parent, night = false) {
    this.course = course; this.night = night;
    this.fog = new THREE.Color(mood.fog);
    this.group = new THREE.Group();
    parent.add(this.group);
    this.material = solid();
    const { finish } = course.meta;
    if (finish === "kingFahdFountain") this.fountain();
    else this.group.add(new THREE.Mesh(make(models.finishModels[finish]), this.material));
    if (finish === "maraya") this.mirror(mood);
    if (finish === "najranSchool") this.schoolSign();
  }

  schoolSign() {
    const { w, h, y, z, name } = models.SCHOOL_SIGN, g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
    for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) / BOARD.cols, 1 - (1 - uv.getY(i)) * Math.floor(512 / BOARD.rows) / 512);
    this.signMat = new THREE.MeshBasicMaterial({ map: boardAtlas([name]), fog: false, transparent: true });
    const sign = new THREE.Mesh(g, this.signMat);
    sign.position.set(0, y, z);
    this.group.add(sign);
  }

  mirror(mood) {
    this.tex = mirrorTexture(mood.top, mood.fog, this.night);
    this.tex.repeat.set(1, 1);
    this.mirrorMat = new THREE.MeshBasicMaterial({ map: this.tex, fog: false, transparent: true });
    const box = new THREE.Mesh(new THREE.BoxGeometry(38, 9, 22), this.mirrorMat);
    box.position.y = 4.55;
    this.group.add(box);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([-2, -4.4, 0, 0, -4.4, 0, 2, 4.4, 0, 0, 4.4, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.shine = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, fog: false, depthWrite: false }));
    this.shine.position.set(0, 4.55, 11.12);
    this.group.add(this.shine);
  }

  fountain() {
    const x = -10;
    this.group.add(new THREE.Mesh(make((b) => {
      b.cyl(2.2, 2.6, 0.8, 20, 0xc9cdd2, x, 0.4, 0);
      b.cyl(5, 5, 0.12, 28, 0xffffff, x, 0.1, 0);
      b.cyl(7.5, 7.5, 0.06, 28, 0xbfe3ea, x, 0.07, 0);
    }), this.material));
    this.water = new THREE.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.95, fog: false, side: THREE.DoubleSide, depthWrite: false });
    // The water thins out towards its top (alpha in the vertex colours).
    const tube = new THREE.CylinderGeometry(1.1, 0.5, 62, 12, 12, true);
    const shade = [];
    for (let i = 0; i < tube.attributes.position.count; i++) shade.push(1, 1, 1, Math.min(1, (1 - (tube.attributes.position.getY(i) / 62 + 0.5)) * 3.5));
    tube.setAttribute("color", new THREE.Float32BufferAttribute(shade, 4));
    this.jet = this.water.clone();
    this.jet.vertexColors = true;
    const column = new THREE.Mesh(tube, this.jet);
    column.position.set(x, 31, 0);
    this.group.add(column);
    this.tex = sprayTexture();
    this.tex.repeat.set(1, 1.6);
    this.mist = new THREE.MeshBasicMaterial({ map: this.tex, vertexColors: true, transparent: true, opacity: 0.45, fog: false, side: THREE.DoubleSide, depthWrite: false });
    const pos = [], uv = [], col = [], idx = [], N = 12;
    for (const a of [0, Math.PI / 3, -Math.PI / 3]) {
      const base = pos.length / 3;
      for (let i = 0; i <= N; i++) {
        const t = i / N, w = 3 + 7 * t, lean = -7 * t * t;
        for (const k of [-1, 1]) { pos.push(k * w * Math.cos(a) + lean, t * 64, k * w * Math.sin(a)); uv.push(k / 2 + 0.5, t); col.push(1, 1, 1, Math.min(1, t * 5, (1 - t) * 3.5)); }
        if (i < N) { const j = base + i * 2; idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4));
    g.setIndex(idx);
    const halo = new THREE.Mesh(g, this.mist);
    halo.position.x = x;
    this.group.add(halo);
    this.drops = pool(new THREE.IcosahedronGeometry(0.5, 0), this.water, 40, this.group);
    const rnd = seeded(12);
    this.dropSeed = Array.from({ length: 40 }, () => [rnd(), rnd() * 2 - 1, rnd() * 2 - 1, 0.5 + rnd()]);
  }

  update(s, time, heroX, calm, setback = 0) {
    const { L, meta: { dEnd } } = this.course;
    const rem = L - s, dVis = shownDistance(rem, dEnd), haze = hazeOf(dVis, dEnd);
    this.group.position.z = -dVis - setback;
    applyHaze(this.material, this.fog, haze);
    if (this.signMat) this.signMat.opacity = 1 - haze;
    if (this.mirrorMat) {
      this.mirrorMat.opacity = 1 - haze;
      this.tex.offset.x = heroX * 0.01 + (1 - rem / L) * 0.15;
      const t = (time % 4) / 1.4;
      this.shine.visible = !calm && t < 1;
      this.shine.position.x = -16.5 + 33 * t;
    }
    if (this.drops) {
      this.tex.offset.y = -time * 0.45;
      this.water.opacity = 0.95 * (1 - haze * 0.7);
      this.jet.opacity = this.water.opacity;
      this.mist.opacity = 0.75 * (1 - haze * 0.5);
      this.dropSeed.forEach(([p, dx, dz, k], i) => {
        const t = (p + time * 0.22 * k) % 1; // rises out of the crown, then falls to the left
        const y = 62 + 5 * t - 66 * t * t;
        setInstance(this.drops, i, -10 - 7 * t - 6 * t * k + dx * 7 * t, Math.max(0, y), dz * 5 * t, 0, 0, 0, 0.7 * k);
      });
      commit(this.drops, 40);
    }
  }
}

export class Backdrop {
  constructor(course, plan, mood, parent) {
    this.plan = plan; this.L = course.L;
    this.fog = new THREE.Color(mood.fog);
    this.material = solid();
    this.material.transparent = true;
    this.mesh = new THREE.Mesh(make(models[plan.model]), this.material);
    this.mesh.position.set(plan.x, 0, -plan.d);
    parent.add(this.mesh);
    applyHaze(this.material, this.fog, 0.35);
  }

  update(s) {
    const { from, to } = this.plan;
    const k = clamp01((s - from * this.L) / 40) * clamp01((to * this.L - s) / 40);
    this.mesh.visible = k > 0;
    this.material.opacity = k;
    this.material.transparent = k < 1;
  }
}

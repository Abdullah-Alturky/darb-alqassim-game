// Renderer, camera and automatic quality.
import * as THREE from "../vendor/three/three.module.js";
import { HIT, BOOST, STOP_DISTANCE } from "./data.js";
import { smoothstep } from "./course.js";
import { finishFrame } from "./finish.js";

const DEG = 180 / Math.PI;
const MAX_FOV = 92;
const SHOTS = {
  wide: { fov: 55, back: 6.5, up: 3.5, ly: 1.2, lz: -8 },
  tall: { fov: 70, back: 7.5, up: 4.6, ly: 1.0, lz: -9 },
};
// Higher, so that the light behind the hero is seen too.
const NIGHT_SHOTS = {
  wide: { fov: 55, back: 7.6, up: 4.5, ly: 0.7, lz: -8 },
  tall: { fov: 70, back: 8.4, up: 6.0, ly: -0.2, lz: -8 },
};

export class Stage {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 420);
    this.look = new THREE.Vector3();
    this.point = new THREE.Vector3();
    this.x = 0;
    this.free = 0;
    this.kick = 0; // extra camera angle: boost and fast finish
    this.coarse = matchMedia("(pointer: coarse)").matches;
    this.quality = 0; // 0 full, 1 = 1.25, 2 = 1.0, 3 = half decoration
    this.slow = 0;
    this.avg = 16;
    this.resize();
  }

  get low() { return this.quality >= 3; }

  resize() {
    const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight);
    this.tall = w <= h;
    this.shot = (this.night ? NIGHT_SHOTS : SHOTS)[this.tall ? "tall" : "wide"];
    this.camera.aspect = w / h;
    const top = Math.min(devicePixelRatio || 1, this.coarse ? 1.5 : 2);
    this.renderer.setPixelRatio(Math.min(top, [9, 1.25, 1, 1][this.quality]));
    this.renderer.setSize(w, h, false);
  }

  setNight(on) { if (Boolean(this.night) !== on) { this.night = on; this.resize(); } }

  // Narrow screens: metres the final landmark stands farther back, so that its whole width fits.
  setback({ id, meta }) {
    const need = finishFrame[id].w / 2 / (Math.tan(MAX_FOV / 2 / DEG) * this.camera.aspect);
    return Math.min(16, Math.max(0, need - (meta.dEnd - STOP_DISTANCE + this.shot.back)));
  }

  // Lowers quality after two slow seconds in a row.
  measure(ms) {
    if (ms > 250) return; // a pause, not a slow frame
    this.avg += (ms - this.avg) * 0.1;
    this.slow = this.avg > 28 ? this.slow + ms : 0;
    if (this.slow > 2000 && this.quality < 3) { this.quality += 1; this.slow = 0; this.avg = 16; this.resize(); }
  }

  place(sim, dt, { menu = false, calm = false, since = 0, panel = false }) {
    const { camera, shot } = this;
    this.x += (0.7 * sim.x - this.x) * (dt > 0 ? 1 - Math.exp(-dt / 0.12) : 0);
    const want = calm || sim.phase !== "run" ? 0 : (sim.pace?.left > BOOST.ramp ? (this.tall ? 5 : 6) : 0) + (sim.s >= sim.course.finalFrom ? 2 : 0);
    this.kick = calm ? 0 : this.kick + (want - this.kick) * (1 - Math.exp(-dt / (want > this.kick ? 0.09 : 0.2)));
    let fov = shot.fov + this.kick, x = this.x, y = shot.up, z = shot.back;
    let shift = 0, lx = this.x, ly = shot.ly, lz = shot.lz;
    if (menu) {
      const t = calm ? 0 : Math.sin(since * 0.25);
      const { tall } = this;
      x = t * 0.25; y = tall ? 1.95 : 2.05; z = tall ? 4 : 4.6; lx = 0; ly = tall ? 0.35 : 0.85; lz = -4; fov = tall ? 64 : 49;
    } else if (sim.phase === "finish" || sim.phase === "won") {
      const k = calm ? 1 : smoothstep(since / 1.2);
      const f = finishFrame[sim.course.id];
      x = x + (x * 0.25 - x) * k;
      const cy = 1.6, dist = sim.course.meta.dEnd - (sim.s - sim.L) + shot.back + this.setback(sim.course);
      // Vertical span: from the hero's feet to the top of the landmark, plus its width on narrow screens.
      const a0 = Math.atan2(-cy, shot.back), a1 = Math.atan2(f.h - cy, dist);
      const half = Math.max((a1 - a0) / 2 + 0.05, Math.atan((Math.tan(Math.atan2(f.w / 2, dist))) / camera.aspect));
      // With the result panel open, the landmark moves to the free part of the screen.
      this.free = calm ? Number(panel) : this.free + (Number(panel) - this.free) * (1 - Math.exp(-dt / 0.25));
      const { tall } = this;
      const lift = tall ? Math.max(0, (a0 + a1) / 2 - (a1 + 0.06 - half)) * this.free : 0;
      const aim = (a0 + a1) / 2 - lift;
      if (!tall) shift = 0.2 * this.free;
      const mixTo = (a, b) => a + (b - a) * k;
      fov = mixTo(fov, Math.min(MAX_FOV, Math.max(shot.fov, half * 2 * DEG)));
      y = mixTo(y, cy);
      lx = mixTo(this.x, x + (f.x * 0.55) * 20 / dist);
      ly = mixTo(ly, cy + Math.tan(aim) * (shot.back + 20)); lz = mixTo(lz, -20);
    }
    else if (sim.phase === "lost") { // the hero sits down facing the player, clear of the panel
      const k = calm ? 1 : smoothstep((sim.phaseTime - 0.4) / 0.7), { tall } = this, mixTo = (a, b) => a + (b - a) * k;
      x = mixTo(x, sim.x); lx = mixTo(lx, sim.x); y = mixTo(y, tall ? 1.7 : 1.6); z = mixTo(z, tall ? 3.4 : 3.8); ly = mixTo(ly, tall ? -0.95 : 0.35); lz = mixTo(lz, -4);
      fov = mixTo(fov, tall ? 60 : 48);
      if (!tall) shift = 0.18 * k;
    }
    if (!calm && sim.sinceHit < HIT.shakeTime) {
      const a = HIT.shake * (1 - sim.sinceHit / HIT.shakeTime);
      x += (Math.random() * 2 - 1) * a; y += (Math.random() * 2 - 1) * a;
    }
    camera.position.set(x, y, z);
    this.look.set(lx, ly, lz);
    camera.lookAt(this.look);
    if (shift > 0) camera.setViewOffset(innerWidth, innerHeight, shift * innerWidth, 0, innerWidth, innerHeight);
    else if (camera.view?.enabled) camera.clearViewOffset();
    if (camera.fov !== fov || this.aspect !== camera.aspect) { camera.fov = fov; this.aspect = camera.aspect; camera.updateProjectionMatrix(); }
  }

  // Screen position in CSS pixels of a point in front of the camera.
  project(x, y, z) {
    this.camera.updateMatrixWorld();
    const p = this.point.set(x, y, z).project(this.camera);
    return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
  }

  render(world) {
    world.sky.position.copy(this.camera.position);
    this.renderer.render(world.scene, this.camera);
  }
}

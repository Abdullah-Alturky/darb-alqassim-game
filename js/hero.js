// The hero: a cheerful Qassimi boy with a white thobe, a red shemagh and a palm basket (design section 2).
import * as THREE from "../vendor/three/three.module.js";
import { Builder, make } from "./geo.js";

const { PI, sin, cos, min, max } = Math;
const WHITE = 0xfbf7ec, SKIN = 0xc98d62;
const ease = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));

function shemaghTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "#c5191f"; g.fillRect(0, 0, 64, 64);
  g.fillStyle = "#ffffff";
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.save();
    g.translate(x * 16 + 8, y * 16 + 8); g.rotate(PI / 4);
    g.fillRect(-3.4, -3.4, 6.8, 6.8);
    g.restore();
    g.fillRect(x * 16 - 1.5, y * 16 - 1.5, 3, 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function clothBox(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d, 1, 2, 1);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 4, uv.getY(i) * h * 4);
  return g;
}

export class Hero {
  constructor() {
    const mat = this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    this.texture = shemaghTexture();
    const cloth = this.cloth = new THREE.MeshLambertMaterial({ map: this.texture, side: THREE.DoubleSide });
    this.root = new THREE.Group();
    this.body = new THREE.Group();
    this.root.add(this.body);
    const mesh = (g, m, parent) => { const o = new THREE.Mesh(g, m); parent.add(o); return o; };

    // Thobe, shoulders and basket.
    mesh(make((b) => {
      b.cyl(0.2, 0.31, 0.8, 12, WHITE, 0, 0.68, 0);
      b.sph(0.22, WHITE, 0, 1.08, 0, { sx: 1.15, sy: 0.6, sz: 0.8 });
      b.cyl(0.1, 0.11, 0.1, 8, SKIN, 0, 1.17, 0);
      b.box(0.02, 0.4, 0.02, 0xd9d2bf, 0, 0.88, -0.235, { rx: -0.13 });
      for (const k of [-1, 1]) b.beam([k * 0.13, 0.98, 0.26], [k * 0.15, 1.18, 0.05], 0.018, 0x8a5a2b, 4);
    }), mat, this.body);

    // The basket hangs on the back and moves to the lap during a slide.
    this.basket = new THREE.Group();
    this.body.add(this.basket);
    mesh(make((b) => {
      b.cyl(0.17, 0.12, 0.24, 10, 0xc9a35a, 0, 0, 0, { open: true });
      b.cyl(0.12, 0.12, 0.02, 10, 0x8a5a2b, 0, -0.11, 0);
      b.cyl(0.155, 0.147, 0.05, 10, 0x8a5a2b, 0, 0.0, 0, { open: true });
      b.ring(0.17, 0.016, 0x8a5a2b, 0, 0.12, 0, { rs: 12, ts: 4 });
    }), mat, this.basket);

    this.head = new THREE.Group();
    this.head.position.y = 1.2;
    this.body.add(this.head);
    mesh(make((b) => b.at({ y: -1.2 }, () => {
      b.sph(0.25, SKIN, 0, 1.38, 0, { ws: 14, hs: 10 });
      for (const k of [-1, 1]) {
        b.sph(0.05, 0xffffff, k * 0.095, 1.405, -0.212, { ws: 8, hs: 6, sy: 1.2, sz: 0.6 });
        b.sph(0.036, 0x2a1a12, k * 0.092, 1.405, -0.236, { ws: 7, hs: 6, sy: 1.2, sz: 0.5 });
        b.sph(0.012, 0xffffff, k * 0.092 + 0.014, 1.425, -0.256, { ws: 5, hs: 4 });
        b.box(0.09, 0.018, 0.02, 0x2a1a12, k * 0.097, 1.485, -0.225, { rz: -k * 0.16 });
        b.sph(0.042, 0xd98a6a, k * 0.15, 1.335, -0.183, { ws: 7, hs: 5, sz: 0.35 });
      }
      b.sph(0.03, 0xb97a52, 0, 1.36, -0.25, { ws: 6, hs: 4 });
      b.ring(0.262, 0.026, 0x161616, 0, 1.55, 0, { rs: 16 });
      b.ring(0.235, 0.026, 0x161616, 0, 1.6, 0, { rs: 16 });
    })), mat, this.head);
    // Two mouths: a smile with teeth, and a flat one after losing.
    this.smile = mesh(make((b) => {
      b.add(new THREE.CircleGeometry(0.07, 14, PI, PI), 0x6b2a1e, 0, 0.12, -0.246, { rx: 0.25 });
      b.add(new THREE.CircleGeometry(0.058, 14, PI, PI), 0xffffff, 0, 0.117, -0.25, { rx: 0.25, sy: 0.5 });
    }), mat, this.head);
    this.flat = mesh(make((b) => b.box(0.09, 0.016, 0.02, 0x6b2a1e, 0, 0.09, -0.235)), mat, this.head);
    const cap = new THREE.SphereGeometry(0.285, 16, 8, 0, PI * 2, 0, PI / 2);
    cap.attributes.uv.array.forEach((v, i, a) => { a[i] = v * (i % 2 ? 2 : 5); });
    mesh(cap, cloth, this.head).position.y = 0.22;
    for (const k of [-1, 1]) {
      const flap = mesh(clothBox(0.07, 0.4, 0.2), cloth, this.head);
      flap.position.set(k * 0.25, 0.06, 0.03);
      flap.rotation.z = k * 0.12;
    }
    this.back = new THREE.Group();
    this.back.position.set(0, 0.24, 0.23);
    this.head.add(this.back);
    mesh(clothBox(0.46, 0.5, 0.05), cloth, this.back).position.y = -0.25;

    const limb = (x, y, g) => {
      const o = mesh(g, mat, this.body);
      o.position.set(x, y, 0);
      return o;
    };
    const arm = () => make((b) => {
      b.cyl(0.065, 0.075, 0.42, 8, WHITE, 0, -0.21, 0);
      b.sph(0.07, SKIN, 0, -0.45, 0, { ws: 7, hs: 5 });
    });
    const leg = () => make((b) => {
      b.cyl(0.075, 0.065, 0.36, 8, WHITE, 0, -0.17, 0);
      b.box(0.13, 0.06, 0.26, 0x6b4226, 0, -0.35, -0.04);
    });
    this.armL = limb(-0.27, 1.05, arm()); this.armR = limb(0.27, 1.05, arm());
    this.legL = limb(-0.11, 0.38, leg()); this.legR = limb(0.11, 0.38, leg());

    this.load = [[-0.06, 0.02], [0.07, 0.03], [0, -0.07]].map(([x, z]) => {
      const b = new Builder();
      b.sph(0.07, 0xd89a2b, 0, 0, 0, { ws: 7, hs: 5, sy: 0.8 });
      const o = mesh(b.build(), mat, this.basket);
      o.position.set(x, 0.13, z);
      o.visible = false;
      return o;
    });

    this.cycle = 0;
    this.lean = 0;
    this.pitch = 0;
    this.squash = 0;
    this.sit = 0;
    this.turn = 0;
    this.mode = "idle";
  }

  // state: { mode, v, y, x, time, dt, sinceHit, blink, calm, share, phaseTime }
  pose(st) {
    const { dt, v } = st;
    const { body, armL, armR, legL, legR, back, head } = this;
    if (st.mode === "run" && this.mode === "jump") this.squash = 0.08;
    if (st.mode !== this.mode) this.modeTime = 0;
    this.modeTime = (this.modeTime ?? 0) + dt;
    this.mode = st.mode;
    this.squash = max(0, this.squash - dt);

    let armsX = [0, 0], armsZ = [0.12, -0.12], legsX = [0, 0], up = 0, pitch = 0, flutter = 0, look = 0, back0 = 0.08;
    let turn = 0, sink = 0;
    const t = st.time;

    if (st.mode === "run") {
      this.cycle += dt * (v / 3.2) * PI * 2;
      const a = sin(this.cycle);
      legsX = [a * 0.85, -a * 0.85];
      armsX = [-a * 0.65, a * 0.65];
      up = Math.abs(cos(this.cycle)) * 0.05;
      pitch = -0.1;
      flutter = sin(this.cycle * 2) * 0.15;
      back0 = 0.28;
    } else if (st.mode === "jump") {
      legsX = [0.7, -0.5]; armsX = [1.9, 1.9]; armsZ = [-0.25, 0.25];
      back0 = 0.6; pitch = -0.05;
    } else if (st.mode === "slide") {
      pitch = 1.15; legsX = [0.25, 0.45]; armsX = [-0.5, -0.5]; armsZ = [0.7, -0.7];
      back0 = 0.1; up = 0.1;
    } else if (st.mode === "sit") {
      sink = min(1, this.modeTime / 0.3); legsX = [1.45, 1.35]; armsX = [0.6, 2.75]; armsZ = [0.35, 0.12]; look = 0.12 * sin(t * 1.2);
      pitch = 0.05; turn = PI;
    } else if (st.mode === "win") {
      turn = PI;
      const k = min(1, this.modeTime / 1.0) * 2;
      up = this.modeTime < 1.0 ? 0.5 * 4 * (k % 1) * (1 - (k % 1)) : 0;
      armsX = [0.2, 2.75]; armsZ = [0.2, -0.5 + sin(t * 12) * 0.25];
    } else { // idle
      up = sin(t * 2) * 0.01;
      look = Math.sin((t * PI * 2) / 3) * 0.4;
      turn = st.face ? PI : 0;
      armsX = [sin(t * 2) * 0.05, -sin(t * 2) * 0.05];
      if (st.face) { armsX = [0.05, 2.7]; armsZ = [0.12, -0.5 + (st.calm ? 0 : sin(t * 5) * 0.2)]; look *= 0.4; }
    }
    if (st.sinceHit < 0.2 && st.mode !== "sit") { pitch = 0.25; armsX = [1.2, 1.2]; }

    const quick = st.mode === "slide" || st.mode === "jump" ? 26 : 16;
    this.pitch = ease(this.pitch, pitch, quick, dt);
    this.lean = ease(this.lean, st.lean ?? 0, 18, dt);
    this.turn = ease(this.turn, turn, 9, dt);
    this.sit = ease(this.sit, sink, 12, dt);
    const near = (o, x, z) => {
      o.rotation.x = ease(o.rotation.x, x, 24, dt);
      if (z !== undefined) o.rotation.z = ease(o.rotation.z, z, 24, dt);
    };
    near(armL, armsX[0], -armsZ[0]); near(armR, armsX[1], -armsZ[1]);
    near(legL, legsX[0]); near(legR, legsX[1]);
    back.rotation.x = ease(back.rotation.x, -back0 + flutter, 14, dt);
    head.rotation.y = ease(head.rotation.y, look, 6, dt);

    this.smile.visible = st.mode !== "sit"; this.flat.visible = !this.smile.visible;
    const lap = this.lap = ease(this.lap ?? 0, st.mode === "slide" ? 1 : 0, 20, dt);
    this.basket.position.set(0, 0.88 - 0.3 * lap, 0.35 - 0.73 * lap);
    this.basket.rotation.x = -0.95 * lap;
    this.basket.scale.setScalar(1.2);
    body.rotation.set(this.pitch, 0, 0);
    body.position.y = up - this.sit * 0.3;
    const q = this.squash > 0 ? 0.88 : 1;
    body.scale.set(1 + (1 - q) * 0.5, ease(body.scale.y, q, 40, dt), 1 + (1 - q) * 0.5);
    this.root.position.set(st.x, st.y, 0);
    this.root.rotation.set(0, this.turn, -this.lean);

    this.load.forEach((o, i) => { o.visible = st.share >= 0.25 * (i + 1); });
    const glow = st.blink && st.calm ? 0.35 : 0;
    this.mat.emissive.setRGB(glow, glow, glow);
    this.cloth.emissive.setRGB(glow, glow, glow);
    this.root.visible = !(st.blink && !st.calm && Math.floor(st.sinceHit * 8) % 2 === 1);
  }

  reset() {
    this.cycle = this.lean = this.pitch = this.squash = this.sit = this.turn = 0;
    this.mode = "idle";
  }
}

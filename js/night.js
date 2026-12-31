// "Night of lights": bulbs that wake up as the hero comes near, woven light pads that answer his steps with a wave,
// a lantern and a ribbon of light (docs/07-update-3-night-lights.md). Reads the simulation, never changes it, makes no sound.
import * as THREE from "../vendor/three/three.module.js";
import { LANE_X, STOP_DISTANCE, nights, padColors } from "./data.js";
import { make } from "./geo.js";
import { Strip } from "./instances.js";
import { fixtures, landmarkLights, finishLights, string, POOL, PAD } from "./nightlights.js";

const { PI, sin, cos, min, max, abs } = Math;
const rgb = (hex) => [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255]; // as shown on screen

export const ARCH = { x: 6.4, straight: 3.4, top: 9.4 };
const GARLAND_X = 6.9;

// --- plan: pure data ----------------------------------------------------------

// The lane that is always open: the one with the dates, the kleija or the boost.
const safeLane = (row) => (row.kleijaLane >= 0 ? row.kleijaLane : row.dateLane);

export function planNight(course, scenery) {
  const { rows, level: { gap } } = course;
  const pads = [], arches = [{ s: 22, x: 0 }], garlands = [];
  let lane = 1;
  rows.forEach((row) => {
    const to = safeLane(row);
    if (to !== lane) pads.push({ s: row.s - 0.42 * gap, x: LANE_X[to], lane: to, row: row.index, color: padColors[pads.length % padColors.length] });
    lane = to;
  });
  const gates = scenery.props.filter((o) => o.x === 0); // they span the road, so no arch or pole stands in them
  rows.slice(0, -1).forEach((row, i) => {
    if (i % 3 === 2) {
      let s = row.s + gap / 2;
      if (scenery.signs.some((o) => abs(o.s - s) < 2)) s += 3;
      if (!gates.some((o) => abs(o.s - s) < 7)) arches.push({ s, x: 0 });
      return;
    }
    const from = row.s + 4, to = row.s + gap - 4;
    if (gates.some((o) => o.s > from - 4 && o.s < to + 4)) return;
    for (const side of [-1, 1]) {
      if (!scenery.signs.some((o) => Math.sign(o.x) === side && o.s > from - 3 && o.s < to + 10)) garlands.push({ side, from, to });
    }
  });
  return { pads, arches, garlands };
}

// Point of the arch, u from 0 (left foot) over 0.5 (top) to 1 (right foot). inset: metres inside the outer line.
export function archPoint(u, inset = 0) {
  const k = u < 0.5 ? -1 : 1, t = 1 - abs(u - 0.5) * 2, w = ARCH.x - inset; // t: 0 at the foot, 1 at the top
  const foot = 0.28;
  if (t < foot) return [k * w, ARCH.straight * t / foot];
  const a = (t - foot) / (1 - foot) * PI / 2;
  return [k * w * cos(a), ARCH.straight + (ARCH.top - inset - ARCH.straight) * sin(a)];
}

// --- collected points and quads -------------------------------------------------

class Bulbs {
  constructor() { this.pos = []; this.tint = []; this.info = []; }
  // size: metres across, with the halo; more than 2 is a halo without a bulb. delay: 0 wakes first, 1 last.
  add([x, y, z], hex, size = 0.5, delay = 0) {
    this.pos.push(x, y, z); this.tint.push(...rgb(hex)); this.info.push(size, delay, this.pos.length * 0.7 % 6.28);
  }
  build(material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("tint", new THREE.Float32BufferAttribute(this.tint, 3));
    g.setAttribute("info", new THREE.Float32BufferAttribute(this.info, 3));
    const o = new THREE.Points(g, material);
    o.frustumCulled = false;
    o.renderOrder = 5;
    return o;
  }
}

class Quads {
  constructor() { this.pos = []; this.tint = []; this.at = []; this.kind = []; this.idx = []; }
  // c: centre, u and v: half sides
  add(c, u, v, hex, kind, power = 1) {
    const n = this.pos.length / 3;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      this.pos.push(...c.map((q, i) => q + u[i] * a + v[i] * b));
      this.tint.push(...rgb(hex)); this.at.push(a, b); this.kind.push(kind, power);
    }
    this.idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  ground(x, z, w, d, hex, kind, power, y = 0.03) { this.add([x, y, z], [w, 0, 0], [0, 0, -d], hex, kind, power); }
  build(material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("tint", new THREE.Float32BufferAttribute(this.tint, 3));
    g.setAttribute("at", new THREE.Float32BufferAttribute(this.at, 2));
    g.setAttribute("kind", new THREE.Float32BufferAttribute(this.kind, 2));
    g.setIndex(this.idx);
    const o = new THREE.Mesh(g, material);
    o.frustumCulled = false;
    o.renderOrder = 3;
    return o;
  }
}

// --- small models ----------------------------------------------------------------

function archModel(b) {
  for (const inset of [0, 0.5]) {
    const n = 26, p = Array.from({ length: n + 1 }, (_, i) => archPoint(i / n, inset));
    for (let i = 0; i < n; i++) b.beam([...p[i], 0], [...p[i + 1], 0], 0.05, 0x4a3b34, 4, 0.05, true);
  }
}
const poleModel = (b) => { b.cyl(0.05, 0.08, 4, 5, 0x5a4636, 0, 2, 0, { open: true }); };

// The palm above every arch, flat, 3 m tall, with its foot at y = 0.
function palmSign(b) {
  b.box(0.34, 1.5, 0.12, 0xffb347, 0, 0.7, 0);
  for (let k = -3; k <= 3; k++) {
    const a = k * 0.46, n = 4, half = (t) => 0.2 * sin(PI * min(1, 0.15 + t * 0.85)) + 0.015;
    const p = (t) => [sin(a) * t * 1.75, 1.45 + cos(a) * t * 1.5 - abs(sin(a)) * t * t * 1.25];
    for (let i = 0; i < n; i++) {
      const [ax, ay] = p(i / n), [bx, by] = p((i + 1) / n), len = Math.hypot(bx - ax, by - ay);
      const nx = -(by - ay) / len, ny = (bx - ax) / len, wa = half(i / n), wb = half((i + 1) / n);
      b.face([ax + nx * wa, ay + ny * wa, 0.03 * k], [ax - nx * wa, ay - ny * wa, 0.03 * k], [bx - nx * wb, by - ny * wb, 0.03 * k], [bx + nx * wb, by + ny * wb, 0.03 * k], k % 2 ? 0x7dff7a : 0xc6ff6e);
    }
  }
  for (const x of [-0.32, 0.32]) b.sph(0.2, 0xff8a2a, x, 1.12, 0.1, { ws: 7, hs: 5, sy: 1.4 });
}

// Glowing edges tell the three hazards apart in the dark: a low bar, a high bar, a full frame.
const EDGE = 0xff7a3d;
export const edges = {
  J(b, h) { b.box(1.95, 0.07, 0.07, EDGE, 0, h, 0.52); for (const x of [-0.95, 0.95]) b.box(0.07, h, 0.07, EDGE, x, h / 2, 0.52); },
  S(b) { b.box(2.2, 0.08, 0.08, EDGE, 0, 1.18, 0.2); b.box(2.2, 0.08, 0.08, EDGE, 0, 2.86, 0.2); },
  B(b) { b.box(1.95, 0.08, 0.08, EDGE, 0, 2.2, 0.56); b.box(1.95, 0.08, 0.08, EDGE, 0, 0.04, 0.56); for (const x of [-0.95, 0.95]) b.box(0.08, 2.2, 0.08, EDGE, x, 1.1, 0.56); },
};

function lanternModel(b) {
  const metal = 0x3a2a18;
  b.box(0.17, 0.03, 0.17, metal, 0, -0.03, 0); b.box(0.17, 0.03, 0.17, metal, 0, -0.27, 0);
  for (const x of [-0.07, 0.07]) for (const z of [-0.07, 0.07]) b.box(0.018, 0.22, 0.018, metal, x, -0.15, z);
  b.cyl(0.02, 0.09, 0.07, 4, metal, 0, 0.02, 0, { ry: PI / 4 });
  b.box(0.11, 0.18, 0.11, 0xffe2a0, 0, -0.15, 0);
}

// --- shaders -----------------------------------------------------------------------
// Colours are written as shown on screen. "d" is the distance ahead of the hero, who always stands at z = 0.

const WAKE = "float wake(float d, float delay) { return smoothstep(0.0, 1.0, (uReach - d - delay * 20.0) / 6.0); }";
const GLOW = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide };

function materials(shared) {
  const mk = (uniforms, vertexShader, fragmentShader, more = {}) => new THREE.ShaderMaterial({ uniforms: { ...shared, ...uniforms }, vertexShader, fragmentShader, ...GLOW, ...more });
  const flat = "varying vec2 vAt; void main() { vAt = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
  return {
    bulbs: () => mk({}, `
      attribute vec3 tint; attribute vec3 info;
      uniform float uReach, uPixels, uTime; varying vec3 vTint; varying vec3 vK;
      ${WAKE}
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0), v = viewMatrix * w;
        float d = -w.z, on = wake(d, info.y);
        gl_Position = projectionMatrix * v;
        gl_PointSize = clamp(info.x * uPixels * projectionMatrix[1][1] * 0.5 / max(0.1, -v.z), 2.0, 420.0);
        if (-v.z < 0.6) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        vTint = tint;
        vK = vec3(on * (0.88 + 0.12 * sin(uTime * 2.4 + info.z)), step(info.x, 2.0), 1.0 - smoothstep(70.0, 112.0, d));
      }`, `
      varying vec3 vTint; varying vec3 vK;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float core = (1.0 - smoothstep(0.34, 0.5, r)) * vK.y, halo = pow(max(0.0, 1.0 - r), 2.4);
        vec3 lit = vTint * (core * 0.95 + halo * mix(0.42, 0.75, vK.y)) + core * 0.22;
        vec3 off = vec3(0.10, 0.08, 0.13) * core;
        gl_FragColor = vec4(mix(off, lit, vK.x), core * 0.9) * vK.z;
      }`),
    quads: () => mk({}, `
      attribute vec3 tint; attribute vec2 at; attribute vec2 kind;
      uniform float uReach; varying vec3 vTint; varying vec2 vAt; varying vec3 vK;
      ${WAKE}
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        float d = -w.z;
        vTint = tint; vAt = at;
        vK = vec3(kind.x, kind.y * (kind.x > 1.5 ? smoothstep(-4.5, 0.5, d) : wake(d, 0.25)), 1.0 - smoothstep(75.0, 112.0, d));
        gl_Position = projectionMatrix * viewMatrix * w;
      }`, `
      varying vec3 vTint; varying vec2 vAt; varying vec3 vK;
      void main() {
        vec3 c; float a = 0.0;
        if (vK.x < 0.5) c = vTint * pow(max(0.0, 1.0 - length(vAt)), 1.6);
        else if (vK.x < 1.5) {
          float bar = min(smoothstep(0.02, 0.07, abs(vAt.x)), smoothstep(0.02, 0.07, abs(vAt.y)));
          c = vTint * (0.35 + 0.65 * bar) * (0.8 + 0.2 * vAt.y); a = 0.9;
        } else { // a light pad with a woven zigzag
          vec2 p = abs(vAt) - vec2(0.72, 0.6);
          float out_ = length(max(p, 0.0)), inside = 1.0 - step(0.001, max(p.x, p.y));
          float zig = abs(fract(vAt.x * 3.5) * 2.0 - 1.0) * 0.5 - 0.25;
          float line = 1.0 - smoothstep(0.10, 0.16, abs(vAt.y - zig));
          float rim = smoothstep(-0.12, -0.05, max(p.x, p.y));
          c = vTint * pow(max(0.0, 1.0 - out_ * 2.6), 2.0) * 0.8;
          c = mix(c, mix(vTint * 0.92, vec3(1.0), max(line, rim) * 0.75), inside); a = inside * 0.95;
        }
        gl_FragColor = vec4(c, a) * vK.y * vK.z;
      }`),
    // Solid signs: dark first, lit once the hero is near.
    sign: () => mk({}, `
      uniform float uReach; varying vec3 vTint; varying vec2 vK;
      ${WAKE}
      void main() {
        vec4 p = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
        #endif
        vec4 w = modelMatrix * p;
        vTint = pow(color.rgb, vec3(0.4545));
        vK = vec2(wake(-w.z, 1.0), 1.0 - smoothstep(75.0, 112.0, -w.z));
        gl_Position = projectionMatrix * viewMatrix * w;
      }`, `
      varying vec3 vTint; varying vec2 vK;
      void main() { gl_FragColor = vec4(mix(vec3(0.09, 0.08, 0.14), vTint, vK.x), 1.0) * vK.y; }`, { vertexColors: true, depthWrite: true }),
    wave: () => mk({ uAge: { value: 0 }, uTint: { value: new THREE.Vector3() }, uCalm: { value: 0 } }, flat, `
      uniform float uAge, uCalm; uniform vec3 uTint; varying vec2 vAt;
      void main() {
        vec2 p = vAt * 11.0;
        float r = length(p), R = mix(10.0 * (1.0 - exp(-uAge * 4.2)), 4.0, uCalm), fade = pow(1.0 - uAge, 1.4);
        float edge = (r - R) / (0.22 + R * 0.055);
        float ring = exp(-edge * edge) * (1.0 - uCalm);
        float bead = smoothstep(0.32, 0.12, length(vec2(fract(p.x * 1.6) - 0.5, p.y * 1.6))) + 0.35 * exp(-p.y * p.y * 9.0);
        float line = bead * smoothstep(R * 1.15 + 0.5, R * 1.15 - 1.0, abs(p.x)) * (1.0 - uCalm);
        float wash = 0.42 * exp(-r * r / (R * R * 0.7 + 1.0));
        gl_FragColor = vec4(uTint * (ring * 1.15 + line * 1.1 + wash) * fade * smoothstep(11.0, 9.0, r), 0.0);
      }`),
    spot: () => mk({}, flat, `
      varying vec2 vAt;
      void main() { gl_FragColor = vec4(vec3(1.0, 0.72, 0.38) * 0.42 * pow(max(0.0, 1.0 - length(vAt)), 1.5), 0.0); }`),
    ribbon: () => mk({ uRun: { value: 0 } }, `
      varying vec2 vAt; void main() { vAt = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, `
      uniform float uRun; varying vec2 vAt;
      vec3 party(float i) { i = mod(i, 4.0); return i < 1.0 ? vec3(1.0, .8, .35) : i < 2.0 ? vec3(.36, .95, .56) : i < 3.0 ? vec3(.35, .77, 1.0) : vec3(1.0, .45, .82); }
      void main() {
        float x = vAt.x * 2.0 - 1.0, s = uRun - vAt.y * 9.0, cell = s * 2.2;
        float bead = smoothstep(0.42, 0.10, length(vec2((abs(x) - 0.72) * 1.5, (fract(cell) - 0.5) * 0.9)));
        vec3 c = vec3(1.0, 0.66, 0.30) * 0.38 * (1.0 - x * x) + party(floor(cell)) * bead;
        gl_FragColor = vec4(c * pow(1.0 - vAt.y, 1.2) * smoothstep(0.0, 0.06, vAt.y), 0.0);
      }`),
    // Slow curtains of light above the horizon.
    veil: () => mk({}, flat, `
      uniform float uTime; uniform vec3 uLow, uHigh; varying vec2 vAt;
      void main() {
        float x = vAt.x * 7.0, t = uTime * 0.10, y = vAt.y * 0.5 + 0.5;
        float base = 0.22 + 0.14 * sin(x * 0.9 + t) + 0.07 * sin(x * 2.1 - t * 1.7);
        float up = smoothstep(base, base + 0.10, y) * exp(-max(0.0, y - base) * 3.6);
        float fold = 0.55 + 0.45 * sin(x * 3.0 + sin(x * 1.3 - t * 2.0) * 2.0 + t * 2.0);
        vec3 c = mix(uLow, uHigh, clamp((y - base) * 1.8, 0.0, 1.0));
        gl_FragColor = vec4(c * up * (0.35 + 0.65 * fold) * 0.95 * smoothstep(1.0, 0.6, abs(vAt.x)) * smoothstep(1.0, 0.7, y), 0.0);
      }`, { depthTest: false, side: THREE.BackSide }),
  };
}

const RIBBON = 30, RIBBON_LENGTH = 9, WAVES = 3, WAVE_TIME = 0.75;

export class Night {
  // world: scene, road, sky, hero, finish, course, plan
  constructor(world) {
    const { course, road, scene } = world, look = nights[course.id], party = look.party;
    this.plan = planNight(course, world.plan);
    this.shared = { uReach: { value: look.reach }, uPixels: { value: 800 }, uTime: { value: 0 },
      uLow: { value: new THREE.Vector3(...rgb(look.veil[0])) }, uHigh: { value: new THREE.Vector3(...rgb(look.veil[1])) } };
    const m = materials(this.shared), bulbs = new Bulbs(), quads = new Quads();

    // Roadside models
    let n = 0;
    const hang = (fn, { x: ox, s, ry, sx = 1, sy = 1, sz = 1 }, i) => {
      const c = cos(ry), k = sin(ry);
      fn?.({ bulbs, quads, party, n: i, sparse: look.sparse, put: (x, y, z) => [ox + (c * x + k * z) * sx, y * sy, -s + (c * z - k * x) * sz] });
    };
    for (const [type, list] of Object.entries(world.plan.items)) for (const o of list) hang(fixtures[type], o, n++);
    for (const o of world.plan.props) hang(landmarkLights[o.model], o, 0);
    // Arches with a lit palm on top, waking from the feet upwards
    for (const { s } of this.plan.arches) {
      for (const inset of [0, 0.5]) for (let i = 0; i <= 52; i++) {
        const [x, y] = archPoint(i / 52, inset);
        bulbs.add([x, y, -s + 0.08], party[(i + (inset ? 3 : 0)) % party.length], 0.52, (1 - abs(i / 52 - 0.5) * 2) * 0.9);
      }
      bulbs.add([0, ARCH.top + 1.7, -s + 0.2], look.sparse ? party[0] : 0xd8e070, 8, 1);
      for (const x of [-1, 1]) quads.ground(x * ARCH.x, -s, 3.2, 4.5, 0xff8f4a, POOL, 0.4);
    }
    this.strips = [
      new Strip(make(archModel), world.mat, this.plan.arches, road),
      new Strip(make(palmSign), m.sign(), this.plan.arches.map((o) => ({ ...o, y: ARCH.top - 0.1 })), road),
    ];
    // Strings of lights between poles
    const poles = [];
    for (const { side, from, to } of this.plan.garlands) {
      const mid = (from + to) / 2, x = side * GARLAND_X;
      for (const s of [from, mid, to]) poles.push({ s, x });
      for (const [a, b] of [[from, mid], [mid, to]]) string(bulbs, (...p) => p, [x, 4, -a], [x, 4, -b], 12, 0.8, party, 0.46, 0.1);
      quads.ground(x, -mid, 2.6, 7, 0xff9d5c, POOL, 0.28);
    }
    poles.sort((a, b) => a.s - b.s);
    if (poles.length) this.strips.push(new Strip(make(poleModel), world.mat, poles, road));

    for (const p of this.plan.pads) quads.ground(p.x, -p.s, 1.3, 1.25, p.color, PAD, 1, 0.055);

    // The arch of the finish line and the landmark behind it
    for (let i = 0; i <= 16; i++) bulbs.add([(i / 16 * 2 - 1) * 4.6, 6.35 + sin(i / 16 * PI) * 1.5, -course.L + 0.25], party[i % party.length], 0.6, 0.2 + 0.5 * sin(i / 16 * PI));
    road.add(quads.build(m.quads()), bulbs.build(m.bulbs()));
    // Its lights follow the place where the hero stops, near or far.
    this.end = { value: 0 };
    this.stop = course.meta.dEnd - STOP_DISTANCE;
    const far = materials({ ...this.shared, uReach: this.end }), tower = new Bulbs(), panes = new Quads();
    finishLights[course.id]({ bulbs: tower, quads: panes, party, n: 0, put: (...p) => p });
    world.finish.group.add(tower.build(far.bulbs()));
    if (panes.pos.length) world.finish.group.add(panes.build(far.quads()));

    // Sky
    const veil = new THREE.Mesh(new THREE.CylinderGeometry(380, 380, 190, 40, 1, true, PI * 0.62, PI * 0.76), m.veil());
    veil.position.y = 95;
    veil.renderOrder = -8;
    veil.frustumCulled = false;
    world.sky.add(veil);

    // Around the hero
    const ground = (w, d) => new THREE.PlaneGeometry(w, d).rotateX(-PI / 2);
    this.spot = new THREE.Mesh(ground(6.5, 13), m.spot());
    this.spot.renderOrder = 2;
    this.light = new THREE.PointLight(0xffc27a, look.lantern, 15, 1.5);
    scene.add(this.spot, this.light);
    const disc = ground(22, 22);
    this.waves = Array.from({ length: WAVES }, () => {
      const o = new THREE.Mesh(disc, m.wave());
      o.visible = false; o.frustumCulled = false; o.renderOrder = 4;
      scene.add(o);
      return { o, age: 1, s: 0, x: 0 };
    });
    const strip = new THREE.BufferGeometry(), uv = [], idx = [];
    for (let i = 0; i <= RIBBON; i++) {
      uv.push(0, i / RIBBON, 1, i / RIBBON);
      if (i < RIBBON) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    strip.setAttribute("position", new THREE.BufferAttribute(new Float32Array((RIBBON + 1) * 6), 3));
    strip.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    strip.setIndex(idx);
    this.ribbon = new THREE.Mesh(strip, m.ribbon());
    this.ribbon.frustumCulled = false; this.ribbon.renderOrder = 4;
    scene.add(this.ribbon);
    this.lantern = new THREE.Mesh(make(lanternModel), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
    this.lantern.position.y = -0.5;
    world.hero.armR.add(this.lantern);
    this.reset(0);
  }

  reset(s) {
    this.last = s;
    this.path = [];
    for (const w of this.waves) { w.age = 1; w.o.visible = false; }
  }

  // The hero stepped on a pad.
  start(pad, s) {
    const w = this.waves.reduce((a, b) => (b.age > a.age ? b : a));
    w.age = 0; w.s = s; w.x = pad.x;
    w.o.material.uniforms.uTint.value.set(...rgb(pad.color));
  }

  update(sim, dt, time, { calm = false, pixels = 800, setback = 0 }) {
    const { s, x } = sim;
    if (s < this.last || s - this.last > 20) this.reset(s); // a new run, or a jump of the test hook
    this.shared.uTime.value = calm ? 0 : time % 3600;
    this.shared.uPixels.value = pixels;
    this.end.value = this.stop + setback + 28;
    for (const o of this.strips) o.update(s);
    for (const p of this.plan.pads) if (p.s > this.last && p.s <= s && abs(x - p.x) < 1.2) this.start(p, s);
    this.last = s;

    for (const w of this.waves) {
      w.age = min(1, w.age + dt / WAVE_TIME);
      w.o.visible = w.age < 1;
      if (!w.o.visible) continue;
      // The wave drifts behind the hero but stays in the picture, which a mark on the ground would leave at once.
      const behind = min(s - w.s, 2.4 * (1 - Math.exp(-w.age * 3)));
      w.o.position.set(w.x, 0.065, behind);
      w.o.material.uniforms.uAge.value = w.age;
      w.o.material.uniforms.uCalm.value = Number(calm);
    }

    this.spot.position.set(x, 0.05, -4.2);
    this.light.position.set(x + 0.5, 2.3, 1.1);
    this.lantern.rotation.x = -this.lantern.parent.rotation.x; // hangs straight down

    if (this.path.at(-1)?.s !== s) this.path.push({ s, x });
    while (this.path.length > 2 && this.path[1].s < s - RIBBON_LENGTH) this.path.shift();
    const running = !calm && sim.phase !== "lost" && sim.phase !== "won" && s > 0.5;
    this.ribbon.visible = running;
    if (!running) return;
    const a = this.ribbon.geometry.attributes.position, { path } = this;
    let j = path.length - 1;
    for (let i = 0; i <= RIBBON; i++) {
      const at = max(path[0].s, s - i / RIBBON * RIBBON_LENGTH);
      while (j > 0 && path[j - 1].s >= at) j--;
      const q = path[j], p = path[max(0, j - 1)], k = q.s > p.s ? (at - p.s) / (q.s - p.s) : 1;
      const cx = p.x + (q.x - p.x) * min(1, max(0, k)), w = 0.42;
      a.setXYZ(i * 2, cx - w, 0.075, s - at); a.setXYZ(i * 2 + 1, cx + w, 0.075, s - at);
    }
    a.needsUpdate = true;
    this.ribbon.material.uniforms.uRun.value = s % 400;
  }
}

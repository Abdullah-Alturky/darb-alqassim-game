// Everything visible in one level. Reads the simulation, never changes it.
import * as THREE from "../vendor/three/three.module.js";
import { LANE_X, MOVE, VIEW, SPRAY, BAR_GONE, mood as moods, nights } from "./data.js";
import { moverX } from "./course.js";
import { make } from "./geo.js";
import { buildObstacle, camel, COATS, date, kleija, marks } from "./obstacles.js";
import * as landmarks from "./landmarks.js";
import { decor } from "./decor.js";
import { planScenery, backdrops } from "./scenery.js";
import { Strip, pool, setInstance, finish } from "./instances.js";
import { Ground, Drift, skyDome, heavens, sea } from "./ground.js";
import { FinishLandmark, Backdrop } from "./finish.js";
import { boardAtlas, BOARD } from "./textures.js";
import { Hero } from "./hero.js";
import { People } from "./people.js";
import { Chase } from "./chase.js";
import { Night, edges } from "./night.js";

const MARK_BEFORE = 3;
const SHADOWS = 60;

export class World {
  // night: false shows the day in a city that has a night.
  constructor(course, { night = true } = {}) {
    this.course = course;
    const dark = night ? nights[course.id] : null;
    const mood = this.mood = dark?.mood ?? moods[course.id];
    const scene = this.scene = new THREE.Scene();
    scene.fog = new THREE.Fog(mood.fog, VIEW.fogNear, VIEW.fogFar);
    scene.background = new THREE.Color(mood.fog);

    const hemi = new THREE.HemisphereLight(new THREE.Color(mood.top).lerp(new THREE.Color(0xffffff), 0.65), new THREE.Color(mood.side).lerp(new THREE.Color(0xffffff), 0.35), 0.9 * 2.1);
    const sun = new THREE.DirectionalLight(new THREE.Color(mood.sun).lerp(new THREE.Color(0xffffff), 0.4), mood.power * 2.3);
    sun.position.set(5, 11, 9);
    if (dark) { hemi.color.setHex(dark.air.sky); hemi.groundColor.setHex(dark.air.ground); hemi.intensity = dark.air.power; }
    scene.add(hemi, sun);

    this.sky = skyDome(mood.top, mood.fog);
    this.sky.add(heavens(dark ? "night" : course.id));
    scene.add(this.sky);
    // Road space: moved towards the camera by the travelled distance.
    const road = this.road = new THREE.Group();
    scene.add(road);

    const mat = this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const matte = this.matte = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.ground = new Ground(course, mood, matte, road);
    if (course.coast < course.L) {
      const water = new THREE.Mesh(sea(course), matte);
      water.frustumCulled = false;
      const deck = new THREE.Mesh(make(landmarks.corniche), mat);
      deck.position.set(0, 0.12, -(course.L + 14));
      road.add(water, deck);
    }

    const plan = this.plan = planScenery(course);
    this.names = plan.names;
    this.strips = [];
    this.decorStrips = Object.entries(plan.items).map(([type, list]) =>
      new Strip(make(decor[type].fn), mat, list, road, decor[type].half * 1.3));
    const byType = {};
    for (const o of course.obstacles) (byType[o.type] ??= []).push(o);
    // At night whatever can hurt is a little brighter than the rest.
    const hazard = this.hazard = dark ? new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x2c2018 }) : mat;
    const behind = (list) => (list[0].kind === "S" ? BAR_GONE : undefined);
    for (const [type, list] of Object.entries(byType)) this.strips.push(new Strip(make((b) => buildObstacle(b, type)), hazard, list, road, 1, behind(list)));

    const flat = this.flat = new THREE.MeshBasicMaterial({ vertexColors: true });
    for (const kind of "JSB") {
      const list = course.obstacles.filter((o) => o.kind === kind).map((o) => ({ s: o.s - MARK_BEFORE, x: o.x }));
      if (list.length) this.strips.push(new Strip(make(marks[kind]), flat, list, road));
    }
    if (dark) for (const list of Object.values(byType)) this.strips.push(new Strip(make(edges[list[0].kind], list[0].box.y1), flat, list, road, 1, behind(list)));
    if (course.boosts.length) this.strips.push(new Strip(make(marks.boost), flat, course.boosts, road));
    this.moverMarks = pool(make(marks.B), flat, 12, road);

    this.props = plan.props.map((p) => {
      const o = new THREE.Mesh(make(landmarks[p.model]), mat);
      o.position.set(p.x, 0, -p.s);
      o.rotation.y = p.ry;
      road.add(o);
      return { o, s: p.s, half: p.half };
    });
    this.buildSigns(plan.signs);
    const arch = new THREE.Mesh(make(landmarks.finishArch), mat);
    arch.position.z = -course.L;
    road.add(arch);
    this.props.push({ o: arch, s: course.L, half: 2 });

    this.buildMovers();
    this.dates = pool(make(date), mat, 80, road);
    this.kleija = pool(make(kleija), mat, 4, road);
    const disc = new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2);
    this.shadows = pool(disc, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.26, depthWrite: false }), SHADOWS, scene);
    this.people = new People(course, plan, mat, road);
    this.puffs = pool(new THREE.IcosahedronGeometry(0.16, 0), new THREE.MeshLambertMaterial({ color: mood.side, transparent: true, opacity: 0.7 }), 10, scene);
    this.dust = [];
    // Air lines beside the track during a boost.
    this.lines = pool(new THREE.BoxGeometry(0.035, 0.035, 2.4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }), 10, scene);

    this.finish = new FinishLandmark(course, mood, scene, Boolean(dark));
    this.backdrop = backdrops[course.id] ? new Backdrop(course, backdrops[course.id], mood, scene) : null;
    this.drift = new Drift(course.id, scene, Boolean(dark));
    this.hero = new Hero();
    scene.add(this.hero.root);
    this.total = course.dates.length;
    this.night = dark ? new Night(this) : null;
  }

  buildSigns(signs) {
    if (!signs.length) return;
    const names = [...new Set(signs.map((s) => s.name))];
    const wood = new THREE.Mesh(make((b) => {
      for (const o of signs) b.at({ x: o.x, z: -o.s }, () => {
        b.box(3.3, 1.12, 0.12, 0x6e4a2b, 0, 2.2, 0);
        for (const x of [-1.3, 1.3]) b.box(0.12, 2.7, 0.12, 0x6e4a2b, x, 1.35, -0.08);
      });
    }), this.mat);
    const pos = [], uv = [], idx = [];
    signs.forEach((o, k) => {
      const i = names.indexOf(o.name), u = (i % BOARD.cols) / BOARD.cols;
      const h = Math.floor(512 / BOARD.rows) / 512, v = 1 - Math.floor(i / BOARD.cols) * h;
      for (const [x, y] of [[-1.6, -0.5], [1.6, -0.5], [1.6, 0.5], [-1.6, 0.5]]) {
        pos.push(o.x + x, 2.2 + y, -o.s + 0.075);
        uv.push(u + (x > 0 ? 0.5 : 0), y > 0 ? v : v - h);
      }
      idx.push(...[0, 1, 2, 0, 2, 3].map((n) => n + k * 4));
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    const text = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: boardAtlas(names) }));
    this.road.add(wood, text);
  }

  buildMovers() {
    const { mover } = this.course.meta;
    const add = (fn, cap = 8, material = this.hazard) => pool(make(fn), material, cap, this.road);
    if (mover === "teacherChase") {
      this.chase = new Chase(this.course, this.plan, this.hazard, this.road);
      this.moverPools = [];
    } else if (mover === "camel") {
      this.camels = COATS.map((c) => [0, 1].map((pose) => add((b) => camel(b, c, { pose }), 6)));
      this.moverPools = this.camels.flat();
    } else if (mover === "waterSpray") {
      const jet = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x1a2a30 });
      this.jets = add((b) => buildObstacle(b, "sprayJet"), 6, jet);
      this.vents = add((b) => {
        b.cyl(0.85, 0.9, 0.08, 18, 0x4b5560, 0, 0.04, 0);
        b.cyl(0.7, 0.7, 0.1, 18, 0x9fdcec, 0, 0.045, 0);
        for (let i = -2; i <= 2; i++) b.box(1.36 - Math.abs(i) * 0.2, 0.05, 0.08, 0x4b5560, 0, 0.1, i * 0.26);
      }, 10);
      this.bubbles = add((b) => { for (let i = 0; i < 5; i++) b.sph(0.13, 0xffffff, Math.cos(i * 1.26) * 0.45, 0, Math.sin(i * 1.26) * 0.45, { ws: 6, hs: 4 }); }, 10);
      this.moverPools = [this.jets, this.vents, this.bubbles];
    } else {
      this.single = add((b) => buildObstacle(b, mover), 8);
      this.moverPools = [this.single];
    }
  }

  updateMovers(s, time, shadow) {
    const counts = new Map(this.moverPools.map((p) => [p, 0]));
    const put = (mesh, ...a) => { const n = counts.get(mesh); if (n < mesh.instanceMatrix.count) { setInstance(mesh, n, ...a); counts.set(mesh, n + 1); } };
    let nMarks = 0;
    for (const m of this.course.movers) {
      const d = m.s - s;
      if (d < -14 || d > VIEW.spawn) continue;
      let x = moverX(m, d), z = -m.s;
      if (d <= m.settle) setInstance(this.moverMarks, nMarks++, m.toX, 0, -(m.s - MARK_BEFORE));
      if (m.motion === "cross") {
        const dir = Math.sign(m.toX - m.fromX) || 1;
        if (this.chase) { this.chase.cross(m, d < -2 ? x + dir * (-2 - d) * 0.3 : x, d); continue; }
        if (d < -2) x += dir * (-2 - d) * 0.3; // keeps walking calmly
        const step = Math.floor(Math.abs(x - m.fromX) / 0.5) % 2;
        put(this.camels ? this.camels[m.variant][step] : this.single, x, 0, z, 0, dir > 0 ? 0 : Math.PI, 0);
        shadow(x, z + s, 1.0, 0.45);
      } else if (m.motion === "roll") {
        const dv = 1.35 * d;
        if (dv > VIEW.spawn) continue;
        put(this.single, x, 0.92, -(s + dv), -dv / 0.9, 0, 0);
        shadow(x, -dv, 0.8, 0.75);
      } else {
        const bubble = 0.12 + Math.abs(Math.sin(time * 5 + m.s)) * 0.22;
        for (const lane of new Set([m.fromX, m.toX])) {
          put(this.vents, lane, 0, z);
          if (d < 60 && d > -2) put(this.bubbles, lane, bubble, z, 0, time * 2, 0);
        }
        const first = d < m.settle + SPRAY.show && d > m.settle + SPRAY.change, last = d <= m.settle + SPRAY.change && d > -2;
        if (first || last) put(this.jets, first ? m.fromX : m.toX, 0, z, 0, time * 1.5, 0, 1, 0.94 + Math.sin(time * 14 + m.s) * 0.06, 1);
      }
    }
    for (const [mesh, n] of counts) finish(mesh, n);
    finish(this.moverMarks, nMarks);
  }

  // view: { mode, calm, low, face, setback, pixels }
  update(sim, dt, time, view) {
    const { s } = sim, { course } = this;
    this.road.position.z = s;
    this.ground.update(s);
    for (const o of this.strips) o.update(s);
    for (const o of this.decorStrips) o.update(s, view.low);
    for (const p of this.props) p.o.visible = p.s - s < VIEW.spawn + p.half && p.s - s > -12 - p.half;

    let shadows = 0;
    const shadow = (x, z, rx, rz) => { if (shadows < SHADOWS) setInstance(this.shadows, shadows++, x, 0.022, z, 0, 0, 0, rx, 1, rz); };
    const lift = 1 - Math.min(0.5, sim.y * 0.3);
    shadow(sim.x, 0, 0.42 * lift, 0.36 * lift);
    this.chase?.begin(s, dt, time, view.calm, shadow);
    this.updateMovers(s, time, shadow);
    this.chase?.update(sim.x);
    this.people.update(s, sim.x, time, view, shadow);
    finish(this.shadows, shadows);

    let n = 0;
    for (const d of course.dates) {
      if (d.taken || d.s < s - 8 || d.s > s + 100 || n >= 80) continue;
      setInstance(this.dates, n++, d.x, d.y, -d.s, 0, time * Math.PI + d.index * 0.5, 0.18, 1.15);
    }
    finish(this.dates, n);
    n = 0;
    for (const k of course.kleijas) {
      if (k.taken || k.s < s - 8 || k.s > s + VIEW.spawn) continue;
      setInstance(this.kleija, n++, k.x, k.y + Math.sin(time * 2.4) * 0.08, -k.s, 0, Math.sin(time * 1.5) * 0.7, 0, 1.15);
    }
    finish(this.kleija, n);

    this.updateDust(sim, dt);
    const lines = sim.pace && sim.phase === "run" && !view.calm ? 10 : 0;
    for (let i = 0; i < lines; i++) setInstance(this.lines, i, (i % 2 ? 1 : -1) * (4 + (i * 7) % 5 * 0.5), 0.6 + (i * 3) % 5 * 0.7, (i * 3.4 + s * 1.7) % 34 - 30);
    finish(this.lines, lines);
    this.finish.update(s, time, sim.x, view.calm, view.setback);
    this.backdrop?.update(s);
    this.drift.update(s, time);

    const mode = view.mode ?? (sim.phase === "won" ? "win" : sim.phase === "lost" ? "sit"
      : sim.sliding || sim.falling ? "slide" : sim.airborne ? "jump" : "run");
    this.hero.pose({
      mode, dt, time, v: Math.max(2.5, sim.v), x: sim.x, y: sim.y, sinceHit: sim.sinceHit,
      lean: sim.laneT < 1 ? Math.sign(LANE_X[sim.lane] - sim.laneFrom) * 0.18 : 0,
      blink: sim.protect > 0 && sim.phase !== "lost", calm: view.calm, share: sim.dates / this.total, face: view.face,
    });
    this.night?.update(sim, dt, time, view);
  }

  // Near miss: a small puff at the hero's side.
  burst(sim, calm) {
    for (let i = 0; i < (calm ? 1 : 5); i++) this.dust.push({ x: sim.x + (calm ? 0 : (i - 2) * 0.25), s: sim.s, age: 0, calm });
  }

  updateDust(sim, dt) {
    if (sim.sliding && dt > 0 && (this.dustWait = (this.dustWait ?? 0) - dt) <= 0) {
      this.dustWait = MOVE.slideTime / 9;
      this.dust.push({ x: sim.x + (Math.random() - 0.5) * 0.4, s: sim.s, age: 0 });
    }
    this.dust = this.dust.filter((p) => (p.age += dt) < (p.calm ? 0.3 : 0.5)).slice(-10);
    this.dust.forEach((p, i) => p.calm
      ? setInstance(this.puffs, i, p.x, 0.15, 0.3)
      : setInstance(this.puffs, i, p.x, 0.12 + p.age * 0.7, sim.s - p.s + 0.3, p.age * 3, 0, 0, 0.5 + p.age * 1.6));
    finish(this.puffs, this.dust.length);
  }

  dispose() {
    const seen = new Set();
    this.scene.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
      for (const x of [o.geometry, o.material, o.material?.map]) if (x && !seen.has(x)) { seen.add(x); x.dispose(); }
    });
    this.scene.clear();
  }
}

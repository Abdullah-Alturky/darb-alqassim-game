// Game rules only: no rendering, no DOM, no timers. Tests run this same file in Node.
import { LANE_X, MOVE, HIT, HERO_BOX, PICKUP, STOP_DISTANCE, STAR_DATES, REWARD, BOOST } from "./data.js";
import { buildCourse, jumpY, moverX, smoothstep } from "./course.js";

const MAX_STEP = 1 / 60;
const MAX_FRAME = 0.1;

export class Sim {
  constructor(levelId, mode) {
    this.course = buildCourse(levelId, mode);
    this.reset();
  }

  reset() {
    this.s = 0;
    this.time = 0;
    this.phase = "run"; // run, finish, won, lost
    this.phaseTime = 0;
    this.hearts = HIT.hearts;
    this.protect = 0;
    this.sinceHit = Infinity;
    this.dates = 0;
    this.kleijas = 0;
    this.score = 0;
    this.multiplier = 1;
    this.streak = 0;                // dates since the last hit
    this.leftAt = [-9, -9, -9];     // when the hero last left each lane
    this.hitRow = -1;
    this.nextRow = 0;               // first row not passed yet
    this.pace = null; // temporary speed change: { factor, left, ramp }
    this.v = this.course.speed(0);
    this.lane = 1;
    this.x = 0;
    this.laneFrom = 0;
    this.laneT = 1;
    this.laneDur = MOVE.laneTime;
    this.y = 0;
    this.jumpT = -1;      // -1 on the ground
    this.falling = false; // fast fall requested in the air
    this.slideT = -1;     // -1 not sliding
    this.want = null;     // buffered command
    this.wantFor = 0;
    this.events = [];
    for (const d of this.course.dates) d.taken = false;
    for (const k of this.course.kleijas) k.taken = false;
  }

  get L() { return this.course.L; }
  get sliding() { return this.slideT >= 0; }
  get airborne() { return this.jumpT >= 0 || this.falling; }
  get low() { return this.sliding || this.falling; }
  get height() { return this.low ? HERO_BOX.hSlide : HERO_BOX.h; }
  get progress() { return Math.min(1, this.s / this.L); }

  emit(type, data) { this.events.push({ type, ...data }); }

  // Score is separate from the date counter, so the stars never depend on it.
  addScore(points, reason) {
    const gained = Math.round(points * this.multiplier);
    this.score += gained;
    this.emit("score", { gained, reason, multiplier: this.multiplier });
  }

  addStreak() {
    this.streak += 1;
    this.setMultiplier(REWARD.steps.filter((k) => this.streak >= k.streak).at(-1).x);
  }

  setMultiplier(m) {
    if (m === this.multiplier) return;
    this.multiplier = m;
    this.emit("multiplier", { multiplier: m });
  }

  // Runs at factor x speed for some seconds, then returns to normal within "ramp" seconds.
  setPace(factor, seconds, ramp = 0.4) { this.pace = { factor, left: seconds + ramp, ramp }; this.emit("pace", { factor }); }

  paceFactor() {
    const p = this.pace;
    return p ? 1 + (p.factor - 1) * Math.min(1, p.left / Math.max(p.ramp, 1e-6)) : 1;
  }

  // --- commands -----------------------------------------------------------
  move(dir) {
    if (this.phase !== "run") return;
    const lane = this.lane + dir;
    if (lane < 0 || lane > 2) return;
    this.leftAt[this.lane] = this.time;
    this.lane = lane;
    this.laneFrom = this.x;
    this.laneT = 0;
    this.laneDur = Math.max(0.06, MOVE.laneTime * Math.abs(LANE_X[lane] - this.x) / 2.2);
    this.emit("lane", { dir });
  }

  jump() {
    if (this.phase !== "run") return;
    if (this.airborne) { this.want = "jump"; this.wantFor = MOVE.buffer; return; }
    if (this.sliding && this.underBar()) { this.want = "jump"; this.wantFor = Infinity; return; }
    this.slideT = -1;
    this.jumpT = 0;
    this.want = null;
    this.emit("jump");
  }

  slide() {
    if (this.phase !== "run") return;
    if (this.airborne) {
      this.falling = true;
      this.jumpT = -1;
      this.want = null;
      return;
    }
    if (this.sliding) { this.want = "slide"; this.wantFor = MOVE.buffer; return; }
    this.startSlide();
  }

  startSlide() {
    this.slideT = 0;
    this.want = null;
    this.emit("slide");
  }

  // --- simulation ---------------------------------------------------------
  update(frame) {
    let left = Math.min(frame, MAX_FRAME);
    while (left > 1e-9) {
      const dt = Math.min(left, MAX_STEP);
      this.step(dt);
      left -= dt;
    }
  }

  slowFactor() {
    const t = this.sinceHit;
    if (t < HIT.slowHold) return HIT.slowFactor;
    const k = Math.min(1, (t - HIT.slowHold) / HIT.slowRamp);
    return HIT.slowFactor + (1 - HIT.slowFactor) * k;
  }

  step(dt) {
    this.time += dt;
    this.phaseTime += dt;
    this.sinceHit += dt;
    if (this.protect > 0) this.protect = Math.max(0, this.protect - dt);
    this.stepBody(dt);

    if (this.phase === "run") {
      this.v = this.course.speed(this.s) * this.slowFactor() * this.paceFactor();
      if (this.pace && (this.pace.left -= dt) <= 0) { this.pace = null; this.emit("paceEnd"); }
      this.s += this.v * dt;
      this.collide();
      if (this.phase === "run") { this.collect(); this.passRows(); }
      if (this.phase === "run" && this.s >= this.L) {
        this.setPhase("finish");
        this.brake = (this.v * this.v) / (2 * STOP_DISTANCE);
      }
    } else if (this.phase === "finish") {
      this.v = Math.max(0, this.v - this.brake * dt);
      this.s = Math.min(this.L + STOP_DISTANCE, this.s + this.v * dt);
      if (this.v === 0 && !this.airborne && !this.sliding) this.setPhase("won");
    } else {
      this.v = 0;
    }
  }

  setPhase(p) { this.phase = p; this.phaseTime = 0; this.want = null; this.emit(p); }

  stepBody(dt) {
    if (this.laneT < 1) {
      this.laneT = Math.min(1, this.laneT + dt / this.laneDur);
      const to = LANE_X[this.lane];
      this.x = this.laneT >= 1 ? to : this.laneFrom + (to - this.laneFrom) * smoothstep(this.laneT);
    }

    if (this.falling) {
      this.y -= MOVE.fastFall * dt;
      if (this.y <= 0) {
        this.y = 0;
        this.falling = false;
        this.emit("land");
        if (this.phase === "run") this.startSlide();
      }
    } else if (this.jumpT >= 0) {
      this.jumpT += dt;
      this.y = jumpY(this.jumpT);
      if (this.jumpT >= MOVE.jumpTime) {
        this.jumpT = -1;
        this.y = 0;
        this.emit("land");
      }
    } else if (this.slideT >= 0) {
      this.slideT += dt;
      if (this.slideT >= MOVE.slideTime) this.slideT = -1;
    }

    if (this.want) {
      this.wantFor -= dt;
      const ready = !this.airborne && (this.want === "jump"
        ? !(this.sliding && this.underBar())
        : !this.sliding);
      if (ready) { const w = this.want; this.want = null; this[w](); }
      else if (this.wantFor <= 0) this.want = null;
    }
  }

  nearRows() {
    const { rows, level } = this.course;
    const i = Math.round((this.s - rows[0].s) / level.gap);
    const out = [];
    for (let k = i - 1; k <= i + 1; k++) if (rows[k]) out.push(rows[k]);
    return out;
  }

  overlaps(x, s, box) {
    return Math.abs(this.x - x) < (box.w + HERO_BOX.w) / 2
      && Math.abs(this.s - s) < (box.d + HERO_BOX.d) / 2
      && this.y < box.y1 && this.y + this.height > box.y0;
  }

  underBar() {
    return this.nearRows().some((r) => r.obstacles.some((o) => o.kind === "S"
      && Math.abs(this.x - o.x) < (o.box.w + HERO_BOX.w) / 2
      && Math.abs(this.s - o.s) < (o.box.d + HERO_BOX.d) / 2));
  }

  collide() {
    if (this.protect > 0) return;
    for (const row of this.nearRows()) {
      for (const o of row.obstacles) if (this.overlaps(o.x, o.s, o.box)) return this.hit(o);
      for (const m of row.moving) {
        if (this.overlaps(moverX(m, m.s - this.s), m.s, m.box)) return this.hit(m);
      }
    }
  }

  hit(o) {
    this.hearts -= 1;
    this.protect = HIT.protect;
    this.sinceHit = 0;
    this.hitRow = o.row;
    this.streak = 0;
    this.setMultiplier(1);
    this.emit("hit", { target: o.type, hearts: this.hearts });
    if (this.hearts <= 0) this.setPhase("lost");
  }

  collect() {
    const cy = this.y + this.height / 2;
    const near = (o, r) => {
      const dx = o.x - this.x, dy = o.y - cy, ds = o.s - this.s;
      return dx * dx + dy * dy + ds * ds < r * r;
    };
    for (const row of this.nearRows()) {
      for (const d of row.dates) {
        if (!d.taken && near(d, PICKUP.date)) { d.taken = true; this.dates += 1; this.emit("date"); this.addStreak(); this.addScore(REWARD.date, "date"); }
      }
      const k = row.kleija;
      if (k && !k.taken && near(k, PICKUP.kleija)) {
        k.taken = true;
        this.kleijas += 1;
        const full = this.hearts >= HIT.hearts;
        if (full) this.addScore(REWARD.fullKleija, "kleija"); else this.hearts += 1;
        this.emit("kleija", { full });
      }
    }
  }

  // Boost lanes and near misses are decided at the moment the hero passes a row.
  passRows() {
    const { rows } = this.course;
    for (; rows[this.nextRow]?.s <= this.s; this.nextRow++) {
      const row = rows[this.nextRow];
      if (row.boostLane >= 0 && Math.abs(this.x - LANE_X[row.boostLane]) < BOOST.catchX) {
        this.setPace(BOOST.factor, BOOST.hold, BOOST.ramp);
        this.emit("boost");
        this.addScore(REWARD.boost, "boost");
      }
      if (this.hitRow === row.index || this.protect > 0) continue;
      const hazard = [0, 1, 2].filter((l) => row.cells[l] !== "." || row.moving.some((m) => m.toLane === l));
      if (hazard.some((l) => l !== this.lane && this.time - this.leftAt[l] <= REWARD.nearWindow)) {
        this.emit("near", { gained: REWARD.near * this.multiplier });
        this.addScore(REWARD.near, "near");
      }
    }
  }

  // --- results ------------------------------------------------------------
  stars() {
    const won = this.phase === "won" || this.phase === "finish";
    return [won, won && this.dates >= STAR_DATES * this.course.dates.length, won && this.hearts >= HIT.hearts];
  }

  // Debug and test helper: continue from a given distance.
  jumpTo(s) {
    this.s = Math.max(0, Math.min(s, this.L));
    this.nextRow = this.course.rows.findIndex((r) => r.s > this.s);
    if (this.nextRow < 0) this.nextRow = this.course.N;
  }
}

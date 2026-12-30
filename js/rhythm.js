// Beat scheduler. Pure time arithmetic on the audio clock: no sound, no timers, so Node can test it.
// Call pump(now) often; it returns every step that must be queued up to now + ahead.
export class Rhythm {
  // steps: steps in one bar; perBeat: steps in one beat; glide: largest tempo change per step (share).
  constructor({ steps = 16, perBeat = 4, ahead = 0.15, lead = 0.06, glide = 0.04 } = {}) {
    Object.assign(this, { steps, perBeat, ahead, lead, glide });
    this.running = false;
    this.count = 0; // steps queued since the last rewind
    this.next = 0;
    this.queued = [];
    this.bpm = this.target = 100;
  }

  setTempo(bpm) { if (Number.isFinite(bpm) && bpm > 0) this.target = bpm; }
  get stepTime() { return 60 / this.bpm / this.perBeat; }

  // Continues with the step after the last one heard. Nothing is queued for the time in between.
  start(now) {
    if (this.running) return;
    this.running = true;
    this.bpm = this.target;
    this.next = now + this.lead;
  }

  // Steps that were queued but not yet heard are cancelled by the caller, so they come again after the pause.
  stop(now) {
    if (!this.running) return;
    this.running = false;
    this.count -= this.queued.filter((t) => t > now).length;
    this.queued = [];
  }

  rewind() { this.count = 0; }

  pump(now) {
    if (!this.running) return [];
    // After a stall the beat moves on from now: late steps are never fired together.
    if (this.next < now) this.next = now + 0.01;
    const out = [];
    this.queued = this.queued.filter((t) => t > now);
    while (this.next < now + this.ahead) {
      out.push({ time: this.next, step: this.count % this.steps, bar: Math.floor(this.count / this.steps) });
      this.queued.push(this.next);
      this.count += 1;
      const limit = this.bpm * this.glide;
      this.bpm += Math.max(-limit, Math.min(limit, this.target - this.bpm));
      this.next += this.stepTime;
    }
    return out;
  }
}

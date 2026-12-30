// All sounds are synthesised here (design section 9). Nothing plays before the first user gesture.
import { Rhythm } from "./rhythm.js";
import { Voices } from "./voices.js";

const MAX_VOICES = 8;
const TICK = 30; // ms between looks at the drum schedule
const LOUD = 2.4; // whole mix, before the limiter

// Output curve: straight up to 0.7, then bends and never passes 0.95, so nothing can clip.
export function limitCurve(n = 1025) {
  return Float32Array.from({ length: n }, (_, i) => {
    const x = (i / (n - 1) * 2 - 1) * 4, a = Math.abs(x);
    return Math.sign(x) * (a <= 0.7 ? a : 0.7 + 0.25 * Math.tanh((a - 0.7) / 0.25));
  });
}

export class Sound {
  constructor({ muted, drumsMuted }, score = null, wordKeys = []) {
    this.voicesOf = new Voices(wordKeys);
    this.muted = muted;
    this.drumsMuted = drumsMuted;
    this.score = score; // drum pattern from data.js
    this.rhythm = new Rhythm(score ?? {});
    this.queue = new Set();
    this.ctx = null;
    this.voices = 0;
    this.streak = 0;
    this.lastDate = -9;
  }

  // Call from every user gesture: the first one creates the sound, later ones wake it if the system stopped it.
  unlock() {
    if (this.ctx?.state === "closed") this.ctx = null;
    // A finger on the screen counts only when it is lifted; starting earlier would create a blocked sound.
    if (!this.ctx && navigator.userActivation?.isActive === false) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { this.ctx = new AC(); } catch { return; }
      this.master = this.ctx.createGain();
      this.master.gain.value = LOUD;
      const squeeze = this.ctx.createDynamicsCompressor(), scale = this.ctx.createGain(), limit = this.ctx.createWaveShaper();
      squeeze.threshold.value = -10; squeeze.knee.value = 6; squeeze.ratio.value = 12; squeeze.attack.value = 0.003; squeeze.release.value = 0.15;
      scale.gain.value = 0.25; // the curve covers -4 to 4
      limit.curve = limitCurve();
      this.out = this.ctx.createAnalyser();
      this.out.fftSize = 2048;
      this.master.connect(squeeze).connect(scale).connect(limit).connect(this.out).connect(this.ctx.destination);
      const bus = (level) => { const g = this.ctx.createGain(); g.gain.value = level; g.connect(this.master); return g; };
      this.effects = bus(this.muted ? 0 : 1);
      this.drumBus = bus(this.drumsMuted ? 0 : 1); // follows the button
      this.drumGate = this.ctx.createGain();       // fades out on pause
      this.drumGate.gain.value = 0;
      this.drumDuck = this.ctx.createGain();       // lower while a ball rolls by
      this.drumDip = this.ctx.createGain();        // short dip after a hit
      this.drumGate.connect(this.drumDuck).connect(this.drumDip).connect(this.drumBus);
      this.loaded = this.voicesOf.load(this.ctx, this.effects);
      const n = this.ctx.sampleRate;
      this.noise = this.ctx.createBuffer(1, n, n);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
    }
    // "suspended" by the browser, or "interrupted" by a phone call on iOS.
    if (this.ctx.state !== "running") this.ctx.resume().catch((e) => { this.failed = String(e); });
  }

  // Plays one drum hit and one word, and measures what really leaves the game.
  // Returns "silent" (both muted), "blocked" or "running", with the measured peak.
  async check() {
    this.unlock();
    if (!this.ctx) return { state: "blocked", peak: 0 };
    if (this.muted && this.drumsMuted) return { state: "silent", peak: 0 };
    const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
    await Promise.race([this.loaded, wait(1500)]);
    const from = this.ctx.currentTime;
    if (!this.drumsMuted) {
      this.fade(this.drumGate, 1);
      this.strike("doum", from + 0.05, 1);
      this.strike("tak", from + 0.3, 0.8);
    }
    if (!this.say("awlah", { hero: true, level: 0.7 })) this.play("kleija");
    const data = new Float32Array(this.out.fftSize);
    let peak = 0;
    for (let i = 0; i < 45; i++) {
      await wait(20);
      this.out.getFloatTimeDomainData(data);
      for (const v of data) peak = Math.max(peak, Math.abs(v));
    }
    if (!this.rhythm.running) this.fade(this.drumGate, 0);
    const alive = this.ctx.state === "running" && this.ctx.currentTime > from + 0.2;
    return { state: alive && peak > 0.02 ? "running" : "blocked", peak };
  }

  setMuted(m) { this.muted = m; this.fade(this.effects, m ? 0 : 1); }
  setDrumsMuted(m) { this.drumsMuted = m; this.fade(this.drumBus, m ? 0 : 1); }

  // Short ramp instead of a step, so that muting does not click.
  fade(node, to, seconds = 0.02) {
    if (!node) return;
    const t = this.ctx.currentTime, g = node.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(to, t + seconds);
  }

  voice(source, chain, level, at, dur) {
    if (this.voices >= MAX_VOICES) return;
    this.voices += 1;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0008, at + dur);
    [source, ...chain, g, this.effects].reduce((a, b) => { a.connect(b); return b; });
    source.start(at);
    source.stop(at + dur + 0.02);
    source.onended = () => { this.voices -= 1; g.disconnect(); };
  }

  tone(type, f0, f1, dur, level, delay = 0) {
    if (!this.ctx || this.muted) return;
    const at = this.ctx.currentTime + delay, o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, at);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, at + dur);
    this.voice(o, [], level, at, dur);
  }

  hiss(filter, f0, f1, dur, level) {
    if (!this.ctx || this.muted) return;
    const at = this.ctx.currentTime, n = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter();
    n.buffer = this.noise; n.loop = true;
    f.type = filter;
    f.frequency.setValueAtTime(f0, at);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, at + dur);
    this.voice(n, [f], level, at, dur);
  }

  notes(type, list, total, level) {
    const step = total / list.length;
    list.forEach((f, i) => this.tone(type, f, f, step * (i === list.length - 1 ? 1 : 1.2), level, i * step));
  }

  play(name) {
    if (!this.ctx || this.muted) return;
    switch (name) {
      case "date": {
        const t = this.ctx.currentTime;
        this.streak = t - this.lastDate < 0.6 ? Math.min(6, this.streak + 1) : 0;
        this.lastDate = t;
        const k = 2 ** (this.streak / 12);
        this.tone("triangle", 880 * k, 1175 * k, 0.09, 0.18);
        break;
      }
      case "kleija": this.notes("sine", [523, 659, 784], 0.36, 0.28); break;
      case "jump": this.tone("sine", 260, 520, 0.16, 0.2); break;
      case "land": this.hiss("lowpass", 300, 300, 0.07, 0.24); break;
      case "slide": this.hiss("bandpass", 1200, 500, 0.35, 0.32); break;
      case "lane": this.hiss("highpass", 2000, 2000, 0.07, 0.18); break;
      case "hit": this.tone("square", 180, 90, 0.22, 0.3); this.hiss("lowpass", 500, 500, 0.22, 0.3); break;
      case "near": this.hiss("bandpass", 2400, 900, 0.12, 0.16); this.tone("sine", 988, 988, 0.08, 0.16, 0.12); break;
      case "x2": this.notes("triangle", [659, 880], 0.18, 0.22); break;
      case "x3": this.notes("triangle", [659, 880, 1175], 0.24, 0.24); break;
      case "boost": this.hiss("bandpass", 500, 2600, 0.4, 0.2); this.tone("triangle", 330, 660, 0.4, 0.18); break;
      case "spray": this.hiss("bandpass", 1800, 1800, 0.5, 0.12); break;
      case "lost": this.notes("triangle", [392, 330, 262], 0.7, 0.24); break;
      case "won": this.notes("triangle", [523, 659, 784, 1047], 0.8, 0.28); break;
      case "button": this.tone("sine", 660, 660, 0.05, 0.12); break;
    }
  }

  // near: 0 silent to 1 passing by.
  rolling(near) {
    if (!this.ctx) return;
    const duck = near > 0.4 && this.score;
    if (duck !== this.ducked) { this.ducked = duck; this.fade(this.drumDuck, duck ? 0.24 / this.score.level : 1, 0.15); }
    if (near > 0 && !this.roll) {
      const src = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
      src.buffer = this.noise; src.loop = true; f.type = "lowpass"; f.frequency.value = 160; g.gain.value = 0;
      src.connect(f).connect(g).connect(this.effects);
      src.start();
      this.roll = { src, g };
    }
    if (!this.roll) return;
    // The low filter removes most of the energy, so the gain is higher than the heard level.
    this.roll.g.gain.setTargetAtTime(near * 0.1 * 4, this.ctx.currentTime, 0.05);
    if (near <= 0) { this.roll.src.stop(this.ctx.currentTime + 0.3); this.roll = null; }
  }

  // --- drums ----------------------------------------------------------------
  // Call every frame: on while the hero is running. The beat itself follows the audio clock.
  // now: { bpm, groove, layer }. A new layer waits for the next bar.
  drums(on, now) {
    if (!this.score || !this.ctx) return;
    if (!on || this.ctx.state !== "running") { if (this.rhythm.running) this.stopDrums(); return; }
    this.rhythm.setTempo(now.bpm);
    this.groove = this.score.grooves[now.groove];
    this.wanted = now.layer;
    if (this.rhythm.running) return;
    this.rhythm.start(this.ctx.currentTime);
    this.fade(this.drumGate, this.score.level);
    this.pumpDrums();
    this.timer = setInterval(() => this.pumpDrums(), TICK);
  }

  stopDrums(fade = 0.02) {
    if (!this.ctx) return;
    clearInterval(this.timer);
    const now = this.ctx.currentTime;
    this.rhythm.stop(now);
    this.fade(this.drumGate, 0, fade);
    for (const v of this.queue) { try { v.source.stop(v.at > now ? now : now + fade + 0.01); } catch { /* already over */ } }
  }

  rewindDrums() { this.stopDrums(); this.rhythm.rewind(); this.layer = 0; }

  pumpDrums() {
    for (const e of this.rhythm.pump(this.ctx.currentTime)) {
      if (e.step === 0 || this.layer === undefined) this.layer = this.wanted;
      this.beat(this.groove[this.layer][e.bar % 2], e.step, e.time);
    }
  }

  beat(bar, step, at) { for (const name of ["doum", "tak", "ka"]) if (bar[name][step]) this.strike(name, at, bar[name][step]); }

  // Crossing the arch: one closing phrase, then silence.
  drumFill() {
    if (!this.score || !this.ctx || !this.rhythm.running) return;
    const { fill, level } = this.score, step = this.rhythm.stepTime;
    this.stopDrums();
    this.fade(this.drumGate, level, 0.01);
    const at = this.ctx.currentTime + 0.03;
    for (let i = 0; i < fill.steps; i++) this.beat(fill, i, at + i * step);
  }

  dipDrums() {
    if (!this.score || !this.ctx) return;
    const t = this.ctx.currentTime, g = this.drumDip.gain;
    this.fade(this.drumDip, 0.1 / this.score.level, 0.05);
    g.linearRampToValueAtTime(1, t + 0.95);
  }

  say(key, options) { return this.ctx && !this.muted ? this.voicesOf.say(key, options) : 0; }

  strike(name, at, level) {
    const { ctx } = this;
    const part = (source, filter, gain, dur) => {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(gain * level, at + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0008, at + dur);
      (filter ? source.connect(filter) : source).connect(g).connect(this.drumGate);
      const v = { source, at };
      this.queue.add(v);
      source.onended = () => { this.queue.delete(v); g.disconnect(); };
      source.start(at);
      source.stop(at + dur + 0.02);
    };
    const skin = (f0, f1, gain, dur) => {
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(f0, at);
      o.frequency.exponentialRampToValueAtTime(f1, at + dur * 0.6);
      part(o, null, gain, dur);
    };
    const slap = (freq, gain, dur) => {
      const n = ctx.createBufferSource(), f = ctx.createBiquadFilter();
      n.buffer = this.noise; n.loop = true;
      f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 1.2;
      part(n, f, gain, dur);
    };
    if (name === "doum") { skin(130, 58, 0.9, 0.3); slap(320, 0.25, 0.05); }
    if (name === "tak") { skin(420, 300, 0.25, 0.09); slap(2100, 0.6, 0.08); }
    if (name === "ka") slap(3000, 0.4, 0.05);
  }
}

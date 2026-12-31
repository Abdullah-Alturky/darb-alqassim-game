// Recorded words. Loads only the files that the list names; without recordings the game shows text only.
const FOLDER = new URL("../audio/words/", import.meta.url);
const MAX = 2; // words heard at the same time

// "awlah-2.wav" => "awlah"; anything unexpected => null. Takes may have gaps.
export function keyOf(file, keys) {
  const m = /^([a-z]+)-[1-3]\.wav$/.exec(typeof file === "string" ? file : "");
  return m && keys.includes(m[1]) ? m[1] : null;
}

// Random take, but not the same one twice in a row.
export function pickTake(count, last, random = Math.random) {
  if (count < 2) return count - 1;
  const i = Math.floor(random() * (last >= 0 ? count - 1 : count));
  return last >= 0 && i >= last ? i + 1 : i;
}

// Decides whether a word may be heard now. playing: [{ key, hero }]. Returns null (stay silent),
// or the entry to stop first (undefined when nothing has to stop).
export function admit(playing, key, hero) {
  if (playing.some((p) => p.key === key)) return null; // a word never overlaps itself
  if (playing.length < MAX) return undefined;
  return (hero && playing.find((p) => !p.hero)) || null; // the hero is heard before bystanders
}

// The recordings differ in loudness: gain that brings one to the common level without clipping it.
export function evenGain(samples, target = 0.18) {
  let sum = 0, peak = 0;
  for (const v of samples) { sum += v * v; peak = Math.max(peak, Math.abs(v)); }
  const rms = Math.sqrt(sum / Math.max(1, samples.length));
  return rms < 1e-4 ? 1 : Math.min(3, target / rms, 1.4 / peak);
}

export class Voices {
  constructor(keys) { this.keys = keys; this.takes = new Map(); this.last = {}; this.playing = []; }

  async load(ctx, output) {
    this.ctx = ctx; this.output = output;
    try {
      const list = await (await fetch(new URL("index.json", FOLDER))).json();
      await Promise.all(list.map(async (file) => {
        const key = keyOf(file, this.keys);
        if (!key) return;
        try {
          const data = await (await fetch(new URL(file, FOLDER))).arrayBuffer();
          const buffer = await ctx.decodeAudioData(data);
          this.takes.set(key, [...(this.takes.get(key) ?? []), { buffer, even: evenGain(buffer.getChannelData(0)) }]);
        } catch { /* a broken take is skipped */ }
      }));
    } catch { /* no recordings: text only */ }
  }

  // pan: -1 left to 1 right. Returns its length in seconds, or 0 when it is not heard.
  // whole: nothing may cut this word short, and it takes no place from the others.
  say(key, { hero = false, level = 0.7, pan = 0, vary = 0.02, rate = 1, whole = false } = {}) {
    const takes = this.takes.get(key);
    if (!takes?.length) return 0;
    const drop = admit(whole ? this.playing.filter((p) => p.key === key) : this.playing.filter((p) => !p.whole || p.key === key), key, hero);
    if (drop === null) return 0;
    if (drop) this.cut(drop);
    const { ctx } = this, i = this.last[key] = pickTake(takes.length, this.last[key] ?? -1);
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = takes[i].buffer;
    source.playbackRate.value = rate + (Math.random() * 2 - 1) * vary;
    gain.gain.value = level * takes[i].even;
    let tail = source.connect(gain), panner = null;
    if (!hero && ctx.createStereoPanner) { panner = ctx.createStereoPanner(); panner.pan.value = Math.max(-1, Math.min(1, pan)); tail = tail.connect(panner); }
    tail.connect(this.output);
    const entry = { key, hero, whole, source, gain, panner, even: takes[i].even };
    this.playing.push(entry);
    source.onended = () => { this.playing = this.playing.filter((p) => p !== entry); tail.disconnect(); };
    source.start();
    return source.buffer.duration / source.playbackRate.value;
  }

  // A bystander's voice follows him while the hero passes.
  move({ level, pan }) {
    for (const p of this.playing) if (!p.hero) {
      p.gain.gain.setTargetAtTime(level * p.even, this.ctx.currentTime, 0.05);
      p.panner?.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), this.ctx.currentTime, 0.05);
    }
  }
  hush() { for (const p of [...this.playing]) if (!p.hero && !p.whole) this.cut(p); }

  cut(entry) {
    const t = this.ctx.currentTime;
    entry.gain.gain.cancelScheduledValues(t);
    entry.gain.gain.setValueAtTime(entry.gain.gain.value, t);
    entry.gain.gain.linearRampToValueAtTime(0, t + 0.04);
    entry.source.stop(t + 0.05);
    this.playing = this.playing.filter((p) => p !== entry);
  }

  stop() { for (const p of [...this.playing]) this.cut(p); }
}

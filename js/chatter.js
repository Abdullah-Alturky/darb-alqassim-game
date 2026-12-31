// Decides who says which word, and when. No picture and no sound here, so Node can test it.
import { talk, chaseTalk } from "./data.js";
import { people } from "./people.js";

export class Chatter {
  constructor(random = Math.random) {
    this.random = random;
    this.total = this.jokes = 0; // kept for the whole visit, so that jokes stay rare
    this.lastKey = this.lastPerson = null;
    this.reset();
  }

  reset() { this.wait = 1.2; this.sinceHit = Infinity; this.current = this.asked = null; }
  hit() { this.sinceHit = 0; }
  get jokeAllowed() { return (this.jokes + 1) / (this.total + 1) <= talk.jokeShare; }

  // Words that suit this person now; a repeated entry is more likely. The recorded voice is a man's, so men speak.
  wordsFor(o, { hearts }) {
    if (!people[o.who].voice) return [];
    if (o.end) return ["ibtil"];
    const out = ["yabtarim", "yabtarim", "yabtarim", "yabtarim", "ibtil"];
    if (o.act === "walk" && o.zone.souq) out.push("infahdiz", "infahdiz", "infahdiz");
    if (o.who === "sitting") out.push("ijgham", "ijgham", "ijgham");
    if (o.who === "farmer" || (o.zone.dates && (o.who === "seller" || o.who === "buyer"))) out.push("shagal", "shagal");
    if (o.who === "elderBisht" && hearts === 3) out.push("tikanah", "tikanah", "tikanah");
    return out;
  }

  // Jokes come from grown men who can wave, and never at the finish.
  jokeFor(o) {
    if (o.end || !people[o.who].arm) return null;
    const afterHit = this.sinceHit >= talk.afterHit[0] && this.sinceHit <= talk.afterHit[1];
    if (afterHit) return o.zone.souq && o.who === "seller" ? "indizla" : o.who !== "seller" && o.act !== "chat" ? "sarbout" : null;
    return this.sinceHit > talk.afterHit[1] && o.zone.souq && o.act === "chat" && o.who === "manGhutra" ? "samalliji" : null;
  }

  // seen: visible people with d, their distance ahead. quiet: something more important is happening.
  // Returns the word that starts now, or null. "current" is the word on screen.
  update(dt, seen, { quiet, hearts }) {
    this.wait -= dt;
    this.sinceHit += dt;
    // Words of Najran are always spoken to their end.
    if (this.current && ((quiet && !this.current.person.group) || (this.current.left -= dt) <= 0)) this.current = null;
    if (quiet) this.asked = null;
    if (seen[0]?.group) return this.converse(dt, seen, quiet);
    if (quiet || this.current || this.wait > 0 || this.sinceHit < talk.afterHit[0]) return null;
    const near = seen.filter((o) => o.d <= talk.far && o.d >= talk.near && o !== this.lastPerson);
    if (this.jokeAllowed) for (const o of near) {
      const key = this.jokeFor(o);
      if (key && key !== this.lastKey) return this.start(o, key, true);
    }
    const options = near.flatMap((o) => { const list = this.wordsFor(o, { hearts }); return list.map((key) => [o, key, 1 / list.length]); })
      .filter(([, key]) => key !== this.lastKey);
    if (!options.length) return null;
    // Every person is equally likely, however many words suit him.
    let at = this.random() * options.reduce((n, x) => n + x[2], 0);
    const [o, key] = options.find((x) => (at -= x[2]) <= 0) ?? options.at(-1);
    return this.start(o, key, false);
  }

  // Najran: a student asks, then the teacher of the same group answers.
  converse(dt, seen, quiet) {
    const { ask, answer, pause, range, until, last } = chaseTalk;
    const now = this.current?.person;
    if (now && !now.end && (now.d < last || !seen.includes(now))) this.current = null;
    if (quiet || this.current || this.sinceHit < talk.afterHit[0]) return null;
    if (this.asked) {
      if ((this.asked.left -= dt) > 0) return null;
      const teacher = seen.find((o) => o.who === "teacher" && o.group === this.asked.group);
      this.asked = null;
      if (teacher?.d >= until[teacher.place]) return this.start(teacher, answer, false);
    }
    if (this.wait > 0) return null;
    const students = seen.filter((o) => o.who === "student" && o.d >= range[o.place]?.[0] && o.d <= range[o.place][1]);
    if (!students.length) return null;
    const one = students[Math.floor(this.random() * students.length)];
    this.asked = { group: one.group, left: pause };
    return this.start(one, ask, false);
  }

  start(person, key, joke) {
    const gap = person.group ? chaseTalk.gap : person.zone?.souq ? talk.gapSouq : talk.gap;
    this.total += 1;
    if (joke) this.jokes += 1;
    this.lastKey = key; this.lastPerson = person;
    this.wait = gap[0] + this.random() * (gap[1] - gap[0]);
    return this.current = { person, key, joke, left: person.group ? chaseTalk.time : talk.time };
  }
}

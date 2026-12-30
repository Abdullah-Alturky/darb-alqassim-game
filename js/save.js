// Local progress. Any missing, damaged or blocked storage silently means "start fresh".
// Every city is open. Results are stored by id, so levels can be added or reordered without breaking a save.
import { levelMeta } from "./data.js";

export const SAVE_KEY = "darbQassim.v1";
const fresh = () => ({ v: 1, muted: false, drumsMuted: false, buttons: 2, ended: false, best: {} });

export function sanitize(raw) {
  const out = fresh();
  if (!raw || typeof raw !== "object" || raw.v !== 1) return out;
  // Before the separate buttons one tap could silence everything unnoticed, and that was carried along.
  // Those saves (no "buttons" field) start audible once; from then on both choices are kept.
  out.muted = raw.buttons === 2 && raw.muted === true;
  out.drumsMuted = raw.buttons === 2 && raw.drumsMuted === true;
  out.ended = raw.ended === true;
  const best = raw.best && typeof raw.best === "object" ? raw.best : {};
  for (const { id } of levelMeta) {
    const b = best[id];
    if (!b || typeof b !== "object") continue;
    const dates = Number.isFinite(b.dates) ? Math.max(0, Math.min(999, Math.floor(b.dates))) : 0;
    const stars = [0, 1, 2].map((i) => Array.isArray(b.stars) && b.stars[i] === true);
    const score = Number.isFinite(b.score) ? Math.max(0, Math.floor(b.score)) : 0; // older saves have none
    out.best[id] = { dates, stars, score };
  }
  return out;
}

export class Save {
  constructor(storage) {
    this.storage = storage;
    let raw = null;
    try { raw = JSON.parse(storage.getItem(SAVE_KEY)); } catch { /* start fresh */ }
    this.data = sanitize(raw);
  }

  write() {
    try { this.storage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch { /* play without saving */ }
  }

  setMuted(m) { this.data.muted = m; this.write(); }

  setDrumsMuted(m) { this.data.drumsMuted = m; this.write(); }

  setEnded() { this.data.ended = true; this.write(); }
  get complete() { return levelMeta.every((m) => this.data.best[m.id]); }

  // Returns the best score before this win.
  recordWin(id, dates, stars, score = 0) {
    const old = this.data.best[id] ?? { dates: 0, stars: [false, false, false], score: 0 };
    this.data.best[id] = {
      dates: Math.max(old.dates, dates),
      stars: old.stars.map((s, i) => s || stars[i]),
      score: Math.max(old.score, score),
    };
    this.write();
    return old.score;
  }

  get started() { return Object.keys(this.data.best).length > 0; }

  // Date counts can shrink when a level is redesigned, so they are capped at the present number.
  totals(max = {}) {
    const all = Object.entries(this.data.best);
    return {
      dates: all.reduce((n, [id, b]) => n + Math.min(b.dates, max[id] ?? Infinity), 0),
      stars: all.reduce((n, [, b]) => n + b.stars.filter(Boolean).length, 0),
    };
  }
}

// Follows the date lane. Used by the automated tests and by the debug hook (?debug=1&auto=1).
import { MOVE } from "./data.js";

// boost: take the boost lanes instead of the dates beside them. wait: seconds to hesitate, counted from passing a row.
export function autopilot(sim, { boost = false, wait = 0 } = {}) {
  if (sim.phase !== "run") return;
  const { rows } = sim.course;
  // The next row whose obstacle and dates are not yet completely behind the hero.
  const end = (r) => boost && r.boostLane >= 0 ? r.s : Math.max(r.s + 1.1, r.dates.length ? r.dates.at(-1).s : 0);
  const row = rows.find((r) => end(r) > sim.s);
  if (!row) return;
  if (wait && sim.nextRow !== sim.pilotRow) { sim.pilotRow = sim.nextRow; sim.pilotTime = sim.time; }
  if (wait && sim.time - sim.pilotTime < wait) return;
  const lane = boost && row.boostLane >= 0 ? row.boostLane : row.kleijaLane >= 0 ? row.kleijaLane : row.dateLane;
  if (sim.lane !== lane) { sim.move(Math.sign(lane - sim.lane)); return; }
  const d = row.s - sim.s;
  const cell = row.cells[lane];
  if (cell === "J" && !sim.airborne && d > 0 && d <= sim.v * MOVE.jumpTime / 2) sim.jump();
  if (cell === "S" && !sim.airborne && !sim.sliding && d > 0 && d <= sim.v * MOVE.slideTime / 2) sim.slide();
}

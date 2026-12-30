// Keyboard (physical keys, so Arabic layouts work) and swipes on the canvas.
const KEYS = {
  ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
  ArrowUp: "jump", KeyW: "jump", Space: "jump", ArrowDown: "slide", KeyS: "slide",
};
const SWIPE = 24, RATIO = 1.2;

// Direction of a finger movement in screen pixels, or null while it is too short or too diagonal.
export function swipeOf(dx, dy) {
  const ax = Math.abs(dx), ay = Math.abs(dy);
  if (Math.max(ax, ay) < SWIPE) return null;
  if (ax >= ay * RATIO) return dx > 0 ? "right" : "left";
  if (ay >= ax * RATIO) return dy > 0 ? "slide" : "jump";
  return null;
}
export const keyAction = (code) => KEYS[code] ?? null;

export function listen(canvas, { playing, action, escape, gesture }) {
  addEventListener("keydown", (e) => {
    gesture("keys");
    if (e.code === "Escape") { if (!e.repeat) escape(); return; }
    const a = keyAction(e.code);
    if (!a || !playing() || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    if (!e.repeat) action(a);
  });

  let id = null, x = 0, y = 0, done = false;
  canvas.addEventListener("pointerdown", (e) => {
    gesture(e.pointerType === "mouse" ? "keys" : "touch");
    if (id !== null && !e.isPrimary) return;
    id = e.pointerId; x = e.clientX; y = e.clientY; done = false;
    try { canvas.setPointerCapture(id); } catch { /* synthetic events */ }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerId !== id || done || !playing()) return;
    const a = swipeOf(e.clientX - x, e.clientY - y);
    if (a) { done = true; action(a); }
  });
  const end = (e) => { if (e.pointerId === id) id = null; };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  // A finger only counts as a gesture when it is lifted, so every kind of end is used too.
  for (const type of ["pointerdown", "pointerup", "touchend", "click"]) addEventListener(type, () => gesture(null), true);
}

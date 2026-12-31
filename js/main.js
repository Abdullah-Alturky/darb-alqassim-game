// Starts the game and connects simulation, picture, interface, sound and saving.
import { levelMeta, nextLevel, hints, drums, modes, words, chaseWords, chaseTalk, heroWords, JUMP_WORD_TIME, talk, cheers, SPRAY } from "./data.js";
import { buildCourse } from "./course.js";
import { Sim } from "./sim.js";
import { Save } from "./save.js";
import { Sound } from "./audio.js";
import { listen } from "./input.js";
import { UI } from "./ui.js";
import { World } from "./world.js";
import { Stage } from "./stage.js";
import { Chatter } from "./chatter.js";
import { people } from "./people.js";

const COUNT_STEP = 0.6;
const WIN_POSE = 1.5;

const storage = (() => { try { return window.localStorage; } catch { return null; } })();
const save = new Save(storage);
const allWords = { ...words, ...chaseWords };
const sound = new Sound(save.data, drums, Object.keys(allWords));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const query = new URLSearchParams(location.search);

// Number of dates of every city, for each mode.
const totals = Object.fromEntries(Object.keys(modes).map((mode) => [mode, Object.fromEntries(levelMeta.map((m) => [m.id, buildCourse(m.id, mode).dates.length]))]));
let stage, world, sim, state = "loading"; // loading, menu, play, count, pause, lost, won
let time = 0, finishTime = 0, countLeft = 0, last = 0, dirty = true;
let device = matchMedia("(pointer: coarse)").matches ? "touch" : "keys";
let note = { text: "", left: 0 }, reward = { text: "", left: 0 }, nameIndex = 0, final = false;
const chatter = new Chatter();
let word = null; // { text, left, side, at } shown beside the hero

const ui = new UI({
  go, run,
  level: (id) => load(id),
  mode(name) { save.setMode(name); ui.totals = totals[name]; ui.map(save); },
  mute() { save.setMuted(!save.data.muted); sound.setMuted(save.data.muted); showMutes(); },
  drums() { save.setDrumsMuted(!save.data.drumsMuted); sound.setDrumsMuted(save.data.drumsMuted); showMutes(); },
  pause,
  press() { sound.unlock(); sound.play("button"); },
}, totals[save.mode]);

function cheer(text, seconds = 0.9) { reward = { text, left: seconds }; }
function say(text, seconds) { note = { text, left: seconds }; ui.message(text); }

function go(screen) {
  if (screen === "map") ui.map(save);
  if (screen === "start") { ui.start(save); showMutes(); }
  if (screen === "map") ui.message("");
  if (state !== "menu") { // leaving a level: the menu shows Buraydah again
    state = "menu";
    ui.hudVisible(false); ui.count(0); say("", 0);
    if (screen === "start" || sim.course.id !== "buraydah" || sim.s > 0) prepare("buraydah");
  }
  ui.show(screen);
}

function run(action) {
  if (action === "resume") resume();
  if (action === "retry") load(sim.course.id);
  if (action === "next") {
    const next = nextLevel(sim.course.id);
    if (save.complete && !save.now.ended) ending();
    else if (next) load(next.id);
    else go("map");
  }
  if (action === "end") ending();
  if (action === "check") checkSound();
  if (action === "unmute") { save.setMuted(false); sound.setMuted(false); sound.play("button"); showMutes(); }
}

function showMutes(text) { ui.setMuted(save.data); ui.soundNote(save.data, text); }

async function checkSound() {
  showMutes("نجرب...");
  const { state: now } = await sound.check();
  const { muted, drumsMuted } = save.data;
  showMutes(now === "silent" ? "الصوت والطبول مكتومان. شغلهما من الأزرار فوق."
    : now === "blocked" ? "المتصفح موقف الصوت. اضغط مرة ثانية، أو حدّث الصفحة."
      : muted ? "الطبول تعمل، لكن الصوت مكتوم من زره."
        : drumsMuted ? "الصوت يعمل، لكن الطبول مكتومة من زرها."
          : "الصوت يعمل. ما سمعت شيء؟ ارفع صوت جهازك، وتأكد أن الصفحة غير مكتومة في المتصفح.");
}

function ending() { save.setEnded(); ui.end(save.totals(totals[save.mode]), save.missing); ui.show("end"); }

function prepare(id) {
  if (sim?.course.id === id && sim.course.mode === save.mode) sim.reset();
  else {
    world?.dispose();
    stage.renderer.renderLists.dispose();
    sim = new Sim(id, save.mode);
    world = new World(sim.course, { night: query.get("night") !== "0" });
    stage.setNight(Boolean(world.night));
    document.body.classList.toggle("night", Boolean(world.night));
  }
  world.hero.reset();
  sound.rolling(0);
  sound.rewindDrums();
  sound.voicesOf.stop();
  finishTime = 0; nameIndex = 0; dirty = true;
  chatter.reset(); ui.bubble("");
  final = winSound = false; word = null; reward.left = 0;
  stage.kick = 0;
  stage.x = stage.free = 0;
  stage.avg = 16; stage.slow = 0;
}

let loadingId = 0;
function load(id) {
  const same = sim?.course.id === id && sim.course.mode === save.mode, ticket = ++loadingId;
  const begin = () => {
    if (ticket !== loadingId) return;
    prepare(id);
    ui.beginLevel(id);
    ui.hud(sim);
    ui.hudVisible(true);
    ui.show(null);
    state = "play";
    last = performance.now();
    say(sim.course.meta.name, 1.5);
  };
  if (same) return begin();
  state = "loading";
  ui.show("loading");
  setTimeout(begin, 40); // lets the loading text appear
}

function pause() {
  if (state !== "play" && state !== "count") return;
  if (sim.phase !== "run") return;
  state = "pause";
  sound.stopDrums();
  sound.voicesOf.stop();
  sound.rolling(0);
  ui.count(0);
  showMutes();
  ui.show("pause");
}

function resume() {
  state = "count";
  countLeft = 3 * COUNT_STEP;
  ui.show(null);
}

function act(a) {
  if (a === "left") sim.move(-1);
  if (a === "right") sim.move(1);
  if (a === "jump") sim.jump();
  if (a === "slide") sim.slide();
}

// The teacher's last word is heard to its end before the win sound and the result.
let winSound = false;
const speaking = () => sim.phaseTime < chaseTalk.finish.wait && sound.voicesOf.playing.some((p) => p.key === chaseTalk.finish.key);

function handleEvents() {
  for (const e of sim.events.splice(0)) {
    if (e.type !== "won") sound.play(e.type); else winSound = true;
    if (heroWords[e.type]) sound.say(heroWords[e.type].key, { hero: true, ...heroWords[e.type] });
    if (e.type === "jump") word = { text: words.awlah, left: JUMP_WORD_TIME, side: freeSide() };
    if (e.type === "kleija" && e.full) say("قلوبك كاملة", 1.2);
    if (e.type === "kleija" && !e.full) say("رجع لك قلب", 1.2);
    if (e.type === "near") { cheer(`${words.nitaq} +${e.gained}`); world.burst(sim, reduced.matches); }
    if (e.type === "boost") cheer(words.yabtarim);
    if (e.type === "hit") { cheer(words.shangal, 1); sound.dipDrums(); chatter.hit(); }
    if (e.type === "finish") sound.drumFill();
    if (e.type === "lost") sound.stopDrums(0.15);
    if (e.type === "multiplier" && e.multiplier > 1) { sound.play(`x${e.multiplier}`); cheer(e.multiplier === 2 ? cheers.double : cheers.triple); }
    if (e.type === "won") sim.oldScore = save.recordWin(sim.course.id, sim.dates, sim.stars(), sim.score);
  }
}

// Outer side of the track. In the middle the word stays low, over road already passed.
function freeSide() {
  if (sim.lane !== 1) return sim.lane - 1;
  const row = sim.course.rows.find((r) => r.s > sim.s + 2);
  return row?.dateLane === 2 ? -1 : 1;
}

function drawWord(dt, calm) {
  if (word) word.left -= dt;
  if (!word || word.left <= 0 || (state !== "play" && state !== "pause")) { word = null; ui.pop(""); return; }
  // With reduced motion the word stays where it appeared.
  if (!calm || !word.at) word.at = stage.project(sim.x + word.side * 0.45, sim.lane === 1 ? 0.9 : sim.y + 1.45, 0);
  ui.pop(word.text, word.at.x, word.at.y, word.side);
}

// Words of the people beside the road.
const near = (o) => {
  const k = 1 - Math.min(1, Math.max(0, o.d) / talk.far);
  return { level: talk.level[0] + (talk.level[1] - talk.level[0]) * k * k, pan: o.side * (0.45 + 0.3 * k) };
};

let greeted = false;
function updateTalk(dt) {
  if (sim.s < 1) greeted = false;
  const seen = world.chase?.seen ?? world.people.seen, before = chatter.current;
  for (const o of seen) o.d = (o.at ?? o.s) - sim.s;
  const { early, key, time: least } = chaseTalk.finish;
  if (sim.phase === "run" && world.chase && !greeted && sim.L - sim.s <= early * sim.v) { // in Najran the teacher speaks
    const o = seen.find((p) => p.end && p.who === "teacher");
    greeted = true;
    if (o) { const said = chatter.start(o, key, false); said.left = least; heard(said); }
  } else if (sim.phase === "finish" && !world.chase) { // one greeting from the crowd behind the arch
    const o = seen.find((p) => p.end && p.side < 0 && p.d > 8 && people[p.who].voice);
    if (sim.phaseTime < 0.1 && o && !before?.person.end) heard(chatter.start(o, "ibtil", false));
    else chatter.update(dt, [], { quiet: false, hearts: sim.hearts });
  } else {
    // The hero's own words, the boost and the finish come first.
    const quiet = sim.phase !== "run" || reward.left > 0 || Boolean(sim.pace) || final;
    heard(chatter.update(dt, seen.filter((o) => !o.end), { quiet, hearts: sim.hearts }));
    if (quiet && before) sound.voicesOf.hush();
  }
  const now = chatter.current;
  for (const o of seen) o.greet = now?.person === o;
  if (now) sound.voicesOf.move(near(now.person));
}

function heard(said) {
  if (!said) return;
  const length = sound.say(said.key, { ...near(said.person), ...(said.person.group ? { rate: 1, vary: 0, whole: true } : { rate: people[said.person.who].voice }) });
  said.left = Math.max(said.left, length + 0.1); // the bubble stays while the word is spoken
}

function drawTalk() {
  const now = chatter.current;
  if (!now || (state !== "play" && state !== "pause" && state !== "count")) { ui.bubble(""); return; }
  const { person: o } = now;
  ui.bubble(allWords[now.key], o.side, stage.project(o.x, o.top ?? (o.who === "sitting" ? 1.5 : 1.95), sim.s - (o.at ?? o.s)), Boolean(o.group && o.end));
}

// Tutorial texts, city name and landmark names.
function updateNote(dt) {
  const { s, course } = sim;
  if (note.left > 0) note.left -= dt;
  if (reward.left > 0) reward.left -= dt;
  if (!final && sim.phase === "run" && s >= course.finalFrom) { final = true; say(cheers.final, 1.4); }
  const { names } = world;
  while (nameIndex < names.length && names[nameIndex].s < s - 5) nameIndex++;
  const next = names[nameIndex];
  if (next && next.s - s <= 40) { say(next.name, 2); nameIndex++; }
  let hint = "";
  if (course.id === "buraydah" && sim.phase === "run") {
    for (const [row, text] of Object.entries(hints.rows)) {
      const d = course.rows[row].s - s;
      if (!hint && d <= hints.distance[course.mode] && d > -1) hint = text[device];
    }
  }
  ui.message(hint || (note.left > 0 ? note.text : reward.left > 0 ? reward.text : ""));
}

function moverSounds(before) {
  const { movers, meta } = sim.course;
  if (meta.motion === "cross") return;
  let near = 0;
  for (const m of movers) {
    const d = m.s - sim.s, was = m.s - before;
    if (meta.motion === "roll" && d < 45 && d > -3) near = Math.max(near, 1 - Math.max(0, d) / 45);
    if (meta.motion === "spray") for (const at of [m.settle + SPRAY.show, m.settle + SPRAY.change]) if (was > at && d <= at) sound.play("spray");
  }
  if (meta.motion === "roll") sound.rolling(state === "play" && sim.phase === "run" ? near : 0);
}

function advance(dt) {
  if (state === "count") {
    countLeft -= dt;
    if (countLeft <= 0) { state = "play"; ui.count(0); } else ui.count(Math.ceil(countLeft / COUNT_STEP));
    return 0;
  }
  if (state === "play") {
    const before = sim.s;
    pilot?.(sim);
    sim.update(dt);
    time += dt;
    if (sim.phase === "finish" || sim.phase === "won") finishTime += dt;
    handleEvents();
    moverSounds(before);
    updateNote(dt);
    updateTalk(dt);
    ui.hud(sim, final);
    if (sim.phase === "lost" && sim.phaseTime >= 0.9) {
      state = "lost";
      ui.message(""); ui.lost(sim.course.meta.name, sim.progress); ui.show("lost");
    }
    if (winSound && !speaking()) { winSound = false; sound.play("won"); }
    if (sim.phase === "won" && sim.phaseTime >= WIN_POSE && !speaking()) {
      state = "won";
      ui.message(""); ui.hudVisible(false); ui.won(sim.course.meta, sim, sim.oldScore, save.complete && !save.now.ended); ui.show("won");
    }
    return dt;
  }
  if (state === "menu" || state === "won" || state === "lost") { time += dt; if (state !== "menu") sim.phaseTime += dt; return dt; }
  return 0; // paused or loading
}

function draw(dt) {
  const calm = reduced.matches, menu = state === "menu";
  world.update(sim, dt, time, { calm, low: stage.low, setback: stage.setback(sim.course), pixels: stage.renderer.domElement.height, mode: menu ? "idle" : undefined, face: menu });
  stage.place(sim, dt, { menu, calm, since: menu ? time : finishTime, panel: state === "won" });
  drawWord(dt, calm);
  drawTalk();
  stage.render(world);
}

// The rhythm follows the course speed, not the hero, so that a hit does not make it stumble.
function beatNow() {
  const { course, s } = sim;
  const layer = Math.min(2, drums.layer(s, course) + (sim.pace ? 1 : 0));
  return { bpm: drums.tempo(course.speed(s) * sim.paceFactor(), course.mode), groove: drums.groove[course.id], layer };
}

function frame(now) {
  requestAnimationFrame(frame);
  if (manual) return;
  const ms = now - last;
  last = now;
  const dt = Math.min(Math.max(ms, 0) / 1000, 0.1);
  if (state === "loading") return;
  sound.drums(state === "play" && sim.phase === "run" && !document.hidden, beatNow());
  const moved = advance(dt);
  if (state === "play") stage.measure(ms);
  if (moved > 0 || dirty || state === "count") { draw(moved); dirty = false; }
}

listen(document.getElementById("view"), {
  playing: () => state === "play",
  action: act,
  escape() {
    if (state === "pause") resume();
    else if (state === "play" || state === "count") pause();
    else if (state === "menu" && ui.current !== "start") go("start");
  },
  gesture(kind) { if (kind) device = kind; sound.unlock(); },
});
document.addEventListener("visibilitychange", () => { if (!document.hidden && sound.ctx) sound.unlock(); else if (document.hidden) { pause(); sound.rolling(0); } });
addEventListener("pagehide", pause);
const onResize = () => { if (stage) { stage.resize(); dirty = true; } };
addEventListener("resize", onResize);
addEventListener("orientationchange", onResize);

// Test hook, only with ?debug=1. Add &auto=1 to let the autopilot run, &level=id to open a level, &mode=normal or fast.
const debug = query.get("debug") === "1";
let pilot = null, manual = false;
if (debug && Object.hasOwn(modes, query.get("mode"))) { save.mode = query.get("mode"); ui.totals = totals[save.mode]; } // the saved choice stays

try {
  stage = new Stage(document.getElementById("view"));
} catch {
  ui.show("nogl");
}
if (stage) {
  showMutes();
  setTimeout(async () => {
    prepare("buraydah");
    state = "menu";
    go("start");
    last = performance.now();
    requestAnimationFrame(frame);
    if (debug) {
      const { autopilot } = await import("./autopilot.js");
      if (query.get("auto") === "1") pilot = autopilot;
      window.game = {
        get sim() { return sim; }, get world() { return world; }, get state() { return state; }, stage, save, sound, chatter, load, act, draw,
        auto(on) { pilot = on ? autopilot : null; },
        manual(on) { manual = on; last = performance.now(); },
        step(dt = 1 / 60, n = 1) { for (let i = 0; i < n; i++) advance(dt); draw(dt); },
        film(dt = 1 / 60, n = 60) { for (let i = 0; i < n; i++) draw(advance(dt)); },
        info() { const { render, memory } = stage.renderer.info; return { calls: render.calls, triangles: render.triangles, ...memory }; },
      };
      if (query.get("level")) load(query.get("level"));
    }
  }, 40);
}

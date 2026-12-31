// Screens and in-game display. No game rules here.
import { levelMeta, nextLevel, facts, difficulty, modes, REWARD, BOOST, HIT } from "./data.js";
import { icons, silhouettes } from "./icons.js";

const $ = (id) => document.getElementById(id);
const STAR_NAMES = ["وصلت", "جمعت التمر", "قلوبك كاملة"];
const starRow = (stars) => stars.map((s) => `<span class="${s ? "got" : ""}">${icons.star}</span>`).join("");

export class UI {
  // actions: { go(screen), run(action), level(id), mode(name), mute(), pause(), press() }
  // totals: number of dates of every city in the present mode; main.js replaces it when the mode changes.
  constructor(actions, totals) {
    this.actions = actions;
    this.totals = totals;
    this.screens = [...document.querySelectorAll("[data-screen]")];
    for (const e of document.querySelectorAll("[data-icon]")) e.innerHTML = icons[e.dataset.icon];
    document.addEventListener("click", (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      if (b.dataset.do !== "check") actions.press();
      if (b.dataset.go) actions.go(b.dataset.go);
      else if (b.dataset.do) actions.run(b.dataset.do);
      else if (b.dataset.level) actions.level(b.dataset.level);
      else if (b.dataset.mode) actions.mode(b.dataset.mode);
      else if (b.dataset.mute === "drums") actions.drums();
      else if ("mute" in b.dataset) actions.mute();
      else if (b.id === "pause") actions.pause();
    });
    $("skyline").innerHTML = levelMeta.map((m) => `<span class="sky-${m.id}">${silhouettes[m.id]}</span>`).join("");
    $("route").innerHTML = levelMeta.map((m) => `<span class="thumb city-${m.id}">${silhouettes[m.id]}</span>`).join("");
    $("confetti").innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${(i * 23) % 60}%;--c:${["#C1121F", "#1F6F5C", "#E3A32B", "#4BB3B8", "#F07A2B"][i % 5]};--d:${(i % 9) * -0.7}s;rotate:${i * 47}deg"></i>`).join("");
    $("hearts").innerHTML = Array.from({ length: HIT.hearts }, () => `<span>${icons.heart}</span>`).join("");
    $("modes").innerHTML = Object.entries(modes).map(([id, m]) => `<button type="button" data-mode="${id}">${icons.check}${m.name}</button>`).join("");
    this.last = {};
  }

  show(name) {
    this.current = name;
    for (const s of this.screens) s.hidden = s.dataset.screen !== name;
    const open = this.screens.find((s) => s.dataset.screen === name);
    if (open) { open.scrollTop = 0; (open.querySelector(".primary") ?? open.querySelector(".card") ?? open.querySelector("button"))?.focus({ preventScroll: true }); }
    else document.activeElement?.blur();
    document.body.classList.toggle("playing", !name);
  }

  hudVisible(on) { $("hud").hidden = !on; }

  setMuted({ muted, drumsMuted }) {
    for (const b of document.querySelectorAll("[data-mute]")) {
      const drum = b.dataset.mute === "drums", m = drum ? drumsMuted : muted;
      b.innerHTML = drum ? icons[m ? "drumOff" : "drumOn"] : icons[m ? "soundOff" : "soundOn"];
      b.classList.toggle("off", m);
      b.title = `${m ? "تشغيل" : "كتم"} ${drum ? "الطبول" : "الصوت"}`;
      b.setAttribute("aria-label", b.title);
    }
  }

  // text: result of the sound check; without it, only a muted sound is mentioned.
  soundNote({ muted, drumsMuted }, text = "") {
    const off = muted && drumsMuted ? "الصوت والطبول مكتومان." : muted ? "الصوت مكتوم." : drumsMuted ? "الطبول مكتومة." : "";
    for (const e of document.querySelectorAll("[data-sound-note]")) { e.textContent = text || off; e.classList.toggle("warn", Boolean(off)); }
    const b = $("unmute");
    b.hidden = !muted;
    b.innerHTML = icons.soundOff;
    b.title = "الصوت مكتوم. اضغط لتشغيله";
    b.setAttribute("aria-label", b.title);
  }

  start(save) { $("play").textContent = save.started ? "أكمل الرحلة" : "ابدأ"; }

  map(save) {
    for (const b of $("modes").children) b.setAttribute("aria-pressed", b.dataset.mode === save.mode);
    for (const region of ["qassim", "cities"]) {
      $(`cards-${region}`).innerHTML = levelMeta.filter((m) => m.region === region).map((m) => {
        const best = save.now.best[m.id], { level, text } = difficulty[m.id];
        const dots = Array.from({ length: 4 }, (_, i) => `<i class="${i < level ? "on" : ""}"></i>`).join("");
        const result = !best ? "ما جربتها بعد" : `أفضل تمر: ${Math.min(best.dates, this.totals[m.id])} من ${this.totals[m.id]}`;
        const first = m.order === 1 && !save.started ? '<em class="first">ابدأ من هنا</em>' : "";
        return `<button type="button" class="card" data-level="${m.id}">${first}<span class="thumb city-${m.id}">${silhouettes[m.id]}<bdi>${m.order}</bdi></span><span><b>${m.name}</b><span class="row">${starRow(best?.stars ?? [false, false, false])}</span><small>${result}</small></span><span class="level level-${level}">${text}<span class="dots" aria-hidden="true">${dots}</span></span></button>`;
      }).join("");
    }
    $("again").hidden = !save.now.ended;
  }

  beginLevel(id) {
    $("goal").innerHTML = silhouettes[id]; $("goal").className = `goal city-${id}`;
    this.last = {};
    for (const h of $("hearts").children) h.className = "";
  }

  hud(sim, final = false) {
    const { hearts, dates, progress, multiplier, streak } = sim, arrived = sim.phase === "finish" || sim.phase === "won";
    const { last } = this;
    if (last.arrived !== arrived) { $("progress").hidden = arrived; last.arrived = arrived; }
    if (last.hearts !== hearts) {
      [...$("hearts").children].forEach((h, i) => {
        h.classList.toggle("lost-heart", i >= hearts);
        if (last.hearts !== undefined && i === Math.min(hearts, last.hearts)) this.pulse(h);
      });
      $("hearts").setAttribute("aria-label", `القلوب: ${hearts} من ${HIT.hearts}`);
      last.hearts = hearts;
    }
    if (last.dates !== dates) { $("dates").textContent = dates; last.dates = dates; }
    if (last.multiplier !== multiplier) {
      const e = $("times");
      e.hidden = multiplier === 1; e.textContent = `×${multiplier}`; e.classList.toggle("top", multiplier === 3);
      if (multiplier > 1) this.pulse(e);
      last.multiplier = multiplier;
    }
    if (last.streak !== streak) {
      const k = REWARD.steps.findIndex((x) => streak < x.streak), from = REWARD.steps[k - 1]?.streak;
      $("streak").style.transform = `scaleX(${k < 0 ? 1 : (streak - from) / (REWARD.steps[k].streak - from)})`;
      last.streak = streak;
    }
    const boost = sim.pace && sim.phase === "run" ? Math.ceil(sim.pace.left / (BOOST.hold + BOOST.ramp) * 40) / 40 : 0;
    if (last.boost !== boost) { $("boost").hidden = !boost; $("boost").style.setProperty("--k", boost); last.boost = boost; }
    if (last.final !== final) { $("progress").classList.toggle("final", final); last.final = final; }
    const p = Math.round(progress * 200) / 2;
    if (last.p !== p) {
      $("fill").style.transform = `scaleX(${p / 100})`;
      $("progress").setAttribute("aria-valuenow", Math.round(p));
      last.p = p;
    }
  }

  pulse(e) { e.classList.remove("pulse"); void e.offsetWidth; e.classList.add("pulse"); }

  message(text) { if (this.text !== text) { $("message").textContent = this.text = text; } }
  // A short word beside the hero; side is -1 (left) or 1 (right). There is only one, so words never pile up.
  pop(text, x = 0, y = 0, side = 1) {
    const e = $("pop");
    if (e.textContent !== text) e.textContent = text;
    if (text) e.style.transform = `translate(${x}px, ${y}px) translate(${side > 0 ? 0 : -100}%, -50%)`;
  }
  // Speech bubble: in the outer third of the screen, above the horizon and clear of the message and the counters.
  // side: -1 left, 1 right; at: the speaker's head on the screen; close: right above him, when the run is over.
  bubble(text, side = 1, at = null, close = false) {
    const e = $("bubble");
    if (e.hidden === Boolean(text)) e.hidden = !text;
    if (!text) return;
    if (e.textContent !== text) e.textContent = text;
    const w = e.offsetWidth, h = e.offsetHeight, W = innerWidth, H = innerHeight, pad = 12;
    const x = close ? Math.max(pad, Math.min(W - pad - w, at.x - w / 2)) : side < 0 ? Math.max(pad, Math.min(W / 3 - w, at.x - w / 2)) : Math.min(W - pad - w, Math.max(W * 2 / 3, at.x - w / 2));
    let top = H * 0.2;
    for (const o of [$("message"), $("times").parentElement, $("boost")]) {
      const r = o.getBoundingClientRect();
      if (r.width && r.left < x + w + 6 && r.right > x - 6 && r.top < H * 0.4) top = Math.max(top, r.bottom + 6);
    }
    const y = Math.max(top, Math.min(close ? H : H * 0.42 - h - 8, at.y - h - 12));
    e.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    e.style.setProperty("--tail", `${Math.max(14, Math.min(w - 14, at.x - x))}px`);
  }
  count(n) { const t = n ? String(n) : ""; if ($("count").textContent !== t) $("count").textContent = t; }

  lost(name, share) { $("lost-line").textContent = `وصلت إلى ${Math.floor(share * 100)}% من درب ${name}`; }

  won(meta, sim, oldScore, complete) {
    $("won-title").textContent = `وصلت ${meta.name}`;
    $("won-stars").innerHTML = sim.stars().map((s, i) =>
      `<li class="${s ? "got" : ""}" aria-label="${STAR_NAMES[i]}: ${s ? "نعم" : "لا"}">${icons.star}<span>${STAR_NAMES[i]}</span></li>`).join("");
    $("won-dates").textContent = `التمر: ${sim.dates} من ${this.totals[meta.id]}`;
    $("won-hearts").textContent = `القلوب: ${sim.hearts} من ${HIT.hearts}`;
    $("fact-icon").className = `thumb city-${meta.id}`; $("fact-icon").innerHTML = silhouettes[meta.id];
    $("fact-title").textContent = facts[meta.id].title;
    $("fact-text").textContent = facts[meta.id].text;
    $("won-score").textContent = `النقاط: ${sim.score}`;
    $("won-best").textContent = sim.score > oldScore ? "رقم جديد!" : `أفضل نتيجة: ${oldScore}`;
    $("next").textContent = complete ? "ختام الرحلة" : nextLevel(meta.id) ? "التالي" : "خريطة المراحل";
    $("won-map").hidden = !complete && !nextLevel(meta.id); // the main button already goes there
  }

  // missing: cities added since this journey ended.
  end({ dates, stars }, missing = []) {
    const n = levelMeta.length - missing.length, words = { 6: "ست", 7: "سبع", 8: "ثماني", 9: "تسع", 10: "عشر" };
    const rest = missing.length ? `وباقي ${missing.map((m) => m.name).join(" و")}` : `من ${levelMeta[0].name} إلى ${levelMeta.at(-1).name}`;
    $("end-line").textContent = `${words[n] ?? n} مدن في رحلة واحدة، ${rest}.`;
    const all = Object.values(this.totals).reduce((a, b) => a + b, 0);
    $("end-dates").textContent = `التمر: ${dates} من ${all}`;
    $("end-stars").textContent = `النجوم: ${stars} من ${levelMeta.length * 3}`;
  }
}

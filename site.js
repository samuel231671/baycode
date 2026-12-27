// Page logic: language, which section/step is on screen, and text motion. The 3D lives in scene.js.
import { ES } from "./es.js";

const root = document.documentElement;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Live mode: only with WebGL and motion allowed ---------- */
const hasGL = () => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } };
let live = !reduce.matches && hasGL();
root.classList.toggle("live", live);

/* ---------- Language ---------- */
const texts = $$("[data-i18n]");
const EN = new Map(texts.map((el) => [el, el.textContent]));
const META = { title: document.title, description: document.querySelector('meta[name="description"]').content };
const META_ES = {
  title: "Baycode | Diseño web y UX/UI en Costa Rica",
  description: "Baycode diseña sitios web, aplicaciones web e identidades de marca para startups y negocios desde Costa Rica.",
};
const toggle = document.querySelector("[data-lang-toggle]");
let lang = "en";
function splitWords() {
  if (!live) return;
  $$("[data-split]").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.replaceChildren(...words.flatMap((word, i) => {
      const mask = document.createElement("span"), inner = document.createElement("span");
      mask.className = "w"; inner.textContent = word; inner.style.setProperty("--i", Math.min(i, 9));
      mask.append(inner);
      return i ? [" ", mask] : [mask];
    }));
  });
}
function applyLang(next) {
  lang = next;
  texts.forEach((el) => { el.textContent = (next === "es" && ES[el.dataset.i18n]) || EN.get(el); });
  root.lang = next;
  const meta = next === "es" ? META_ES : META;
  document.title = meta.title;
  document.querySelector('meta[name="description"]').content = meta.description;
  $$("[data-lang]", toggle).forEach((s) => s.setAttribute("aria-current", String(s.dataset.lang === next)));
  toggle.setAttribute("aria-label", next === "es" ? "View in English" : "Ver en español");
  try { localStorage.setItem("lang", next); } catch { /* storage blocked */ }
  splitWords();
  document.dispatchEvent(new CustomEvent("langchange")); // booking.js redraws itself
}
toggle.addEventListener("click", () => applyLang(lang === "es" ? "en" : "es"));

/* ---------- Hero lines fill the width ---------- */
function fit() {
  $$("[data-fit]").forEach((el) => {
    const line = el.closest(".big");
    const room = root.clientWidth - 2 * parseFloat(getComputedStyle(line.closest(".stage")).paddingLeft);
    line.style.fontSize = "100px";
    line.style.fontSize = `${Math.min((100 * room) / el.offsetWidth * 0.99, innerHeight * 0.235)}px`;
  });
  root.style.setProperty("--line-a", `${document.querySelector(".hero__back .big").offsetHeight}px`);
}

/* ---------- Sections and steps ---------- */
const scenes = $$("[data-scene]").map((el) => {
  const steps = Number(el.dataset.steps || 1);
  if (el.dataset.steps) el.style.setProperty("--steps", steps);
  return { el, name: el.dataset.scene, tone: el.dataset.tone, steps, items: $$("[data-step]", el), stages: $$("[data-fade]", el), slot: el.querySelector(".slot"), top: 0, height: 0 };
});
const state = { scene: scenes[0], step: 0, key: "" };
let onState = () => {};

function measure() {
  fit();
  scenes.forEach((s) => { s.top = s.el.offsetTop; s.height = s.el.offsetHeight; });
}
function update() {
  const y = scrollY, vh = innerHeight;
  root.dataset.tone = (scenes.findLast((s) => y + 38 >= s.top) || scenes[0]).tone;
  if (!live) return;
  const now = scenes.findLast((s) => y + vh * 0.5 >= s.top) || scenes[0];
  scenes.forEach((s) => { // a section's text fades as it leaves, so it never crosses the object
    const enter = s === scenes[0] ? 1 : clamp(1 - (s.top - y) / (vh * 0.45));
    const leave = s === scenes.at(-1) ? 1 : clamp(1 - (y - (s.top + s.height - vh)) / (vh * 0.45));
    const v = String(Math.round(Math.min(enter, leave) * 100) / 100);
    s.stages.forEach((st) => { if (st.dataset.v !== v) { st.dataset.v = v; st.style.setProperty("--in", v); } });
  });
  const travel = now.height - vh;
  const step = travel > 0 ? Math.min(now.steps - 1, Math.floor(clamp((y - now.top) / travel) * now.steps * 0.9999)) : 0;
  const key = `${now.name}${step}`;
  if (key === state.key) return;
  Object.assign(state, { scene: now, step, key });
  scenes.forEach((s) => s.items.forEach((it, i) => it.classList.toggle("on", s === now && i === step)));
  onState(state);
}
// Clicking a service or a step scrolls to it
scenes.forEach((s) => s.items.forEach((it, i) => it.querySelector(":scope > button")?.addEventListener("click", () => {
  if (!live) return;
  const y = s.top + ((i + 0.5) / s.steps) * (s.height - innerHeight);
  if (window.lenis) window.lenis.scrollTo(y); else scrollTo({ top: y, behavior: "smooth" });
})));

/* ---------- Start ---------- */
let saved = null;
try { saved = localStorage.getItem("lang"); } catch { /* fine */ }
applyLang(saved === "es" ? "es" : "en");
measure(); update();
document.fonts?.ready.then(() => { measure(); update(); });
addEventListener("resize", () => { measure(); update(); });
addEventListener("scroll", update, { passive: true });
document.addEventListener("langchange", () => { measure(); update(); });
$$(".menu a").forEach((a) => a.addEventListener("click", () => document.querySelector(".menu").removeAttribute("open")));

if (!reduce.matches && window.Lenis) {
  const lenis = (window.lenis = new window.Lenis({ lerp: 0.11 }));
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const to = document.querySelector(a.getAttribute("href"));
    if (!to || a.classList.contains("skip")) return;
    e.preventDefault(); lenis.scrollTo(to.id === "top" ? 0 : to, { duration: 1.4 });
  }));
}

if (live) {
  const flat = () => { live = false; root.classList.remove("live"); measure(); update(); };
  import("./scene.js")
    .then(({ createScene }) => {
      const scene = createScene(document.querySelector(".gl"), flat);
      onState = scene.go;
      scene.go(state);
      $$("[data-book]").forEach((b) => b.addEventListener("pointerenter", scene.tap));
      document.addEventListener("langchange", scene.layout);
      root.classList.add("ready");
    })
    .catch((err) => { console.warn("3D off:", err.message); flat(); });
}

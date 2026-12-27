// Motion graphics: titles rise word by word, labels and hero commands type themselves.
// Hidden states only exist under html.motion, so without this script everything is simply visible.
(function motion() {
  const root = document.documentElement;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  root.classList.add("motion");

  const titles = [...document.querySelectorAll("[data-split]")];
  const typed = [...document.querySelectorAll(".eyebrow")];
  const word = document.querySelector("[data-letters]");
  const make = (cls, text) => { const s = document.createElement("span"); s.className = cls; s.textContent = text; return s; };

  // Built from the current text, so it runs again when the language changes
  function split() {
    titles.forEach((el) => {
      const words = el.textContent.trim().split(/\s+/);
      el.replaceChildren(...words.flatMap((w, i) => {
        const mask = make("mw", ""), inner = make("", w);
        inner.style.setProperty("--i", Math.min(i, 7));
        mask.append(inner);
        return i ? [" ", mask] : [mask];
      }));
    });
    if (word) {
      const text = word.textContent.trim();
      const letters = make("ml", "");
      letters.setAttribute("aria-hidden", "true"); // screen readers get the whole word instead
      [...text].forEach((c, i) => { const s = make("", c); s.style.setProperty("--i", i); letters.append(s); });
      word.replaceChildren(make("sr-only", text), letters);
    }
  }
  split();
  document.addEventListener("langchange", split);

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      (owners.get(e.target) || [e.target]).forEach((el) => el.classList.add("is-on"));
      io.unobserve(e.target);
    });
  }, { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
  // A label clipped to nothing never counts as "on screen", so its title or container is watched instead
  const owners = new Map();
  const watch = (target, el) => { owners.set(target, [...(owners.get(target) || []), el]); io.observe(target); };
  titles.forEach((el) => watch(el, el));
  if (word) watch(word, word);
  typed.forEach((el) => watch(el.parentElement.querySelector("h2") || el.parentElement, el));

  // Each finished command presses the 3D cursor bar (mark3d.js)
  document.querySelector(".hero__cmds")?.addEventListener("animationend", (e) => {
    if (e.animationName === "type") document.dispatchEvent(new CustomEvent("baycode:enter"));
  });
})();

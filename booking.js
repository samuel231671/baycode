/* Agenda de llamadas con Cal.com (conectado a Google Calendar y Google Meet).
   Cal.com toma los horarios libres de tu Google Calendar, crea el evento con su liga de Meet
   y le manda la invitación al cliente. Esta parte usa solo la API pública de Cal.com: no lleva claves.
   CAL.event es la parte final del enlace del evento: cal.com/baycode/demo-baycode */
const CAL = { username: "baycode", event: "demo-baycode", api: "https://api.cal.com/v2" };
const WHATSAPP = "50686259751";
const CR = "America/Costa_Rica"; // Costa Rica no cambia de horario: siempre GMT-6
const STORE = "baycode-booking";
const MAX_DAYS = 12;

const T = {
  en: {
    locale: "en-US",
    event: "Call with Baycode", mins: "30 min", video: "Video call",
    lead: "Tell us about your project and leave with clear next steps. Free, no strings attached.",
    pickDay: "Pick a day", pickTime: "Pick a time", tzNote: "Costa Rica time (GMT-6)",
    today: "today", tomorrow: "tomorrow",
    morning: "Morning", afternoon: "Afternoon", evening: "Evening",
    next: "Next", loading: "Loading open times…",
    noSlots: "No open times in the next few weeks.",
    loadError: "We couldn't load the calendar right now.",
    waInstead: "Message us on WhatsApp instead",
    change: "Change day or time",
    yourInfo: "Your details",
    summary: (ends) => `Call with Baycode. 30 minutes by video call, ends ${ends}, Costa Rica time (GMT-6).`,
    name: "Your name", email: "Your email", emailHint: "Your invite with the video call link goes here.",
    biz: "Business or project name", city: "City",
    phone: "WhatsApp / mobile", phoneHintCR: "8 digits, without the country code.", phoneHint: "Without the country code.",
    need: "What do you need?",
    needs: { web: "Website", app: "Web app", brand: "Brand identity", unsure: "A mix / not sure yet" },
    webKinds: { landing: "Landing page", site: "Multi-page site", shop: "Online store" },
    current: "Current website or Instagram", optional: "(optional)",
    about: "Tell us a bit about the project", source: "How did you find us?",
    book: "Book call", booking: "Booking…",
    taken: "That time was just taken. Please pick another one.",
    bookError: "We couldn't book it. Try again or message us on WhatsApp.",
    tagBooked: "Call booked", tagCancelled: "Call cancelled",
    ends: (t) => `Ends ${t}, Costa Rica time (GMT-6)`,
    rowEvent: "Call", rowHost: "With", rowName: "Booked for",
    seeYou: "See you there",
    sent: (mail) => `We sent the Google Calendar invite to ${mail}. If you can't find it, check your spam folder.`,
    openMeet: "Open video call", copy: "Copy link to this booking", copied: "Link copied",
    keep: "With that link you can see or cancel your booking. Keep it.",
    cancelOpen: "Cancel booking", why: "Why are you cancelling?",
    cancelYes: "Yes, cancel it", cancelling: "Cancelling…", cancelNo: "No, keep it",
    cancelError: "We couldn't cancel it. Try again in a moment.",
    doneCancelled: "Done, your call is cancelled",
    cancelledText: "It's off the calendar. If you like, pick another day.",
    another: "Book another call",
    close: "Close", more: "Prefer to write?",
  },
  es: {
    locale: "es-CR",
    event: "Llamada con Baycode", mins: "30 min", video: "Videollamada",
    lead: "Cuéntanos de tu proyecto y sal con próximos pasos claros. Gratis y sin compromiso.",
    pickDay: "Escoge un día", pickTime: "Escoge una hora", tzNote: "Hora de Costa Rica (GMT-6)",
    today: "hoy", tomorrow: "mañana",
    morning: "Por la mañana", afternoon: "Por la tarde", evening: "Por la noche",
    next: "Siguiente", loading: "Cargando horarios…",
    noSlots: "No hay horarios libres en las próximas semanas.",
    loadError: "No pudimos cargar el calendario en este momento.",
    waInstead: "Escríbenos por WhatsApp",
    change: "Cambiar día u hora",
    yourInfo: "Tus datos",
    summary: (ends) => `Llamada con Baycode. 30 minutos por videollamada, termina ${ends}, hora de Costa Rica (GMT-6).`,
    name: "Tu nombre", email: "Tu correo", emailHint: "Ahí te llega la invitación con la liga de la videollamada.",
    biz: "Nombre de tu negocio o proyecto", city: "Ciudad",
    phone: "WhatsApp / celular de contacto", phoneHintCR: "8 dígitos, sin la clave del país.", phoneHint: "Sin la clave del país.",
    need: "¿Qué necesitas?",
    needs: { web: "Sitio web", app: "App web", brand: "Identidad de marca", unsure: "Varias cosas / no estoy seguro" },
    webKinds: { landing: "Landing page", site: "Sitio de varias páginas", shop: "Tienda en línea" },
    current: "Tu sitio actual o Instagram", optional: "(opcional)",
    about: "Cuéntanos un poco del proyecto", source: "¿Cómo nos encontraste?",
    book: "Agendar cita", booking: "Agendando…",
    taken: "Esa hora se acaba de ocupar. Escoge otra, por favor.",
    bookError: "No pudimos agendarla. Intenta de nuevo o escríbenos por WhatsApp.",
    tagBooked: "Cita agendada", tagCancelled: "Cita cancelada",
    ends: (t) => `Termina ${t}, hora de Costa Rica (GMT-6)`,
    rowEvent: "Cita", rowHost: "Te atiende", rowName: "A nombre de",
    seeYou: "Te esperamos",
    sent: (mail) => `Mandamos la invitación de Google Calendar a ${mail}. Si no la ves, revisa el correo no deseado.`,
    openMeet: "Abrir la videollamada", copy: "Copiar la liga de esta cita", copied: "Liga copiada",
    keep: "Con esa liga puedes ver tu cita o cancelarla. Guárdala.",
    cancelOpen: "Cancelar cita", why: "¿Por qué la cancelas?",
    cancelYes: "Sí, cancelar cita", cancelling: "Cancelando…", cancelNo: "No, conservarla",
    cancelError: "No pudimos cancelarla. Intenta de nuevo en un momento.",
    doneCancelled: "Listo, tu cita quedó cancelada",
    cancelledText: "Ya no aparece en el calendario. Si quieres, escoge otro día.",
    another: "Agendar otra cita",
    close: "Cerrar", more: "¿Prefieres escribirnos?",
  },
};
const CODES = [["+506", "CR"], ["+52", "MX"], ["+1", "US"], ["+57", "CO"], ["+507", "PA"], ["+505", "NI"], ["+503", "SV"], ["+502", "GT"], ["+504", "HN"], ["+34", "ES"]];

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const t = () => T[document.documentElement.lang === "es" ? "es" : "en"];

/* ---------- Fechas, siempre en hora de Costa Rica ---------- */
const fmt = (d, o) => new Intl.DateTimeFormat(t().locale, { timeZone: CR, ...o }).format(d);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const timeOf = (d) => fmt(d, { hour: "numeric", minute: "2-digit" }).replace(/\s?a\.\s?m\./i, " a.m.").replace(/\s?p\.\s?m\./i, " p.m.");
const longDay = (d) => cap(fmt(d, { weekday: "long", day: "numeric", month: "long" }));
const keyOf = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: CR }).format(d); // AAAA-MM-DD
const noonOf = (key) => new Date(`${key}T12:00:00-06:00`);
const plusDays = (d, n) => new Date(d.getTime() + n * 864e5);

/* ---------- Estado ---------- */
const S = {
  step: "pick",        // pick | details | done
  slots: null,         // null | "loading" | "error" | { "AAAA-MM-DD": [Date, ...] }
  day: "", time: "",   // día escogido y hora (ISO) escogida
  form: {},            // lo que se escribió, para no perderlo al cambiar idioma
  busy: false, error: "",
  booking: null,       // { uid, start, end, meet, host, name, email, status }
  cancelOpen: false, copied: false,
};

let dialog, panel, opener;

async function loadSlots(force) {
  if (S.slots === "loading" || (S.slots && S.slots !== "error" && !force)) return;
  S.slots = "loading"; render();
  try {
    const now = new Date();
    const q = new URLSearchParams({ username: CAL.username, eventTypeSlug: CAL.event, start: keyOf(now), end: keyOf(plusDays(now, 30)), timeZone: CR });
    const r = await fetch(`${CAL.api}/slots?${q}`, { headers: { "cal-api-version": "2024-09-04" } });
    const j = await r.json();
    if (j.status !== "success") throw new Error(j.error?.message || r.status);
    const out = {};
    Object.keys(j.data).sort().forEach((k) => {
      const list = j.data[k].map((s) => new Date(s.start ?? s)).filter((d) => d > now);
      if (list.length && Object.keys(out).length < MAX_DAYS) out[k] = list;
    });
    S.slots = out;
    if (!out[S.day]) { S.day = Object.keys(out)[0] || ""; S.time = ""; }
  } catch (err) {
    console.warn("Cal.com no respondió:", err);
    S.slots = "error";
  }
  render();
}

/* ---------- Guardar la cita en este navegador para verla o cancelarla al volver ---------- */
function save() {
  try { S.booking ? localStorage.setItem(STORE, JSON.stringify(S.booking)) : localStorage.removeItem(STORE); } catch { /* sin storage */ }
}
function restore() {
  try {
    const b = JSON.parse(localStorage.getItem(STORE) || "null");
    if (b?.uid && new Date(b.end) > new Date()) { S.booking = b; S.step = "done"; return; }
    localStorage.removeItem(STORE);
  } catch { /* sin storage */ }
}

/* ---------- Cal.com ---------- */
async function calPost(path, body) {
  const r = await fetch(`${CAL.api}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "cal-api-version": "2026-02-25" },
    body: JSON.stringify(body),
  });
  return r.json();
}
function notesOf(f) {
  const L = T.es; // las notas te llegan a vos, en español
  const need = f.need === "web" && f.webKind ? `${L.needs.web} (${L.webKinds[f.webKind]})` : L.needs[f.need] || "";
  return [
    `Negocio: ${f.biz}`, `Ciudad: ${f.city}`, `WhatsApp: ${f.cc} ${f.phone}`, `Necesita: ${need}`,
    f.current && `Sitio actual: ${f.current}`, f.about && `Proyecto: ${f.about}`, f.source && `Nos encontró: ${f.source}`,
  ].filter(Boolean).join("\n");
}
async function book(f) {
  const body = {
    start: new Date(S.time).toISOString().replace(".000", ""),
    username: CAL.username, eventTypeSlug: CAL.event,
    attendee: { name: f.name, email: f.email, timeZone: CR, language: document.documentElement.lang === "es" ? "es" : "en" },
    bookingFieldsResponses: { notes: notesOf(f) },
    metadata: { negocio: f.biz.slice(0, 500), whatsapp: `${f.cc} ${f.phone}`, necesidad: f.need },
  };
  let j = await calPost("/bookings", body);
  if (j.status !== "success" && /notes|bookingFieldsResponses/i.test(JSON.stringify(j.error || ""))) {
    delete body.bookingFieldsResponses; // el evento no tiene campo de notas
    j = await calPost("/bookings", body);
  }
  if (j.status !== "success") throw new Error(j.error?.message || "booking failed");
  const b = Array.isArray(j.data) ? j.data[0] : j.data;
  const meet = [b.meetingUrl, b.location].find((x) => /^https?:\/\//.test(x || "")) || "";
  return { uid: b.uid, start: b.start, end: b.end, meet, host: b.hosts?.[0]?.name || "Samuel O.", name: f.name, email: f.email, status: "booked" };
}
async function cancel(reason) {
  const j = await calPost(`/bookings/${encodeURIComponent(S.booking.uid)}/cancel`, reason ? { cancellationReason: reason } : {});
  if (j.status !== "success" && !/cancelled already/i.test(j.error?.message || "")) throw new Error(j.error?.message || "cancel failed");
}

/* ---------- Vistas ---------- */
const waLink = () => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(document.documentElement.lang === "es"
  ? "Hola, Baycode. Me gustaría coordinar una llamada para conversar sobre mi proyecto."
  : "Hi Baycode, I'd like to set up a call to talk about my project.")}`;
const icon = {
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  video: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/></svg>',
  globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
};

function head() {
  const L = t();
  return `<header class="book__head">
    <p class="book__brand"><span class="wm-path" aria-hidden="true">~/</span>baycode<span class="wm-cursor" aria-hidden="true"></span></p>
    <h2 class="book__title" id="book-title">${L.event}</h2>
    <p class="book__meta"><span>${icon.clock}${L.mins}</span><span>${icon.video}${L.video} · Google Meet</span></p>
  </header>`;
}

function viewPick() {
  const L = t();
  let days = "", times = "";
  if (S.slots === "loading" || S.slots === null) {
    days = `<p class="book__note" role="status">${L.loading}</p>`;
  } else if (S.slots === "error" || !Object.keys(S.slots).length) {
    days = `<div class="book__fallback"><p class="book__note">${S.slots === "error" ? L.loadError : L.noSlots}</p>
      <a class="pill pill--glass-dark" href="${waLink()}" target="_blank" rel="noopener">${L.waInstead}</a></div>`;
  } else {
    const today = keyOf(new Date()), tomorrow = keyOf(plusDays(new Date(), 1));
    days = `<div class="book__days">${Object.keys(S.slots).map((k) => {
      const d = noonOf(k);
      const top = k === today ? L.today : k === tomorrow ? L.tomorrow : fmt(d, { weekday: "short" }).replace(".", "");
      return `<button type="button" class="book__day" data-day="${k}" aria-pressed="${k === S.day}" aria-label="${esc(longDay(d))}">
        <small>${top}</small><b>${fmt(d, { day: "numeric" })}</b><small>${fmt(d, { month: "short" }).replace(".", "")}</small></button>`;
    }).join("")}</div>`;
    const groups = { morning: [], afternoon: [], evening: [] };
    (S.slots[S.day] || []).forEach((d) => {
      const h = +new Intl.DateTimeFormat("en-US", { timeZone: CR, hour: "numeric", hourCycle: "h23" }).format(d);
      groups[h < 12 ? "morning" : h < 18 ? "afternoon" : "evening"].push(d);
    });
    times = `<section class="book__section" aria-labelledby="book-time-h">
      <div class="book__row"><h3 id="book-time-h">${L.pickTime}</h3><p class="book__tz">${icon.globe}${L.tzNote}</p></div>
      ${Object.entries(groups).filter(([, v]) => v.length).map(([part, list]) => `
        <div class="book__group" role="group" aria-label="${L[part]}"><p>${L[part]}</p><div class="book__times">
          ${list.map((d) => {
            const iso = d.toISOString(), on = iso === S.time;
            const btn = `<button type="button" class="book__time" data-time="${iso}" aria-pressed="${on}">${timeOf(d)}</button>`;
            return on ? `<div class="book__picked">${btn}<button type="button" class="book__next" data-next>${L.next}</button></div>` : btn;
          }).join("")}
        </div></div>`).join("")}
    </section>`;
  }
  return `${head()}<p class="book__lead">${L.lead}</p>
    <p class="book__error" role="alert" ${S.error ? "" : "hidden"}>${esc(S.error)}</p>
    <section class="book__section" aria-labelledby="book-day-h"><h3 id="book-day-h" tabindex="-1" data-focus>${L.pickDay}</h3>${days}</section>
    ${times}`;
}

function field(name, label, input, hint = "", optional = false) {
  const L = t();
  return `<div class="book__field"><label for="bk-${name}">${label}${optional ? ` <span>${L.optional}</span>` : ""}</label>${input}${hint ? `<p class="book__hint" id="bk-${name}-hint">${hint}</p>` : ""}</div>`;
}
function viewDetails() {
  const L = t(), f = S.form, start = new Date(S.time), end = new Date(start.getTime() + 30 * 6e4);
  const val = (k) => `value="${esc(f[k])}"`;
  const radio = (k, v, label, name = "need") => `<label class="book__choice"><input type="radio" name="${name}" value="${v}" ${f[name] === v ? "checked" : ""} ${name === "need" ? "required" : ""}><span>${label}</span></label>`;
  return `${head()}
    <div class="book__when">
      <p class="book__date">${longDay(start)}</p>
      <p class="book__clock">${timeOf(start)}</p>
      <p class="book__note">${L.summary(timeOf(end))}</p>
      <button type="button" class="book__link" data-change>${L.change}</button>
    </div>
    <form class="book__form" novalidate>
      <h3 tabindex="-1" data-focus>${L.yourInfo}</h3>
      ${field("name", L.name, `<input id="bk-name" name="name" autocomplete="name" required ${val("name")}>`)}
      ${field("email", L.email, `<input id="bk-email" name="email" type="email" autocomplete="email" required aria-describedby="bk-email-hint" ${val("email")}>`, L.emailHint)}
      ${field("biz", L.biz, `<input id="bk-biz" name="biz" autocomplete="organization" required ${val("biz")}>`)}
      ${field("city", L.city, `<input id="bk-city" name="city" autocomplete="address-level2" required ${val("city")}>`)}
      ${field("phone", L.phone, `<div class="book__phone">
        <select name="cc" aria-label="${L.phone}">${CODES.map(([c, n]) => `<option value="${c}" ${(f.cc || "+506") === c ? "selected" : ""}>${n} ${c}</option>`).join("")}</select>
        <input id="bk-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national" required aria-describedby="bk-phone-hint" ${val("phone")}></div>`,
        (f.cc || "+506") === "+506" ? L.phoneHintCR : L.phoneHint)}
      <fieldset class="book__field"><legend>${L.need}</legend>
        <div class="book__choices">
          <div class="book__choice-group${f.need === "web" ? " is-open" : ""}">${radio("need", "web", L.needs.web)}
            <div class="book__sub" ${f.need === "web" ? "" : "hidden"}>${Object.entries(L.webKinds).map(([k, v]) => radio("webKind", k, v, "webKind")).join("")}</div>
          </div>
          ${radio("need", "app", L.needs.app)}${radio("need", "brand", L.needs.brand)}${radio("need", "unsure", L.needs.unsure)}
        </div>
      </fieldset>
      ${field("current", L.current, `<input id="bk-current" name="current" ${val("current")}>`, "", true)}
      ${field("about", L.about, `<textarea id="bk-about" name="about" rows="3">${esc(f.about)}</textarea>`, "", true)}
      ${field("source", L.source, `<input id="bk-source" name="source" ${val("source")}>`, "", true)}
      <p class="book__error" role="alert" ${S.error ? "" : "hidden"}>${esc(S.error)}</p>
      <button type="submit" class="pill pill--glass-dark book__submit" ${S.busy ? "disabled" : ""}>${S.busy ? L.booking : L.book}</button>
    </form>`;
}

function viewDone() {
  const L = t(), b = S.booking, start = new Date(b.start), end = new Date(b.end);
  const off = b.status === "cancelled";
  const link = `https://cal.com/booking/${encodeURIComponent(b.uid)}`;
  return `${head()}
    <div class="book__ticket${off ? " is-cancelled" : ""}">
      <p class="book__tag">${off ? L.tagCancelled : L.tagBooked}</p>
      <p class="book__date">${longDay(start)}</p>
      <p class="book__clock">${timeOf(start)}</p>
      <p class="book__note">${L.ends(timeOf(end))}</p>
      <dl><div><dt>${L.rowEvent}</dt><dd>${L.event}</dd></div><div><dt>${L.rowHost}</dt><dd>${esc(b.host)}</dd></div><div><dt>${L.rowName}</dt><dd>${esc(b.name)}</dd></div></dl>
    </div>
    ${off ? `<h3 tabindex="-1" data-focus>${L.doneCancelled}</h3><p class="book__text">${L.cancelledText}</p>
      <button type="button" class="pill pill--glass-dark" data-another>${L.another}</button>`
    : `<h3 tabindex="-1" data-focus>${L.seeYou}</h3><p class="book__text">${esc(L.sent(b.email))}</p>
      <div class="book__actions">
        ${b.meet ? `<a class="book__btn" href="${esc(b.meet)}" target="_blank" rel="noopener">${icon.video}${L.openMeet}</a>` : ""}
        <button type="button" class="book__btn" data-copy="${esc(link)}">${S.copied ? icon.check + L.copied : icon.copy + L.copy}</button>
      </div>
      <p class="book__hint">${L.keep}</p>
      ${S.cancelOpen ? `<div class="book__cancel">
        ${field("why", L.why, `<textarea id="bk-why" name="why" rows="3"></textarea>`, "", true)}
        <p class="book__error" role="alert" ${S.error ? "" : "hidden"}>${esc(S.error)}</p>
        <div class="book__actions"><button type="button" class="book__btn book__btn--danger" data-cancel-yes ${S.busy ? "disabled" : ""}>${S.busy ? L.cancelling : L.cancelYes}</button>
        <button type="button" class="book__btn" data-cancel-no>${L.cancelNo}</button></div></div>`
      : `<button type="button" class="book__link book__link--danger" data-cancel-open>${L.cancelOpen}</button>`}`}`;
}

function keepForm() {
  const form = $(".book__form", panel);
  if (form) S.form = Object.fromEntries(new FormData(form));
}
function render(focus) {
  if (!panel) return;
  keepForm();
  const L = t();
  const why = $("#bk-why", panel)?.value;
  panel.innerHTML = (S.step === "done" && S.booking ? viewDone() : S.step === "details" && S.time ? viewDetails() : viewPick())
    + `<p class="book__foot">${L.more} <a href="${waLink()}" target="_blank" rel="noopener">WhatsApp +506 8625 9751</a></p>`;
  if (why != null && $("#bk-why", panel)) $("#bk-why", panel).value = why;
  $(".book__close", dialog).setAttribute("aria-label", L.close);
  if (focus) {
    panel.scrollTop = 0;
    (typeof focus === "string" ? $(focus, panel) : $("[data-focus]", panel))?.focus({ preventScroll: true });
  }
}
const go = (step) => { S.step = step; S.error = ""; render(true); };

/* ---------- Acciones ---------- */
function onClick(e) {
  const el = e.target.closest("button, a");
  if (!el || !panel.contains(el)) return;
  if (el.dataset.day) { S.day = el.dataset.day; S.time = ""; render(`[data-day="${S.day}"]`); }
  else if (el.dataset.time) { S.time = el.dataset.time; S.error = ""; render("[data-next]"); }
  else if (el.hasAttribute("data-next")) go("details");
  else if (el.hasAttribute("data-change")) { go("pick"); loadSlots(true); }
  else if (el.dataset.copy) copy(el.dataset.copy);
  else if (el.hasAttribute("data-cancel-open")) { S.cancelOpen = true; S.error = ""; render("#bk-why"); }
  else if (el.hasAttribute("data-cancel-no")) { S.cancelOpen = false; S.error = ""; render("[data-cancel-open]"); }
  else if (el.hasAttribute("data-cancel-yes")) doCancel();
  else if (el.hasAttribute("data-another")) { S.booking = null; S.time = ""; S.cancelOpen = false; save(); go("pick"); loadSlots(true); }
}
function onChange(e) {
  const x = e.target;
  if (x.name === "need") {
    const sub = $(".book__sub", panel);
    sub.hidden = x.value !== "web";
    sub.parentElement.classList.toggle("is-open", x.value === "web");
    if (x.value !== "web") sub.querySelectorAll("input").forEach((i) => { i.checked = false; });
  }
  if (x.name === "cc") $("#bk-phone-hint", panel).textContent = x.value === "+506" ? t().phoneHintCR : t().phoneHint;
}
async function onSubmit(e) {
  e.preventDefault();
  const form = e.target, L = t();
  const bad = [...form.elements].find((x) => x.willValidate && !x.checkValidity());
  const f = Object.fromEntries(new FormData(form));
  f.phone = (f.phone || "").replace(/[^\d]/g, "");
  const phoneBad = f.cc === "+506" ? f.phone.length !== 8 : f.phone.length < 6;
  if (bad || phoneBad) {
    const target = bad || form.elements.phone;
    if (phoneBad && !bad) target.setCustomValidity(L.phoneHintCR);
    target.reportValidity(); target.setCustomValidity(""); target.focus();
    return;
  }
  S.busy = true; S.error = ""; render();
  try {
    S.booking = await book(f);
    S.cancelOpen = false; save();
    S.busy = false; go("done");
  } catch (err) {
    console.warn("Cal.com:", err);
    S.busy = false;
    const taken = /available|booked|conflict|taken|busy/i.test(err.message);
    S.error = taken ? L.taken : L.bookError;
    if (taken) { S.time = ""; S.step = "pick"; render(true); loadSlots(true); }
    else render(".book__error");
  }
}
async function copy(link) {
  try { await navigator.clipboard.writeText(link); } catch {
    const i = Object.assign(document.createElement("textarea"), { value: link });
    document.body.append(i); i.select(); document.execCommand("copy"); i.remove();
  }
  S.copied = true; render("[data-copy]");
  setTimeout(() => { S.copied = false; if (dialog.open) render(); }, 2500);
}
async function doCancel() {
  S.busy = true; S.error = ""; render();
  try {
    await cancel($("#bk-why", panel)?.value.trim());
    S.booking.status = "cancelled"; S.cancelOpen = false; save();
    S.busy = false; render(true);
  } catch (err) {
    console.warn("Cal.com:", err);
    S.busy = false; S.error = t().cancelError; render(".book__error");
  }
}

/* ---------- Abrir / cerrar ---------- */
function open(e) {
  e?.preventDefault();
  opener = e?.currentTarget || null;
  document.querySelector(".mobile-menu[open]")?.removeAttribute("open"); // close the phone menu behind it
  if (!S.booking) restore();
  if (S.booking?.status === "cancelled") { S.booking = null; S.step = "pick"; save(); }
  render();
  dialog.showModal();
  window.lenis?.stop();
  render(true);
  if (S.step !== "done") loadSlots();
}
function close() {
  if (!dialog.open) return;
  dialog.classList.add("is-closing");
  setTimeout(() => { dialog.classList.remove("is-closing"); dialog.close(); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 200);
}

function init() {
  dialog = $("[data-book-dialog]");
  if (!dialog) return;
  panel = $(".book__panel", dialog);
  document.querySelectorAll("[data-book]").forEach((a) => a.addEventListener("click", open));
  $(".book__close", dialog).addEventListener("click", close);
  dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); });
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  dialog.addEventListener("close", () => { window.lenis?.start(); opener?.focus(); });
  panel.addEventListener("click", onClick);
  panel.addEventListener("change", onChange);
  panel.addEventListener("submit", onSubmit);
  document.addEventListener("langchange", () => { if (dialog.open) render(); });
}
init();

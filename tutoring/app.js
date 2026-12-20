// ---------------------------------------------------------------
// Edit these lists to match your company. Everything on the page
// (subject cards, tutor profiles, booking options) is built from them.
// ---------------------------------------------------------------
const SUBJECTS = [
  { id: "maths",   name: "Maths",           icon: "➗", blurb: "Number, algebra, geometry and exam practice." },
  { id: "english", name: "English",         icon: "📖", blurb: "Reading, writing, literature and language." },
  { id: "science", name: "Science",         icon: "🔬", blurb: "Biology, chemistry and physics." },
  { id: "11plus",  name: "11+ preparation", icon: "🧩", blurb: "Verbal and non-verbal reasoning." },
];

const TUTORS = [
  { id: "t1", name: "[Tutor One]",   role: "Maths & Physics", subjects: ["maths", "science"],  bio: "[Short bio: degree, years teaching, style.]" },
  { id: "t2", name: "[Tutor Two]",   role: "English",         subjects: ["english", "11plus"], bio: "[Short bio: degree, years teaching, style.]" },
  { id: "t3", name: "[Tutor Three]", role: "Sciences",        subjects: ["science"],           bio: "[Short bio: degree, years teaching, style.]" },
  { id: "t4", name: "[Tutor Four]",  role: "Maths & 11+",     subjects: ["maths", "11plus"],   bio: "[Short bio: degree, years teaching, style.]" },
];

const SLOT_TIMES = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00", "18:00"];
const DAYS_AHEAD = 14;
const CLOSED_DAYS = [0]; // 0 = Sunday

// ---------------------------------------------------------------
const $ = (s, el = document) => el.querySelector(s);
const subjectName = id => SUBJECTS.find(s => s.id === id)?.name ?? id;
const initial = name => {
  const w = name.replace(/[^A-Za-z ]/g, "").trim().split(/\s+/);
  return ((w[0]?.[0] ?? "") + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase() || "?";
};

document.getElementById("year").textContent = new Date().getFullYear();

// Mobile nav
const toggle = $(".nav-toggle"), links = $("#nav-links");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
links.addEventListener("click", e => { if (e.target.tagName === "A") { links.classList.remove("open"); toggle.setAttribute("aria-expanded", false); } });

// Marketing sections
$("#subject-cards").innerHTML = SUBJECTS.map(s => `
  <div class="card"><div class="icon">${s.icon}</div><h3>${s.name}</h3><p>${s.blurb}</p></div>`).join("");

$("#tutor-cards").innerHTML = TUTORS.map(t => `
  <div class="card tutor-card">
    <span class="avatar">${initial(t.name)}</span>
    <h3>${t.name}</h3><p>${t.bio}</p>
    <div class="tags">${t.subjects.map(id => `<span class="tag">${subjectName(id)}</span>`).join("")}</div>
  </div>`).join("");

// ---------------------------------------------------------------
// Booking wizard
// ---------------------------------------------------------------
const form = $("#booking-form");
const steps = [...form.querySelectorAll(".step")];
const progress = [...document.querySelectorAll(".progress li")];
const errorEl = $("#form-error");
const state = { step: 0, tutor: null, date: null, time: null };

$("#subject").innerHTML = `<option value="">Choose a subject</option>` +
  SUBJECTS.map(s => `<option value="${s.id}">${s.name}</option>`).join("");

function renderTutors() {
  const subj = form.subject.value;
  const list = TUTORS.filter(t => t.subjects.includes(subj));
  if (!list.some(t => t.id === state.tutor)) state.tutor = null;
  $("#tutor-pick").innerHTML = `
    <label class="pick"><input type="radio" name="tutor" value="any" ${state.tutor === "any" ? "checked" : ""}>
      <span class="avatar">★</span><span><strong>Best match</strong><small>We'll pick the right tutor for you</small></span></label>` +
    list.map(t => `
    <label class="pick"><input type="radio" name="tutor" value="${t.id}" ${state.tutor === t.id ? "checked" : ""}>
      <span class="avatar">${initial(t.name)}</span><span><strong>${t.name}</strong><small>${t.role}</small></span></label>`).join("");
}
$("#tutor-pick").addEventListener("change", e => { state.tutor = e.target.value; state.time = null; });

// Placeholder availability: deterministic "booked" slots so the template looks realistic.
// Replace with a call to your real calendar / booking backend.
function isBooked(dateStr, time) {
  const key = `${state.tutor}|${dateStr}|${time}`;
  let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 3 === 0;
}

const fmtDate = d => d.toISOString().slice(0, 10);
function renderDates() {
  const out = [];
  const d = new Date(); d.setHours(12, 0, 0, 0);
  for (let i = 1; out.length < DAYS_AHEAD; i++) {
    const day = new Date(d); day.setDate(d.getDate() + i);
    if (CLOSED_DAYS.includes(day.getDay())) continue;
    const iso = fmtDate(day);
    out.push(`<button type="button" class="date-btn" role="radio" aria-checked="${state.date === iso}" data-date="${iso}">
      <small>${day.toLocaleDateString("en-GB", { weekday: "short" })}</small>
      <strong>${day.getDate()}</strong>
      <small>${day.toLocaleDateString("en-GB", { month: "short" })}</small></button>`);
  }
  $("#date-pick").innerHTML = out.join("");
  renderSlots();
}
function renderSlots() {
  const hint = $("#slot-hint");
  if (!state.date) { $("#slot-pick").innerHTML = ""; hint.hidden = false; return; }
  hint.hidden = true;
  $("#slot-pick").innerHTML = SLOT_TIMES.map(t => {
    const booked = isBooked(state.date, t);
    return `<button type="button" class="slot-btn" role="radio" aria-checked="${state.time === t}" data-time="${t}" ${booked ? "disabled aria-label='" + t + " unavailable'" : ""}>${t}</button>`;
  }).join("");
}
$("#date-pick").addEventListener("click", e => {
  const b = e.target.closest(".date-btn"); if (!b) return;
  state.date = b.dataset.date; state.time = null;
  [...$("#date-pick").children].forEach(x => x.setAttribute("aria-checked", x === b));
  renderSlots();
});
$("#slot-pick").addEventListener("click", e => {
  const b = e.target.closest(".slot-btn"); if (!b || b.disabled) return;
  state.time = b.dataset.time;
  [...$("#slot-pick").children].forEach(x => x.setAttribute("aria-checked", x === b));
});

function longDate(iso) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
}
function tutorLabel() {
  return state.tutor === "any" ? "Best match" : TUTORS.find(t => t.id === state.tutor)?.name;
}
function renderSummary() {
  $("#summary").innerHTML = `<dl>
    <dt>Lesson</dt><dd>${subjectName(form.subject.value)} · ${form.level.value} · ${form.format.value}</dd>
    <dt>Tutor</dt><dd>${tutorLabel()}</dd>
    <dt>When</dt><dd>${longDate(state.date)}, ${state.time}</dd></dl>`;
}

function validate(step) {
  if (step === 0) {
    if (!form.subject.value) return "Please choose a subject.";
    if (!form.level.value) return "Please choose a level.";
  }
  if (step === 1 && !state.tutor) return "Please choose a tutor.";
  if (step === 2 && (!state.date || !state.time)) return "Please choose a date and time.";
  if (step === 3) {
    if (!form.name.value.trim()) return "Please enter your name.";
    if (!form.email.checkValidity() || !form.email.value) return "Please enter a valid email address.";
  }
  return "";
}

function show(step) {
  state.step = step;
  steps.forEach((s, i) => s.classList.toggle("active", i === step));
  progress.forEach((p, i) => { p.classList.toggle("active", i === step); p.classList.toggle("done", i < step); });
  if (step === 1) renderTutors();
  if (step === 2) renderDates();
  if (step === 3) renderSummary();
  $("#back").style.visibility = step === 0 ? "hidden" : "visible";
  $("#next").hidden = step === steps.length - 1;
  $("#submit").hidden = step !== steps.length - 1;
  errorEl.textContent = "";
}

$("#next").addEventListener("click", () => {
  const err = validate(state.step);
  if (err) { errorEl.textContent = err; return; }
  show(state.step + 1);
});
$("#back").addEventListener("click", () => show(state.step - 1));

form.addEventListener("submit", e => {
  e.preventDefault();
  const err = validate(3);
  if (err) { errorEl.textContent = err; return; }

  const booking = {
    subject: form.subject.value, level: form.level.value, format: form.format.value,
    tutor: state.tutor, date: state.date, time: state.time,
    name: form.name.value.trim(), email: form.email.value.trim(),
    phone: form.phone.value.trim(), student: form.student.value.trim(), notes: form.notes.value.trim(),
  };
  // TODO: send `booking` to your backend, e.g.
  //   await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(booking) });
  // Options that need no server of your own: Formspree, Google Forms/Sheets, Calendly, or Wix Bookings.
  console.log("Booking (not saved – template only):", booking);

  $("#confirm-text").textContent =
    `${subjectName(booking.subject)} with ${tutorLabel()} on ${longDate(booking.date)} at ${booking.time}. ` +
    `A confirmation will be sent to ${booking.email}.`;
  form.hidden = true; $(".progress").hidden = true;
  $("#confirmation").hidden = false;
});

$("#book-another").addEventListener("click", () => {
  form.reset(); Object.assign(state, { tutor: null, date: null, time: null });
  form.hidden = false; $(".progress").hidden = false; $("#confirmation").hidden = true;
  show(0);
});

show(0);

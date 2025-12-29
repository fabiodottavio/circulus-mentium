// Circulus Mentium — one page (GitHub Pages)
// Micro-animazioni, calendario eventi, reveal on scroll.

const APPLY_URL = "https://forms.gle/5Bz61zAeYy5x4bwy7";
const CONTACT_EMAIL = "f.dottavio.pm@gmail.com"; 

// Eventi (esempi). Modifica liberamente.
const EVENTS = [
  {
    id: "cm-01",
    date: "2026-01-14",
    time: "19:00",
    title: "Mastermind: Strategie 2026",
    location: "Como — Sede Piazza Duomo",
    type: "members",
    description: "Sessione mastermind a numero chiuso. Obiettivi trimestrali, vincoli, decisioni. Regola: niente teoria senza piano esecutivo."
  },
  {
    id: "cm-02",
    date: "2026-02-15",
    time: "9:30",
    title: "Breakfast - Coaching di gruppo: disciplina & focus",
    location: "Como — sede Piazza Duomo",
    type: "public",
    description: "Incontro strutturato: focus, sistema di abitudini, metriche. Ideale per capire il livello del circolo."
  },
  {
    id: "cm-03",
    date: "2026-03-11",
    time: "19:00",
    title: "Accountability Aperitif Night + Buddy pairing",
    location: "Como — Sede Piazza Duomo",
    type: "members",
    description: "Ritmo: impegno pubblico → buddy pairing → check settimanali."
  },
  {
    id: "cm-04",
    date: "2026-04-28",
    time: "17:00",
    title: "Evento con ospite di rilievo (annuncio riservato)",
    location: "Faggeto Lario — Writer's Nest",
    type: "members",
    description: "Talk + Q&A. Dettagli e identità dell'ospite comunicati ai membri. Registrazione obbligatoria."
  }
];

// --- Utility date
const pad = (n) => String(n).padStart(2, "0");
const fmtDateIT = (yyyy_mm_dd) => {
  const [y,m,d] = yyyy_mm_dd.split("-").map(Number);
  const dt = new Date(y, m-1, d);
  return dt.toLocaleDateString("it-IT", { weekday:"short", day:"2-digit", month:"short", year:"numeric" });
};
const monthNameIT = (dt) => dt.toLocaleDateString("it-IT", { month:"long", year:"numeric" });

// --- Nav mobile
const topbar = document.querySelector(".topbar");
const toggle = document.querySelector(".nav__toggle");
const nav = document.querySelector(".nav");
if (toggle) {
  toggle.addEventListener("click", () => {
    const open = topbar.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
}
if (nav) {
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    topbar.classList.remove("is-open");
    toggle?.setAttribute("aria-expanded", "false");
  }));
}

// --- Set year, contacts, apply link
document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("contactEmail").textContent = CONTACT_EMAIL;
const applyBtn = document.getElementById("applyBtn");
applyBtn.href = APPLY_URL;

// Copy email
document.getElementById("copyEmail").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(CONTACT_EMAIL);
    toast("Email copiata.");
  } catch {
    toast("Impossibile copiare. Seleziona e copia manualmente.");
  }
});

// --- Reveal on scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add("is-visible");
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(el => io.observe(el));

// --- Calendar + list
const state = {
  cursor: (() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  })(),
  onlyPublic: false,
};

const daysEl = document.getElementById("calendarDays");
const monthEl = document.getElementById("monthLabel");
const listEl = document.getElementById("eventList");
const onlyPublicEl = document.getElementById("onlyPublic");

document.getElementById("prevMonth").addEventListener("click", () => {
  state.cursor = new Date(state.cursor.getFullYear(), state.cursor.getMonth() - 1, 1);
  render();
});
document.getElementById("nextMonth").addEventListener("click", () => {
  state.cursor = new Date(state.cursor.getFullYear(), state.cursor.getMonth() + 1, 1);
  render();
});
onlyPublicEl.addEventListener("change", () => {
  state.onlyPublic = !!onlyPublicEl.checked;
  render();
});

function eventsFiltered() {
  const ev = [...EVENTS].sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time));
  if (!state.onlyPublic) return ev;
  return ev.filter(x => x.type === "public");
}

function eventsByDayMap() {
  const map = new Map();
  for (const e of eventsFiltered()) {
    if (!map.has(e.date)) map.set(e.date, []);
    map.get(e.date).push(e);
  }
  return map;
}

function renderCalendar() {
  const cursor = state.cursor;
  monthEl.textContent = monthNameIT(cursor);

  const year = cursor.getFullYear();
  const month = cursor.getMonth(); // 0-based

  // Monday-based week: compute offset
  const first = new Date(year, month, 1);
  const firstDow = (first.getDay() + 6) % 7; // convert Sun(0) -> 6, Mon(1) -> 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // prev month tail
  const prevDays = new Date(year, month, 0).getDate();
  const totalCells = 42; // 6 weeks
  const map = eventsByDayMap();

  daysEl.innerHTML = "";

  for (let i=0; i<totalCells; i++){
    const dayIndex = i - firstDow + 1;
    let cellDate;
    let muted = false;

    if (dayIndex < 1) {
      // previous month
      const d = prevDays + dayIndex;
      const pm = new Date(year, month-1, d);
      cellDate = `${pm.getFullYear()}-${pad(pm.getMonth()+1)}-${pad(pm.getDate())}`;
      muted = true;
    } else if (dayIndex > daysInMonth) {
      // next month
      const d = dayIndex - daysInMonth;
      const nm = new Date(year, month+1, d);
      cellDate = `${nm.getFullYear()}-${pad(nm.getMonth()+1)}-${pad(nm.getDate())}`;
      muted = true;
    } else {
      // current month
      const cm = new Date(year, month, dayIndex);
      cellDate = `${cm.getFullYear()}-${pad(cm.getMonth()+1)}-${pad(cm.getDate())}`;
    }

    const el = document.createElement("div");
    el.className = "day" + (muted ? " day--muted" : "");
    el.innerHTML = `<div class="day__n">${parseInt(cellDate.slice(-2),10)}</div>`;

    const todaysEvents = map.get(cellDate) || [];
    if (todaysEvents.length){
      const dotrow = document.createElement("div");
      dotrow.className = "dotrow";
      // show up to 2 dots
      todaysEvents.slice(0,2).forEach(ev => {
        const dot = document.createElement("div");
        dot.className = "dot" + (ev.type === "members" ? " dot--private" : "");
        dotrow.appendChild(dot);
      });
      el.appendChild(dotrow);

      el.addEventListener("click", () => openEventModal(todaysEvents[0]));
    } else {
      el.addEventListener("click", () => {
        // subtle feedback
        toast("Nessun evento in questa data.");
      });
    }

    daysEl.appendChild(el);
  }
}

function renderList() {
  const ev = eventsFiltered();
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;

  const upcoming = ev.filter(e => (e.date >= todayStr)).slice(0, 8);
  listEl.innerHTML = "";

  if (!upcoming.length){
    listEl.innerHTML = `<div class="muted" style="padding:10px 2px">Nessun evento programmato. Aggiorna <code>script.js</code>.</div>`;
    return;
  }

  upcoming.forEach(e => {
    const item = document.createElement("div");
    item.className = "eventItem";
    const tagClass = e.type === "members" ? "tag tag--private" : "tag";
    const tagText = e.type === "members" ? "Membri" : "Pubblico";
    item.innerHTML = `
      <div class="eventItem__left">
        <div class="eventItem__title">${escapeHtml(e.title)}</div>
        <div class="eventItem__meta">${fmtDateIT(e.date)} • ${escapeHtml(e.time)}<br>${escapeHtml(e.location)}</div>
      </div>
      <div class="${tagClass}">${tagText}</div>
    `;
    item.addEventListener("click", () => openEventModal(e));
    listEl.appendChild(item);
  });
}

function render() {
  renderCalendar();
  renderList();
}
render();

// --- Modal
const modal = document.getElementById("eventModal");
const modalTitle = document.getElementById("modalTitle");
const modalMeta  = document.getElementById("modalMeta");
const modalDesc  = document.getElementById("modalDesc");
const modalBadge = document.getElementById("modalBadge");
const modalCTA   = document.getElementById("modalCTA");

function openEventModal(e){
  modalTitle.textContent = e.title;
  modalMeta.textContent = `${fmtDateIT(e.date)} • ${e.time} • ${e.location}`;
  modalDesc.textContent = e.description;

  if (e.type === "members") {
    modalBadge.textContent = "Evento riservato";
    modalCTA.textContent = "Candidati per accedere";
    modalCTA.href = "#processo";
  } else {
    modalBadge.textContent = "Evento pubblico";
    modalCTA.textContent = "Candidati (posti limitati)";
    modalCTA.href = "#processo";
  }

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal(){
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
}

modal.addEventListener("click", (e) => {
  const t = e.target;
  if (t && (t.hasAttribute("data-close") || t.closest("[data-close]"))) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// --- Tiny toast
let toastTimer = null;
function toast(msg){
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.style.position = "fixed";
    el.style.left = "50%";
    el.style.bottom = "18px";
    el.style.transform = "translateX(-50%)";
    el.style.padding = "10px 12px";
    el.style.borderRadius = "999px";
    el.style.border = "1px solid rgba(27,81,71,.55)";
    el.style.background = "rgba(3,15,13,.85)";
    el.style.backdropFilter = "blur(10px)";
    el.style.color = "rgba(231,239,233,.92)";
    el.style.boxShadow = "0 18px 60px rgba(0,0,0,.55)";
    el.style.fontSize = "13px";
    el.style.zIndex = "80";
    el.style.opacity = "0";
    el.style.transition = "opacity .18s ease, transform .18s ease";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.opacity = "1";
  el.style.transform = "translateX(-50%) translateY(-2px)";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateX(-50%) translateY(6px)";
  }, 1500);
}

function escapeHtml(str){
  return String(str).replace(/[&<>"']/g, s => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[s]));
}

"use strict";
/* ============================================================================
   Ma Muscu — interface (commune au PC et à l'iPhone).
   ========================================================================== */
const P = window.SportParse, DM = window.SportData;
let D = DM.empty();
const UI = { edit: null, rest: null, histQ: "", progExo: null, progMetric: null, calMonth: null, imp: null, modal: null };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const now = () => Date.now();
const touch = r => (r.maj = now(), r);

/* ---------------- Icônes ---------------- */
const ICO = {
  play: '<path d="M7 4.5v15l12-7.5z"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-7"/>', body: '<circle cx="12" cy="5" r="2.5"/><path d="M5 9h14M12 9v6m0 0-3 6m3-6 3 6"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  import: '<path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  power: '<path d="M12 3v8"/><path d="M6.4 6.4a8 8 0 1 0 11.2 0"/>',
  apple: '<path d="M12 7c-1-3-4-4-6-3s-3 4-2 8 4 9 6 9c1 0 1.4-.5 2-.5s1 .5 2 .5c2 0 5-5 6-9s0-7-2-8-5 0-6 3z"/><path d="M12 7c0-2 1-4 3-5"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="m5 12 5 5L20 7"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>', left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
  up: '<path d="m18 15-6-6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', flame: '<path d="M12 22c4 0 7-2.8 7-7 0-3.5-2.2-5.8-4-8-.4 2-1.5 3.4-3 4 .3-3-1.2-6-4-9 0 3.4-1.4 5.3-2.8 7.2C4.1 10.8 5 13 5 15c0 4.2 3 7 7 7z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  weight: '<path d="M6 7h12l2 13H4z"/><circle cx="12" cy="5" r="2"/>',
  sync: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M3 21v-5h5"/>', edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/>',
};
const ico = (n, cls = "i") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICO[n] || ""}</svg>`;

/* ---------------- Dates & formats ---------------- */
const pad = n => String(n).padStart(2, "0");
const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => isoOf(new Date());
const dateOf = iso => { const [a, m, j] = iso.split("-").map(Number); return new Date(a, m - 1, j); };
const tsOf = iso => iso ? dateOf(iso).getTime() : null;
const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const JOURS_C = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const MOIS_C = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const wd = iso => ((dateOf(iso).getDay() + 6) % 7) + 1;   // 1 = lundi … 7 = dimanche
const fmtDate = (iso, long) => {
  if (!iso) return "Sans date";
  const d = dateOf(iso);
  if (long) return `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? " " + d.getFullYear() : ""}`;
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)}`;
};
const relDay = iso => { const n = Math.round((tsOf(today()) - tsOf(iso)) / 864e5); return n === 0 ? "aujourd'hui" : n === 1 ? "hier" : n < 7 ? `il y a ${n} jours` : n < 60 ? `il y a ${Math.round(n / 7)} sem.` : `il y a ${Math.round(n / 30)} mois`; };
const num = (v, d = 1) => v == null || !isFinite(v) ? "–" : (Math.round(v * 10 ** d) / 10 ** d).toLocaleString("fr-FR");
const kg = v => num(v, 2);
const dur = s => { if (!s && s !== 0) return "–"; const m = Math.floor(s / 60), r = Math.round(s % 60); return m ? (r ? `${m} min ${pad(r)}` : `${m} min`) : `${r} s`; };
const clock = ms => { const s = Math.max(0, Math.round(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`; };
const toNum = v => { if (v == null) return null; const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };

/* Une série en texte, façon carnet : 10×24 kg · 30 reps · 2 min */
const km = v => num(v, 2) + " km";
const pace = (sec, d) => { if (!sec || !d) return ""; const p = sec / d, m = Math.floor(p / 60), r = Math.round(p % 60); return `${m}'${pad(r === 60 ? 0 : r)}/km`; };
function setTxt(s) {
  if (s.d != null) return km(s.d) + (s.s ? ` · ${dur(s.s)}` : "");
  if (s.s) return dur(s.s) + (s.kg ? ` · ${kg(s.kg)} kg` : "");
  if (s.kg != null && s.r != null) return `${s.r}×${kg(s.kg)}`;
  if (s.r != null) return `${s.r} reps`;
  if (s.kg != null) return `${kg(s.kg)} kg`;
  return "?";
}
function setsHTML(series, prBest) {
  if (!series || !series.length) return '<span class="faint small">—</span>';
  return `<span class="sets">${series.map(s => {
    const pr = prBest != null && e1rm(s) > prBest + 1e-9;
    const unit = s.s ? "" : (s.kg != null && s.r != null ? "<u>kg</u>" : "");
    return `<span class="set${pr ? " pr" : ""}">${esc(setTxt(s))}${unit}</span>`;
  }).join("")}</span>`;
}

/* ---------------- Calculs ---------------- */
function e1rm(s) { if (!s || !s.kg || !s.r || s.s) return 0; return s.r === 1 ? s.kg : s.kg * (1 + Math.min(s.r, 20) / 30); }   // formule d'Epley
function entryStats(series) {
  const st = { e1rm: 0, maxKg: null, vol: 0, reps: 0, maxReps: 0, maxS: 0, totS: 0, maxD: 0, totD: 0, pace: null, best: null, n: series.length };
  for (const s of series) {
    if (s.d != null) { st.maxD = Math.max(st.maxD, s.d); st.totD += s.d; if (s.s && s.d) { const p = s.s / s.d; if (st.pace == null || p < st.pace) st.pace = p; } if (s.s) st.totS += s.s; continue; }
    const e = e1rm(s); if (e > st.e1rm) { st.e1rm = e; st.best = s; }
    if (s.kg != null && (st.maxKg == null || s.kg > st.maxKg)) st.maxKg = s.kg;
    if (s.kg && s.r) st.vol += s.kg * s.r;
    if (s.r) { st.reps += s.r; st.maxReps = Math.max(st.maxReps, s.r); }
    if (s.s) { st.totS += s.s; st.maxS = Math.max(st.maxS, s.s); }
  }
  return st;
}
const sessVol = s => s.exos.reduce((t, e) => t + entryStats(e.series).vol, 0);
const sessSets = s => s.exos.reduce((t, e) => t + e.series.length, 0);

/* ---------------- Index (recalculé à chaque modification) ---------------- */
let IDX = null;
function idx() {
  if (IDX) return IDX;
  const seances = Object.values(D.seances).filter(s => !s.suppr).sort((a, b) => (b.date || "0").localeCompare(a.date || "0") || (b.debut || 0) - (a.debut || 0));
  const byExo = new Map();
  for (const s of seances) {
    if (s.enCours) continue;
    s.exos.forEach((e, i) => {
      if (!e.series.length) return;
      if (!byExo.has(e.exoId)) byExo.set(e.exoId, []);
      byExo.get(e.exoId).push({ s, i, date: s.date, series: e.series, st: entryStats(e.series) });
    });
  }
  for (const list of byExo.values()) list.sort((a, b) => (a.date || "0").localeCompare(b.date || "0") || (a.s.debut || 0) - (b.s.debut || 0));
  IDX = { seances, byExo, done: seances.filter(s => !s.enCours && s.date) };
  return IDX;
}
const exoList = () => Object.values(D.exercices).filter(e => !e.suppr);
const exoById = id => D.exercices[id] || { id, nom: "Exercice supprimé", type: "charge" };
const exoUses = id => (idx().byExo.get(id) || []);
function exosByUsage() {
  const lastOf = e => { const l = exoUses(e.id); return l.length ? (l[l.length - 1].date || "") : ""; };
  return exoList().sort((a, b) => lastOf(b).localeCompare(lastOf(a)) || a.nom.localeCompare(b.nom, "fr"));
}
/* Ce que tu as fait la dernière fois sur cet exercice, avant la séance donnée */
function previousEntry(exoId, seance) {
  const l = exoUses(exoId).filter(x => x.s.id !== seance.id && (!seance.date || !x.date || x.date <= seance.date));
  return l[l.length - 1] || null;
}
function bestBefore(exoId, seance) {
  return exoUses(exoId).filter(x => x.s.id !== seance.id && x.date && (!seance.date || x.date < seance.date || (x.date === seance.date && (x.s.debut || 0) < (seance.debut || 0))))
    .reduce((m, x) => Math.max(m, x.st.e1rm), 0);
}

const GROUPES = ["Pectoraux", "Dos", "Épaules", "Biceps", "Triceps", "Jambes", "Fessiers", "Mollets", "Abdos", "Cardio", "Autre"];
function guessGroupe(nom) {
  const n = " " + String(nom).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9]+/g, " ") + " ";
  // l'ordre compte : « leg curl » est un exercice de jambes, pas de biceps
  const R = [[/mollet|calf|extension .*pointe/, "Mollets"],
    [/ leg |squat|presse|fente|adducteur|abducteur|hack|ischio|quadri|souleve de terre jambes tendues|good morning|step up|sissy/, "Jambes"],
    [/hip thrust|fessier|glute|kickback fessier|pont/, "Fessiers"],
    [/crunch|abdo|gainage|planche|plank|russian|releve de jambe|oblique|roue|ab wheel|sit up|mountain/, "Abdos"],
    [/reverse pec|pec deck inverse|oiseau|face pull|elevation|militaire|epaule|arnold|overhead|developpe nuque|shrug|haussement|trap/, "Épaules"],
    [/tricep|dips|barre front|kick back|extension nuque|poulie haute corde|pushdown|barre au front/, "Triceps"],
    [/curl|bicep|marteau/, "Biceps"],
    [/ dc |developpe|pec|ecarte|pompe|butterfly|chest|bench|dips? pectoraux/, "Pectoraux"],
    [/tirage|rowing|traction|pull|souleve|lombaire|dorsal|row |pullover|deadlift/, "Dos"],
    [/velo|course|tapis|rameur|elliptique|corde a sauter|cardio|marche|stair|escalier|natation|run/, "Cardio"]];
  for (const [re, g] of R) if (re.test(n)) return g;
  return "Autre";
}
function findOrCreateExo(nom, type) {
  nom = String(nom || "").trim() || "Exercice sans nom";
  const key = P.exoKey(nom);
  const hit = exoList().find(e => P.exoKey(e.nom) === key);
  if (hit) return hit.id;
  let id = "e_" + (key.replace(/\s+/g, "_") || "x");
  if (D.exercices[id] && !D.exercices[id].suppr) id += "_" + Math.random().toString(36).slice(2, 6);
  D.exercices[id] = touch({ id, nom, type: type || "charge", groupe: guessGroupe(nom), reference: false });
  return id;
}
const inferType = series => series.some(s => s.d != null) ? "distance" : series.some(s => s.s) ? "temps" : series.some(s => s.kg != null) ? "charge" : series.length ? "reps" : "charge";

/* ---------------- Enregistrement ---------------- */
function commit(rerender = true) { IDX = null; Store.save(D); if (rerender) render(); }
const liveSession = () => Object.values(D.seances).find(s => s.enCours && !s.suppr);

/* ---------------- Fenêtres & messages ---------------- */
function toastAction(msg, label, fn) {
  const t = document.createElement("div"); t.className = "toast action"; t.innerHTML = `<span>${esc(msg)}</span><button>${esc(label)}</button>`;
  t.querySelector("button").onclick = () => { t.remove(); fn(); };
  document.body.appendChild(t); setTimeout(() => t.remove(), 10000);
}
function keepScroll(f) { const y = scrollY, m = $("#main").scrollTop; f(); scrollTo(0, y); $("#main").scrollTop = m; }
function toast(msg, cls = "") { const t = document.createElement("div"); t.className = "toast " + cls; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
function modal(title, body, foot, opts = {}) {
  closeModal();
  const back = document.createElement("div"); back.className = "modal-back"; back.id = "modal";
  back.innerHTML = `<div class="modal" role="dialog" aria-label="${esc(title)}"><div class="modal-head"><h2>${esc(title)}</h2><button class="icon-btn" data-act="close-modal" aria-label="Fermer">${ico("x")}</button></div><div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ""}</div>`;
  back.addEventListener("mousedown", e => { if (e.target === back) closeModal(); });
  document.body.appendChild(back);
  UI.modal = opts;
  const f = back.querySelector("[autofocus]"); if (f && matchMedia("(min-width: 821px)").matches) f.focus();
  return back;
}
function closeModal() { const m = $("#modal"); if (m) m.remove(); UI.modal = null; }
function confirmBox(title, text, okLabel, onOk, danger) {
  modal(title, `<p>${text}</p>`, `<button class="btn ghost" data-act="close-modal">Annuler</button><button class="btn ${danger ? "danger" : "primary"}" data-act="modal-ok">${esc(okLabel)}</button>`, { ok: onOk });
}

/* Choisir un exercice (ou en créer un) */
function pickExo(title, onPick, exclude = []) {
  const draw = q => {
    const k = P.exoKey(q);
    const list = exosByUsage().filter(e => !exclude.includes(e.id) && (!k || P.exoKey(e.nom).includes(k) || e.nom.toLowerCase().includes(q.toLowerCase())));
    const exact = list.some(e => P.exoKey(e.nom) === k);
    return (q.trim() && !exact ? `<button data-act="pick-new"><span><b>Créer « ${esc(q.trim())} »</b></span><select id="pick-type" onclick="event.stopPropagation()"><option value="charge">Reps × kg</option><option value="reps">Reps seules</option><option value="temps">Temps</option><option value="distance">Distance</option></select></button>` : "")
      + list.slice(0, 80).map(e => { const u = exoUses(e.id); return `<button data-act="pick-exo" data-id="${e.id}"><span>${esc(e.nom)}</span><small>${u.length ? fmtDate(u[u.length - 1].date) : "jamais fait"}</small></button>`; }).join("")
      || '<p class="muted small" style="padding:10px 4px">Tape le nom d\'un nouvel exercice.</p>';
  };
  const m = modal(title, `<input id="pick-q" type="search" placeholder="Rechercher ou créer…" autofocus style="width:100%" autocomplete="off"><div class="pick-list" id="pick-list">${draw("")}</div>`, "", { pick: onPick });
  const q = m.querySelector("#pick-q");
  q.addEventListener("input", () => { m.querySelector("#pick-list").innerHTML = draw(q.value); });
  q.addEventListener("keydown", e => { if (e.key === "Enter") { const b = m.querySelector("#pick-list button"); if (b) b.click(); } });
}

/* ---------------- Son de fin de repos ---------------- */
let audioCtx = null;
function unlockAudio() { try { if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === "suspended") audioCtx.resume(); } catch {} }
function beep() {
  try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch {}
  if (!audioCtx) return;
  [0, .22].forEach(t => { const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination);
    g.gain.setValueAtTime(.0001, audioCtx.currentTime + t); g.gain.exponentialRampToValueAtTime(.3, audioCtx.currentTime + t + .02); g.gain.exponentialRampToValueAtTime(.0001, audioCtx.currentTime + t + .18);
    o.start(audioCtx.currentTime + t); o.stop(audioCtx.currentTime + t + .2); });
}

/* =====================================================================
   Navigation
   ===================================================================== */
const NAV = [
  { id: "accueil", label: "Accueil", ico: "home" }, { id: "seance", label: "Séance", ico: "play" }, { id: "historique", label: "Historique", ico: "list" },
  { id: "progres", label: "Progression", short: "Progrès", ico: "chart" }, { id: "corps", label: "Condition physique", short: "Corps", ico: "body" }, { id: "nutrition", label: "Nutrition", ico: "apple" },
  { id: "planning", label: "Planning", ico: "cal" }, { id: "routines", label: "Routines", ico: "repeat" }, { id: "exercices", label: "Exercices", ico: "dumbbell" },
];
const NAV_BOTTOM = [{ id: "import", label: "Importer mes notes", ico: "import" }, { id: "reglages", label: "Réglages", ico: "gear" }];
const route = () => (location.hash.slice(1) || "accueil").split("/");

function shell() {
  const r = route()[0], live = !!liveSession();
  const isOn = id => r === id || (id === "seance" && r === "s") || (id === "routines" && r === "routine") || (id === "plus" && ["planning", "routines", "routine", "exercices", "import", "reglages", "plus", "corps", "historique"].includes(r));
  const link = (n, cls = "") => `<a href="#${n.id}" class="${isOn(n.id) ? "active" : ""} ${cls}">${ico(n.ico)}<span>${esc(n.short && cls ? n.short : n.label)}</span>${n.id === "seance" && live ? '<i class="dot"></i>' : ""}</a>`;
  $("#side-nav").innerHTML = NAV.map(n => link(n)).join("");
  $("#side-nav-b").innerHTML = NAV_BOTTOM.map(n => link(n)).join("");
  const N = id => NAV.find(n => n.id === id);
  $("#tabbar").innerHTML = link(N("accueil"), "t") + link(N("nutrition"), "t")
    + `<a href="#seance" class="center ${isOn("seance") ? "active" : ""}" aria-label="Séance"><span class="bub">${ico("play")}</span>${live ? '<i class="dot"></i>' : ""}</a>`
    + link(N("progres"), "t") + link({ id: "plus", label: "Plus", ico: "more" }, "t");
  const g = goalMonth(), name = (D.reglages.prenom || "").trim(), tot = idx().done.length;
  $("#side-extra").innerHTML = `<div class="side-goal"><h4>Objectif du mois</h4>${ring(g.pct, 118, 11, `<b>${Math.round(g.pct * 100)}<small>%</small></b>`)}<p>${g.n} / ${g.target} séances</p>${g.pct >= 1 ? '<p class="cheer">Objectif atteint ! 🏆</p>' : g.pct >= g.expected ? '<p class="cheer">Tu es sur la bonne voie ! ⚡</p>' : ""}</div>
    <a class="profile" href="#reglages"><span class="avatar">${esc((name[0] || "M").toUpperCase())}</span><span class="grow"><b>${esc(name || "Mon profil")}</b><small>${tot} séance${tot > 1 ? "s" : ""} au total</small></span></a>`;
}
/* Anneau de progression */
function ring(pct, size, stroke, label) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, pct || 0));
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><circle class="bg" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${stroke}"/><circle class="fg" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${stroke}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}"/></svg><div class="lbl">${label || ""}</div></div>`;
}
/* Objectifs : séances par semaine (réglage), ramené au mois */
const objSemaine = () => +D.reglages.objSemaine || 4;
function goalMonth() {
  const t = today(), m = t.slice(0, 7), d = dateOf(t), days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const n = idx().done.filter(s => s.date.startsWith(m)).length, target = Math.max(1, Math.round(objSemaine() * days / 7));
  return { n, target, pct: Math.min(1, n / target), expected: d.getDate() / days };
}
function goalWeek() {
  const t = today(), start = weekKey(t), n = idx().done.filter(s => s.date >= start && s.date <= t).length;
  return { n, target: objSemaine(), pct: Math.min(1, n / objSemaine()) };
}
function periodStats(from, to) {
  const ss = idx().done.filter(s => s.date >= from && s.date <= to);
  const mins = ss.reduce((t, s) => t + (s.fin && s.debut ? (s.fin - s.debut) / 60000 : 0), 0);
  return { n: ss.length, vol: ss.reduce((t, s) => t + sessVol(s), 0), sets: ss.reduce((t, s) => t + sessSets(s), 0), mins, list: ss };
}
/* Records battus sur une période : une séance où un exercice dépasse tout ce qui a été fait avant */
const exoScore = (x, st) => x.type === "temps" ? st.maxS : x.type === "reps" ? st.maxReps : x.type === "distance" ? st.maxD : st.e1rm;
function recordsIn(from, to) {
  const out = [];
  for (const [id, list] of idx().byExo) {
    const x = exoById(id); let best = 0;
    for (const e of list) { if (!e.date) continue; const v = exoScore(x, e.st) || 0;
      if (best > 0 && v > best + 1e-9 && e.date >= from && e.date <= to) out.push({ x, e, v, avant: best });
      best = Math.max(best, v); }
  }
  return out.sort((a, b) => b.e.date.localeCompare(a.e.date));
}
/* Hauteur de graphique adaptée à la taille de la fenêtre */
const chartH = (base, ratio, max) => Math.round(Math.max(base, Math.min(max, innerHeight * ratio)));
const fmtMins = m => m >= 60 ? `${Math.floor(m / 60)} h ${pad(Math.round(m % 60))}` : `${Math.round(m)} min`;
function renderStatus() {
  const el = $("#sync-status"); if (!el) return;
  el.className = "sync-status " + Store.status.etat; el.innerHTML = `<i></i><span>${esc(Store.status.texte)}</span>`; el.title = Store.status.texte;
}

function render() {
  shell();
  const [r, arg] = route();
  const V = { accueil: vAccueil, nutrition: () => vNutrition(arg), seance: vSeance, s: () => vEditor(arg), historique: vHistorique, progres: vProgres, corps: vCorps, planning: vPlanning, routines: vRoutines, routine: () => vRoutine(arg), exercices: vExercices, import: vImport, reglages: vReglages, plus: vPlus }[r] || vAccueil;
  const main = $("#main");
  const out = V(arg);
  main.innerHTML = topbar() + candidateBanner() + (typeof out === "string" ? out : out.html);
  bindSearch(main);
  if (out && out.after) out.after(main);
  if (r === "nutrition" && window.NUTRI_AFTER) NUTRI_AFTER(main);
  document.title = "Ma Muscu";
}
window.addEventListener("hashchange", () => { UI.edit = null; UI.sel = null; dropEmptySession(); render(); window.scrollTo(0, 0); $("#main").scrollTop = 0; });
let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (["progres", "corps", "accueil", "nutrition"].includes(route()[0])) render(); }, 200); });

function topbar() {
  const dark = document.documentElement.dataset.theme === "dark";
  return `<div class="topbar"><div class="search">${ico("search")}<input id="g-search" type="search" placeholder="Rechercher un exercice…" autocomplete="off"><div class="search-res" id="g-res" hidden></div></div><span class="grow"></span>
    <button class="round-btn" data-act="toggle-theme" title="${dark ? "Passer en clair" : "Passer en sombre"}">${ico(dark ? "sun" : "moon")}</button></div>`;
}
function bindSearch(main) {
  const q = $("#g-search", main), res = $("#g-res", main); if (!q) return;
  const draw = () => { const k = P.exoKey(q.value); if (!k) { res.hidden = true; return; }
    const l = exosByUsage().filter(e => P.exoKey(e.nom).includes(k)).slice(0, 8);
    res.innerHTML = l.map(e => `<button data-act="go" data-href="#progres/${e.id}"><span>${esc(e.nom)}</span><small>${esc(e.groupe || "")} · ${exoUses(e.id).length} séances</small></button>`).join("") || `<button disabled><span class="muted">Aucun exercice</span></button>`; res.hidden = false; };
  q.addEventListener("input", draw);
  q.addEventListener("keydown", e => { if (e.key === "Enter") { const b = res.querySelector("button[data-href]"); if (b) b.click(); } if (e.key === "Escape") { q.value = ""; res.hidden = true; } });
  q.addEventListener("blur", () => setTimeout(() => res.hidden = true, 200));
}
/* Une séance passée créée puis laissée vide n'encombre pas l'historique */
function dropEmptySession() {
  const id = UI.lastSid; UI.lastSid = route()[0] === "s" ? route()[1] : null;
  if (!id || id === UI.lastSid) return;
  const s = D.seances[id]; if (s && !s.suppr && !s.enCours && !(s.exos || []).length) { D.seances[id] = touch({ id, suppr: true }); commit(false); }
}
function candidateBanner() {
  const c = Store.kind === "pc" && Store.info && Store.info.candidate;
  if (!c || route()[0] === "reglages") return "";
  return `<div class="note-box"><b>La version iPhone a créé son fichier dans Dropbox.</b> <span class="muted">Pour que le PC et l'iPhone partagent les mêmes données, va dans</span> <a href="#reglages">Réglages</a>.</div>`;
}

/* =====================================================================
   Séance (accueil)
   ===================================================================== */
function plannedFor(iso) {
  const p = D.planning[iso];
  if (p && !p.suppr) return p.repos ? { repos: true } : p.modeleId ? { modele: D.modeles[p.modeleId] } : null;
  const w = D.semaine[wd(iso)];
  if (w === "repos") return { repos: true };
  if (w === "libre") return { libre: true };
  if (w && D.modeles[w] && !D.modeles[w].suppr) return { modele: D.modeles[w] };
  return null;
}
/* Séances types : une même séance peut être rangée dans plusieurs dossiers, avec un jour par dossier
   m.places = { "Semaine A": { jour: 2, ordre }, "Semaine B": { jour: 1 } } */
const places = m => m.places || {};
const inFolder = (m, d) => !!places(m)[d];
const modeles = () => Object.values(D.modeles).filter(m => !m.suppr).sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
const folderTpls = d => modeles().filter(m => inFolder(m, d)).sort((a, b) => ((places(a)[d].jour || 9) - (places(b)[d].jour || 9)) || ((places(a)[d].ordre ?? 99) - (places(b)[d].ordre ?? 99)) || a.nom.localeCompare(b.nom, "fr"));
const tplLabel = m => m.nom;
const tplFolderTxt = m => Object.keys(places(m)).join(" · ");
const dossiers = () => [...new Set(modeles().flatMap(m => Object.keys(places(m))))].sort((a, b) => a.localeCompare(b, "fr"));

/* =====================================================================
   Accueil (tableau de bord)
   ===================================================================== */
const ART = `<svg viewBox="0 0 320 140" aria-hidden="true"><defs><linearGradient id="artG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity=".55"/></linearGradient></defs>
  <rect x="70" y="62" width="180" height="16" rx="8" fill="currentColor" opacity=".55"/>
  <rect x="38" y="22" width="30" height="96" rx="12" fill="url(#artG)"/><rect x="12" y="38" width="24" height="64" rx="10" fill="url(#artG)" opacity=".85"/>
  <rect x="252" y="22" width="30" height="96" rx="12" fill="url(#artG)"/><rect x="284" y="38" width="24" height="64" rx="10" fill="url(#artG)" opacity=".85"/></svg>`;
function sessLabel(s) { return s.titre || sessGroups(s).join(" · ") || "Séance"; }
function dayLabel(iso) { const n = Math.round((tsOf(today()) - tsOf(iso)) / 864e5); return n === 0 ? "Aujourd'hui" : n === 1 ? "Hier" : n < 7 ? JOURS[dateOf(iso).getDay()].replace(/^./, c => c.toUpperCase()) : fmtDate(iso); }
function nextPlanned() {
  for (let i = 1; i <= 7; i++) { const d = new Date(); d.setDate(d.getDate() + i); const iso = isoOf(d), p = plannedFor(iso); if (p && p.modele) return { iso, m: p.modele }; }
  return null;
}
function regularitySeries(per) {
  const t = today(), out = [];
  if (per === "mois") { const d0 = dateOf(t); for (let i = 11; i >= 0; i--) { const a = new Date(d0.getFullYear(), d0.getMonth() - i, 1), b = new Date(a.getFullYear(), a.getMonth() + 1, 0), st = periodStats(isoOf(a), isoOf(b));
    out.push({ y: st.n, label: MOIS_C[a.getMonth()], when: `${MOIS[a.getMonth()]} ${a.getFullYear()}`, dim: i === 0 }); } }
  else { const w0 = dateOf(weekKey(t)); for (let i = 11; i >= 0; i--) { const a = new Date(w0); a.setDate(a.getDate() - i * 7); const b = new Date(a); b.setDate(b.getDate() + 6); const st = periodStats(isoOf(a), isoOf(b));
    out.push({ y: st.n, label: `${a.getDate()}/${a.getMonth() + 1}`, when: `semaine du ${a.getDate()} ${MOIS[a.getMonth()]}`, dim: i === 0 }); } }
  return out;
}
function vAccueil() {
  const t = today(), d = dateOf(t), name = (D.reglages.prenom || "").trim(), live = liveSession(), { done } = idx();
  const plan = plannedFor(t), doneToday = done.filter(s => s.date === t), last = done[0], tpls = modeles();
  // Héros
  let eyebrow, title, sub, btns;
  if (doneToday.length) { const s0 = doneToday[0]; eyebrow = `Bravo${name ? " " + name : ""} !`; title = "Séance du jour bouclée"; sub = `${sessLabel(s0)} · ${s0.exos.length} exercices · ${sessSets(s0)} séries.`;
    btns = `<a class="btn primary go" href="#s/${s0.id}">Voir la séance</a><button class="btn go" data-act="start">${ico("plus")} Encore une</button>`; }
  else if (plan && plan.modele) { eyebrow = `Aujourd'hui · ${JOURS[d.getDay()]}`; title = plan.modele.nom; sub = plan.modele.exos.slice(0, 4).map(x => exoById(x.exoId).nom).join(" · ") + (plan.modele.exos.length > 4 ? "…" : "");
    btns = `<button class="btn primary go" data-act="start" data-modele="${plan.modele.id}">${ico("play")} Commencer l'entraînement</button>`; }
  else if (plan && plan.repos) { const nx = nextPlanned(); eyebrow = "Jour de repos"; title = "Récupère bien"; sub = nx ? `Prochaine séance : ${nx.m.nom}, ${JOURS[dateOf(nx.iso).getDay()]}.` : "Les muscles se construisent aussi au repos.";
    btns = `<button class="btn go" data-act="start">${ico("play")} Séance libre quand même</button>`; }
  else { eyebrow = `Bon retour${name ? ", " + name : ""} !`; title = "Continue sur ta lancée"; sub = last ? `Dernière séance ${relDay(last.date)} : ${sessLabel(last)}.` : "Lance ta première séance, ou importe tes notes iPhone.";
    btns = `<button class="btn primary go" data-act="start">${ico("play")} Commencer l'entraînement</button>${tpls.length ? `<a class="btn go" href="#seance">Choisir une séance type</a>` : done.length ? "" : `<a class="btn go" href="#import">${ico("import")} Importer mes notes</a>`}`; }
  // Stats du mois + tendance (même nombre de jours le mois dernier)
  const m0 = t.slice(0, 8) + "01", cur = periodStats(m0, t);
  const pm = new Date(d.getFullYear(), d.getMonth() - 1, 1), pmEnd = new Date(d.getFullYear(), d.getMonth() - 1, Math.min(d.getDate(), new Date(d.getFullYear(), d.getMonth(), 0).getDate()));
  const prev = periodStats(isoOf(pm), isoOf(pmEnd));
  const base = ["n", "de séances"]; const recs = recordsIn(m0, t);
  const tr = prev[base[0]] ? Math.round((cur[base[0]] / prev[base[0]] - 1) * 100) : null;
  const third = cur.mins >= 1 ? [ico("clock"), fmtMins(cur.mins), "Temps total"] : [ico("layers"), cur.sets, "Séries"];
  // Objectifs
  const g = goalMonth(), gw = goalWeek();
  const ms = Object.values(D.mesures).filter(x => !x.suppr && x.poids != null && x.date).sort((a, b) => a.date.localeCompare(b.date));
  const pc = toNum(D.reglages.poidsCible), p0 = ms[0], pN = ms[ms.length - 1];
  let wGoal = "";
  if (pc && pN) { const tot = Math.abs(p0.poids - pc), doneK = Math.abs(p0.poids - pN.poids) * (Math.sign(pc - p0.poids) === Math.sign(pN.poids - p0.poids) ? 1 : -1), pct = tot ? Math.max(0, Math.min(1, doneK / tot)) : 1;
    wGoal = `<div class="goal-block"><div class="goal"><span class="ic">${ico("weight")}</span><div><b>${pc < p0.poids ? "Perdre" : "Prendre"} du poids</b><span>${kg(pN.poids)} kg aujourd'hui → objectif ${kg(pc)} kg</span></div></div>
      <div class="bar"><div class="track"><div class="fill" style="width:${pct * 100}%"></div></div><b>${Math.round(pct * 100)} %</b></div></div>`; }
  else wGoal = `<div class="goal-block"><button class="more" data-act="edit-goal">${ico("plus")} Ajouter un objectif de poids</button></div>`;
  const per = UI.accPer === "mois" ? "mois" : "semaine";
  const html = `
  <div class="mobile-top"><div class="greet"><h1>Bonjour${name ? ` <em>${esc(name)}</em>` : ""}</h1><p>Prêt à te dépasser aujourd'hui ?</p></div><a class="avatar" href="#reglages">${esc((name[0] || "M").toUpperCase())}</a></div>
  <div class="greet hide-m" style="margin:-8px 0 22px"><h1>Bonjour${name ? ` <em>${esc(name)}</em>` : ""}</h1><p>Prêt à atteindre tes objectifs ?</p></div>
  ${live ? `<a class="live-pill" href="#seance"><span class="pulse"></span><span class="grow"><b>Séance en cours</b><br><span>${esc(live.titre || "Séance libre")} · ${live.exos.length} exos · ${sessSets(live)} séries</span></span><b id="live-timer">${clock(now() - live.debut)}</b>${ico("arrow")}</a>` : ""}
  <div class="dash">
    <div class="card ring-card s12 hide-d">${ring(gw.pct, 132, 12, `<b>${Math.round(gw.pct * 100)}<small>%</small></b><span>Objectif<br>semaine</span>`)}
      <div class="ring-stats"><div>${ico("cal")}<span><b>${gw.n} / ${gw.target}</b>séances semaine</span></div><div>${ico("trophy")}<span><b>${recs.length}</b>record${recs.length > 1 ? "s" : ""} ce mois</span></div><div>${third[0]}<span><b>${third[1]}</b>${third[2].toLowerCase()} ce mois</span></div></div></div>
    <div class="card hero s8"><div class="txt"><div class="eyebrow">${esc(eyebrow)}</div><h2>${esc(title)}</h2><p>${esc(sub)}</p><div class="btns">${btns}</div></div><div class="art">${ART}</div></div>
    <div class="card s4 hide-m"><div class="card-title"><h2>Tes statistiques</h2><span class="muted small">ce mois-ci</span></div>
      <div class="stat3"><div><span class="ic">${ico("cal")}</span><b>${cur.n}</b><span>Séances</span></div><div><span class="ic">${ico("trophy")}</span><b>${recs.length}</b><span>Record${recs.length > 1 ? "s" : ""} battu${recs.length > 1 ? "s" : ""}</span></div><div><span class="ic">${third[0]}</span><b>${third[1]}</b><span>${third[2]}</span></div></div>
      <div class="trend">${tr == null ? (prev.n ? "" : "Premier mois de suivi") : `<b class="${tr < 0 ? "down" : ""}">${tr >= 0 ? "↑ +" : "↓ "}${tr} %</b> ${base[1]} par rapport au mois dernier`}${recs.length ? `<br><span class="small">Dernier record : ${esc(recs[0].x.nom)}, ${esc(dayLabel(recs[0].e.date).toLowerCase())}</span>` : ""}</div></div>
    <div class="card s8"><div class="card-title"><div><h2>Ta régularité</h2><span class="muted small">Séances ${per === "mois" ? "par mois" : "par semaine"} · objectif ${per === "mois" ? "≈ " + Math.round(objSemaine() * 4.33) + " / mois" : objSemaine() + " / semaine"}</span></div><div class="seg pill">${[["semaine", "Semaines"], ["mois", "Mois"]].map(([k, l]) => `<button data-act="acc-per" data-k="${k}" class="${per === k ? "on" : ""}">${l}</button>`).join("")}</div></div><div id="ch-acc"></div></div>
    <div class="card s4"><div class="card-title"><h2>Ton objectif</h2><button class="more" data-act="edit-goal">Modifier ${ico("arrow")}</button></div>
      <div class="goal-block"><div class="goal"><span class="ic">${ico("target")}</span><div><b>${objSemaine()} séances / semaine</b><span>Soit ${g.target} séances ce mois-ci</span></div></div>
        <div class="bar"><div class="track"><div class="fill" style="width:${g.pct * 100}%"></div></div><b>${g.n} / ${g.target}</b></div></div>${wGoal}</div>
    ${typeof nutriCard === "function" ? nutriCard() : ""}
    ${routinesCard()}
    <div class="card s8"><div class="card-title"><h2>Tes séances types</h2><a class="more" href="#planning">Voir tout ${ico("arrow")}</a></div>
      ${tpls.length ? `<div class="progs">${tpls.slice(0, 6).map(m => { const ns = m.exos.reduce((a, x) => a + (+x.series || 4), 0);
        return `<button class="prog" data-act="start" data-modele="${m.id}"><span class="tile">${ico("dumbbell")}</span><span class="grow"><b>${esc(m.nom)}</b><small>${m.exos.length} exos · ~${Math.round(ns * 2.5 / 5) * 5} min</small></span><span class="go-ic">${ico("arrow")}</span></button>`; }).join("")}</div>`
      : `<p class="empty-mini">Crée tes séances types (Pecs / Dos, Jambes…) pour les lancer en un clic. <a href="#planning">Créer une séance type</a></p>`}</div>
    <div class="card s4"><div class="card-title"><h2>Dernières activités</h2><a class="more" href="#historique">Voir tout ${ico("arrow")}</a></div>
      ${done.length ? `<div class="acts">${done.slice(0, 4).map(s => { const m = s.fin && s.debut ? Math.round((s.fin - s.debut) / 60000) : 0;
        return `<a class="act" href="#s/${s.id}"><span class="ok">${ico("check")}</span><span class="grow"><b>${esc(sessLabel(s))}</b><small>${esc(dayLabel(s.date))} · ${m ? m + " min" : sessSets(s) + " séries"}</small></span></a>`; }).join("")}</div>` : `<p class="empty-mini">Tes séances apparaîtront ici.</p>`}</div>
  </div>`;
  return { html, after: main => {
    const ser = regularitySeries(per), goal = per === "mois" ? objSemaine() * 4.33 : objSemaine();
    Charts.bars($("#ch-acc", main), { height: chartH(230, .30, 520), goal, goalLabel: "objectif", bars: ser.map(x => ({ y: x.y, label: x.label, dim: x.dim && x.y < goal,
      tip: `<b>${x.y} séance${x.y > 1 ? "s" : ""}</b><br>${esc(x.when)}${x.y >= goal ? "<br>objectif atteint" : ""}` })) });
  } };
}
function goalModal() {
  const r = D.reglages;
  modal("Mes objectifs", `<div class="fields" style="grid-template-columns:1fr 1fr">
    <label class="field">Séances par semaine<select id="g-sem">${[1, 2, 3, 4, 5, 6, 7].map(v => `<option ${objSemaine() === v ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    <label class="field">Poids visé (kg)<input id="g-poids" type="text" inputmode="decimal" autocomplete="off" value="${esc(r.poidsCible ?? "")}" placeholder="optionnel"></label></div>
    <p class="muted small" style="margin-top:12px">Le poids est suivi à partir de tes mesures (page Condition physique).</p>`,
    `<button class="btn ghost" data-act="close-modal">Annuler</button><button class="btn primary" data-act="save-goal">Enregistrer</button>`);
}

function vSeance() {
  const live = liveSession();
  if (live) return vEditor(live.id);
  const t = today(), plan = plannedFor(t), { done } = idx();
  const doneToday = done.filter(s => s.date === t);
  const last = done[0];
  const weekStart = isoOf(new Date(dateOf(t).getTime() - (wd(t) - 1) * 864e5));
  const thisWeek = done.filter(s => s.date >= weekStart && s.date <= t).length;
  const tpls = modeles();
  let hero = "";
  if (plan && plan.modele) hero = `<div class="when">Prévu aujourd'hui</div><h2>${esc(plan.modele.nom)}</h2><p class="muted small">${esc(plan.modele.exos.map(x => exoById(x.exoId).nom).join(" · "))}</p><button class="btn primary big" data-act="start" data-modele="${plan.modele.id}">${ico("play")} Démarrer ${esc(plan.modele.nom)}</button>`;
  else if (plan && plan.repos) hero = `<div class="when">Aujourd'hui</div><h2>Jour de repos</h2><p class="muted">Rien de prévu. Tu peux quand même lancer une séance.</p><button class="btn primary big" data-act="start">${ico("play")} Séance libre</button>`;
  else hero = `<div class="when">${esc(fmtDate(t, true))}</div><h2>Prêt pour la séance ?</h2><p class="muted small">${tpls.length ? "Choisis une séance type ou pars en libre." : "Lance une séance libre : tu ajoutes les exercices au fur et à mesure."}</p><button class="btn primary big" data-act="start">${ico("play")} Séance libre</button>`;
  return `
  <div class="page-head"><div><h1>Séance</h1><p class="sub">${esc(fmtDate(t, true).replace(/^./, c => c.toUpperCase()))} · ${thisWeek} séance${thisWeek > 1 ? "s" : ""} cette semaine</p></div>
    <div class="head-actions"><button class="btn" data-act="past-session">${ico("plus")} Saisir une séance passée</button></div></div>
  ${doneToday.length ? `<div class="note-box">Séance du jour déjà enregistrée : <a href="#s/${doneToday[0].id}">${esc(doneToday[0].titre || "voir")}</a> · ${doneToday[0].exos.length} exercices.</div>` : ""}
  <div class="card start-hero">${hero}</div>
  ${tpls.length ? `<div class="card"><div class="card-head"><h2>Séances types</h2><a class="btn small ghost" href="#planning">Gérer</a></div><div class="tpl-list">${tpls.map(m => `<button class="tpl" data-act="start" data-modele="${m.id}"><b>${esc(m.nom)}</b>${tplFolderTxt(m) ? `<em>${esc(tplFolderTxt(m))}</em>` : ""}<small>${esc(m.exos.map(x => exoById(x.exoId).nom).join(" · ") || "aucun exercice")}</small></button>`).join("")}</div></div>` : ""}
  ${last ? `<div class="card"><div class="card-head"><h2>Dernière séance</h2><span class="muted small">${esc(relDay(last.date))}</span></div>${sessCard(last)}</div>` : `<div class="card empty"><b>Aucune séance pour l'instant</b>Commence ta première séance, ou <a href="#import">importe tes notes iPhone</a>.</div>`}`;
}

/* =====================================================================
   Éditeur de séance (en direct ou passée)
   ===================================================================== */
function vEditor(id) {
  const s = D.seances[id];
  if (!s || s.suppr) return `<div class="card empty"><b>Séance introuvable</b><a href="#historique">Retour à l'historique</a></div>`;
  const live = !!s.enCours;
  const html = `
  <div class="sess-head">
    ${live ? "" : `<a class="icon-btn" href="#historique" aria-label="Retour">${ico("left")}</a>`}
    <input class="title" data-bind="titre" value="${esc(s.titre)}" placeholder="${live ? "Séance en cours" : "Séance"}" aria-label="Titre de la séance">
    ${live ? `<span class="timer" id="live-timer">${clock(now() - s.debut)}</span>` : ""}
  </div>
  <div class="exo-meta" style="margin:-6px 0 14px">
    <input type="date" data-bind="date" value="${esc(s.date || "")}" aria-label="Date" style="min-height:32px;padding:3px 8px">
    <span>${s.exos.length} exercice${s.exos.length > 1 ? "s" : ""} · ${sessSets(s)} séries${sessVol(s) ? ` · ${num(sessVol(s) / 1000, 2)} t soulevées` : ""}</span>
    ${s.source === "import" ? '<span class="tag">importée</span>' : ""}
  </div>
  ${s.exos.map((e, i) => exoCard(s, e, i, live)).join("")}
  <button class="btn block big" data-act="add-exo" style="margin-bottom:12px">${ico("plus")} Ajouter un exercice</button>
  <textarea data-bind="note" rows="2" placeholder="Note sur la séance (forme, sommeil, douleur…)">${esc(s.note || "")}</textarea>
  <div class="btn-row" style="justify-content:space-between">
    <span class="head-actions">
      <button class="btn ghost danger" data-act="del-session">${ico("trash")} Supprimer</button>
      ${s.exos.length ? `<button class="btn ghost" data-act="save-tpl">Enregistrer comme séance type</button>` : ""}
    </span>
    ${live ? `<button class="btn primary big" data-act="finish">${ico("check")} Terminer la séance</button>` : `<a class="btn primary" href="#historique">${ico("check")} OK</a>`}
  </div>
  ${UI.rest ? restBar() : ""}`;
  return { html, after: main => { main.dataset.sid = id; const f = UI.focusNext; UI.focusNext = null; if (f != null) { const el = main.querySelector(`.exo[data-i="${f}"] .set-input input`); if (el && matchMedia("(min-width: 821px)").matches) el.focus(); } } };
}

function exoCard(s, e, i, live) {
  const x = exoById(e.exoId), prev = previousEntry(e.exoId, s), best = bestBefore(e.exoId, s);
  const editing = UI.edit && UI.edit.sid === s.id && UI.edit.i === i ? UI.edit.k : null;
  const n = e.series.length;
  // Valeurs proposées : la série en cours d'édition, sinon la même série la dernière fois, sinon la précédente
  const ref = editing != null ? e.series[editing] : (prev && prev.series[n]) || e.series[n - 1] || (prev && prev.series[prev.series.length - 1]) || {};
  const cible = e.cible;
  const r0 = ref.r ?? ((cible && parseInt(cible.reps)) || ""), k0 = ref.kg ?? "", s0 = ref.s || 0;
  let input;
  if (x.type === "distance") input = `<span class="stepper"><button data-act="step" data-f="km" data-d="-0.5" tabindex="-1">−</button><input inputmode="decimal" data-f="km" value="${ref.d != null ? String(ref.d).replace(".", ",") : ""}" placeholder="km" aria-label="Distance en km"><button data-act="step" data-f="km" data-d="0.5" tabindex="-1">+</button></span><span class="unit">km</span><input inputmode="numeric" data-f="min" value="${s0 ? Math.floor(s0 / 60) : ""}" placeholder="min" aria-label="Minutes"><span class="unit">min</span>`;
  else if (x.type === "temps") input = `<input inputmode="numeric" data-f="min" value="${s0 ? Math.floor(s0 / 60) : ""}" placeholder="0" aria-label="Minutes"><span class="unit">min</span><input inputmode="numeric" data-f="sec" value="${s0 ? s0 % 60 : ""}" placeholder="0" aria-label="Secondes"><span class="unit">s</span>`;
  else if (x.type === "reps") input = `<span class="stepper"><button data-act="step" data-f="r" data-d="-1" tabindex="-1">−</button><input inputmode="numeric" data-f="r" value="${esc(r0)}" placeholder="reps" aria-label="Répétitions"><button data-act="step" data-f="r" data-d="1" tabindex="-1">+</button></span><span class="unit">reps</span>`;
  else input = `<span class="stepper"><button data-act="step" data-f="r" data-d="-1" tabindex="-1">−</button><input inputmode="numeric" data-f="r" value="${esc(r0)}" placeholder="reps" aria-label="Répétitions"><button data-act="step" data-f="r" data-d="1" tabindex="-1">+</button></span><span class="x">×</span><span class="stepper"><button data-act="step" data-f="kg" data-d="-2.5" tabindex="-1">−</button><input inputmode="decimal" data-f="kg" value="${esc(k0 === "" ? "" : String(k0).replace(".", ","))}" placeholder="kg" aria-label="Charge en kg"><button data-act="step" data-f="kg" data-d="2.5" tabindex="-1">+</button></span>`;
  return `<div class="exo" data-i="${i}">
    <div class="exo-head"><h3 data-act="exo-opts">${esc(x.nom)}</h3>
      ${x.reference ? `<span class="tag accent">${ico("star")} réf.</span>` : ""}
      <a class="icon-btn hide-m" href="#progres/${e.exoId}" title="Voir la progression">${ico("chart")}</a>
      <button class="icon-btn" data-act="exo-opts" aria-label="Options">${ico("more")}</button></div>
    <div class="exo-meta">
      ${prev ? `<span>Dernière fois · ${fmtDate(prev.date)}</span>${setsHTML(prev.series)}` : `<span>Première fois sur cet exercice</span>`}
      ${cible && (cible.series || cible.reps) ? `<span class="tag">objectif ${cible.series || "?"} × ${cible.reps || "?"}</span>` : ""}
    </div>
    <input class="exo-note" data-bind-exo="note" value="${esc(e.note || "")}" placeholder="Note (réglage machine, sensations…)">
    <div class="set-rows">${e.series.map((st, k) => {
      const pr = best > 0 && e1rm(st) > best + 1e-9 && e1rm(st) === Math.max(...e.series.map(e1rm));
      return `<div class="set-row${editing === k ? " editing" : ""}" data-act="edit-set" data-k="${k}"><span class="n">${k + 1}</span><span class="v">${esc(setTxt(st))}${st.kg != null && st.r != null && !st.s ? " <u>kg</u>" : ""}</span>${pr ? `<span class="tag accent">${ico("trophy")} record</span>` : ""}${prev && prev.series[k] ? `<span class="prev">${esc(setTxt(prev.series[k]))}</span>` : ""}</div>`;
    }).join("")}</div>
    <div class="set-input">${input}
      ${editing != null ? `<button class="icon-btn danger" data-act="del-set" aria-label="Supprimer la série">${ico("trash")}</button>` : ""}
      <button class="btn primary ok" data-act="add-set" aria-label="${editing != null ? "Modifier la série" : "Valider la série"}">${editing != null ? "OK" : ico("check")}</button>
    </div>
  </div>`;
}

function restBar() {
  const left = UI.rest.end - now();
  return `<div class="rest-bar${left <= 0 ? " done" : ""}" id="rest-bar"><span class="small">${left <= 0 ? "Repos fini" : "Repos"}</span><b id="rest-left">${left <= 0 ? "Go !" : clock(left)}</b>
    <button data-act="rest" data-d="-15">−15</button><button data-act="rest" data-d="15">+15</button><button data-act="rest" data-d="0" aria-label="Fermer">${ico("x")}</button></div>`;
}
setInterval(() => {
  const live = liveSession(), t = $("#live-timer"); if (live && t) t.textContent = clock(now() - live.debut);
  if (UI.rest) {
    const left = UI.rest.end - now(), el = $("#rest-left"), bar = $("#rest-bar");
    if (left <= 0 && !UI.rest.beeped) { UI.rest.beeped = true; beep(); }
    if (left < -15000) { UI.rest = null; if (bar) bar.remove(); return; }
    if (el) { el.textContent = left <= 0 ? "Go !" : clock(left); bar.classList.toggle("done", left <= 0); bar.querySelector(".small").textContent = left <= 0 ? "Repos fini" : "Repos"; }
  }
}, 500);

function readSetInput(card, type) {
  const v = f => { const el = card.querySelector(`.set-input input[data-f="${f}"]`); return el ? toNum(el.value) : null; };
  if (type === "distance") { const d = v("km"); if (!d) return null; const m = v("min"); return m ? { d, s: Math.round(m * 60) } : { d }; }
  if (type === "temps") { const s = Math.round((v("min") || 0) * 60 + (v("sec") || 0)); return s > 0 ? { s } : null; }
  const r = v("r"); if (type === "reps") return r ? { r: Math.round(r) } : null;
  const k = v("kg"); if (!r && k == null) return null;
  const o = {}; if (r) o.r = Math.round(r); if (k != null) o.kg = k; return o;
}

function startSession(modeleId, date) {
  const m = modeleId && D.modeles[modeleId];
  const id = uid("s");
  const live = !date;
  D.seances[id] = touch({ id, date: date || today(), debut: live ? now() : null, fin: null, titre: m ? m.nom : "", modeleId: m ? m.id : null, enCours: live,
    exos: m ? m.exos.filter(x => D.exercices[x.exoId] && !D.exercices[x.exoId].suppr).map(x => ({ exoId: x.exoId, note: "", series: [], cible: { series: x.series, reps: x.reps } })) : [], note: "", source: live ? "direct" : "saisie" });
  commit(false);
  location.hash = live ? "#seance" : "#s/" + id;
  render();
}

/* =====================================================================
   Historique
   ===================================================================== */
/* Séries d'un exercice en une ligne lisible : « 15×15 · 15×20 · 10×25 kg », la meilleure en gras */
function setsLine(series, type) {
  if (!series.length) return '<span class="faint">—</span>';
  const sc = x => e1rm(x) || x.d || x.s || x.r || 0;
  const top = series.reduce((b, x, i) => sc(x) > sc(series[b]) ? i : b, 0);
  const allD = series.every(x => x.d != null && !x.s);
  const allKg = series.every(x => x.kg != null && x.r != null && !x.s), allReps = series.every(x => x.r != null && x.kg == null && !x.s);
  const txt = x => allD ? num(x.d, 2) : x.d != null ? setTxt(x) : x.s ? dur(x.s) : allKg ? `${x.r}×${kg(x.kg)}` : allReps ? String(x.r) : setTxt(x);
  const unit = allD ? " <u>km</u>" : allKg ? " <u>kg</u>" : allReps ? " <u>reps</u>" : "";
  return series.map((x, i) => i === top && series.length > 1 ? `<b>${esc(txt(x))}</b>` : `<span>${esc(txt(x))}</span>`).join('<i>·</i>') + unit;
}
function sessGroups(s) {
  const c = new Map(); for (const e of s.exos) { const g = exoById(e.exoId).groupe || "Autre"; c.set(g, (c.get(g) || 0) + e.series.length); }
  return [...c.entries()].sort((a, b) => b[1] - a[1]).map(x => x[0]).filter(g => g !== "Autre" || c.size === 1);
}
function sessCard(s) {
  const d = s.fin && s.debut ? Math.round((s.fin - s.debut) / 60000) : null, vol = sessVol(s), groups = sessGroups(s);
  const dt = s.date ? dateOf(s.date) : null;
  const title = s.titre || groups.join(" · ") || "Séance";
  const selOn = !!UI.sel, isSel = selOn && UI.sel.has(s.id);
  return `${selOn ? `<div class="sess-card selmode${isSel ? " on" : ""}" data-act="sel-toggle" data-id="${s.id}" role="checkbox" aria-checked="${isSel}" tabindex="0"><span class="sel-box">${ico("check")}</span>` : `<a class="sess-card" href="#s/${s.id}">`}
    <div class="sc-date${dt ? "" : " none"}">${dt ? `<small>${JOURS[dt.getDay()].slice(0, 3)}.</small><b>${dt.getDate()}</b><small>${MOIS_C[dt.getMonth()]}</small>` : "<b>?</b><small>sans date</small>"}</div>
    <div class="sc-body">
      <div class="sc-head"><div class="grow"><div class="sc-title">${esc(title)}</div>${s.titre && groups.length ? `<div class="sc-groups">${groups.map(g => `<span>${esc(g)}</span>`).join("")}</div>` : ""}</div>
        <div class="sc-stats"><span><b>${s.exos.length}</b> exos</span><span><b>${sessSets(s)}</b> séries</span>${vol ? `<span><b>${num(vol / 1000, 1)}</b> t</span>` : ""}${d ? `<span><b>${d}</b> min</span>` : ""}</div></div>
      <div class="sc-exos">${s.exos.map(e => { const x = exoById(e.exoId), best = s.date ? bestBefore(e.exoId, s) : 0, pr = best > 0 && Math.max(0, ...e.series.map(e1rm)) > best + 1e-9;
        return `<div class="sc-exo"><span class="nm">${esc(x.nom)}${pr ? ` <span class="pr" title="Record battu">${ico("trophy")}</span>` : ""}</span><span class="sc-sets">${setsLine(e.series, x.type)}</span></div>`; }).join("")}</div>
    </div>${selOn ? "</div>" : "</a>"}`;
}
function vHistorique() {
  const { seances } = idx();
  const q = (UI.histQ || "").trim(), asc = UI.histSort === "asc";
  const all = seances.filter(s => !s.enCours);
  const hay = s => [s.titre, s.date ? `${fmtDate(s.date, true)} ${MOIS[dateOf(s.date).getMonth()]} ${s.date.slice(0, 4)}` : "sans date", ...s.exos.map(e => exoById(e.exoId).nom), ...sessGroups(s)].join(" ");
  const dateQ = /^\d{1,2}[\/.\-]\d{1,2}([\/.\-]\d{2,4})?$/.test(q);
  const list = all.filter(s => !q || (dateQ ? (s.date && (fmtDate(s.date).startsWith(q.replace(/[.\-]/g, "/").replace(/^(\d)\//, "0$1/").replace(/\/(\d)(\/|$)/, "/0$1$2")))) : nmatch(hay(s), q)));
  if (asc) list.reverse();
  const noDate = list.filter(s => !s.date);
  let html = `<div class="page-head"><div><h1>Historique</h1><p class="sub">${all.length} séance${all.length > 1 ? "s" : ""} enregistrée${all.length > 1 ? "s" : ""}${q ? ` · ${list.length} trouvée${list.length > 1 ? "s" : ""} pour « ${esc(q)} »` : ""}</p></div>
    <div class="head-actions"><span class="search-mini"><input type="search" id="hist-q" value="${esc(UI.histQ || "")}" placeholder="Exercice, date (11/12), mois…" style="min-width:250px">${q ? `<button class="icon-btn" data-act="hist-clear" title="Effacer le filtre">${ico("x")}</button>` : ""}</span>
    <select id="hist-sort" aria-label="Trier"><option value="desc" ${asc ? "" : "selected"}>Plus récentes d'abord</option><option value="asc" ${asc ? "selected" : ""}>Plus anciennes d'abord</option></select><button class="btn${UI.sel ? " primary" : ""}" data-act="${UI.sel ? "sel-exit" : "sel-mode"}">${ico("check")} ${UI.sel ? "Terminer" : "Sélectionner"}</button><button class="btn" data-act="past-session">${ico("plus")} Séance passée</button></div></div>`;
  const bindHist = main => {
    const i = $("#hist-q", main); i.addEventListener("input", () => { UI.histQ = i.value; clearTimeout(i._t); i._t = setTimeout(() => { render(); const j = $("#hist-q"); j.focus(); j.setSelectionRange(j.value.length, j.value.length); }, 300); });
    $("#hist-sort", main).addEventListener("change", e => { UI.histSort = e.target.value; render(); });
  };
  if (!list.length) return { html: html + `<div class="card empty"><b>${q ? `Aucune séance pour « ${esc(q)} »` : "Aucune séance"}</b>${q ? `<button class="btn" data-act="hist-clear" style="margin-top:12px">${ico("x")} Effacer le filtre</button>` : 'Lance ta première séance ou <a href="#import">importe tes notes</a>.'}</div>`, after: bindHist };
  UI.histVisible = list.map(s => s.id);
  if (UI.sel) { for (const id of [...UI.sel]) if (!all.some(s => s.id === id)) UI.sel.delete(id);
    const nImp = list.filter(s => s.source === "import").length, n = UI.sel.size;
    html += `<div class="sel-bar"><b>${n} séance${n > 1 ? "s" : ""} sélectionnée${n > 1 ? "s" : ""}</b>
      <button class="btn small" data-act="sel-all">Tout sélectionner (${list.length})</button>
      ${nImp ? `<button class="btn small" data-act="sel-imported">Seulement les importées (${nImp})</button>` : ""}
      ${n ? `<button class="btn small ghost" data-act="sel-none">Tout désélectionner</button>` : ""}
      <span class="grow"></span><button class="btn small danger-solid" data-act="sel-delete" ${n ? "" : "disabled"}>${ico("trash")} Supprimer${n ? ` (${n})` : ""}</button></div>`; }
  if (noDate.length) html += `<div class="note-box warn"><b>${noDate.length} séance${noDate.length > 1 ? "s" : ""} sans date.</b> <span class="muted">Ouvre-les pour leur donner une date : elles n'apparaissent pas dans les graphiques sans ça.</span></div><div class="sess-grid">${noDate.map(sessCard).join("")}</div>`;
  const months = new Map();
  for (const s of list.filter(s => s.date)) { const m = s.date.slice(0, 7); if (!months.has(m)) months.set(m, []); months.get(m).push(s); }
  for (const [m, ss] of months) {
    const d = dateOf(m + "-01"), vol = ss.reduce((t, s) => t + sessVol(s), 0);
    html += `<div class="month-title"><span>${MOIS[d.getMonth()]} ${d.getFullYear()}${UI.sel ? ` <button class="link-btn" data-act="sel-month" data-m="${m}">${ss.every(x => UI.sel.has(x.id)) ? "désélectionner le mois" : "sélectionner le mois"}</button>` : ""}</span><span class="faint">${ss.length} séance${ss.length > 1 ? "s" : ""}${vol ? ` · ${num(vol / 1000, 1)} t` : ""}</span></div><div class="sess-grid">${ss.map(sessCard).join("")}</div>`;
  }
  return { html, after: bindHist };
}

/* =====================================================================
   Progression
   ===================================================================== */
function weekKey(iso) { const d = dateOf(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return isoOf(d); }
function vProgres(arg) {
  const { done } = idx();
  if (arg && D.exercices[arg]) UI.progExo = arg;
  const used = exosByUsage().filter(e => exoUses(e.id).length);
  if (!UI.progExo || !exoUses(UI.progExo).length) UI.progExo = used.slice().sort((a, b) => (b.reference - a.reference) || exoUses(b.id).length - exoUses(a.id).length)[0]?.id || null;
  const t = today(), d30 = isoOf(new Date(Date.now() - 30 * 864e5)), d84 = isoOf(new Date(Date.now() - 84 * 864e5));
  const n30 = done.filter(s => s.date >= d30 && s.date <= t).length, n84 = done.filter(s => s.date >= d84 && s.date <= t).length;
  // semaines d'affilée avec au moins une séance
  const weeks = new Set(done.map(s => weekKey(s.date)));
  let streak = 0, w = dateOf(weekKey(t)); if (!weeks.has(isoOf(w))) w.setDate(w.getDate() - 7);
  while (weeks.has(isoOf(w))) { streak++; w.setDate(w.getDate() - 7); }
  const first = done[done.length - 1];
  let html = `<div class="page-head"><div><h1>Progression</h1><p class="sub">${first ? `Depuis le ${fmtDate(first.date, true)}` : "Tes courbes apparaîtront après quelques séances"}</p></div></div>
  <div class="kpis">
    <div class="kpi"><div class="kpi-label">30 derniers jours</div><div class="kpi-value">${n30}<small>séances</small></div><div class="kpi-foot">${num(n30 / (30 / 7), 1)} par semaine</div></div>
    <div class="kpi"><div class="kpi-label">Moyenne 12 semaines</div><div class="kpi-value">${num(n84 / 12, 1)}<small>/ sem.</small></div><div class="kpi-foot">${n84} séances</div></div>
    <div class="kpi"><div class="kpi-label">Régularité</div><div class="kpi-value">${streak}<small>sem. d'affilée</small></div><div class="kpi-foot">au moins 1 séance / semaine</div></div>
    <div class="kpi"><div class="kpi-label">Total</div><div class="kpi-value">${done.length}<small>séances</small></div><div class="kpi-foot">${(r => `${r} record${r > 1 ? "s" : ""} battu${r > 1 ? "s" : ""}`)(recordsIn("0000-01-01", "9999-12-31").length)}</div></div>
  </div>
  <div class="card"><div class="card-head"><h2>Séances par semaine</h2><span class="muted small">26 dernières semaines</span></div><div id="ch-weeks"></div></div>`;
  if (!UI.progExo) return { html: html + `<div class="card empty"><b>Pas encore d'exercice suivi</b>Enregistre quelques séances pour voir tes courbes.</div>`, after: m => drawWeeks(m, done) };
  const x = exoById(UI.progExo), list = exoUses(UI.progExo).filter(e => e.date);
  const metrics = x.type === "distance" ? [["maxD", "Distance max"], ["totD", "Distance totale"], ["pace", "Allure"]] : x.type === "temps" ? [["maxS", "Meilleure durée"], ["totS", "Durée totale"]] : x.type === "reps" ? [["maxReps", "Reps max"], ["reps", "Total reps"]] : [["e1rm", "1RM estimé"], ["maxKg", "Charge max"], ["vol", "Volume"]];
  if (!metrics.some(m => m[0] === UI.progMetric)) UI.progMetric = metrics[0][0];
  const fmtM = { maxD: km, totD: km, pace: v => pace(v, 1), e1rm: v => kg(Math.round(v * 2) / 2) + " kg", maxKg: v => kg(v) + " kg", vol: v => num(v, 0) + " kg", maxReps: v => v + " reps", reps: v => v + " reps", maxS: dur, totS: dur }[UI.progMetric];
  const axisF = { maxD: v => num(v, 1), totD: v => num(v, 1), pace: v => pace(v, 1).replace("/km", ""), e1rm: v => num(v, 1), maxKg: v => num(v, 1), vol: v => num(v, 0), maxReps: v => v, reps: v => v, maxS: v => dur(v).replace(" min", "′").replace(/ s$/, "″"), totS: v => Math.round(v / 60) + "′" }[UI.progMetric];
  // Records
  const bestBy = k => list.reduce((b, e) => !b || (e.st[k] || 0) > (b.st[k] || 0) ? e : b, null);
  const last = list[list.length - 1];
  const m3 = isoOf(new Date(Date.now() - 91 * 864e5));
  const old = list.filter(e => e.date <= m3).slice(-3), recent = list.slice(-3);
  const avg = (l, k) => l.reduce((t, e) => t + (e.st[k] || 0), 0) / (l.length || 1);
  const mainK = metrics[0][0], evo = old.length && avg(old, mainK) ? (avg(recent, mainK) / avg(old, mainK) - 1) * 100 : null;
  const rec = [];
  if (x.type === "distance") { const b = bestBy("maxD"); if (b) rec.push(["Distance max", km(b.st.maxD), fmtDate(b.date)]);
    const bp = list.filter(e => e.st.pace).reduce((a, e) => !a || e.st.pace < a.st.pace ? e : a, null); if (bp) rec.push(["Meilleure allure", pace(bp.st.pace, 1), fmtDate(bp.date)]);
    rec.push(["Total parcouru", km(list.reduce((t, e) => t + e.st.totD, 0)), ""]); }
  else if (x.type === "charge") {
    const b1 = bestBy("e1rm"), bk = bestBy("maxKg"), bv = bestBy("vol");
    if (b1 && b1.st.best) rec.push(["1RM estimé", kg(Math.round(b1.st.e1rm * 2) / 2) + " kg", `${setTxt(b1.st.best)} kg · ${fmtDate(b1.date)}`]);
    if (bk) rec.push(["Charge max", kg(bk.st.maxKg) + " kg", fmtDate(bk.date)]);
    if (bv) rec.push(["Meilleur volume", num(bv.st.vol, 0) + " kg", fmtDate(bv.date)]);
  } else if (x.type === "reps") { const b = bestBy("maxReps"); if (b) rec.push(["Reps max", b.st.maxReps + " reps", fmtDate(b.date)]); const t2 = bestBy("reps"); if (t2) rec.push(["Total max", t2.st.reps + " reps", fmtDate(t2.date)]); }
  else { const b = bestBy("maxS"); if (b) rec.push(["Meilleure durée", dur(b.st.maxS), fmtDate(b.date)]); }
  rec.push(["Évolution 3 mois", evo == null ? "–" : (evo >= 0 ? "+" : "") + num(evo, 0) + " %", evo == null ? "pas assez d'historique" : metrics[0][1].toLowerCase()]);
  rec.push(["Séances", list.length, last ? "dernière " + relDay(last.date) : ""]);
  html += `<div class="card"><div class="card-head"><div class="exo-pick"><select id="prog-exo" aria-label="Exercice">${used.sort((a, b) => a.nom.localeCompare(b.nom, "fr")).map(e => `<option value="${e.id}" ${e.id === UI.progExo ? "selected" : ""}>${esc(e.nom)} (${exoUses(e.id).length})</option>`).join("")}</select>
      <button class="icon-btn" data-act="toggle-ref" data-id="${x.id}" title="${x.reference ? "Retirer des exercices de référence" : "Ajouter aux exercices de référence"}" style="color:${x.reference ? "var(--accent-ui)" : ""}">${ico("star")}</button></div>
    <div class="seg">${metrics.map(([k, l]) => `<button data-act="metric" data-k="${k}" class="${k === UI.progMetric ? "on" : ""}">${l}</button>`).join("")}</div></div>
    <div id="ch-exo"></div>
    <div class="records" style="margin-top:16px">${rec.map(([l, v, f]) => `<div><div class="r-label">${l}</div><div class="r-val">${esc(v)}</div><div class="r-foot">${esc(f)}</div></div>`).join("")}</div></div>
  <div class="card flush"><div class="table-wrap"><table class="data"><thead><tr><th>Date</th><th>Séries</th><th class="num">${esc(metrics[0][1])}</th></tr></thead><tbody>
    ${list.slice().reverse().map(e => `<tr class="click" data-act="open" data-id="${e.s.id}"><td style="white-space:nowrap">${fmtDate(e.date)}</td><td>${setsHTML(e.series)}</td><td class="num">${esc(({ e1rm: v => kg(Math.round(v * 2) / 2) + " kg", maxReps: v => v, maxS: dur, maxD: km })[mainK](e.st[mainK]))}</td></tr>`).join("")}
  </tbody></table></div></div>`;
  return { html, after: main => {
    drawWeeks(main, done);
    Charts.line($("#ch-exo", main), { height: chartH(250, .32, 560), yFmt: axisF, points: list.map(e => ({ x: tsOf(e.date), y: e.st[UI.progMetric] || null, id: e.s.id,
      tip: `<b>${esc(fmtM(e.st[UI.progMetric] || 0))}</b><br>${esc(fmtDate(e.date, true))}<br>${esc(e.series.map(setTxt).join("  "))}` })), onClick: p => { location.hash = "#s/" + p.id; } });
    $("#prog-exo", main).addEventListener("change", ev => { location.hash = "#progres/" + ev.target.value; });
  } };
}
function drawWeeks(main, done) {
  const counts = new Map(); for (const s of done) { const k = weekKey(s.date); counts.set(k, (counts.get(k) || 0) + 1); }
  const bars = [], start = dateOf(weekKey(today())); start.setDate(start.getDate() - 25 * 7);
  for (let i = 0; i < 26; i++) { const d = new Date(start); d.setDate(d.getDate() + i * 7); const k = isoOf(d), y = counts.get(k) || 0;
    bars.push({ y, label: i % 4 === 0 ? `${d.getDate()} ${MOIS[d.getMonth()].slice(0, 4)}.` : "", tip: `<b>${y} séance${y > 1 ? "s" : ""}</b><br>semaine du ${d.getDate()} ${MOIS[d.getMonth()]}`, dim: i === 25 }); }
  Charts.bars($("#ch-weeks", main), { bars, height: chartH(150, .15, 280) });
}

/* =====================================================================
   Condition physique
   ===================================================================== */
const TOURS = [["tourCou", "Cou"], ["tourEpaules", "Épaules"], ["tourPoitrine", "Poitrine"], ["tourBras", "Bras"], ["tourAvantBras", "Avant-bras"], ["tourTaille", "Taille"], ["tourHanches", "Hanches"], ["tourCuisse", "Cuisse"], ["tourMollet", "Mollet"]];
const MG_METHODES = [["pince", "Pince adipeuse"], ["balance", "Balance impédancemètre"], ["autre", "Autre"]];
const MESURE_TXT = ["date", "note", "mgVisuel", "mgMethode"];
/* Dernière valeur connue d'un champ, à cette date ou avant */
function lastKnown(k, date, ms) { return (ms || Object.values(D.mesures)).filter(x => !x.suppr && x.date && x.date <= date && x[k] != null).sort((a, b) => b.date.localeCompare(a.date))[0]?.[k] ?? null; }
/* Masse grasse par calcul (formule US Navy), comme dans ton tableau Excel */
function mgCalc(m, ms) {
  if (!m || m.tourTaille == null) return null;
  const h = m.taille ?? lastKnown("taille", m.date, ms), cou = m.tourCou ?? lastKnown("tourCou", m.date, ms);
  if (!h || !cou) return null;
  const femme = D.reglages.genre === "F", hanches = m.tourHanches ?? lastKnown("tourHanches", m.date, ms);
  let v;
  if (!femme) { if (m.tourTaille - cou <= 0) return null; v = 495 / (1.0324 - 0.19077 * Math.log10(m.tourTaille - cou) + 0.15456 * Math.log10(h)) - 450; }
  else { if (!hanches || m.tourTaille + hanches - cou <= 0) return null; v = 495 / (1.29579 - 0.35004 * Math.log10(m.tourTaille + hanches - cou) + 0.221 * Math.log10(h)) - 450; }
  return isFinite(v) && v > 0 && v < 70 ? Math.round(v * 10) / 10 : null;
}
const mgVisTxt = v => v ? String(v).replace(/\s*[-–à]\s*/, "–").replace(/\s*%$/, "") + " %" : "";
const MESURE_NUM = ["poids", "taille", "mg", "muscle", ...TOURS.map(t => t[0])];
/* Meilleure performance réellement faite (pas d'estimation) : la charge la plus lourde, puis le plus de répétitions à cette charge */
function bestReal(e) {
  let best = null;
  for (const u of exoUses(e.id)) for (const x of u.series) {
    const k = e.type === "distance" ? [x.d || 0, -(x.s || 1e9)] : e.type === "temps" ? [x.s || 0, 0] : e.type === "reps" ? [x.r || 0, x.kg || 0] : [x.kg ?? -1, x.r || 0];
    if (!best || k[0] > best.k[0] || (k[0] === best.k[0] && k[1] > best.k[1])) best = { k, x, date: u.date };
  }
  if (!best) return null;
  const x = best.x;
  const txt = e.type === "distance" ? setTxt(x) : e.type === "temps" ? dur(x.s) : e.type === "reps" ? `${x.r} reps${x.kg ? ` · ${kg(x.kg)} kg` : ""}` : x.kg != null ? `${kg(x.kg)} kg × ${x.r || "?"}` : `${x.r} reps`;
  return { txt, date: best.date };
}
function vCorps() {
  const ms = Object.values(D.mesures).filter(m => !m.suppr && m.date).sort((a, b) => b.date.localeCompare(a.date));
  const lastOf = k => ms.find(m => m[k] != null);
  const lp = lastOf("poids"), lt = lastOf("taille"), lmg = lastOf("mg");
  const calcs = ms.map(m => ({ m, v: mgCalc(m, ms) })).filter(x => x.v != null), lc = calcs[0], lv = ms.find(m => m.mgVisuel);
  const mgMain = lmg ? { v: lmg.mg, date: lmg.date, how: (MG_METHODES.find(x => x[0] === (lmg.mgMethode || "pince")) || [, "mesure"])[1].toLowerCase() } : lc ? { v: lc.v, date: lc.m.date, how: "calcul" } : null;
  if (!["mesure", "calcul"].includes(UI.mgSerie)) UI.mgSerie = lmg ? "mesure" : "calcul";
  const ago = iso => ms.find(m => m.poids != null && m.date <= iso);
  const p30 = ago(isoOf(new Date(Date.now() - 30 * 864e5)));
  const imc = lp && lt ? lp.poids / Math.pow(lt.taille / 100, 2) : null;
  const refs = exoList().filter(e => e.reference);
  const dlt = (a, b, u) => a != null && b != null ? `${a - b >= 0 ? "+" : "−"}${num(Math.abs(a - b), 1)} ${u} en 30 j` : "";
  const tours = TOURS.filter(([k]) => ms.some(m => m[k] != null));
  if (!tours.some(t => t[0] === UI.tourSel)) UI.tourSel = tours[0] ? tours[0][0] : null;
  const tSel = TOURS.find(t => t[0] === UI.tourSel);
  const tList = UI.tourSel ? ms.filter(m => m[UI.tourSel] != null) : [];
  const tDelta = tList.length > 1 ? tList[0][UI.tourSel] - tList[tList.length - 1][UI.tourSel] : null;
  const html = `<div class="page-head"><div><h1>Condition physique</h1><p class="sub">Poids, composition, mensurations et exercices de référence</p></div>
    <div class="head-actions"><button class="btn primary" data-act="add-mesure">${ico("plus")} Nouvelle mesure</button></div></div>
  <div class="kpis">
    <div class="kpi"><div class="kpi-label">Poids</div><div class="kpi-value">${lp ? kg(lp.poids) + "<small>kg</small>" : "–"}</div><div class="kpi-foot">${lp && p30 && p30 !== lp ? dlt(lp.poids, p30.poids, "kg") : lp ? fmtDate(lp.date) : "aucune mesure"}</div></div>
    <div class="kpi"><div class="kpi-label">Masse grasse${mgMain ? ` · ${esc(mgMain.how)}` : ""}</div><div class="kpi-value">${mgMain ? num(mgMain.v, 1) + "<small>%</small>" : "–"}</div><div class="kpi-foot">${[lmg && lc ? `calcul ${num(lc.v, 1)} %` : "", lv ? `visuel ${esc(mgVisTxt(lv.mgVisuel))}` : "", mgMain ? fmtDate(mgMain.date) : ""].filter(Boolean).join(" · ")}</div></div>
    <div class="kpi"><div class="kpi-label">Masse maigre</div><div class="kpi-value">${lp && mgMain ? num(lp.poids * (1 - mgMain.v / 100), 1) + "<small>kg</small>" : "–"}</div><div class="kpi-foot">poids × (1 − MG)</div></div>
    <div class="kpi"><div class="kpi-label">IMC</div><div class="kpi-value">${imc ? num(imc, 1) : "–"}</div><div class="kpi-foot">${lt ? `taille ${lt.taille} cm` : "ajoute ta taille"}</div></div>
  </div>
  <div class="card"><div class="card-head"><h2>Exercices de référence</h2><span class="muted small">Ta meilleure série réelle · étoile dans Progression ou Exercices</span></div>
    ${refs.length ? `<div class="ref-grid">${refs.map(e => { const b = bestReal(e), l = exoUses(e.id).filter(x => x.date), la = l[l.length - 1];
      return `<div class="ref" data-act="go" data-href="#progres/${e.id}"><div class="nm">${esc(e.nom)}</div><div class="val">${b ? esc(b.txt) : "–"}</div><div class="muted small">${b ? `record${b.date ? " du " + fmtDate(b.date) : ""}` : "pas encore fait"}${la ? `<br>dernière fois ${fmtDate(la.date)} : ${esc(la.series.map(setTxt).join(" "))}` : ""}</div></div>`; }).join("")}</div>`
      : `<p class="muted">Choisis 3 à 6 exercices qui résument ta forme (DC, squat, tractions…). <button class="btn small" data-act="pick-refs">Choisir</button></p>`}
  </div>
  <div class="grid3">
    <div class="card"><div class="card-head"><h2>Poids</h2><span class="muted small">kg</span></div><div id="ch-poids"></div></div>
    <div class="card"><div class="card-head"><h2>Masse grasse</h2><div class="seg pill">${[["mesure", "Mesure"], ["calcul", "Calcul"]].map(([k, l]) => `<button data-act="mg-serie" data-k="${k}" class="${UI.mgSerie === k ? "on" : ""}">${l}</button>`).join("")}</div></div><div id="ch-mg"></div></div>
    <div class="card"><div class="card-head"><h2>Mensurations</h2>${tours.length ? `<select id="tour-sel" aria-label="Mensuration">${tours.map(([k, l]) => `<option value="${k}" ${k === UI.tourSel ? "selected" : ""}>Tour ${l === "Épaules" ? "d'épaules" : l === "Avant-bras" ? "d'avant-bras" : "de " + l.toLowerCase()}</option>`).join("")}</select>` : '<span class="muted small">cm</span>'}</div>
      ${tDelta != null ? `<p class="muted small" style="margin:-6px 0 4px">${tDelta >= 0 ? "+" : "−"}${num(Math.abs(tDelta), 1)} cm depuis le ${fmtDate(tList[tList.length - 1].date)}</p>` : ""}<div id="ch-tour"></div></div>
  </div>
  <div class="card flush"><div class="table-wrap"><table class="data"><thead><tr><th>Date</th><th class="num">Poids</th><th class="num">Taille</th><th class="num">MG</th><th class="num hide-m">MG calc.</th><th class="num hide-m">MG visuel</th><th class="num hide-m">Muscle</th>${TOURS.map(([k, l]) => `<th class="num hide-m">${k === "tourTaille" ? "Tour taille" : l}</th>`).join("")}<th class="hide-m">Note</th><th></th></tr></thead><tbody>
    ${ms.length ? ms.map(m => `<tr class="click" data-act="edit-mesure" data-id="${m.id}"><td>${fmtDate(m.date)}</td><td class="num">${m.poids != null ? kg(m.poids) + " kg" : ""}</td><td class="num">${m.taille ? m.taille + " cm" : ""}</td><td class="num">${m.mg != null ? num(m.mg, 1) + " %" : ""}</td><td class="num hide-m">${(v => v != null ? num(v, 1) + " %" : "")(mgCalc(m, ms))}</td><td class="num hide-m">${esc(mgVisTxt(m.mgVisuel))}</td><td class="num hide-m">${m.muscle != null ? num(m.muscle, 1) + " %" : ""}</td>${TOURS.map(([k]) => `<td class="num hide-m">${m[k] != null ? num(m[k], 1) : ""}</td>`).join("")}<td class="hide-m muted small">${esc(m.note || "")}</td><td class="actions">${ico("edit")}</td></tr>`).join("") : `<tr><td colspan="${9 + TOURS.length}" class="empty">Aucune mesure. Ajoute ta première pesée.</td></tr>`}
  </tbody></table></div></div>${ms.length ? '<p class="muted small">Mensurations en cm.</p>' : ""}`;
  return { html, after: main => {
    const asc = ms.slice().reverse();
    Charts.line($("#ch-poids", main), { height: chartH(200, .22, 400), yFmt: v => num(v, 1), empty: "Ajoute des pesées pour voir la courbe", points: asc.filter(m => m.poids != null).map(m => ({ x: tsOf(m.date), y: m.poids, tip: `<b>${kg(m.poids)} kg</b><br>${fmtDate(m.date, true)}` })) });
    const mgPts = UI.mgSerie === "calcul" ? asc.map(m => ({ m, v: mgCalc(m, ms) })).filter(x => x.v != null).map(({ m, v }) => ({ x: tsOf(m.date), y: v, tip: `<b>${num(v, 1)} %</b> (calcul)<br>${fmtDate(m.date, true)}` }))
      : asc.filter(m => m.mg != null).map(m => ({ x: tsOf(m.date), y: m.mg, tip: `<b>${num(m.mg, 1)} %</b> · ${esc(((MG_METHODES.find(x => x[0] === (m.mgMethode || "pince")) || [, ""])[1]).toLowerCase())}<br>${fmtDate(m.date, true)}${m.mgVisuel ? `<br>visuel ${esc(mgVisTxt(m.mgVisuel))}` : ""}` }));
    Charts.line($("#ch-mg", main), { height: chartH(200, .22, 400), yFmt: v => num(v, 1), empty: UI.mgSerie === "calcul" ? "Renseigne ton tour de taille, ton tour de cou et ta taille pour le calcul" : "Ajoute une mesure de masse grasse pour voir la courbe", points: mgPts });
    Charts.line($("#ch-tour", main), { height: chartH(200, .22, 400), yFmt: v => num(v, 1), empty: "Ajoute tes mensurations pour voir la courbe", points: UI.tourSel ? asc.filter(m => m[UI.tourSel] != null).map(m => ({ x: tsOf(m.date), y: m[UI.tourSel], tip: `<b>${num(m[UI.tourSel], 1)} cm</b><br>${esc(tSel[1])} · ${fmtDate(m.date, true)}` })) : [] });
    const ts = $("#tour-sel", main); if (ts) ts.addEventListener("change", () => { UI.tourSel = ts.value; render(); });
  } };
}
function mesureForm(m) {
  m = m || { date: today() };
  const f = (k, l, u, step = "0.1") => `<label class="field">${l}<input type="text" inputmode="decimal" autocomplete="off" data-m="${k}" value="${m[k] != null ? String(m[k]).replace(".", ",") : ""}" placeholder="${u}"></label>`;
  const last = Object.values(D.mesures).filter(x => !x.suppr && x.taille).sort((a, b) => b.date.localeCompare(a.date))[0];
  modal(m.id ? "Modifier la mesure" : "Nouvelle mesure", `<div class="fields">
    <label class="field">Date<input type="date" data-m="date" value="${esc(m.date)}"></label>${f("poids", "Poids", "kg")}${f("taille", "Taille", last ? last.taille + " cm" : "cm", "1")}${f("muscle", "Masse musculaire", "%")}</div>
    <h3 class="form-sec">Masse grasse <span class="muted small">en %, avec la méthode de ton choix</span></h3>
    <div class="fields">${f("mg", "Mesure", "%")}<label class="field">Méthode<select data-m="mgMethode">${MG_METHODES.map(([k, l]) => `<option value="${k}" ${(m.mgMethode || "pince") === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="field">Estimation visuelle<input type="text" data-m="mgVisuel" autocomplete="off" value="${esc(m.mgVisuel || "")}" placeholder="ex. 10-14"></label></div>
    <p class="calc-line" id="mg-calc"></p>
    <h3 class="form-sec">Mensurations <span class="muted small">en cm</span></h3>
    <div class="fields">${TOURS.map(([k, l]) => f(k, "Tour " + (l === "Épaules" ? "d'épaules" : l === "Avant-bras" ? "d'avant-bras" : "de " + l.toLowerCase()), "cm", "0.5")).join("")}</div>
    <label class="field" style="margin-top:14px">Note<input data-m="note" value="${esc(m.note || "")}" placeholder="à jeun, après séance…"></label>`,
    `${m.id ? `<button class="btn ghost danger" data-act="del-mesure" style="margin-right:auto">Supprimer</button>` : ""}<button class="btn ghost" data-act="close-modal">Annuler</button><button class="btn primary" data-act="save-mesure">Enregistrer</button>`, { mesure: m });
  // Calcul en direct à partir des mensurations saisies
  const upd = () => { const t = {}; $$("#modal [data-m]").forEach(i => { t[i.dataset.m] = MESURE_TXT.includes(i.dataset.m) ? i.value : toNum(i.value); });
    const v = mgCalc(Object.assign({}, t, { date: t.date || today() })), el = $("#mg-calc"); if (!el) return;
    el.innerHTML = v != null ? `Calcul (formule US Navy, ${D.reglages.genre === "F" ? "femme" : "homme"}) : <b>${num(v, 1)} %</b>` : `Calcul automatique (US Navy) : remplis le tour de taille et le tour de cou${D.reglages.genre === "F" ? ", le tour de hanches" : ""} (et ta taille une fois).`; };
  $$("#modal [data-m]").forEach(i => i.addEventListener("input", upd)); upd();
}

/* =====================================================================
   Planning
   ===================================================================== */
function vPlanning() {
  const tpls = modeles();
  if (!UI.calMonth) UI.calMonth = today().slice(0, 7);
  const [Y, M] = UI.calMonth.split("-").map(Number);
  const first = new Date(Y, M - 1, 1), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
  const { done } = idx(), byDate = new Map(); for (const s of done) { if (!byDate.has(s.date)) byDate.set(s.date, []); byDate.get(s.date).push(s); }
  const t = today();
  let cal = JOURS_C.map(j => `<div class="dh">${j}</div>`).join("");
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i); const iso = isoOf(d);
    if (i >= 35 && d.getMonth() !== M - 1) break;
    const ss = byDate.get(iso) || [], plan = plannedFor(iso);
    let ev = ss.map(s => `<span class="ev done" title="${esc(s.titre || "Séance")}">${esc(s.titre || "Séance")}</span>`).join("");
    if (!ss.length && plan && plan.modele) ev += `<span class="ev ${iso < t ? "missed" : "plan"}">${esc(plan.modele.nom)}</span>`;
    cal += `<div class="d${d.getMonth() !== M - 1 ? " out" : ""}${iso === t ? " today" : ""}" data-act="cal-day" data-d="${iso}"><span class="num0">${d.getDate()}</span>${ev}</div>`;
  }
  const nMonth = done.filter(s => s.date.startsWith(UI.calMonth)).length;
  const opt = (v, cur) => `<option value="" ${!cur ? "selected" : ""}>—</option><option value="repos" ${cur === "repos" ? "selected" : ""}>Repos</option><option value="libre" ${cur === "libre" ? "selected" : ""}>Séance libre</option>${tpls.map(m => `<option value="${m.id}" ${cur === m.id ? "selected" : ""}>${esc(tplLabel(m))}</option>`).join("")}`;
  return `<div class="page-head"><div><h1>Planning</h1><p class="sub">Ta semaine type, tes séances types et ton calendrier</p></div></div>
  <div class="card"><div class="card-head"><h2>Semaine type</h2><span class="muted small">Ce qui est proposé chaque jour sur l'écran Séance</span></div>
    <div class="week-grid">${[1, 2, 3, 4, 5, 6, 7].map(j => `<div class="week-day"><b>${JOURS_C[j - 1]}</b><select data-act-change="semaine" data-j="${j}">${opt(j, D.semaine[j])}</select></div>`).join("")}</div></div>
  <div class="grid-2-1">
    <div class="card"><div class="card-head"><div class="head-actions"><button class="icon-btn" data-act="cal-nav" data-d="-1" aria-label="Mois précédent">${ico("left")}</button><h2 style="min-width:140px;text-align:center">${MOIS[M - 1].replace(/^./, c => c.toUpperCase())} ${Y}</h2><button class="icon-btn" data-act="cal-nav" data-d="1" aria-label="Mois suivant">${ico("right")}</button></div><span class="muted small">${nMonth} séance${nMonth > 1 ? "s" : ""} faite${nMonth > 1 ? "s" : ""}</span></div>
      <div class="cal">${cal}</div>
      <p class="muted small" style="margin:10px 0 0"><span class="tag accent">plein</span> séance faite · <span class="tag">pointillé</span> prévue · touche un jour pour changer ce qui est prévu</p></div>
    <div class="card"><div class="card-head"><h2>Séances types</h2><span class="head-actions"><button class="btn small" data-act="folder-new">${ico("plus")} Dossier</button><button class="btn small primary" data-act="edit-tpl">${ico("plus")} Séance</button></span></div>
      ${tplFolders(tpls)}
      ${!D.reglages.presetClaude ? `<div class="preset"><b>Programme proposé : Semaine A (avec kick) / Semaine B (sans kick)</b><span class="muted small">Haut A · Bas A · Haut B · Bas B · Épaules &amp; bras, avec séries et répétitions conseillées.</span><button class="btn small primary" data-act="preset-add">${ico("plus")} Ajouter à mes séances types</button></div>` : ""}
    </div>
  </div>`;
}
function tplFolders(tpls) {
  if (!tpls.length) return `<p class="muted">Crée tes séances types (ex. Haut A, Bas A…) et range-les dans des dossiers (ex. « Semaine A »), puis applique un dossier à ta semaine.</p>`;
  const groups = [...dossiers().map(d => [d, folderTpls(d)]), ["", tpls.filter(m => !Object.keys(places(m)).length)]].filter(g => g[1].length);
  UI.folderOpen = UI.folderOpen || {};
  return groups.map(([d, ms]) => { const open = UI.folderOpen[d] !== false;
    return `<div class="folder${open ? " open" : ""}"><div class="folder-head" data-act="folder-toggle" data-d="${esc(d)}"><span class="folder-ic">${ico(open ? "down" : "right")}</span><b>${d ? esc(d) : "Sans dossier"}</b><span class="muted small">${ms.length} séance${ms.length > 1 ? "s" : ""}</span><span class="grow"></span>
      ${d ? `<button class="btn small" data-act="folder-apply" data-d="${esc(d)}">${ico("cal")} Appliquer</button><button class="icon-btn" data-act="folder-edit" data-d="${esc(d)}" title="Renommer ou supprimer le dossier">${ico("edit")}</button>` : ""}</div>
      ${open ? ms.map(m => { const j = d && places(m)[d].jour, autres = Object.keys(places(m)).filter(x => x !== d);
        return `<div class="tpl-card" data-act="edit-tpl" data-id="${m.id}"><div class="top"><b>${j ? `<span class="tag">${JOURS_C[j - 1]}</span> ` : ""}${esc(m.nom)}</b><span class="meta">${m.exos.length} exos${autres.length ? ` · aussi dans ${esc(autres.join(", "))}` : ""}</span></div><div class="muted small">${esc(m.exos.map(x => `${exoById(x.exoId).nom}${x.series ? ` ${x.series}×${x.reps || "?"}` : ""}`).join(" · "))}</div></div>`; }).join("") : ""}</div>`; }).join("");
}
/* Appliquer un dossier : à la semaine type, ou à une semaine précise du calendrier */
function folderApply(d) {
  const ms = folderTpls(d);
  const pre = j => (ms.find(m => +places(m)[d].jour === j) || {}).id || (j > 5 ? "repos" : "");
  const t = today(), next = new Date(dateOf(weekKey(t))); if (wd(t) >= 5) next.setDate(next.getDate() + 7);
  const opt = (j) => `<option value="">—</option><option value="repos" ${pre(j) === "repos" ? "selected" : ""}>Repos</option><option value="libre">Séance libre</option>${modeles().map(m => `<option value="${m.id}" ${pre(j) === m.id ? "selected" : ""}>${esc(tplLabel(m))}</option>`).join("")}`;
  modal(`Appliquer « ${d} »`, `<div class="apply-days">${[1, 2, 3, 4, 5, 6, 7].map(j => `<label class="field">${JOURS[j % 7].replace(/^./, c => c.toUpperCase())}<select data-aj="${j}">${opt(j)}</select></label>`).join("")}</div>
    <h3 class="form-sec">Pour quand ?</h3>
    <label class="radio"><input type="radio" name="ap-scope" value="type" checked> Toutes les semaines <span class="muted small">(remplace ta semaine type)</span></label>
    <label class="radio"><input type="radio" name="ap-scope" value="week"> Seulement la semaine du <input type="date" id="ap-week" value="${isoOf(next)}"></label>
    <p class="muted small" style="margin-top:8px">Astuce : mets ta semaine la plus fréquente en semaine type, et applique l'autre seulement aux semaines concernées.</p>`,
    `<button class="btn ghost" data-act="close-modal">Annuler</button><button class="btn primary" id="ap-ok">Appliquer</button>`);
  $("#ap-week").addEventListener("focus", () => { $('[name=ap-scope][value=week]').checked = true; });
  $("#ap-ok").onclick = () => {
    const vals = {}; $$("[data-aj]").forEach(x => vals[x.dataset.aj] = x.value);
    if ($('[name=ap-scope]:checked').value === "type") { for (let j = 1; j <= 7; j++) D.semaine[j] = vals[j] || null; touch(D.semaine); closeModal(); commit(); toast(`Semaine type : ${d}`, "accent"); return; }
    const w = $("#ap-week").value; if (!w) { toast("Choisis la semaine"); return; }
    const mon = dateOf(weekKey(w));
    for (let j = 1; j <= 7; j++) { const x = new Date(mon); x.setDate(mon.getDate() + j - 1); const iso = isoOf(x), v = vals[j];
      D.planning[iso] = touch(v === "repos" ? { id: iso, repos: true, modeleId: null } : v && v !== "libre" ? { id: iso, repos: false, modeleId: v } : { id: iso, suppr: true }); }
    UI.calMonth = isoOf(mon).slice(0, 7); closeModal(); commit(); toast(`« ${d} » appliqué à la semaine du ${mon.getDate()} ${MOIS[mon.getMonth()]}`, "accent");
  };
}
/* Dossier : nom + choix des séances (une séance peut être dans plusieurs dossiers) et de leur jour */
function folderModal(d) {
  const all = modeles();
  const row = m => { const p = d ? places(m)[d] : null;
    return `<div class="fm-row"><label class="radio grow"><input type="checkbox" data-fm="${m.id}" ${p ? "checked" : ""}> ${esc(m.nom)}${Object.keys(places(m)).filter(x => x !== d).length ? ` <span class="muted small">(${esc(Object.keys(places(m)).filter(x => x !== d).join(", "))})</span>` : ""}</label>
      <select data-fmj="${m.id}" aria-label="Jour"><option value="">jour —</option>${[1, 2, 3, 4, 5, 6, 7].map(j => `<option value="${j}" ${p && +p.jour === j ? "selected" : ""}>${JOURS_C[j - 1]}</option>`).join("")}</select></div>`; };
  modal(d ? "Dossier" : "Nouveau dossier", `<label class="field">Nom du dossier<input id="fo-nom" value="${esc(d || "")}" placeholder="ex. Semaine A" autofocus></label>
    <h3 class="form-sec">Séances du dossier <span class="muted small">coche-les et choisis leur jour · une séance peut être dans plusieurs dossiers</span></h3>
    ${all.length ? `<div class="fm-list">${all.map(row).join("")}</div>` : `<p class="muted small">Tu pourras ajouter tes séances types ensuite.</p>`}`,
    `${d ? `<button class="btn ghost danger" id="fo-del" style="margin-right:auto">Supprimer le dossier</button>` : ""}<button class="btn ghost" data-act="close-modal">Annuler</button><button class="btn primary" id="fo-ok">Enregistrer</button>`);
  $$("#modal [data-fmj]").forEach(x => x.addEventListener("change", () => { if (x.value) $(`#modal [data-fm="${x.dataset.fmj}"]`).checked = true; }));
  $("#fo-ok").onclick = () => {
    const n = $("#fo-nom").value.trim(); if (!n) { toast("Donne un nom au dossier"); return; }
    if (n !== d && dossiers().includes(n)) { toast("Un dossier porte déjà ce nom"); return; }
    let nb = 0;
    for (const m of all) {
      const on = $(`#modal [data-fm="${m.id}"]`).checked, j = +$(`#modal [data-fmj="${m.id}"]`).value || null, p = Object.assign({}, places(m)), old = d ? p[d] : null;
      if (d) delete p[d]; if (on) { p[n] = { jour: j, ordre: old && old.ordre != null ? old.ordre : null }; nb++; }
      if (JSON.stringify(p) !== JSON.stringify(places(m))) { m.places = p; touch(m); }
    }
    UI.folderOpen = Object.assign(UI.folderOpen || {}, { [n]: true }); closeModal();
    if (!nb && !d) { tplModal({ id: null, nom: "", exos: [], places: { [n]: { jour: null } } }); return; }
    commit();
  };
  if (d) $("#fo-del").onclick = () => {
    const ms = folderTpls(d), only = ms.filter(m => Object.keys(places(m)).length === 1);
    const unplace = () => { for (const m of ms) { const p = Object.assign({}, places(m)); delete p[d]; m.places = p; touch(m); } };
    closeModal(); confirmBox("Supprimer le dossier ?", `Les ${ms.length} séances types de « ${esc(d)} » restent disponibles (dans leurs autres dossiers ou « Sans dossier »).`, "Supprimer le dossier", () => { unplace(); commit(); }, true);
    if (only.length) { $("#modal .modal-foot").insertAdjacentHTML("afterbegin", `<button class="btn ghost danger" id="fo-del-all" style="margin-right:auto">Supprimer aussi ${only.length > 1 ? `les ${only.length} séances` : "la séance"} qui n'${only.length > 1 ? "existent" : "existe"} que là</button>`);
      $("#fo-del-all").onclick = () => { unplace(); for (const m of only) { D.modeles[m.id] = touch({ id: m.id, suppr: true }); for (let j = 1; j <= 7; j++) if (D.semaine[j] === m.id) D.semaine[j] = null; } touch(D.semaine); closeModal(); commit(); }; }
  };
}
const PRESET = (() => {
  const C = "charge", T = "temps", R = "reps";
  const hautA = ["Haut A · pecs hauts & dos", [["Développé incliné Smith", C, 4, "6-8"], ["Traction", R, 4, "6-8"], ["Développé couché haltères", C, 3, "8-10"], ["Rowing barre", C, 3, "8-10"], ["Écarté vis-à-vis poulie basse", C, 3, "12-15"], ["Élévation latérale à la poulie", C, 3, "12-15"]]];
  const basA = ["Bas A · force", [["Squat", C, 4, "6-8"], ["Soulevé de terre jambes tendues", C, 3, "8-10"], ["Fentes bulgares", C, 3, "10"], ["Leg curl", C, 3, "10-12"], ["Extension mollet debout", C, 4, "10-15"], ["Crunch abdo", R, 3, "12"]]];
  const hautB = ["Haut B · épaules", [["Développé militaire haltères", C, 4, "6-8"], ["Développé incliné haltères", C, 3, "8-10"], ["Tirage vertical", C, 3, "8-10"], ["Rowing unilatéral haltère", C, 3, "10-12"], ["Élévation latérale haltères", C, 4, "12-20"], ["Face pull", C, 3, "15"], ["Shrug", C, 3, "10-12"]]];
  const basB = ["Bas B · volume & rando", [["Presse à cuisse", C, 4, "8-10"], ["Hip thrust", C, 3, "8-10"], ["Montées sur banc", C, 3, "10"], ["Leg extension", C, 3, "12-15"], ["Mollets assis", C, 3, "15"], ["Russian twist lesté", C, 3, "15"], ["Marche tapis incliné", T, 1, "15-20 min"]]];
  const bras = ["Épaules & bras", [["Élévation latérale à la poulie", C, 4, "15"], ["Reverse pec deck", C, 3, "15"], ["Curl corde poulie", C, 3, "10-12"], ["Curl marteau", C, 3, "10-12"], ["Triceps à la poulie", C, 3, "10-12"], ["Extension triceps nuque poulie", C, 3, "12"], ["Shrug", C, 3, "10"], ["Levée de jambes", R, 2, "15"]]];
  const kick = ["Kickboxing", [["Kickboxing", T, 1, "60-90 min"]]];
  const cardio = ["Cardio & souplesse", [["Marche tapis incliné", T, 1, "30 min"], ["Corde à sauter", T, 5, "1 min"], ["Étirements", T, 1, "15 min"]]];
  const A = "Semaine A · avec kick", B = "Semaine B · sans kick";
  return [[kick, { [A]: 1 }], [hautA, { [A]: 2, [B]: 1 }], [basA, { [A]: 3, [B]: 2 }], [cardio, { [B]: 3 }], [hautB, { [A]: 4, [B]: 4 }], [basB, { [A]: 5, [B]: 5 }], [bras, { [A]: 6, [B]: 6 }]];
})();
function addPreset() {
  for (const [[nom, exos], pl] of PRESET) {
    const id = uid("t"), p = {}; for (const [d, jour] of Object.entries(pl)) p[d] = { jour };
    D.modeles[id] = touch({ id, nom, places: p, exos: exos.map(([n, type, series, reps]) => ({ exoId: findOrCreateExo(n, type), series, reps })) });
  }
  D.reglages.presetClaude = true; touch(D.reglages); commit();
  toast("Programme ajouté : 2 dossiers, 7 séances types", "accent");
  folderApply("Semaine B · sans kick");
}
function tplModal(m) {
  m = m ? JSON.parse(JSON.stringify(m)) : { id: null, nom: "", exos: [] };
  UI.tplDraft = m;
  m.places = Object.assign({}, places(m));
  const jSel = (attr, cur) => `<select ${attr} aria-label="Jour"><option value="">jour —</option>${[1, 2, 3, 4, 5, 6, 7].map(j => `<option value="${j}" ${+cur === j ? "selected" : ""}>${JOURS_C[j - 1]}</option>`).join("")}</select>`;
  const body = () => { UI.tplFolders = [...new Set([...dossiers(), ...Object.keys(m.places)])];
    return `<label class="field">Nom<input id="tpl-nom" value="${esc(m.nom)}" placeholder="ex. Haut A" autofocus></label>
    <ul class="tpl-exos" style="margin-top:12px">${m.exos.map((x, i) => `<li><span class="grow">${esc(exoById(x.exoId).nom)}</span><input inputmode="numeric" data-tpl="${i}" data-k="series" value="${x.series || ""}" placeholder="séries" aria-label="Séries"><span class="faint">×</span><input data-tpl="${i}" data-k="reps" value="${esc(x.reps || "")}" placeholder="reps" aria-label="Répétitions" style="width:72px">
      <button class="icon-btn" data-act="tpl-move" data-i="${i}" data-d="-1" aria-label="Monter">${ico("up")}</button><button class="icon-btn danger" data-act="tpl-del-exo" data-i="${i}" aria-label="Retirer">${ico("x")}</button></li>`).join("")}</ul>
    <button class="btn block" data-act="tpl-add-exo" style="margin-top:10px">${ico("plus")} Ajouter un exercice</button>
    <h3 class="form-sec">Dossiers <span class="muted small">la même séance peut être dans plusieurs dossiers, avec un jour différent</span></h3>
    <div class="fm-list">${UI.tplFolders.map((d, i) => `<div class="fm-row"><label class="radio grow"><input type="checkbox" data-tf="${i}" ${m.places[d] ? "checked" : ""}> ${esc(d)}</label>${jSel(`data-tfj="${i}"`, m.places[d] && m.places[d].jour)}</div>`).join("")}
      <div class="fm-row"><input id="tpl-newd" placeholder="+ nouveau dossier" class="grow">${jSel('id="tpl-newj"', null)}</div></div>`; };
  modal(m.id ? "Modifier la séance type" : "Nouvelle séance type", `<div id="tpl-body">${body()}</div>`,
    `${m.id ? `<button class="btn ghost danger" data-act="tpl-delete" style="margin-right:auto">Supprimer</button><button class="btn ghost" data-act="tpl-dup">Dupliquer</button>` : ""}<button class="btn ghost" data-act="close-modal">Annuler</button><button class="btn primary" data-act="tpl-save">Enregistrer</button>`, { tpl: true });
  const bindDays = () => $$("#tpl-body [data-tfj]").forEach(x => x.addEventListener("change", () => { if (x.value) $(`#tpl-body [data-tf="${x.dataset.tfj}"]`).checked = true; }));
  bindDays();
  UI.tplRead = () => { const nom = $("#tpl-nom"); if (!nom) return; m.nom = nom.value; const p = {};
    UI.tplFolders.forEach((d, i) => { if ($(`#tpl-body [data-tf="${i}"]`).checked) p[d] = { jour: +$(`#tpl-body [data-tfj="${i}"]`).value || null, ordre: m.places[d] ? m.places[d].ordre ?? null : null }; });
    const nd = $("#tpl-newd").value.trim(); if (nd) p[nd] = { jour: +$("#tpl-newj").value || null };
    m.places = p; };
  UI.tplRedraw = () => { UI.tplRead(); $("#tpl-body").innerHTML = body(); bindDays(); };
}

/* =====================================================================
   Exercices
   ===================================================================== */
function vExercices() {
  const list = exoList();
  const groups = GROUPES.map(g => ({ g, exos: list.filter(e => (GROUPES.includes(e.groupe) ? e.groupe : "Autre") === g)
    .sort((a, b) => exoUses(b.id).length - exoUses(a.id).length || a.nom.localeCompare(b.nom, "fr")) })).filter(x => x.exos.length);
  const typeSel = e => `<select data-exo-f="type" aria-label="Type"><option value="charge" ${e.type === "charge" ? "selected" : ""}>Reps × kg</option><option value="reps" ${e.type === "reps" ? "selected" : ""}>Reps seules</option><option value="temps" ${e.type === "temps" ? "selected" : ""}>Temps</option><option value="distance" ${e.type === "distance" ? "selected" : ""}>Distance</option></select>`;
  const grpSel = e => `<select data-exo-f="groupe" aria-label="Groupe musculaire">${GROUPES.map(g => `<option ${g === e.groupe ? "selected" : ""}>${g}</option>`).join("")}</select>`;
  const row = e => { const u = exoUses(e.id), last = u[u.length - 1], best = u.reduce((m, x) => Math.max(m, x.st.e1rm), 0);
    return `<div class="ex-row" data-id="${e.id}">
      <button class="icon-btn star${e.reference ? " on" : ""}" data-act="toggle-ref" data-id="${e.id}" title="${e.reference ? "Exercice de référence" : "Marquer comme exercice de référence"}">${ico("star")}</button>
      <input class="ex-name" data-exo-f="nom" value="${esc(e.nom)}" aria-label="Nom">
      <div class="ex-stats"><a href="#progres/${e.id}" title="Voir la progression"><b>${u.length}</b> séance${u.length > 1 ? "s" : ""}</a><span>${last ? (last.date ? "dernière " + fmtDate(last.date) : "sans date") : "jamais fait"}</span>${best ? `<span>1RM ≈ <b>${kg(Math.round(best * 2) / 2)}</b> kg</span>` : ""}</div>
      <div class="ex-ctrl">${grpSel(e)}${typeSel(e)}
        <button class="icon-btn" data-act="merge-exo" data-id="${e.id}" title="Fusionner avec un autre exercice">${ICO_MERGE}</button>
        ${u.length ? "" : `<button class="icon-btn danger" data-act="del-exo" data-id="${e.id}" title="Supprimer">${ico("trash")}</button>`}</div>
    </div>`; };
  return `<div class="page-head"><div><h1>Exercices</h1><p class="sub">${list.length} exercices, classés par groupe musculaire · change le groupe d'un exercice pour le déplacer</p></div>
    <div class="head-actions"><button class="btn primary" data-act="new-exo">${ico("plus")} Nouvel exercice</button></div></div>
  ${groups.length > 1 ? `<div class="grp-nav">${groups.map(x => `<button data-act="goto-grp" data-g="${esc(x.g)}">${esc(x.g)} <span>${x.exos.length}</span></button>`).join("")}</div>` : ""}
  ${groups.map(x => { const n = x.exos.reduce((t, e) => t + exoUses(e.id).length, 0);
    return `<section class="card grp" id="grp-${esc(x.g)}"><div class="card-head"><h2>${esc(x.g)}</h2><span class="muted small">${x.exos.length} exercice${x.exos.length > 1 ? "s" : ""} · ${n} passage${n > 1 ? "s" : ""}</span></div>${x.exos.map(row).join("")}</section>`; }).join("")
    || `<div class="card empty"><b>Aucun exercice pour l'instant</b>Ils apparaissent quand tu fais ou importes une séance.</div>`}`;
}
const ICO_MERGE = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v6a6 6 0 0 0 6 6h6M6 21v-4M15 12l3 3-3 3"/></svg>';
function mergeExo(fromId, toId) {
  for (const s of Object.values(D.seances)) {
    if (s.suppr || !s.exos.some(e => e.exoId === fromId)) continue;
    const exos = [];
    for (const e of s.exos) {
      const id = e.exoId === fromId ? toId : e.exoId, ex = exos.find(x => x.exoId === id);
      if (ex) { ex.series = ex.series.concat(e.series); ex.note = [ex.note, e.note].filter(Boolean).join(" · "); } else exos.push(Object.assign({}, e, { exoId: id }));
    }
    s.exos = exos; touch(s);
  }
  for (const m of Object.values(D.modeles)) if (!m.suppr && m.exos.some(x => x.exoId === fromId)) { m.exos = m.exos.map(x => x.exoId === fromId ? Object.assign({}, x, { exoId: toId }) : x).filter((x, i, a) => a.findIndex(y => y.exoId === x.exoId) === i); touch(m); }
  const from = D.exercices[fromId], to = D.exercices[toId];
  if (from.reference && !to.reference) { to.reference = true; touch(to); }
  D.exercices[fromId] = touch({ id: fromId, nom: from.nom, suppr: true, fusionneDans: toId });
}

/* =====================================================================
   Import des notes iPhone
   ===================================================================== */
function sessionSignature(date, exos) { return (date || "?") + "|" + exos.map(e => P.exoKey(e.nom) + ":" + e.series.length).sort().join(","); }
function analyseImport(text) {
  const res = P.parseNotes(text);
  const existing = new Set(Object.values(D.seances).filter(s => !s.suppr).map(s => sessionSignature(s.date, s.exos.map(e => ({ nom: exoById(e.exoId).nom, series: e.series })))));
  const sessions = res.sessions.map(s => { const dup = existing.has(sessionSignature(s.date, s.exos)); return Object.assign(s, { inclus: !dup, doublon: dup }); });
  const names = new Map();
  for (const s of sessions) for (const e of s.exos) { const k = P.exoKey(e.nom) || "?"; if (!names.has(k)) names.set(k, { nom: e.nom, n: 0, series: [] }); const o = names.get(k); o.n++; o.series.push(...e.series); }
  const map = {};
  for (const [k, o] of names) { const hit = exoList().find(e => P.exoKey(e.nom) === k); map[k] = hit ? hit.id : "new"; }
  UI.imp = { text, sessions, avert: res.avertissements, names, map };
}
/* Lignes à vérifier : corrigeables directement, sans chercher dans le texte */
const warnKey = a => a.msg + "|" + a.texte;
function fixBox(im) {
  const lines = im.text.split("\n"), ign = im.ignored || new Set();
  const ws = im.avert.filter(a => a.msg !== "Séance sans date" && !ign.has(warnKey(a)));
  if (!ws.length) return im.fixed ? `<div class="note-box"><b>Tout est corrigé.</b> <span class="muted">${im.fixed} ligne${im.fixed > 1 ? "s" : ""} modifiée${im.fixed > 1 ? "s" : ""}. Pense à corriger aussi tes notes iPhone si tu les gardes.</span></div>` : "";
  return `<div class="card fix-box"><div class="card-head"><h2>À vérifier <span class="tag warn">${ws.length}</span></h2><span class="muted small">Corrige la ligne ici puis <b>Entrée</b> : l'aperçu se met à jour, tes dates et choix sont gardés.</span></div>
    ${ws.slice(0, 60).map(a => { const L = a.ligne, prev = lines.slice(0, L - 1).reverse().find(l => l.trim()) || "";
      const hint = /sans nom/.test(a.msg) ? "Ajoute le nom de l'exercice devant, ex. « Abdo crunch = 15 15 15 »" : /non compris/.test(a.msg) ? "Corrige la faute de frappe, ou « Ignorer » pour garder ce texte en note" : "Corrige la ligne, ou supprime-la";
      return `<div class="fix"><div class="fix-head"><span class="tag warn">Ligne ${L}</span><span>${esc(a.msg)}</span></div>
        ${prev ? `<div class="fix-ctx"><span>ligne d'avant</span>${esc(prev.trim())}</div>` : ""}
        <div class="fix-edit"><input data-fix-line="${L}" value="${esc(lines[L - 1] ?? "")}" aria-label="Ligne ${L}" spellcheck="false" autocomplete="off"><button class="btn small primary" data-act="fix-apply" data-l="${L}">${ico("check")} Corriger</button>
          <button class="btn small" data-act="fix-ignore" data-k="${esc(warnKey(a))}">Ignorer</button><button class="icon-btn danger" data-act="fix-del" data-l="${L}" title="Supprimer la ligne">${ico("trash")}</button><button class="icon-btn" data-act="fix-goto" data-l="${L}" title="Voir dans le texte complet">${ico("list")}</button></div>
        <div class="fix-hint">${esc(hint)}</div></div>`; }).join("")}
    ${ws.length > 60 ? `<p class="muted small">… et ${ws.length - 60} autres. Corrige celles-ci, la liste se met à jour.</p>` : ""}</div>`;
}
/* Relance l'analyse après une correction, en gardant dates, coches et rapprochements */
function reanalyse(text, delLine) {
  const old = UI.imp;
  const keep = new Map(old.sessions.map(x => [x.ligne, x]));
  analyseImport(text);
  const im = UI.imp;
  im.ignored = old.ignored; im.fixed = (old.fixed || 0) + 1;
  for (const k of Object.keys(im.map)) if (old.map[k]) im.map[k] = old.map[k];
  for (const x of im.sessions) {
    const o = keep.get(delLine && x.ligne >= delLine ? x.ligne + 1 : x.ligne); if (!o) continue;
    if (o.dateManuelle) { x.date = o.date; x.dateManuelle = true; x.anneeDevinee = false; }
    if (!x.doublon) x.inclus = o.inclus;
  }
}
function fixLine(L, value) {
  const lines = UI.imp.text.split("\n");
  const y = scrollY, mainY = $("#main").scrollTop;
  if (value === null) { lines.splice(L - 1, 1); reanalyse(lines.join("\n"), L); toast(`Ligne ${L} supprimée`); }
  else { lines[L - 1] = value; reanalyse(lines.join("\n")); toast(`Ligne ${L} corrigée`); }
  render(); scrollTo(0, y); $("#main").scrollTop = mainY;
}
function vImport() {
  const im = UI.imp;
  let html = `<div class="page-head"><div><h1>Importer mes notes</h1><p class="sub">Colle le contenu de tes notes iPhone : l'appli reconnaît « Exercice = 10x24kg 10x28kg … »</p></div></div>`;
  if (!im || !im.sessions) {
    return html + `<div class="grid-2-1"><div class="card"><textarea id="imp-text" rows="16" placeholder="01/12/2026&#10;DC Haltères = 10x24kg 10x28kg 8x30kg&#10;Tirage vertical = 10x50kg 10x50kg 9x50kg&#10;&#10;02/12/2026&#10;Leg extension = 10x20kg 10x22,5kg&#10;Gainage = 2min 2min 2min">${esc(im ? im.text : "")}</textarea>
      <div class="btn-row"><button class="btn primary" data-act="imp-parse">Analyser</button><label class="btn">Ouvrir un fichier .txt<input type="file" accept=".txt,text/plain" id="imp-file" hidden></label></div></div>
      <div class="card"><h2 style="margin-bottom:8px">Comment faire</h2><ol class="muted" style="padding-left:18px;margin:0">
        <li>Sur l'iPhone, ouvre une note, touche longuement le texte → <b>Tout sélectionner</b> → <b>Copier</b>.</li>
        <li>Colle-la ici (tu peux coller plusieurs notes à la suite, en sautant une ligne entre chaque).</li>
        <li><b>Analyser</b> : tu vérifies les dates et les noms d'exercices avant d'importer.</li></ol>
        <p class="muted small" style="margin-top:12px">Pas de risque de doublon : une séance déjà importée (même date, mêmes exercices) est reconnue et décochée.</p></div></div>`;
  }
  const inc = im.sessions.filter(s => s.inclus), nSeries = inc.reduce((t, s) => t + s.exos.reduce((u, e) => u + e.series.length, 0), 0);
  const newCount = [...im.names.keys()].filter(k => im.map[k] === "new").length, noDate = inc.filter(s => !s.date).length;
  const opts = cur => `<option value="new" ${cur === "new" ? "selected" : ""}>Nouvel exercice</option>${exoList().sort((a, b) => a.nom.localeCompare(b.nom, "fr")).map(e => `<option value="${e.id}" ${cur === e.id ? "selected" : ""}>= ${esc(e.nom)}</option>`).join("")}`;
  html += `<div class="kpis"><div class="kpi"><div class="kpi-label">Séances à importer</div><div class="kpi-value">${inc.length}<small>/ ${im.sessions.length}</small></div><div class="kpi-foot">${im.sessions.filter(s => s.doublon).length} déjà présentes</div></div>
    <div class="kpi"><div class="kpi-label">Séries</div><div class="kpi-value">${nSeries}</div></div>
    <div class="kpi"><div class="kpi-label">Exercices</div><div class="kpi-value">${im.names.size}</div><div class="kpi-foot">${newCount} nouveaux</div></div>
    <div class="kpi"><div class="kpi-label">Sans date</div><div class="kpi-value ${noDate ? "warn" : ""}">${noDate}</div><div class="kpi-foot">${noDate ? "à compléter ci-dessous" : "tout est daté"}</div></div></div>
  <div class="btn-row" style="margin:-4px 0 18px"><button class="btn primary big" data-act="imp-go" ${inc.length ? "" : "disabled"}>${ico("import")} Importer ${inc.length} séance${inc.length > 1 ? "s" : ""}</button><button class="btn" data-act="imp-back">Modifier le texte</button></div>
  ${fixBox(im)}
  <div class="grid-2-1"><div>
    ${im.sessions.map((s, i) => `<div class="imp-sess${s.inclus ? "" : " off"}"><div class="top"><input type="checkbox" data-imp-inc="${i}" ${s.inclus ? "checked" : ""} aria-label="Importer cette séance">
      <input type="date" data-imp-date="${i}" value="${s.date || ""}" class="${s.date ? "" : "bad-field"}">${s.anneeDevinee ? '<span class="tag warn">année devinée</span>' : ""}${s.doublon ? '<span class="tag">déjà importée</span>' : ""}${s.poids != null ? `<span class="tag accent">poids ${kg(s.poids)} kg</span>` : ""}${s.titre ? `<b>${esc(s.titre)}</b>` : ""}
      <span class="grow"></span>${i > 0 ? `<button class="btn small ghost" data-act="imp-merge" data-i="${i}" title="Coller à la séance du dessus">Fusionner ↑</button>` : ""}</div>
      <div class="sess-lines">${s.exos.map(e => `<span class="nm">${esc(e.nom)}${e.note ? ` <span class="faint">(${esc(e.note)})</span>` : ""}</span>${setsHTML(e.series)}`).join("")}</div></div>`).join("")}
  </div>
  <div class="card"><h2>Exercices reconnus</h2><p class="muted small">Relie un nom à un exercice existant pour fusionner (ex. une faute de frappe).</p>
    ${[...im.names.entries()].sort((a, b) => b[1].n - a[1].n).map(([k, o]) => `<div class="map-row"><span class="nm">${esc(o.nom)} <span class="faint small">· ${o.n}×</span></span><select data-imp-map="${esc(k)}">${opts(im.map[k])}</select></div>`).join("")}</div></div>`;
  return html;
}
function doImport() {
  const im = UI.imp; let n = 0;
  const idFor = {};
  for (const [k, o] of im.names) idFor[k] = im.map[k] !== "new" && D.exercices[im.map[k]] ? im.map[k] : findOrCreateExo(o.nom, inferType(o.series));
  let np = 0;
  for (const s of im.sessions) {
    if (!s.inclus) continue;
    if (s.poids != null && s.date && !Object.values(D.mesures).some(m => !m.suppr && m.date === s.date && m.poids != null)) { const mid = uid("m"); D.mesures[mid] = touch({ id: mid, date: s.date, poids: s.poids, note: "importé des notes" }); np++; }
    if (!s.exos.length) continue;
    const exos = [];
    for (const e of s.exos) { const id = idFor[P.exoKey(e.nom) || "?"]; const ex = exos.find(x => x.exoId === id); if (ex) ex.series.push(...e.series); else exos.push({ exoId: id, note: e.note || "", series: e.series.map(x => Object.assign({}, x)) }); }
    const id = uid("s"); D.seances[id] = touch({ id, date: s.date || null, debut: null, fin: null, titre: s.titre || "", enCours: false, exos, note: "", source: "import" }); n++;
  }
  UI.imp = null; commit(false);
  toast(`${n} séance${n > 1 ? "s" : ""} importée${n > 1 ? "s" : ""}${np ? ` · ${np} pesée${np > 1 ? "s" : ""}` : ""}`, "accent");
  location.hash = "#historique";
}

/* =====================================================================
   Plus (mobile) & Réglages
   ===================================================================== */
function vPlus() {
  return `<div class="page-head"><h1>Plus</h1></div><div class="card flush"><div class="pick-list" style="margin:0">
    ${[NAV.find(n => n.id === "historique"), NAV.find(n => n.id === "corps"), NAV.find(n => n.id === "planning"), NAV.find(n => n.id === "routines"), NAV.find(n => n.id === "exercices"), ...NAV_BOTTOM].map(n => `<button data-act="go" data-href="#${n.id}"><span style="display:flex;gap:12px;align-items:center">${ico(n.ico)} ${esc(n.label)}</span>${ico("right")}</button>`).join("")}</div></div>
    <p class="muted small sync-line" style="padding:0 4px">${esc(Store.status.texte)}</p>`;
}
function vReglages() {
  const r = D.reglages;
  let sync;
  if (Store.kind === "pc") {
    const c = Store.info && Store.info.candidate;
    sync = `<div class="card"><div class="card-head"><h2>Fichier de données</h2></div>
      <p class="muted">Tes données sont dans ce fichier. Mets-le dans ton Dropbox pour retrouver tout sur l'iPhone.</p><p><code>${esc(Store.info ? Store.info.path : "")}</code></p>
      ${c ? `<div class="note-box"><b>La version iPhone utilise : </b><code>${esc(c)}</code><br><span class="muted">Clique ci-dessous pour que le PC utilise le même fichier. Les deux contenus sont fusionnés, rien n'est perdu.</span><div class="btn-row"><button class="btn primary" data-act="use-candidate">Utiliser ce fichier (fusion)</button></div></div>` : ""}
      <div class="btn-row"><button class="btn" data-act="reveal">Ouvrir le dossier</button><button class="btn" data-act="choose-file">Choisir un autre fichier…</button></div>
      <p class="muted small" style="margin-top:10px">Une sauvegarde est faite chaque jour dans le dossier <code>sauvegardes</code> à côté du fichier.</p></div>`;
  } else {
    const ok = Store.connected();
    sync = `<div class="card"><div class="card-head"><h2>Synchro Dropbox</h2><span class="tag ${ok ? "good" : "warn"}">${ok ? "connecté" : "non connecté"}</span></div>
      <p class="muted">${esc(Store.status.texte)}</p>
      ${ok ? `<div class="btn-row"><button class="btn primary" data-act="sync-now">${ico("sync")} Synchroniser maintenant</button><button class="btn ghost danger" data-act="dbx-off">Déconnecter</button></div>`
      : `<ol class="muted" style="padding-left:18px"><li>Colle la <b>clé de l'app</b> Dropbox (App key) puis touche <b>Se connecter</b>.</li><li>Autorise l'accès : Dropbox affiche un <b>code</b>. Copie-le.</li><li>Reviens ici, colle le code et valide.</li></ol>
        <div class="fields" style="grid-template-columns:1fr"><label class="field">Clé de l'app (App key)<input id="dbx-key" value="${esc(Store.appKey())}" autocomplete="off" autocapitalize="off" spellcheck="false"></label></div>
        <div class="btn-row"><button class="btn primary" data-act="dbx-start">Se connecter à Dropbox</button></div>
        <div class="fields" style="grid-template-columns:1fr;margin-top:14px"><label class="field">Code affiché par Dropbox<input id="dbx-code" autocomplete="off" autocapitalize="off" spellcheck="false"></label></div>
        <div class="btn-row"><button class="btn" data-act="dbx-finish">Valider le code</button></div>`}
      <p class="muted small" style="margin-top:12px">Sur iPhone : dans Safari, bouton Partager → <b>Sur l'écran d'accueil</b> pour l'avoir comme une appli. Hors réseau à la salle, tout est gardé sur le téléphone et envoyé dès que le réseau revient.</p></div>`;
  }
  return `<div class="page-head"><div><h1>Réglages</h1></div></div>
  <div class="card"><div class="card-head"><h2>Profil &amp; apparence</h2></div><div class="fields">
    <label class="field">Genre<select data-act-change="genre"><option value="H" ${r.genre !== "F" ? "selected" : ""}>Homme</option><option value="F" ${r.genre === "F" ? "selected" : ""}>Femme</option></select></label>
    <label class="field">Ton prénom<input data-act-change="prenom" value="${esc(r.prenom || "")}" placeholder="pour « Bonjour … »"></label>
    <label class="field">Objectif<button class="btn" data-act="edit-goal" style="justify-content:flex-start">${ico("target")} ${objSemaine()} séances / semaine${r.poidsCible ? ` · ${kg(r.poidsCible)} kg` : ""}</button></label></div>
    <div class="field" style="margin-top:14px">Couleur d'accent<div class="swatches">${ACCENTS.map(([c, n]) => `<button class="sw${(r.accent || ACCENTS[0][0]) === c ? " on" : ""}" data-act="accent" data-c="${c}" title="${n}" style="--c:${c}"></button>`).join("")}</div></div></div>
  ${sync}
  <div class="card"><div class="card-head"><h2>Séance</h2></div><div class="fields">
    <label class="field">Repos par défaut<select data-act-change="repos">${[45, 60, 90, 120, 150, 180, 240].map(v => `<option value="${v}" ${+r.repos === v ? "selected" : ""}>${dur(v)}</option>`).join("")}<option value="0" ${+r.repos === 0 ? "selected" : ""}>Pas de minuteur</option></select></label>
    <label class="field">Thème<select data-act-change="theme"><option value="dark" ${(r.theme || "dark") === "dark" ? "selected" : ""}>Sombre</option><option value="light" ${r.theme === "light" ? "selected" : ""}>Clair</option><option value="auto" ${r.theme === "auto" ? "selected" : ""}>Comme l'appareil</option></select></label></div></div>
  <div class="card"><div class="card-head"><h2>Sauvegarde</h2></div><p class="muted">Exporte toutes tes données dans un fichier, ou fusionne un fichier exporté.</p>
    <div class="btn-row"><button class="btn" data-act="export">Exporter (.json)</button><label class="btn">Fusionner un fichier…<input type="file" accept=".json,application/json" id="json-file" hidden></label></div></div>
  <p class="muted small">Ma Muscu 2.2 · ${Object.values(D.seances).filter(s => !s.suppr).length} séances · ${exoList().length} exercices</p>`;
}
const ACCENTS = [["#ff7a3d", "Orange"], ["#ff5470", "Framboise"], ["#3d8bff", "Bleu"], ["#8b5cf6", "Violet"], ["#22c3e6", "Cyan"], ["#f5b638", "Jaune"]];
function applyTheme() {
  const t = D.reglages.theme || "dark", dark = t === "dark" || (t === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.style.setProperty("--brand", D.reglages.accent || ACCENTS[0][0]);
  const mt = $('meta[name="theme-color"]'); if (mt) mt.content = dark ? "#0b0d10" : "#f3f4f7";
}
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);

/* =====================================================================
   Actions (délégation d'événements)
   ===================================================================== */
const curSession = () => D.seances[$("#main").dataset.sid];
const cardIndex = el => +el.closest(".exo").dataset.i;

const ACT = {
  "close-modal": () => closeModal(),
  "modal-ok": () => { const f = UI.modal && UI.modal.ok; closeModal(); f && f(); },
  go: el => { closeModal(); location.hash = el.dataset.href; },
  open: el => { location.hash = "#s/" + el.dataset.id; },
  start: el => { unlockAudio(); const live = liveSession(); if (live) { location.hash = "#seance"; return; } startSession(el.dataset.modele || null); },
  "past-session": () => {
    modal("Séance passée", `<label class="field">Date<input type="date" id="past-date" value="${isoOf(new Date(Date.now() - 864e5))}" max="${today()}"></label>
      ${modeles().length ? `<label class="field" style="margin-top:12px">Partir d'une séance type<select id="past-tpl"><option value="">— aucune —</option>${modeles().map(m => `<option value="${m.id}">${esc(m.nom)}</option>`).join("")}</select></label>` : ""}`,
      `<button class="btn ghost" data-act="close-modal">Annuler</button><button class="btn primary" data-act="past-go">Créer</button>`);
  },
  "past-go": () => { const d = $("#past-date").value, t = $("#past-tpl"); if (!d) return; closeModal(); startSession(t ? t.value : null, d); },
  "add-exo": () => { const s = curSession(); pickExo("Ajouter un exercice", id => { s.exos.push({ exoId: id, note: "", series: [] }); touch(s); UI.focusNext = s.exos.length - 1; commit(); setTimeout(() => { const c = $$(".exo"); c[c.length - 1] && c[c.length - 1].scrollIntoView({ behavior: "smooth", block: "center" }); }, 50); }, curSession().exos.map(e => e.exoId)); },
  "pick-exo": el => { const f = UI.modal.pick; closeModal(); f(el.dataset.id); },
  "pick-new": () => { const q = $("#pick-q").value.trim(), type = $("#pick-type").value, f = UI.modal.pick; if (!q) return; const id = findOrCreateExo(q, type); closeModal(); f(id); },
  step: el => { const inp = el.parentElement.querySelector("input"), v = toNum(inp.value) || 0, d = +el.dataset.d; inp.value = String(Math.max(0, Math.round((v + d) * 100) / 100)).replace(".", ","); },
  "add-set": el => {
    unlockAudio();
    const s = curSession(), i = cardIndex(el), e = s.exos[i], card = el.closest(".exo"), x = exoById(e.exoId);
    const v = readSetInput(card, x.type); if (!v) { toast("Entre au moins les répétitions"); return; }
    const editing = UI.edit && UI.edit.sid === s.id && UI.edit.i === i ? UI.edit.k : null;
    const before = bestBefore(e.exoId, s), wasMax = Math.max(0, ...e.series.map(e1rm));
    if (editing != null) e.series[editing] = v; else e.series.push(v);
    UI.edit = null; touch(s);
    if (editing == null && before > 0 && e1rm(v) > Math.max(before, wasMax) + 1e-9) toast("Nouveau record sur " + x.nom + " !", "accent");
    if (editing == null && s.enCours && +D.reglages.repos > 0) UI.rest = { end: now() + D.reglages.repos * 1000, dur: D.reglages.repos };
    UI.focusNext = i; commit();
  },
  "edit-set": el => { const s = curSession(), i = cardIndex(el), k = +el.dataset.k; UI.edit = UI.edit && UI.edit.i === i && UI.edit.k === k ? null : { sid: s.id, i, k }; render(); },
  "del-set": el => { const s = curSession(), i = cardIndex(el); s.exos[i].series.splice(UI.edit.k, 1); UI.edit = null; touch(s); commit(); },
  rest: el => { const d = +el.dataset.d; if (!d) { UI.rest = null; $("#rest-bar")?.remove(); return; } UI.rest.end += d * 1000; UI.rest.beeped = false; },
  "exo-opts": el => {
    const s = curSession(), i = cardIndex(el), e = s.exos[i], x = exoById(e.exoId);
    modal(x.nom, `<label class="field">Type de séries<select id="opt-type"><option value="charge" ${x.type === "charge" ? "selected" : ""}>Répétitions × kg</option><option value="reps" ${x.type === "reps" ? "selected" : ""}>Répétitions seules</option><option value="temps" ${x.type === "temps" ? "selected" : ""}>Temps (gainage…)</option><option value="distance" ${x.type === "distance" ? "selected" : ""}>Distance (course, vélo…)</option></select></label>
      <div class="pick-list"><button data-act="exo-move" data-d="-1">Monter ${ico("up")}</button><button data-act="exo-move" data-d="1">Descendre ${ico("down")}</button><button data-act="exo-swap">Remplacer par un autre exercice ${ico("right")}</button><button data-act="go" data-href="#progres/${x.id}">Voir la progression ${ico("chart")}</button><button data-act="exo-remove" style="color:var(--bad)">Retirer de la séance ${ico("trash")}</button></div>`, "", { i });
    $("#opt-type").addEventListener("change", ev => { D.exercices[x.id].type = ev.target.value; touch(D.exercices[x.id]); commit(); });
  },
  "exo-move": el => { const s = curSession(), i = UI.modal.i, j = i + +el.dataset.d; if (j < 0 || j >= s.exos.length) return; [s.exos[i], s.exos[j]] = [s.exos[j], s.exos[i]]; touch(s); closeModal(); commit(); },
  "exo-remove": () => { const s = curSession(), i = UI.modal.i; closeModal(); const e = s.exos[i]; const go = () => { s.exos.splice(i, 1); touch(s); commit(); }; if (e.series.length) confirmBox("Retirer l'exercice ?", `Les ${e.series.length} séries de ${esc(exoById(e.exoId).nom)} seront supprimées de cette séance.`, "Retirer", go, true); else go(); },
  "exo-swap": () => { const s = curSession(), i = UI.modal.i; closeModal(); pickExo("Remplacer par…", id => { s.exos[i].exoId = id; touch(s); commit(); }, s.exos.map(e => e.exoId)); },
  finish: () => {
    const s = curSession(), empty = s.exos.filter(e => !e.series.length).length;
    const go = () => { s.exos = s.exos.filter(e => e.series.length); s.enCours = false; s.fin = now(); touch(s); UI.rest = null; commit(false);
      if (!s.exos.length) { s.suppr = true; touch(s); commit(false); toast("Séance vide supprimée"); location.hash = "#accueil"; render(); return; }
      toast(`Séance terminée · ${Math.round((s.fin - s.debut) / 60000)} min · ${sessSets(s)} séries`, "accent"); location.hash = "#s/" + s.id; };
    if (empty) confirmBox("Terminer la séance ?", `${empty} exercice${empty > 1 ? "s" : ""} sans série ${empty > 1 ? "seront retirés" : "sera retiré"}.`, "Terminer", go); else go();
  },
  "del-session": () => { const s = curSession(); confirmBox("Supprimer la séance ?", "Elle disparaîtra aussi sur tes autres appareils.", "Supprimer", () => { const live = s.enCours; D.seances[s.id] = touch({ id: s.id, suppr: true }); UI.rest = null; commit(false); location.hash = live ? "#seance" : "#historique"; render(); }, true); },
  "save-tpl": () => { const s = curSession(); tplModal({ id: null, nom: s.titre || "", exos: s.exos.map(e => ({ exoId: e.exoId, series: e.series.length || null, reps: e.series.length ? Math.round(e.series.reduce((t, x) => t + (x.r || 0), 0) / e.series.length) || null : null })) }); },
  "toggle-ref": el => { const e = D.exercices[el.dataset.id]; e.reference = !e.reference; touch(e); commit(); },
  metric: el => { UI.progMetric = el.dataset.k; render(); },
  "add-mesure": () => mesureForm(),
  "edit-mesure": el => mesureForm(D.mesures[el.dataset.id]),
  "save-mesure": () => {
    const m = Object.assign({}, UI.modal.mesure);
    $$("[data-m]").forEach(i => { const k = i.dataset.m; m[k] = MESURE_TXT.includes(k) ? i.value.trim() : toNum(i.value); });
    if (!m.mgVisuel) delete m.mgVisuel;
    if (!m.date) { toast("Indique une date"); return; }
    if (MESURE_NUM.every(k => m[k] == null) && !m.mgVisuel) { toast("Entre au moins une valeur"); return; }
    m.id = m.id || uid("m"); D.mesures[m.id] = touch(m); closeModal(); commit();
  },
  "del-mesure": () => { const m = UI.modal.mesure; D.mesures[m.id] = touch({ id: m.id, suppr: true }); closeModal(); commit(); },
  "pick-refs": () => { location.hash = "#exercices"; toast("Touche l'étoile des exercices de référence"); },
  "cal-nav": el => { const [y, m] = UI.calMonth.split("-").map(Number); const d = new Date(y, m - 1 + +el.dataset.d, 1); UI.calMonth = isoOf(d).slice(0, 7); render(); },
  "cal-day": el => {
    const iso = el.dataset.d, ss = idx().done.filter(s => s.date === iso);
    if (iso <= today() && ss.length) { location.hash = "#s/" + ss[0].id; return; }
    const p = D.planning[iso], cur = p && !p.suppr ? (p.repos ? "repos" : p.modeleId || "") : "";
    modal(fmtDate(iso, true).replace(/^./, c => c.toUpperCase()), `<label class="field">Prévu ce jour-là<select id="day-plan"><option value="" ${!cur ? "selected" : ""}>Comme la semaine type</option><option value="repos" ${cur === "repos" ? "selected" : ""}>Repos</option>${modeles().map(m => `<option value="${m.id}" ${cur === m.id ? "selected" : ""}>${esc(m.nom)}</option>`).join("")}</select></label>`,
      `${iso <= today() ? `<button class="btn ghost" data-act="day-past" style="margin-right:auto">Saisir une séance ce jour</button>` : ""}<button class="btn ghost" data-act="close-modal">Annuler</button><button class="btn primary" data-act="day-save">Enregistrer</button>`, { iso });
  },
  "day-save": () => { const iso = UI.modal.iso, v = $("#day-plan").value; D.planning[iso] = touch(v ? { id: iso, repos: v === "repos", modeleId: v === "repos" ? null : v } : { id: iso, suppr: true }); closeModal(); commit(); },
  "day-past": () => { const iso = UI.modal.iso; closeModal(); startSession(null, iso); },
  "edit-tpl": el => tplModal(el.dataset.id ? D.modeles[el.dataset.id] : null),
  "tpl-add-exo": () => { const m = UI.tplDraft; UI.tplRead(); const back = () => tplModal(m);
    pickExo("Ajouter à la séance type", id => { m.exos.push({ exoId: id, series: 4, reps: 10 }); back(); }, m.exos.map(x => x.exoId));
    UI.modal.onClose = back; },
  "tpl-del-exo": el => { UI.tplDraft.exos.splice(+el.dataset.i, 1); UI.tplRedraw(); },
  "tpl-move": el => { const a = UI.tplDraft.exos, i = +el.dataset.i, j = i - 1; if (j < 0) return; [a[i], a[j]] = [a[j], a[i]]; UI.tplRedraw(); },
  "tpl-save": () => { const m = UI.tplDraft; UI.tplRead(); m.nom = m.nom.trim(); delete m.dossier; delete m.jour; delete m.ordre; if (!m.nom) { toast("Donne un nom à la séance type"); return; } m.id = m.id || uid("t"); D.modeles[m.id] = touch(m); for (const d of Object.keys(m.places)) UI.folderOpen = Object.assign(UI.folderOpen || {}, { [d]: true }); closeModal(); commit(); toast("Séance type enregistrée"); },
  "tpl-dup": () => { const m = UI.tplDraft; UI.tplRead(); const c = JSON.parse(JSON.stringify(m)); c.id = null; delete c.maj; c.nom = m.nom + " (copie)"; c.places = {}; closeModal(); tplModal(c); toast("Copie : choisis son nom et ses dossiers, puis Enregistrer"); },
  "tpl-delete": () => { const m = UI.tplDraft; closeModal(); confirmBox("Supprimer la séance type ?", `« ${esc(m.nom)} » sera retirée du planning. Les séances déjà faites ne changent pas.`, "Supprimer", () => {
    D.modeles[m.id] = touch({ id: m.id, suppr: true }); for (let j = 1; j <= 7; j++) if (D.semaine[j] === m.id) D.semaine[j] = null; touch(D.semaine); commit(); }, true); },
  "new-exo": () => pickExo("Nouvel exercice", () => { commit(); toast("Exercice créé"); }),
  "merge-exo": el => { const from = D.exercices[el.dataset.id]; pickExo(`Fusionner « ${from.nom} » dans…`, to => { closeModal(); const n = exoUses(from.id).length;
    confirmBox("Fusionner ?", `Les ${n} séance${n > 1 ? "s" : ""} de « ${esc(from.nom)} » passeront dans « ${esc(D.exercices[to].nom)} », puis « ${esc(from.nom)} » disparaîtra.`, "Fusionner", () => { mergeExo(from.id, to); commit(); toast("Exercices fusionnés"); }); }, [from.id]); },
  "mg-serie": el => { UI.mgSerie = el.dataset.k; render(); },
  "sel-mode": () => { UI.sel = new Set(); render(); },
  "sel-exit": () => { UI.sel = null; render(); },
  "sel-toggle": el => { const id = el.dataset.id; UI.sel.has(id) ? UI.sel.delete(id) : UI.sel.add(id); keepScroll(render); },
  "sel-all": () => { UI.histVisible.forEach(id => UI.sel.add(id)); keepScroll(render); },
  "sel-imported": () => { UI.sel = new Set(UI.histVisible.filter(id => D.seances[id] && D.seances[id].source === "import")); keepScroll(render); },
  "sel-none": () => { UI.sel.clear(); keepScroll(render); },
  "sel-month": el => { const ids = UI.histVisible.filter(id => (D.seances[id].date || "").startsWith(el.dataset.m)), all = ids.every(id => UI.sel.has(id));
    ids.forEach(id => all ? UI.sel.delete(id) : UI.sel.add(id)); keepScroll(render); },
  "sel-delete": () => {
    const ids = [...UI.sel], n = ids.length; if (!n) return;
    const nImp = ids.filter(id => D.seances[id].source === "import").length;
    confirmBox(`Supprimer ${n} séance${n > 1 ? "s" : ""} ?`, `${n > 1 ? "Elles disparaîtront" : "Elle disparaîtra"} aussi sur ton iPhone et ton autre PC${nImp ? ` (dont ${nImp} importée${nImp > 1 ? "s" : ""} depuis tes notes : tu pourras les réimporter)` : ""}. Tu pourras annuler juste après.`, `Supprimer ${n} séance${n > 1 ? "s" : ""}`, () => {
      const backup = ids.map(id => JSON.parse(JSON.stringify(D.seances[id])));
      for (const id of ids) D.seances[id] = touch({ id, suppr: true });
      UI.sel = null; commit();
      toastAction(`${n} séance${n > 1 ? "s" : ""} supprimée${n > 1 ? "s" : ""}`, "Annuler", () => { for (const b of backup) D.seances[b.id] = touch(b); commit(); toast("Séances restaurées", "accent"); });
    }, true);
  },
  "hist-clear": () => { UI.histQ = ""; render(); },
  "folder-toggle": (el, ev) => { if (ev.target.closest("button")) return; const d = el.dataset.d; UI.folderOpen = UI.folderOpen || {}; UI.folderOpen[d] = UI.folderOpen[d] === false; render(); },
  "folder-apply": el => folderApply(el.dataset.d),
  "folder-edit": el => folderModal(el.dataset.d),
  "folder-new": () => folderModal(null),
  "preset-add": () => addPreset(),
  "rt-new": () => routineModal(null),
  "rt-edit": el => routineModal(D.routines[el.dataset.id]),
  "rt-preset": el => addRoutinePreset(el.dataset.k),
  "rt-tick": el => { const r = D.routines[el.dataset.id], t = today(), f = rFait(r.id, t), co = new Set((f && f.coches) || []), i = +el.dataset.i;
    co.has(i) ? co.delete(i) : co.add(i); const all = co.size === r.items.length;
    rSetFait(r.id, t, all || !!(f && f.fait && co.size), [...co].sort((a, b) => a - b)); if (all && !(f && f.fait)) toast(`« ${r.nom} » terminée`, "accent"); keepScroll(() => commit()); },
  "rt-done": el => { const r = D.routines[el.dataset.id], t = today(), d = rDone(r.id, t);
    rSetFait(r.id, t, !d, d ? [] : r.items.map((_, i) => i)); if (!d) toast(`« ${r.nom} » terminée`, "accent"); keepScroll(() => commit()); },
  "rt-day": el => { const id = el.dataset.id, d = el.dataset.d; rSetFait(id, d, !rDone(id, d)); keepScroll(() => commit()); },
  "rt-timer": el => rtStartTimer(el),
  "acc-per": el => { UI.accPer = el.dataset.k; render(); },
  "edit-goal": () => goalModal(),
  "save-goal": () => { D.reglages.objSemaine = +$("#g-sem").value; D.reglages.poidsCible = toNum($("#g-poids").value); touch(D.reglages); closeModal(); commit(); },
  "toggle-theme": () => { D.reglages.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; touch(D.reglages); applyTheme(); commit(); },
  "accent": el => { D.reglages.accent = el.dataset.c; touch(D.reglages); applyTheme(); commit(); },
  "goto-grp": el => { const t = document.getElementById("grp-" + el.dataset.g); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); },
  "del-exo": el => { const id = el.dataset.id; D.exercices[id] = touch({ id, nom: D.exercices[id].nom, suppr: true }); commit(); },
  "imp-parse": () => { const t = $("#imp-text").value; if (!t.trim()) { toast("Colle d'abord tes notes"); return; } analyseImport(t); render(); window.scrollTo(0, 0); },
  "imp-back": () => { UI.imp = { text: UI.imp.text }; render(); },
  "fix-apply": el => { const L = +el.dataset.l; fixLine(L, $(`[data-fix-line="${L}"]`).value); },
  "fix-del": el => fixLine(+el.dataset.l, null),
  "fix-ignore": el => { (UI.imp.ignored = UI.imp.ignored || new Set()).add(el.dataset.k); render(); },
  "fix-goto": el => {
    const L = +el.dataset.l, text = UI.imp.text; UI.imp = { text }; render();
    const ta = $("#imp-text"), lines = text.split("\n"), start = lines.slice(0, L - 1).reduce((t, l) => t + l.length + 1, 0);
    ta.focus(); ta.setSelectionRange(start, start + (lines[L - 1] || "").length);
    const lh = parseFloat(getComputedStyle(ta).lineHeight) || 22; ta.scrollTop = Math.max(0, (L - 4) * lh);
    ta.scrollIntoView({ block: "center" });
  },
  "imp-merge": el => { const ss = UI.imp.sessions, i = +el.dataset.i; ss[i - 1].exos.push(...ss[i].exos); if (!ss[i - 1].date) ss[i - 1].date = ss[i].date; ss.splice(i, 1); render(); },
  "imp-go": () => { const noDate = UI.imp.sessions.filter(s => s.inclus && !s.date).length;
    if (noDate) confirmBox("Importer sans date ?", `${noDate} séance${noDate > 1 ? "s n'ont" : " n'a"} pas de date. Tu pourras la compléter plus tard dans l'historique, mais en attendant ${noDate > 1 ? "elles n'apparaîtront" : "elle n'apparaîtra"} pas dans les graphiques.`, "Importer quand même", doImport); else doImport(); },
  "use-candidate": async () => { await Store.useFile(Store.info.candidate); toast("Le PC utilise maintenant le même fichier que l'iPhone", "accent"); },
  "choose-file": async () => { const r = await Store.chooseFile(); if (r) toast("Fichier changé"); },
  reveal: () => Store.reveal(),
  "sync-now": () => Store.sync(),
  "dbx-start": async () => { const k = $("#dbx-key").value.trim(); if (!k) { toast("Colle d'abord la clé de l'app"); return; } window.open(await Store.startAuth(k), "_blank"); },
  "dbx-finish": async () => { const c = $("#dbx-code").value.trim(); if (!c) { toast("Colle le code donné par Dropbox"); return; } try { await Store.finishAuth(c); toast("Dropbox connecté", "accent"); render(); } catch (e) { toast(e.message); } },
  "dbx-off": () => confirmBox("Déconnecter Dropbox ?", "Tes données restent sur cet appareil, mais ne seront plus synchronisées.", "Déconnecter", () => { Store.disconnect(); render(); }, true),
  export: () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(D, null, 1)], { type: "application/json" })); a.download = `ma-muscu-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); },
};
Object.assign(ACT, window.NUTRI_ACT || {});
const ACT_CHANGE = {
  semaine: el => { D.semaine[el.dataset.j] = el.value || null; touch(D.semaine); commit(); },
  repos: el => { D.reglages.repos = +el.value; touch(D.reglages); commit(false); },
  genre: el => { D.reglages.genre = el.value; touch(D.reglages); commit(); },
  prenom: el => { D.reglages.prenom = el.value.trim(); touch(D.reglages); commit(); },
  theme: el => { D.reglages.theme = el.value; touch(D.reglages); applyTheme(); commit(false); },
};

document.addEventListener("click", ev => {
  const el = ev.target.closest("[data-act]");
  if (!el || (el.tagName === "SELECT")) return;
  const f = ACT[el.dataset.act]; if (!f) return;
  if (el.tagName === "A" && !el.getAttribute("href")) ev.preventDefault();
  f(el, ev);
});
document.addEventListener("change", ev => {
  const el = ev.target;
  if (el.dataset.actChange) return ACT_CHANGE[el.dataset.actChange](el);
  const s = curSession();
  if (el.dataset.bind && s) { s[el.dataset.bind] = el.dataset.bind === "date" ? (el.value || null) : el.value; touch(s); commit(el.dataset.bind === "date"); return; }
  if (el.dataset.bindExo && s) { s.exos[cardIndex(el)].note = el.value; touch(s); commit(false); return; }
  if (el.dataset.exoF) {
    const id = el.closest("[data-id]").dataset.id, e = D.exercices[id], v = el.value.trim();
    if (el.dataset.exoF === "nom") { if (!v) { el.value = e.nom; return; } const twin = exoList().find(x => x.id !== id && P.exoKey(x.nom) === P.exoKey(v));
      if (twin) { el.value = e.nom; confirmBox("Ce nom existe déjà", `« ${esc(twin.nom)} » existe déjà. Fusionner « ${esc(e.nom)} » dedans ?`, "Fusionner", () => { mergeExo(id, twin.id); commit(); }); return; } }
    e[el.dataset.exoF] = v; if (el.dataset.exoF === "groupe") e.groupeManuel = true; touch(e); commit(el.dataset.exoF === "groupe"); return;
  }
  if (el.dataset.tpl != null) { UI.tplDraft.exos[+el.dataset.tpl][el.dataset.k] = el.dataset.k === "reps" ? el.value.trim() : toNum(el.value); return; }
  if (el.dataset.impInc != null) { UI.imp.sessions[+el.dataset.impInc].inclus = el.checked; render(); return; }
  if (el.dataset.impDate != null) { UI.imp.sessions[+el.dataset.impDate].date = el.value || null; UI.imp.sessions[+el.dataset.impDate].anneeDevinee = false; UI.imp.sessions[+el.dataset.impDate].dateManuelle = true; render(); return; }
  if (el.dataset.impMap != null) { UI.imp.map[el.dataset.impMap] = el.value; render(); return; }
  if (el.id === "imp-file" && el.files[0]) { el.files[0].text().then(t => { analyseImport(t); render(); }); return; }
  if (el.id === "json-file" && el.files[0]) { el.files[0].text().then(t => { try { const o = JSON.parse(t); if (o.format !== "ma-muscu") throw 0; D = DM.merge(D, o); commit(); toast("Fichier fusionné", "accent"); } catch { toast("Ce fichier n'est pas une sauvegarde Ma Muscu"); } }); }
});
document.addEventListener("keydown", ev => {
  if ((ev.key === " " || ev.key === "Enter") && ev.target.classList && ev.target.classList.contains("selmode")) { ev.preventDefault(); ev.target.click(); return; }
  if (ev.key === "Enter" && ev.target.dataset && ev.target.dataset.fixLine) { ev.preventDefault(); fixLine(+ev.target.dataset.fixLine, ev.target.value); return; }
  if (ev.key === "Escape" && $("#modal")) { closeModal(); return; }
  if (ev.key === "Enter" && ev.target.closest && ev.target.closest(".set-input")) { ev.preventDefault(); ev.target.closest(".exo").querySelector('[data-act="add-set"]').click(); }
});
// Fermer le sélecteur d'exercice d'une séance type ramène à la séance type
const _close = closeModal;
closeModal = function () { const back = UI.modal && UI.modal.onClose; _close(); if (back) back(); };
ACT["pick-exo"] = el => { const f = UI.modal.pick; UI.modal.onClose = null; _close(); UI.modal = null; f(el.dataset.id); };
ACT["pick-new"] = () => { const q = $("#pick-q").value.trim(), type = $("#pick-type").value, f = UI.modal.pick; if (!q) return; const id = findOrCreateExo(q, type); UI.modal.onClose = null; _close(); f(id); };

/* Fermeture de l'appli (PC) : même style que Ma Compta */
function askQuit() {
  if ($("#quit-box")) return;
  closeModal();
  const live = liveSession();
  const back = document.createElement("div"); back.className = "modal-back"; back.id = "quit-box";
  back.innerHTML = `<div class="modal confirm" role="alertdialog" aria-labelledby="q-t"><div class="confirm-body"><span class="confirm-ic">${ico("power")}</span><div><h2 id="q-t">Fermer Ma Muscu ?</h2>
    <p>Es-tu sûr de vouloir fermer l'application ? Tout ce que tu as saisi est déjà enregistré.${live ? "<br><b>Ta séance en cours est gardée</b> : tu la retrouveras au prochain lancement." : ""}</p></div></div>
    <div class="modal-foot"><button class="btn outline" id="q-no">Annuler</button><button class="btn primary" id="q-yes">Fermer</button></div></div>`;
  const answer = ok => { back.remove(); document.removeEventListener("keydown", key, true); window.sportAPI.answerClose(ok); };
  const key = e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); answer(false); } };
  back.addEventListener("mousedown", e => { if (e.target === back) answer(false); });
  back.querySelector("#q-no").onclick = () => answer(false);
  back.querySelector("#q-yes").onclick = () => answer(true);
  document.addEventListener("keydown", key, true);
  document.body.appendChild(back);
  back.querySelector("#q-no").focus();
}
if (window.sportAPI && window.sportAPI.onCloseRequest) window.sportAPI.onCloseRequest(askQuit);

/* Anciennes séances types (un seul dossier) → plusieurs dossiers ; doublons identiques fusionnés */
function migrateModeles() {
  let n = 0;
  for (const m of Object.values(D.modeles)) if (!m.suppr && !m.places && (m.dossier || m.jour)) {
    m.places = m.dossier ? { [m.dossier]: { jour: m.jour || null, ordre: m.ordre ?? null } } : {}; delete m.dossier; delete m.jour; delete m.ordre; touch(m); n++; }
  const sig = m => m.nom.trim().toLowerCase() + "|" + JSON.stringify((m.exos || []).map(x => [x.exoId, String(x.series ?? ""), String(x.reps ?? "")]));
  const groups = new Map();
  for (const m of Object.values(D.modeles).filter(m => !m.suppr).sort((a, b) => (a.maj || 0) - (b.maj || 0))) { const k = sig(m); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(m); }
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const keep = list[0];
    for (const m of list.slice(1)) {
      keep.places = Object.assign({}, places(m), places(keep));
      for (let j = 1; j <= 7; j++) if (D.semaine[j] === m.id) { D.semaine[j] = keep.id; touch(D.semaine); }
      for (const p of Object.values(D.planning)) if (p.modeleId === m.id) { p.modeleId = keep.id; touch(p); }
      for (const se of Object.values(D.seances)) if (se.modeleId === m.id) { se.modeleId = keep.id; touch(se); }
      D.modeles[m.id] = touch({ id: m.id, suppr: true, fusionneDans: keep.id }); n++;
    }
    touch(keep);
  }
  // Programme proposé : en semaine B, repos actif le mercredi et Épaules & bras le samedi
  const r = D.reglages, B = "Semaine B · sans kick";
  if (r.presetClaude && !r.presetV2) {
    for (const m of modeles()) { const p = places(m)[B]; if (!p) continue;
      if (m.nom === "Épaules & bras" && p.jour === 3) { p.jour = 6; touch(m); n++; }
      else if (m.nom === "Cardio & souplesse" && p.jour === 6) { p.jour = 3; touch(m); n++; } }
    r.presetV2 = true; touch(r); n++;
  }
  return n;
}

/* =====================================================================
   Routines (étirements, renforcement des tendons…) : une liste à cocher, des jours prévus
   routines: { id: { id, nom, jours: [1..7], items: [{ nom, detail }], preset } }
   rfaits:   { "<routine>_<AAAA-MM-JJ>": { id, rid, date, coches: [i], fait } }
   ===================================================================== */
const RT_PRESETS = {
  etirements: { nom: "Étirements du soir", jours: [1, 2, 3, 4, 5, 6, 7], items: [
    ["Pecs et épaules avant", "avant-bras contre un encadrement de porte, tourne le buste · 2×30 s par côté"],
    ["Arrière d'épaule", "bras tendu croisé devant la poitrine · 2×30 s par côté"],
    ["Fléchisseurs de hanche", "fente, genou au sol, bassin vers l'avant · 2×30 s par côté"],
    ["Ischios", "assis, jambe tendue, dos droit · 2×30 s par côté"],
    ["Fessiers", "sur le dos, cheville sur le genou opposé · 2×30 s par côté"],
    ["Mollets", "contre un mur, jambe arrière tendue · 2×30 s par côté"],
    ["Dos", "posture de l'enfant, bras loin devant · 2×30 s"],
    ["Poignets", "bras tendu, main tirée vers le bas puis vers le haut · 2×30 s"]] },
  tendons: { nom: "Tendons maison", jours: [3, 5, 7], items: [
    ["Extension du poignet lente", "avant-bras sur la cuisse, paume en bas, bouteille ; descente en 3-4 secondes · 3×15"],
    ["Flexion du poignet", "même position, paume vers le haut · 2×15"],
    ["Rotation de l'avant-bras", "bouteille tenue par un bout, comme un marteau · 2×12 par côté"],
    ["Chaise contre le mur", "genoux à 90°, 1 min de repos entre les tenues · 4×45 s"],
    ["Descente lente d'une marche", "descends le talon en 3 secondes, genou aligné · 3×8 par jambe"],
    ["Mollets lents sur une marche", "monte à deux pieds, redescends sur un seul · 3×12 par jambe"],
    ["Relevés de pointes", "dos au mur, talons à 30 cm · 2×20"],
    ["Équilibre sur un pied", "yeux fermés si trop facile · 2×30 s par jambe"],
    ["Rotation externe à l'élastique", "si tu as un élastique, coude collé au corps · 2×15"]] },
};
const routines = () => Object.values(D.routines || {}).filter(r => !r.suppr).sort((a, b) => (a.cree || 0) - (b.cree || 0) || a.nom.localeCompare(b.nom, "fr"));
const rKey = (rid, date) => rid + "_" + date;
const rFait = (rid, date) => { const f = D.rfaits[rKey(rid, date)]; return f && !f.suppr ? f : null; };
const rDone = (rid, date) => !!(rFait(rid, date) || {}).fait;
const rPrevu = (r, iso) => (r.jours || []).includes(wd(iso));
const rJoursTxt = r => (r.jours || []).length === 7 ? "tous les jours" : (r.jours || []).length ? r.jours.slice().sort().map(j => JOURS_C[j - 1]).join(" · ") : "quand tu veux";
/* Durée d'une tenue (« 2×30 s », « 4×45 s ») pour le minuteur */
const rSec = t => { t = String(t || ""); let m = t.match(/[×x]\s*(\d+)\s*s\b/i); if (m) return +m[1]; m = t.match(/[×x]\s*(\d+)\s*min\b/i); return m ? +m[1] * 60 : 0; };
function rWeek(r) {
  const mon = dateOf(weekKey(today())), out = [];
  for (let k = 0; k < 7; k++) { const d = new Date(mon); d.setDate(mon.getDate() + k); const iso = isoOf(d); out.push({ iso, j: k + 1, prevu: rPrevu(r, iso), fait: rDone(r.id, iso) }); }
  return out;
}
function rSetFait(rid, date, val, coches) {
  const f = Object.assign({ id: rKey(rid, date), rid, date, coches: [] }, rFait(rid, date) || {});
  if (coches) f.coches = coches; f.fait = val; delete f.suppr;
  D.rfaits[f.id] = touch(f);
}
function addRoutinePreset(k) {
  const p = RT_PRESETS[k]; if (!p) return;
  const id = uid("r"); D.routines[id] = touch({ id, nom: p.nom, jours: p.jours.slice(), preset: k, cree: now(), items: p.items.map(([nom, detail]) => ({ nom, detail })) });
  commit(); toast(`« ${p.nom} » ajoutée`, "accent");
}
function rWeekStrip(r, small) {
  return `<div class="rt-week${small ? " small" : ""}">${rWeek(r).map(d => `<button class="rt-day${d.fait ? " fait" : ""}${d.prevu ? " prevu" : ""}${d.iso === today() ? " auj" : ""}" data-act="rt-day" data-id="${r.id}" data-d="${d.iso}" title="${esc(fmtDate(d.iso, true))}${d.fait ? " · faite" : d.prevu ? " · prévue" : ""}"${d.iso > today() ? " disabled" : ""}><small>${JOURS_C[d.j - 1][0]}</small><i>${d.fait ? ico("check") : ""}</i></button>`).join("")}</div>`;
}
function vRoutines() {
  const rs = routines(), have = new Set(rs.map(r => r.preset)), t = today();
  const card = r => { const w = rWeek(r), prev = w.filter(d => d.prevu).length, faits = w.filter(d => d.fait).length, doneT = rDone(r.id, t);
    return `<div class="card rt-card"><div class="card-head"><div><h2>${esc(r.nom)}</h2><span class="muted small">${esc(rJoursTxt(r))} · ${r.items.length} exercice${r.items.length > 1 ? "s" : ""}</span></div><button class="icon-btn" data-act="rt-edit" data-id="${r.id}" title="Modifier">${ico("edit")}</button></div>
      <div class="rt-mid">${rWeekStrip(r)}<div class="rt-count"><b>${faits}${prev ? ` / ${prev}` : ""}</b><span class="muted small">cette semaine</span></div></div>
      <div class="btn-row">${doneT ? `<span class="tag accent">${ico("check")} faite aujourd'hui</span><a class="btn small ghost" href="#routine/${r.id}">Revoir</a>` : `<a class="btn primary" href="#routine/${r.id}">${ico("play")} ${rPrevu(r, t) ? "Faire maintenant" : "Faire quand même"}</a>`}</div></div>`; };
  const presets = Object.entries(RT_PRESETS).filter(([k]) => !have.has(k));
  return `<div class="page-head"><div><h1>Routines</h1><p class="sub">Étirements, renforcement des tendons… coche-les quand tu les fais</p></div>
    <div class="head-actions"><button class="btn primary" data-act="rt-new">${ico("plus")} Routine</button></div></div>
  ${rs.length ? `<div class="rt-grid">${rs.map(card).join("")}</div>` : `<div class="card empty"><b>Aucune routine pour l'instant</b>Ajoute une routine proposée ci-dessous, ou crée la tienne.</div>`}
  ${presets.length ? `<div class="rt-grid">${presets.map(([k, p]) => `<div class="preset"><b>${esc(p.nom)}</b><span class="muted small">${esc(rJoursTxt(p))} · ${p.items.length} exercices : ${esc(p.items.map(x => x[0]).join(", "))}</span><button class="btn small primary" data-act="rt-preset" data-k="${k}">${ico("plus")} Ajouter</button></div>`).join("")}</div>` : ""}
  <p class="muted small">Touche un jour de la semaine pour le marquer fait (ou l'enlever) si tu as oublié de cocher.</p>`;
}
function vRoutine(id) {
  const r = D.routines[id];
  if (!r || r.suppr) return `<div class="card empty"><b>Routine introuvable</b><a href="#routines">Retour aux routines</a></div>`;
  const t = today(), f = rFait(id, t), co = new Set((f && f.coches) || []), done = !!(f && f.fait);
  const html = `<div class="sess-head"><a class="icon-btn" href="#routines" aria-label="Retour">${ico("left")}</a><h1 class="grow" style="margin:0">${esc(r.nom)}</h1><button class="icon-btn" data-act="rt-edit" data-id="${r.id}" title="Modifier">${ico("edit")}</button></div>
  <p class="muted" style="margin:-4px 0 14px">${esc(fmtDate(t, true).replace(/^./, c => c.toUpperCase()))} · <b id="rt-prog">${co.size} / ${r.items.length}</b> fait${co.size > 1 ? "s" : ""}</p>
  <div class="card flush rt-items">${r.items.map((it, i) => { const sec = rSec(it.detail);
    return `<div class="rt-item${co.has(i) ? " on" : ""}"><button class="rt-check" data-act="rt-tick" data-id="${r.id}" data-i="${i}" aria-label="Cocher">${ico("check")}</button>
      <div class="grow" data-act="rt-tick" data-id="${r.id}" data-i="${i}"><b>${esc(it.nom)}</b>${it.detail ? `<small>${esc(it.detail)}</small>` : ""}</div>
      ${sec ? `<button class="btn small rt-timer" data-act="rt-timer" data-i="${i}" data-s="${sec}" id="rt-t-${i}">${ico("clock")} ${dur(sec)}</button>` : ""}</div>`; }).join("")}</div>
  <div class="btn-row" style="margin-top:14px">${done ? `<span class="tag accent">${ico("check")} Routine faite aujourd'hui</span><button class="btn ghost" data-act="rt-done" data-id="${r.id}">Annuler</button>` : `<button class="btn primary big" data-act="rt-done" data-id="${r.id}">${ico("check")} Terminer la routine</button>`}</div>
  <div class="card" style="margin-top:16px"><div class="card-head"><h2>Cette semaine</h2><span class="muted small">${esc(rJoursTxt(r))}</span></div>${rWeekStrip(r)}</div>`;
  return html;
}
function routineModal(r) {
  r = r ? JSON.parse(JSON.stringify(r)) : { id: null, nom: "", jours: [], items: [] };
  modal(r.id ? "Modifier la routine" : "Nouvelle routine", `<label class="field">Nom<input id="rt-nom" value="${esc(r.nom)}" placeholder="ex. Étirements du soir" autofocus></label>
    <h3 class="form-sec">Jours prévus</h3><div class="rt-jours">${[1, 2, 3, 4, 5, 6, 7].map(j => `<label class="chip-check"><input type="checkbox" data-rj="${j}" ${(r.jours || []).includes(j) ? "checked" : ""}><span>${JOURS_C[j - 1]}</span></label>`).join("")}</div>
    <h3 class="form-sec">Exercices <span class="muted small">un par ligne : Nom — détail (ex. Ischios — 2×30 s par côté ; « ×30 s » ajoute un minuteur)</span></h3>
    <textarea id="rt-items" rows="10" style="width:100%">${esc(r.items.map(it => it.nom + (it.detail ? " — " + it.detail : "")).join("\n"))}</textarea>`,
    `${r.id ? `<button class="btn ghost danger" id="rt-del" style="margin-right:auto">Supprimer</button>` : ""}<button class="btn ghost" data-act="close-modal">Annuler</button><button class="btn primary" id="rt-ok">Enregistrer</button>`);
  $("#rt-ok").onclick = () => {
    r.nom = $("#rt-nom").value.trim(); if (!r.nom) { toast("Donne un nom à la routine"); return; }
    r.jours = $$("#modal [data-rj]").filter(x => x.checked).map(x => +x.dataset.rj);
    r.items = $("#rt-items").value.split("\n").map(l => l.trim()).filter(Boolean).map(l => { const m = l.match(/^(.*?)\s+[—–-]\s+(.*)$/) || l.match(/^(.*?)\s*\|\s*(.*)$/); return m ? { nom: m[1].trim(), detail: m[2].trim() } : { nom: l, detail: "" }; });
    if (!r.items.length) { toast("Ajoute au moins un exercice"); return; }
    if (!r.id) { r.id = uid("r"); r.cree = now(); }
    D.routines[r.id] = touch(r); closeModal(); commit(); toast("Routine enregistrée");
  };
  if (r.id) $("#rt-del").onclick = () => { closeModal(); confirmBox("Supprimer la routine ?", `« ${esc(r.nom)} » et son suivi seront supprimés.`, "Supprimer", () => { D.routines[r.id] = touch({ id: r.id, suppr: true }); commit(); if (route()[0] === "routine") location.hash = "#routines"; }, true); };
}
/* Carte de l'accueil */
function routinesCard() {
  const rs = routines(); if (!rs.length) return "";
  const t = today(), list = rs.filter(r => rPrevu(r, t) || rDone(r.id, t)), autres = rs.length - list.length;
  return `<div class="card s4"><div class="card-title"><h2>Routines du jour</h2><a class="more" href="#routines">Voir tout ${ico("arrow")}</a></div>
    ${list.length ? `<div class="acts">${list.map(r => { const d = rDone(r.id, t), f = rFait(r.id, t), c = f && f.coches ? f.coches.length : 0;
      return `<a class="act" href="#routine/${r.id}"><span class="${d ? "ok" : "todo"}">${ico(d ? "check" : "clock")}</span><span class="grow"><b>${esc(r.nom)}</b><small>${d ? "faite" : c ? `${c} / ${r.items.length} cochés` : `${r.items.length} exercices`}</small></span>${d ? "" : `<span class="go-ic">${ico("arrow")}</span>`}</a>`; }).join("")}</div>`
    : `<p class="empty-mini">Rien de prévu aujourd'hui${autres ? ` · ${autres} routine${autres > 1 ? "s" : ""} les autres jours` : ""}.</p>`}</div>`;
}
let rtTimer = null;
function rtStartTimer(el) {
  unlockAudio(); clearInterval(rtTimer);
  $$(".rt-timer.run").forEach(b => { b.classList.remove("run"); b.innerHTML = `${ico("clock")} ${dur(+b.dataset.s)}`; });
  if (UI.rtRun === el.id) { UI.rtRun = null; return; }
  UI.rtRun = el.id; const end = now() + +el.dataset.s * 1000; el.classList.add("run");
  const tick = () => { const b = document.getElementById(UI.rtRun); if (!b) { clearInterval(rtTimer); UI.rtRun = null; return; }
    const left = Math.max(0, Math.ceil((end - now()) / 1000)); b.innerHTML = `${ico("clock")} ${left} s`;
    if (!left) { clearInterval(rtTimer); UI.rtRun = null; beep(); b.classList.remove("run"); b.innerHTML = `${ico("check")} ${dur(+b.dataset.s)}`; } };
  tick(); rtTimer = setInterval(tick, 250);
}

/* =====================================================================
   Démarrage
   ===================================================================== */
(async function boot() {
  Store.onStatus(renderStatus);
  Store.onChange(data => {
    // Une modif arrive de l'autre appareil : on fusionne avec l'état courant
    D = DM.merge(D, data); IDX = null; applyTheme();
    const typing = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !$("#modal");
    if (!typing && !$("#modal")) render();
  });
  try { D = DM.normalize(await Store.init()); } catch (e) { console.error(e); toast("Impossible de lire les données : " + e.message); }
  let fixed = 0;
  for (const se of Object.values(D.seances)) if (!se.suppr && !se.enCours && se.source !== "import" && se.exos && !se.exos.length && now() - (se.maj || 0) > 6 * 3600e3) { D.seances[se.id] = touch({ id: se.id, suppr: true }); fixed++; }
  UI.lastSid = route()[0] === "s" ? route()[1] : null;
  for (const se of Object.values(D.seances)) { if (se.suppr || !se.exos) continue; let ch = false;
    for (const e of se.exos) { const kms = ((e.note || "").match(/\bkms?\b/gi) || []).length;
      if (kms && kms === e.series.length && e.series.every(x => x.r != null && x.kg == null && !x.s && x.d == null)) {
        e.series = e.series.map(x => ({ d: x.r })); e.note = e.note.replace(/\s*(·\s*)?\bkms?\b/gi, "").replace(/^\s*·\s*/, "").trim(); ch = true;
        const ex = D.exercices[e.exoId]; if (ex && ex.type !== "distance") { ex.type = "distance"; touch(ex); } } }
    if (ch) { touch(se); fixed++; } }
  // Séances importées : on retire les exercices sans aucune série (« Traction = » ou « Traction = - »)
  for (const se of Object.values(D.seances)) if (!se.suppr && !se.enCours && se.source === "import" && se.exos && se.exos.some(e => !e.series.length)) { se.exos = se.exos.filter(e => e.series.length); touch(se); fixed++; }
  for (const e of exoList()) { if (e.groupeManuel) continue; const g = guessGroupe(e.nom); if (g !== e.groupe) { e.groupe = g; touch(e); fixed++; } }
  fixed += migrateModeles();
  if (fixed) commit(false);
  applyTheme(); render(); renderStatus(); $("#main").dataset.ok = "1";
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
})();

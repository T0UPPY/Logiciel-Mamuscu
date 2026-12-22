"use strict";
/* ============================================================================
   Import des notes iPhone (Bloc-notes) → séances.

   Format reconnu (souple) :
     01/12/2026                      ← date (aussi 1/12, 01.12.26, « lundi 1 décembre »)
     DC Haltères = 10x24kg 10x28kg   ← exercice = séries
     Gainage = 2min 2min 1min30      ← séries en temps
     Abdo crunch = 30 30 30          ← répétitions seules (poids du corps)
     4x10x24kg                       ← 4 séries de 10 × 24 kg
   Une ligne vide termine une séance. Le texte entre parenthèses devient une note.
   ========================================================================== */
(function (root) {
  const MOIS = { janv: 1, jan: 1, fev: 2, fevr: 2, mars: 3, mar: 3, avr: 4, avril: 4, mai: 5, juin: 6, juil: 7, aout: 8, sept: 9, sep: 9, oct: 10, nov: 11, dec: 12 };
  const JOUR = "(?:lun|mar|mer|jeu|ven|sam|dim)[a-z]*\\.?\\s+";

  const strip = s => String(s).replace(/œ/g, "oe").replace(/Œ/g, "Oe").replace(/æ/g, "ae").replace(/Æ/g, "Ae").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  /* Clé de rapprochement d'un nom d'exercice : sans accents, parenthèses, ni marques
     de genre/pluriel (« Tirage horizontale » = « Tirage horizontal »). */
  function exoKey(name) {
    return strip(String(name).replace(/\([^)]*\)/g, " ")).toLowerCase()
      .replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean)
      .map(w => w.length > 4 ? w.replace(/(es|e|s)$/, "") : w).join(" ");
  }
  /* « Extension mollet (vrai rep) » → { nom: "Extension mollet", note: "vrai rep" } */
  function splitName(raw) {
    const notes = []; const nom = String(raw).replace(/\(([^)]*)\)/g, (_, n) => { if (n.trim()) notes.push(n.trim()); return " "; }).replace(/\s+/g, " ").trim();
    return { nom, note: notes.join(" · ") };
  }

  /* ---------- Dates ---------- */
  function parseDateLine(line) {
    const l = strip(line).toLowerCase().trim();
    let m = new RegExp("^(?:" + JOUR + ")?(\\d{1,2})\\s*[\\/.\\-]\\s*(\\d{1,2})(?:\\s*[\\/.\\-]\\s*(\\d{2,4}))?(?![\\d])\\s*[:\\-–]?\\s*(.*)$").exec(l);
    if (m && +m[1] >= 1 && +m[1] <= 31 && +m[2] >= 1 && +m[2] <= 12 && !/[=x×]\s*\d/.test(m[4] || ""))
      return { j: +m[1], m: +m[2], a: m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : null, titre: titleFrom(line, m[4]) };
    m = new RegExp("^(?:" + JOUR + ")?(\\d{1,2})(?:er)?\\s+([a-z]+)\\.?(?:\\s+(\\d{4}))?\\s*[:\\-–]?\\s*(.*)$").exec(l);
    if (m) {
      const k = Object.keys(MOIS).find(k => m[2].startsWith(k));
      if (k && +m[1] >= 1 && +m[1] <= 31 && !/=/.test(m[4] || "")) return { j: +m[1], m: MOIS[k], a: m[3] ? +m[3] : null, titre: titleFrom(line, m[4]) };
    }
    return null;
  }
  // Retrouve le titre avec sa casse d'origine (fin de ligne de même longueur)
  function titleFrom(line, tail) { tail = (tail || "").trim(); if (!tail) return ""; const t = String(line).trim(); return t.slice(t.length - tail.length).trim(); }

  /* ---------- Séries ---------- */
  const NUM = "(\\d+(?:\\.\\d+)?)";
  const RULES = [
    // 4x10x24kg → 4 séries de 10 répétitions à 24 kg
    { re: new RegExp("^(\\d{1,2})\\s*x\\s*(\\d+)\\s*x\\s*" + NUM + "\\s*(?:kgs?)?"), f: m => Array.from({ length: Math.min(+m[1], 20) }, () => ({ r: +m[2], kg: +m[3] })) },
    // 3x1min, 4x30s → séries de temps
    { re: /^(\d{1,2})\s*x\s*(\d+)\s*(min|mn|'|s|sec|secs|")(?![a-z])/, f: m => Array.from({ length: Math.min(+m[1], 20) }, () => ({ s: /^(min|mn|')$/.test(m[3]) ? +m[2] * 60 : +m[2] })) },
    // Distances : 3x1km, 5km, 5,2 km, 800m
    { re: new RegExp("^(\\d{1,2})\\s*x\\s*" + NUM + "\\s*(?:km|kms)(?![a-z])"), f: m => Array.from({ length: Math.min(+m[1], 20) }, () => ({ d: +m[2] })) },
    { re: new RegExp("^" + NUM + "\\s*(?:km|kms|kilometres?)(?![a-z])"), f: m => [{ d: +m[1] }] },
    { re: /^(\d{3,})\s*(?:m|metres?)(?![a-z])/, f: m => [{ d: +m[1] / 1000 }] },
    // 24kg x 10
    { re: new RegExp("^" + NUM + "\\s*kgs?\\s*x\\s*(\\d+)"), f: m => [{ r: +m[2], kg: +m[1] }] },
    // 10x24kg (ou 10x24)
    { re: new RegExp("^(\\d+)\\s*x\\s*" + NUM + "\\s*(?:kgs?)?(?![\\d])"), f: m => [{ r: +m[1], kg: +m[2] }] },
    // 1min30, 2min, 2 min 15s, 1'30, 1h
    { re: /^(\d+)\s*(?:h)\s*(\d+)?/, f: m => [{ s: +m[1] * 3600 + (+m[2] || 0) * 60 }], test: s => /^\d+\s*h(?![a-z])/.test(s) },
    { re: /^(\d+)\s*(?:min|mn|m(?![a-z])|')(?:(\d{1,2})(?:s|sec|secs|")?(?!\d)|\s*(\d{1,2})\s*(?:s|sec|secs|secondes|")(?![a-z]))?/, f: m => [{ s: +m[1] * 60 + (+(m[2] || m[3]) || 0) }] },
    { re: /^(\d+)\s*(?:s|sec|secs|secondes|")(?![a-z])/, f: m => [{ s: +m[1] }] },
    // 24kg seul
    { re: new RegExp("^" + NUM + "\\s*kgs?"), f: m => [{ kg: +m[1] }] },
    // 30 (répétitions seules)
    { re: /^(\d+)(?![\d.])/, f: m => [{ r: +m[1] }] },
  ];
  function parseSets(text) {
    // Les précisions entre parenthèses « (avec élastique) », « (MAX) », « (lent) » deviennent des notes
    const notes = [];
    text = String(text).replace(/\(([^)]*)\)/g, (_, n) => { n = n.trim(); if (n && !notes.some(x => x.toLowerCase() === n.toLowerCase())) notes.push(n); return " "; });
    let s = strip(String(text)).toLowerCase().replace(/(\d),(\d)/g, "$1.$2").replace(/[×*]/g, "x").trim();
    const series = [], reste = [];
    while (s.length) {
      const sep = /^(?:[\s,;/|+\-–]+|en(?=\s|\d))/.exec(s); if (sep) { s = s.slice(sep[0].length); continue; }
      let done = false;
      for (const rule of RULES) {
        if (rule.test && !rule.test(s)) continue;
        const m = rule.re.exec(s);
        if (m && m[0].trim()) { series.push(...rule.f(m)); s = s.slice(m[0].length); done = true; break; }
      }
      if (!done) { const w = /^\S+/.exec(s)[0]; reste.push(w); s = s.slice(w.length); }
    }
    const merged = [];
    for (const x of series) {
      const p = merged[merged.length - 1], dOnly = o => o && o.d != null && o.s == null && o.r == null && o.kg == null, sOnly = o => o && o.s != null && o.d == null && o.r == null && o.kg == null;
      if ((dOnly(p) && sOnly(x)) || (sOnly(p) && dOnly(x))) Object.assign(p, x); else merged.push(x);
    }
    return { series: merged, reste: reste.join(" "), notes };
  }
  // Une ligne faite uniquement de séries (pas de nom) ?
  function isSetsOnly(line) { const p = parseSets(line); return p.series.length > 0 && !p.reste; }

  /* ---------- Texte complet ---------- */
  function parseNotes(text) {
    const lines = String(text).replace(/\r/g, "").split("\n");
    const sessions = []; let cur = null; const avert = [];
    const POIDS = /^(\d{2,3}(?:[.,]\d+)?)\s*kgs?$/i;
    const close = () => { if (cur && (cur.exos.length || cur.titre || cur.poids != null)) sessions.push(cur); cur = null; };
    const open = () => (cur = cur || { date: null, titre: "", exos: [], ligne: 0 });

    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i].replace(/ /g, " ").trim();
      if (!raw) { if (cur && cur.exos.length) close(); continue; }
      const d = parseDateLine(raw);
      if (d) { close(); open(); cur.d = d; cur.titre = d.titre; cur.ligne = i + 1;
        const pw = POIDS.exec(cur.titre || ""); if (pw) { cur.poids = +pw[1].replace(",", "."); cur.titre = ""; }
        continue; }
      open(); if (!cur.ligne) cur.ligne = i + 1;

      const sepIdx = raw.indexOf("=") >= 0 ? raw.indexOf("=") : (/^[^\d:]*[a-zà-ÿ][^\d:]*:/i.test(raw) ? raw.indexOf(":") : -1);
      if (sepIdx >= 0) {
        const { nom, note } = splitName(raw.slice(0, sepIdx));
        const p = parseSets(raw.slice(sepIdx + 1));
        // « Traction = » ou « Traction = - » : exercice pas fait → ignoré
        if (!p.series.length) { if (p.reste.replace(/[-–—_.x?/\s]/g, "")) avert.push({ ligne: i + 1, texte: raw, msg: "Aucune série reconnue : exercice ignoré" }); continue; }
        cur.exos.push({ nom: nom || "Exercice sans nom", note: [note, ...p.notes, p.reste].filter(Boolean).join(" · "), series: p.series, ligne: i + 1 });
        if (p.reste) avert.push({ ligne: i + 1, texte: raw, msg: `Texte non compris gardé en note : « ${p.reste} »` });
        continue;
      }
      // « 67,4kg » seul en début de séance : ton poids du jour
      const pw = POIDS.exec(raw); if (pw && !cur.exos.length && cur.poids == null) { cur.poids = +pw[1].replace(",", "."); continue; }
      if (isSetsOnly(raw)) {   // séries sans nom d'exercice (anciennes notes)
        const prev = cur.exos[cur.exos.length - 1];
        if (prev && prev.attente) { prev.series = parseSets(raw).series; delete prev.attente; }
        else { cur.exos.push({ nom: "Exercice sans nom", note: "", series: parseSets(raw).series, ligne: i + 1, sansNom: true }); avert.push({ ligne: i + 1, texte: raw, msg: "Séries sans nom d'exercice" }); }
        continue;
      }
      // Ligne de texte : nom d'exercice si la ligne suivante est une liste de séries, sinon titre / note
      const next = (lines.slice(i + 1).find(l => l.trim()) || "").trim();
      const { nom, note } = splitName(raw);
      if (next && isSetsOnly(next) && !parseDateLine(next)) { cur.exos.push({ nom, note, series: [], ligne: i + 1, attente: true }); continue; }
      // Format « exercice 10x24kg 10x28kg » sans « = »
      const m = /^([^\d]*[a-zà-ÿ][^\d]*?)\s+(\d.*)$/i.exec(raw);
      if (m) { const p = parseSets(m[2]); if (p.series.length && !p.reste) { const sn = splitName(m[1]); cur.exos.push({ nom: sn.nom, note: sn.note, series: p.series, ligne: i + 1 }); continue; } }
      if (!cur.exos.length && !cur.titre) cur.titre = raw;
      else { const prev = cur.exos[cur.exos.length - 1]; if (prev) prev.note = [prev.note, raw].filter(Boolean).join(" · "); else cur.titre += " · " + raw; }
    }
    close();
    for (const s of sessions) { s.exos = s.exos.filter(e => e.series.length); for (const e of s.exos) delete e.attente; }
    for (let k = sessions.length - 1; k >= 0; k--) if (!sessions[k].exos.length && !sessions[k].titre && sessions[k].poids == null) sessions.splice(k, 1);

    /* Années manquantes : on reprend celle de la date connue la plus proche */
    const known = sessions.map((s, i) => s.d && s.d.a ? i : -1).filter(i => i >= 0);
    const thisYear = new Date().getFullYear();
    const years = sessions.map(s => s.d && s.d.a);
    sessions.forEach((s, i) => {
      if (!s.d) return;
      let a = s.d.a;
      if (!a) { const near = known.reduce((b, k) => b === -1 || Math.abs(k - i) < Math.abs(b - i) ? k : b, -1); a = near >= 0 ? years[near] : thisYear; s.anneeDevinee = true; }
      s.date = `${a}-${String(s.d.m).padStart(2, "0")}-${String(s.d.j).padStart(2, "0")}`;
    });
    sessions.forEach(s => { delete s.d; if (!s.date) avert.push({ ligne: s.ligne, texte: "", msg: "Séance sans date" }); });
    return { sessions, avertissements: avert };
  }

  const api = { parseNotes, parseSets, parseDateLine, exoKey, splitName };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.SportParse = api;
})(typeof self !== "undefined" ? self : this);

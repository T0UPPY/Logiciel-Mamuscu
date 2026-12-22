"use strict";
/* ============================================================================
   Ma Muscu — Nutrition : journal du jour, objectifs, recettes (avec photo), aliments.
   Utilise les outils de app.js (D, commit, modal, esc, ico, toast…).
   ========================================================================== */
const REPAS = [["pdj", "Petit-déjeuner"], ["dej", "Déjeuner"], ["col", "Collation"], ["din", "Dîner"]];
const MACROS = [["p", "Protéines"], ["g", "Glucides"], ["l", "Lipides"]];
const REC_CATS = ["Petit-déjeuner", "Repas", "Collation", "Dessert", "Shaker", "Autre"];
const ICO_FOOD = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7c-1-3-4-4-6-3s-3 4-2 8 4 9 6 9c1 0 1.4-.5 2-.5s1 .5 2 .5c2 0 5-5 6-9s0-7-2-8-5 0-6 3z"/><path d="M12 7c0-2 1-4 3-5"/></svg>';
const ICO_CHEF = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14a4 4 0 1 1 1.5-7.7A4.5 4.5 0 0 1 16.5 6 4 4 0 1 1 18 14v6H6z"/><path d="M6 17h12"/></svg>';

/* Recherche tolérante : sans accents, « oeuf » = « œuf », tous les mots tapés doivent apparaître */
const nnorm = x => String(x || "").replace(/œ/gi, "oe").replace(/æ/gi, "ae").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const nmatch = (name, q) => { const w = nnorm(q).split(" ").filter(Boolean); if (!w.length) return true; const n = " " + nnorm(name) + " "; return w.every(x => n.includes(x.length > 3 ? x.replace(/s$/, "") : x)); };

/* ---------------- Aliments ---------------- */
function allFoods() {
  const out = new Map();
  for (const f of SportFoods.FOODS) out.set(f.id, f);
  for (const f of Object.values(D.aliments)) {
    if (f.suppr) { if (out.has(f.id) && !out.get(f.id).base) out.delete(f.id); continue; }
    const base = out.get(f.id);
    out.set(f.id, Object.assign({}, base || {}, f, { base: !!(base && base.base), modifie: !!(base && base.base) }));
  }
  return [...out.values()].sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}
let FOODS_CACHE = null, FOODS_KEY = null;
function foodById(id) {
  const k = Object.keys(D.aliments).length + ":" + Object.values(D.aliments).reduce((t, f) => Math.max(t, f.maj || 0), 0);
  if (k !== FOODS_KEY) { FOODS_CACHE = new Map(allFoods().map(f => [f.id, f])); FOODS_KEY = k; }
  return FOODS_CACHE.get(id) || null;
}
const per100 = f => ({ kcal: (f.kcal || 0) / 100, p: (f.p || 0) / 100, g: (f.g || 0) / 100, l: (f.l || 0) / 100 });
const scale = (m, k) => ({ kcal: m.kcal * k, p: m.p * k, g: m.g * k, l: m.l * k });
const addM = (a, b) => ({ kcal: a.kcal + b.kcal, p: a.p + b.p, g: a.g + b.g, l: a.l + b.l });
const ZERO = { kcal: 0, p: 0, g: 0, l: 0 };
const gr = v => v == null || !isFinite(v) ? "–" : (v < 10 ? num(v, 1) : num(v, 0));
const kc = v => num(Math.round(v || 0), 0);

/* ---------------- Recettes ---------------- */
function recipeTotals(r) {
  let total = ZERO;
  if (r.ingr && r.ingr.length) for (const i of r.ingr) { const f = foodById(i.ref); if (f) total = addM(total, scale(per100(f), +i.q || 0)); }
  else if (r.manuel) total = scale({ kcal: +r.manuel.kcal || 0, p: +r.manuel.p || 0, g: +r.manuel.g || 0, l: +r.manuel.l || 0 }, Math.max(1, +r.portions || 1));
  const n = Math.max(1, +r.portions || 1);
  return { total, portion: scale(total, 1 / n), poids: (r.ingr || []).reduce((t, i) => t + (+i.q || 0), 0) };
}
const recipes = () => Object.values(D.recettes).filter(r => !r.suppr).sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

/* ---------------- Journal ---------------- */
function dayOf(date) { const j = D.journal[date]; return j && !j.suppr ? j : { id: date, repas: {} }; }
const itemM = it => scale(it.per, +it.q || 0);
function dayTotals(date) { const j = dayOf(date); let t = ZERO; for (const [k] of REPAS) for (const it of (j.repas[k] || [])) t = addM(t, itemM(it)); return t; }
function mealTotals(date, k) { return (dayOf(date).repas[k] || []).reduce((t, it) => addM(t, itemM(it)), ZERO); }
function saveDay(date, fn) {
  const j = JSON.parse(JSON.stringify(dayOf(date)));
  for (const [k] of REPAS) j.repas[k] = j.repas[k] || [];
  fn(j); D.journal[date] = touch(j); commit();
}
const goals = () => { const n = D.reglages.nutri; return n && n.kcal ? n : null; };
/* Unité de base d'un aliment : g, ou ml pour les liquides (1 ml compté comme 1 g) */
const fu = f => f && f.ml ? "ml" : "g";
function qtyTxt(it) { const bu = it.type === "r" ? "g" : fu(foodById(it.ref)); if (it.u === "g" || it.u === "ml") return `${num(it.q, 0)} ${it.u === "g" ? bu : "ml"}`; if (it.type !== "r") return `${num(it.q, 2)} ${it.u}${it.ug ? ` · ${num(it.q * it.ug, 0)} ${bu}` : ""}`; return qtyTxtOld(it); }
function qtyTxtOld(it) { if (it.type === "r") return `${num(it.q, 2)} portion${it.q > 1 ? "s" : ""}`; if (it.u === "g") return `${num(it.q, 0)} g`; return `${num(it.q, 2)} ${it.u}${it.ug ? ` · ${num(it.q * it.ug, 0)} g` : ""}`; }
function recentRefs() {
  const out = new Map(), days = Object.values(D.journal).filter(j => !j.suppr).sort((a, b) => b.id.localeCompare(a.id)).slice(0, 21);
  for (const j of days) for (const [k] of REPAS) for (const it of (j.repas[k] || [])) { const key = it.type + ":" + it.ref; if (!out.has(key)) out.set(key, it); }
  return [...out.values()];
}

/* ---------------- Composants ---------------- */
function macroBars(t, g) {
  return MACROS.map(([k, l]) => { const target = g ? +g[k] || 0 : 0, pct = target ? Math.min(1, t[k] / target) : 0, over = target && t[k] > target * 1.1;
    return `<div class="mbar"><div class="mbar-top"><span>${l}</span><b>${gr(t[k])}${target ? ` <small>/ ${gr(target)} g</small>` : " g"}</b></div><div class="track"><div class="fill m-${k}${over ? " over" : ""}" style="width:${target ? pct * 100 : 0}%"></div></div></div>`; }).join("");
}
function macroChips(m) { return `<span class="mchips"><span class="mc m-p">P ${gr(m.p)}</span><span class="mc m-g">G ${gr(m.g)}</span><span class="mc m-l">L ${gr(m.l)}</span></span>`; }
function nutriSummary(date, compact) {
  const t = dayTotals(date), g = goals(), pct = g ? Math.min(1, t.kcal / g.kcal) : 0, rest = g ? g.kcal - t.kcal : null;
  return `<div class="nsum${compact ? " compact" : ""}">${ring(pct, compact ? 120 : 150, compact ? 11 : 13, `<b>${kc(t.kcal)}</b><span>${g ? `/ ${kc(g.kcal)} kcal` : "kcal"}</span>`)}
    <div class="nsum-r">${g ? `<div class="nrest ${rest < 0 ? "bad" : ""}">${rest >= 0 ? `Encore <b>${kc(rest)} kcal</b> à manger` : `<b>${kc(-rest)} kcal</b> au-dessus de l'objectif`}</div>` : `<div class="nrest">Pas encore d'objectifs <button class="link-btn" data-act="n-goals">Les définir</button></div>`}
      ${macroBars(t, g)}</div></div>`;
}

/* =====================================================================
   Page Nutrition
   ===================================================================== */
function vNutrition(arg) {
  const tab = UI.nTab = ["journal", "recettes", "aliments"].includes(arg) ? arg : "journal";
  const head = `<div class="page-head"><div><h1>Nutrition</h1><p class="sub">Ce que tu manges, tes objectifs, tes recettes et tes aliments</p></div>
    <div class="head-actions"><div class="seg pill">${[["journal", "Journal"], ["recettes", "Recettes"], ["aliments", "Aliments"]].map(([k, l]) => `<button data-act="go" data-href="#nutrition/${k}" class="${tab === k ? "on" : ""}">${l}</button>`).join("")}</div>
    <button class="btn" data-act="n-goals">${ico("target")} Objectifs</button></div></div>`;
  if (tab === "recettes") return head + vRecettes();
  if (tab === "aliments") return head + vAliments();
  return vJournal(head);
}

function vJournal(head) {
  const date = UI.nDate || today(), t = today(), g = goals();
  const d = dateOf(date), y = new Date(d); y.setDate(y.getDate() - 1); const yIso = isoOf(y);
  const empty = REPAS.every(([k]) => !(dayOf(date).repas[k] || []).length), yHas = REPAS.some(([k]) => (dayOf(yIso).repas[k] || []).length);
  let html = head + `<div class="nday"><button class="icon-btn" data-act="n-day" data-d="-1" aria-label="Jour précédent">${ico("left")}</button><h2>${date === t ? "Aujourd'hui" : esc(fmtDate(date, true).replace(/^./, c => c.toUpperCase()))}</h2><button class="icon-btn" data-act="n-day" data-d="1" aria-label="Jour suivant" ${date >= t ? "disabled" : ""}>${ico("right")}</button>
    ${date !== t ? `<button class="btn small ghost" data-act="n-day" data-d="0">Revenir à aujourd'hui</button>` : ""}<span class="grow"></span>${empty && yHas ? `<button class="btn small" data-act="n-copy-day">Copier la journée d'hier</button>` : ""}</div>
  <div class="njour"><div class="card nj-sum">${nutriSummary(date)}</div>
    <div class="card nj-hist"><div class="card-title"><h2>Ces 14 derniers jours</h2><div class="seg pill">${[["kcal", "Calories"], ["p", "Protéines"]].map(([k, l]) => `<button data-act="n-hist" data-k="${k}" class="${(UI.nHist || "kcal") === k ? "on" : ""}">${l}</button>`).join("")}</div></div><div id="ch-nutri"></div></div>
  <div class="meals">${REPAS.map(([k, l]) => { const items = dayOf(date).repas[k] || [], mt = mealTotals(date, k), yItems = dayOf(yIso).repas[k] || [];
    return `<div class="card meal"><div class="card-title"><div><h2>${l}</h2><span class="muted small">${items.length ? `${kc(mt.kcal)} kcal · P ${gr(mt.p)} · G ${gr(mt.g)} · L ${gr(mt.l)}` : "rien pour l'instant"}</span></div>
      <div class="head-actions">${!items.length && yItems.length ? `<button class="btn small ghost" data-act="n-copy-meal" data-m="${k}" title="${esc(yItems.map(i => i.nom).join(", "))}">Comme hier</button>` : ""}<button class="btn small primary" data-act="n-add" data-m="${k}">${ico("plus")} Ajouter</button></div></div>
      ${items.map(it => { const m = itemM(it); return `<div class="nitem" data-act="n-edit-item" data-m="${k}" data-id="${it.id}"><span class="nic ${it.type === "r" ? "rec" : ""}">${it.type === "r" ? ICO_CHEF : ICO_FOOD}</span><span class="grow"><b>${esc(it.nom)}</b><small>${esc(qtyTxt(it))}</small></span>${macroChips(m)}<span class="nkcal">${kc(m.kcal)}<small>kcal</small></span><button class="icon-btn danger" data-act="n-del-item" data-m="${k}" data-id="${it.id}" aria-label="Retirer">${ico("x")}</button></div>`; }).join("")}
    </div>`; }).join("")}</div></div>`;
  return { html, after: main => {
    const k = UI.nHist || "kcal", target = g ? +g[k] || 0 : 0, bars = [];
    for (let i = 13; i >= 0; i--) { const dd = new Date(dateOf(t)); dd.setDate(dd.getDate() - i); const iso = isoOf(dd), v = dayTotals(iso)[k];
      bars.push({ y: Math.round(v), label: i % 2 === 0 ? `${dd.getDate()}/${dd.getMonth() + 1}` : "", dim: iso === t, tip: `<b>${k === "kcal" ? kc(v) + " kcal" : gr(v) + " g de protéines"}</b><br>${esc(fmtDate(iso, true))}${target ? `<br>objectif ${k === "kcal" ? kc(target) + " kcal" : gr(target) + " g"}` : ""}` }); }
    Charts.bars($("#ch-nutri", main), { height: chartH(170, .2, 300), bars, goal: target || undefined, goalLabel: "objectif" });
  } };
}

/* ---------- Ajouter au journal : choisir un aliment ou une recette, puis la quantité ---------- */
function pickFood(opts) {
  // opts: { title, onPick(kind, ref) , recipes: bool }
  const recent = opts.recipes ? recentRefs() : [];
  const draw = q => {
    const match = n => nmatch(n, q);
    let rows = "";
    if (!q && recent.length) rows += `<div class="pick-sec">Récents</div>` + recent.slice(0, 8).map(it => it.type === "r" ? (D.recettes[it.ref] && !D.recettes[it.ref].suppr ? recRow(D.recettes[it.ref]) : "") : (foodById(it.ref) ? foodRow(foodById(it.ref)) : "")).join("");
    if (opts.recipes) { const rs = recipes().filter(r => match(r.nom)); if (rs.length) rows += `<div class="pick-sec">Mes recettes</div>` + rs.slice(0, 20).map(recRow).join(""); }
    const fs = allFoods().filter(f => match(f.nom)); if (fs.length) rows += `<div class="pick-sec">Aliments</div>` + fs.slice(0, 60).map(foodRow).join("");
    rows += `<button data-act="n-new-food-from-pick" data-q="${esc(q)}"><span>${ico("plus")} <b>Créer l'aliment${q ? ` « ${esc(q)} »` : ""}</b></span><small>tes propres valeurs</small></button>`;
    return rows;
  };
  const recRow = r => { const pp = recipeTotals(r).portion; return `<button data-act="n-pick" data-kind="r" data-ref="${r.id}"><span>${ICO_CHEF} ${esc(r.nom)}</span><small>${kc(pp.kcal)} kcal / portion</small></button>`; };
  const foodRow = f => `<button data-act="n-pick" data-kind="a" data-ref="${f.id}"><span>${esc(f.nom)}</span><small>${kc(f.kcal)} kcal / 100 ${fu(f)}${f.unite ? ` · 1 ${esc(f.unite)} = ${f.ug} ${fu(f)}` : ""}</small></button>`;
  const m = modal(opts.title, `<input id="pick-q" type="search" placeholder="Rechercher : œuf, banane, riz…" autofocus style="width:100%" autocomplete="off"><div class="pick-list" id="pick-list">${draw("")}</div>`, "", Object.assign({ npick: opts.onPick }, opts.modalOpts || {}));
  const q = m.querySelector("#pick-q");
  q.addEventListener("input", () => { m.querySelector("#pick-list").innerHTML = draw(q.value); });
  q.addEventListener("keydown", e => { if (e.key === "Enter") { const b = m.querySelector("#pick-list button[data-act=n-pick]"); if (b) b.click(); } });
}
function qtyModal(meal, kind, ref, edit) {
  const date = UI.nDate || today();
  const isR = kind === "r", src = isR ? D.recettes[ref] : foodById(ref);
  if (!src) { toast("Introuvable"); return; }
  const units = isR ? [["portion", "portion(s)", 1]] : [...(src.unite ? [[src.unite, src.unite + (src.ug ? ` (${src.ug} ${fu(src)})` : ""), src.ug]] : []), fu(src) === "ml" ? ["ml", "millilitres", 1] : ["g", "grammes", 1]];
  const u0 = edit ? edit.u : (isR ? "portion" : (src.unite ? src.unite : fu(src))), q0 = edit ? edit.q : (isR ? 1 : src.unite ? 1 : 100);
  const perOf = u => isR ? recipeTotals(src).portion : (u === "g" || u === "ml" ? per100(src) : scale(per100(src), units.find(x => x[0] === u)[2]));
  modal(isR ? src.nom : src.nom, `<div class="qty-row"><input id="q-q" inputmode="decimal" value="${String(q0).replace(".", ",")}" autocomplete="off" aria-label="Quantité">
      <select id="q-u" ${units.length < 2 ? "disabled" : ""}>${units.map(([v, l]) => `<option value="${esc(v)}" ${v === u0 ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
    ${!edit ? `<label class="field" style="margin-top:12px">Repas<select id="q-meal">${REPAS.map(([k, l]) => `<option value="${k}" ${k === meal ? "selected" : ""}>${l}</option>`).join("")}</select></label>` : ""}
    <div class="qty-prev" id="q-prev"></div>`,
    `${edit ? `<button class="btn ghost danger" data-act="n-del-item" data-m="${meal}" data-id="${edit.id}" style="margin-right:auto">Retirer</button>` : ""}<button class="btn ghost" data-act="close-modal">Annuler</button><button class="btn primary" id="q-ok">${edit ? "Enregistrer" : "Ajouter"}</button>`);
  const upd = () => { const q = toNum($("#q-q").value) || 0, u = $("#q-u").value, m = scale(perOf(u), q);
    $("#q-prev").innerHTML = `<b>${kc(m.kcal)} kcal</b>${macroChips(m)}`; };
  $("#q-q").addEventListener("input", upd); $("#q-u").addEventListener("change", upd); upd();
  setTimeout(() => { const i = $("#q-q"); if (i) { i.focus(); i.select(); } }, 30);
  const ok = () => {
    const q = toNum($("#q-q").value); if (!q || q <= 0) { toast("Entre une quantité"); return; }
    const u = $("#q-u").value, target = edit ? meal : ($("#q-meal") ? $("#q-meal").value : meal);
    const it = { id: edit ? edit.id : uid("n"), type: kind, ref, nom: src.nom, q, u, ug: !isR && u !== "g" && u !== "ml" ? (units.find(x => x[0] === u) || [])[2] : undefined, per: perOf(u) };
    closeModal();
    saveDay(date, j => { const arr = j.repas[target]; const i = arr.findIndex(x => x.id === it.id); if (i >= 0) arr[i] = it; else arr.push(it); });
    if (!edit) toast(`${src.nom} ajouté${isR ? "e" : ""}`);
  };
  $("#q-ok").onclick = ok; $("#q-q").addEventListener("keydown", e => { if (e.key === "Enter") ok(); });
}

/* ---------- Objectifs (avec calcul pour prise de masse / sèche) ---------- */
function goalsModal() {
  const g = D.reglages.nutri || {}, r = D.reglages;
  const ms = Object.values(D.mesures).filter(m => !m.suppr && m.date).sort((a, b) => b.date.localeCompare(a.date));
  const poids = (ms.find(m => m.poids != null) || {}).poids, taille = (ms.find(m => m.taille != null) || {}).taille;
  const f = (k, l, u) => `<label class="field">${l}<input data-ng="${k}" inputmode="decimal" autocomplete="off" value="${g[k] != null ? String(g[k]).replace(".", ",") : ""}" placeholder="${u}"></label>`;
  modal("Objectifs nutrition", `<div class="fields">${f("kcal", "Calories", "kcal")}${f("p", "Protéines", "g")}${f("g", "Glucides", "g")}${f("l", "Lipides", "g")}</div>
    <p class="calc-line" id="ng-check"></p>
    <h3 class="form-sec">Calculer pour moi</h3>
    <div class="fields">
      <label class="field">But<select id="nc-but"><option value="300" ${(r.nutriBut ?? "300") == "300" ? "selected" : ""}>Prise de masse propre (+300 kcal)</option><option value="500" ${r.nutriBut == "500" ? "selected" : ""}>Prise de masse rapide (+500 kcal)</option><option value="0" ${r.nutriBut == "0" ? "selected" : ""}>Maintien</option><option value="-400" ${r.nutriBut == "-400" ? "selected" : ""}>Sèche (−400 kcal)</option></select></label>
      <label class="field">Activité<select id="nc-act"><option value="1.375" ${r.nutriAct == "1.375" ? "selected" : ""}>2-3 séances / sem.</option><option value="1.55" ${(r.nutriAct ?? "1.55") == "1.55" ? "selected" : ""}>4-5 séances / sem.</option><option value="1.725" ${r.nutriAct == "1.725" ? "selected" : ""}>6-7 séances / sem. ou métier physique</option></select></label>
      <label class="field">Poids (kg)<input id="nc-poids" inputmode="decimal" value="${poids != null ? String(poids).replace(".", ",") : ""}"></label>
      <label class="field">Taille (cm)<input id="nc-taille" inputmode="numeric" value="${taille ?? ""}"></label>
      <label class="field">Âge<input id="nc-age" inputmode="numeric" value="${r.age ?? ""}" placeholder="ans"></label></div>
    <div class="btn-row"><button class="btn" id="nc-go">${ico("target")} Calculer et remplir</button></div>
    <p class="muted small" style="margin-top:10px">Méthode : métabolisme de base (formule de Mifflin-St Jeor, ${D.reglages.genre === "F" ? "femme" : "homme"}) × activité, + ou − selon le but. Protéines ${"2"} g/kg, lipides 1 g/kg, le reste en glucides. C'est un point de départ : ajuste selon l'évolution de ton poids sur 2-3 semaines.</p>`,
    `<button class="btn ghost" data-act="close-modal">Annuler</button><button class="btn primary" id="ng-ok">Enregistrer</button>`);
  const chk = () => { const v = k => toNum($(`[data-ng="${k}"]`).value) || 0, calc = v("p") * 4 + v("g") * 4 + v("l") * 9;
    $("#ng-check").innerHTML = v("kcal") && calc ? `Tes macros font <b>${kc(calc)} kcal</b>${Math.abs(calc - v("kcal")) > 80 ? ` — l'objectif calories est à ${kc(v("kcal"))} kcal` : " — cohérent avec l'objectif"}.` : "1 g de protéines ou de glucides = 4 kcal, 1 g de lipides = 9 kcal."; };
  $$("[data-ng]").forEach(i => i.addEventListener("input", chk)); chk();
  $("#nc-go").onclick = () => {
    const w = toNum($("#nc-poids").value), h = toNum($("#nc-taille").value), a = toNum($("#nc-age").value), act = +$("#nc-act").value, but = +$("#nc-but").value;
    if (!w || !h || !a) { toast("Remplis poids, taille et âge"); return; }
    const bmr = 10 * w + 6.25 * h - 5 * a + (D.reglages.genre === "F" ? -161 : 5);
    const kcal = Math.round((bmr * act + but) / 10) * 10, p = Math.round(w * (but < 0 ? 2.2 : 2)), l = Math.round(w * 1), g = Math.max(0, Math.round((kcal - p * 4 - l * 9) / 4));
    for (const [k, v] of [["kcal", kcal], ["p", p], ["g", g], ["l", l]]) $(`[data-ng="${k}"]`).value = v;
    chk(); toast(`Maintenance ≈ ${kc(bmr * act)} kcal`);
  };
  $("#ng-ok").onclick = () => {
    const v = k => toNum($(`[data-ng="${k}"]`).value);
    D.reglages.nutri = { kcal: v("kcal"), p: v("p"), g: v("g"), l: v("l") };
    const a = toNum($("#nc-age").value); if (a) D.reglages.age = a;
    D.reglages.nutriBut = $("#nc-but").value; D.reglages.nutriAct = $("#nc-act").value;
    touch(D.reglages); closeModal(); commit(); toast("Objectifs enregistrés", "accent");
  };
}

/* =====================================================================
   Recettes
   ===================================================================== */
function vRecettes() {
  const q = UI.nRecQ || "", cat = UI.nRecCat || "";
  const list = recipes().filter(r => nmatch(r.nom, q) && (!cat || r.cat === cat));
  const cats = REC_CATS.filter(c => recipes().some(r => r.cat === c));
  return `<div class="ntools"><input type="search" id="rec-q" value="${esc(UI.nRecQ || "")}" placeholder="Rechercher une recette…">${cats.length > 1 ? `<div class="seg pill">${["", ...cats].map(c => `<button data-act="n-rec-cat" data-c="${esc(c)}" class="${cat === c ? "on" : ""}">${c || "Toutes"}</button>`).join("")}</div>` : ""}
    <span class="grow"></span><button class="btn primary" data-act="n-rec-new">${ico("plus")} Nouvelle recette</button></div>
  ${list.length ? `<div class="rec-grid">${list.map(r => { const pp = recipeTotals(r).portion;
    return `<div class="rec-card" data-act="n-rec-open" data-id="${r.id}" tabindex="0"><div class="rec-img${r.img ? "" : " none"}" ${r.img ? `style="background-image:url('${r.img}')"` : ""}>${r.img ? "" : ICO_CHEF}${r.cat ? `<span class="tag">${esc(r.cat)}</span>` : ""}</div>
      <div class="rec-body"><b>${esc(r.nom)}</b><div class="rec-kcal"><span>${kc(pp.kcal)}</span> kcal / portion${r.temps ? ` · ${r.temps} min` : ""}</div>${macroChips(pp)}</div></div>`; }).join("")}</div>`
  : `<div class="card empty"><b>${q || cat ? "Aucune recette trouvée" : "Pas encore de recette"}</b>${q || cat ? "" : "Ajoute tes repas habituels avec une photo, les ingrédients et les étapes : les apports sont calculés tout seuls."}</div>`}`;
}
function recView(id) {
  const r = D.recettes[id]; if (!r) return;
  const t = recipeTotals(r), pp = t.portion;
  const m = modal(r.nom, `${r.img ? `<div class="rec-hero" style="background-image:url('${r.img}')"></div>` : ""}
    <div class="rec-macros"><div><b>${kc(pp.kcal)}</b><span>kcal</span></div>${MACROS.map(([k, l]) => `<div><b>${gr(pp[k])} g</b><span>${l}</span></div>`).join("")}</div>
    <p class="muted small" style="text-align:center;margin:6px 0 0">par portion · ${r.portions || 1} portion${(r.portions || 1) > 1 ? "s" : ""}${r.temps ? ` · ${r.temps} min` : ""}${r.cat ? ` · ${esc(r.cat)}` : ""}</p>
    ${r.ingr && r.ingr.length ? `<h3 class="form-sec">Ingrédients</h3><ul class="ingr-list">${r.ingr.map(i => { const f = foodById(i.ref); return `<li><span>${esc(f ? f.nom : "Aliment supprimé")}</span><b>${num(i.q, 0)} ${fu(f)}${f && f.unite && f.ug && !/^(portion|assiette)$/.test(f.unite) ? ` <small>(${num(i.q / f.ug, 1)} ${esc(f.unite)})</small>` : ""}</b></li>`; }).join("")}</ul>` : ""}
    ${r.etapes ? `<h3 class="form-sec">Préparation</h3><ol class="steps">${r.etapes.split(/\n+/).map(s => s.replace(/^\s*\d+[.)-]\s*/, "").trim()).filter(Boolean).map(s => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}`,
    `<button class="btn ghost danger" data-act="n-rec-del" data-id="${id}" style="margin-right:auto">${ico("trash")}</button><button class="btn" data-act="n-rec-edit" data-id="${id}">${ico("edit")} Modifier</button><button class="btn primary" data-act="n-rec-add" data-id="${id}">${ico("plus")} Ajouter au journal</button>`);
  m.querySelector(".modal").classList.add("wide");
}
function recEditor(draft) {
  const r = UI.recDraft = draft || { id: null, nom: "", cat: "Repas", portions: 1, temps: "", ingr: [], etapes: "", img: null, manuel: null };
  const t = recipeTotals(r), pp = t.portion;
  const m = modal(r.id ? "Modifier la recette" : "Nouvelle recette", `
    <div class="rec-edit-top"><label class="rec-photo${r.img ? "" : " none"}" ${r.img ? `style="background-image:url('${r.img}')"` : ""}><input type="file" accept="image/*" id="re-img" hidden>${r.img ? "" : `${ICO_CHEF}<span>Ajouter une photo</span>`}</label>
      <div class="grow"><label class="field">Nom<input id="re-nom" value="${esc(r.nom)}" placeholder="ex. Omelette protéinée" autofocus></label>
        <div class="fields" style="margin-top:10px;grid-template-columns:repeat(3,minmax(0,1fr))"><label class="field">Catégorie<select id="re-cat">${REC_CATS.map(c => `<option ${c === r.cat ? "selected" : ""}>${c}</option>`).join("")}</select></label>
          <label class="field">Portions<input id="re-por" inputmode="numeric" value="${r.portions || 1}"></label><label class="field">Temps (min)<input id="re-tps" inputmode="numeric" value="${r.temps || ""}"></label></div>
        ${r.img ? `<button class="link-btn small" data-act="n-rec-noimg" style="margin-top:8px">Retirer la photo</button>` : ""}</div></div>
    <h3 class="form-sec">Ingrédients <span class="muted small">quantités en grammes, pour toute la recette</span></h3>
    <ul class="tpl-exos">${(r.ingr || []).map((i, k) => { const f = foodById(i.ref); return `<li><span class="grow">${esc(f ? f.nom : "Aliment supprimé")}</span><input data-ri="${k}" inputmode="decimal" value="${String(i.q).replace(".", ",")}" aria-label="Quantité" style="width:80px"><span class="faint">${fu(f)}</span><button class="icon-btn danger" data-act="n-rec-rm" data-k="${k}" aria-label="Retirer">${ico("x")}</button></li>`; }).join("")}</ul>
    <button class="btn block" data-act="n-rec-ingr" style="margin-top:8px">${ico("plus")} Ajouter un ingrédient</button>
    ${!(r.ingr || []).length ? `<p class="muted small" style="margin:12px 0 6px">Ou saisis directement les apports <b>par portion</b> :</p><div class="fields">${["kcal", "p", "g", "l"].map(k => `<label class="field">${{ kcal: "Calories", p: "Protéines (g)", g: "Glucides (g)", l: "Lipides (g)" }[k]}<input data-rm="${k}" inputmode="decimal" value="${r.manuel && r.manuel[k] != null ? String(r.manuel[k]).replace(".", ",") : ""}"></label>`).join("")}</div>` : ""}
    <p class="calc-line" id="re-tot">Par portion : <b>${kc(pp.kcal)} kcal</b> ${macroChips(pp)}</p>
    <h3 class="form-sec">Préparation <span class="muted small">une étape par ligne</span></h3>
    <textarea id="re-etapes" rows="6" placeholder="Battre les œufs avec le sel&#10;Cuire 3 min à feu moyen&#10;…">${esc(r.etapes || "")}</textarea>`,
    `${r.id ? `<button class="btn ghost danger" data-act="n-rec-del" data-id="${r.id}" style="margin-right:auto">${ico("trash")}</button>` : ""}<button class="btn ghost" data-act="close-modal">Annuler</button><button class="btn primary" data-act="n-rec-save">Enregistrer</button>`);
  m.querySelector(".modal").classList.add("wide");
  const live = () => { readRec(); const p2 = recipeTotals(UI.recDraft).portion; $("#re-tot").innerHTML = `Par portion : <b>${kc(p2.kcal)} kcal</b> ${macroChips(p2)}`; };
  $$("#modal [data-ri], #modal [data-rm], #re-por").forEach(i => i.addEventListener("input", live));
  $("#re-img").addEventListener("change", async e => { const f = e.target.files[0]; if (!f) return; try { readRec(); UI.recDraft.img = await shrinkImage(f); recEditor(UI.recDraft); } catch { toast("Image illisible"); } });
}
function readRec() {
  const r = UI.recDraft, v = s => { const el = $(s); return el ? el.value : null; };
  if (!$("#re-nom")) return r;
  r.nom = v("#re-nom").trim(); r.cat = v("#re-cat"); r.portions = Math.max(1, Math.round(toNum(v("#re-por")) || 1)); r.temps = toNum(v("#re-tps")) || ""; r.etapes = v("#re-etapes");
  $$("#modal [data-ri]").forEach(i => { r.ingr[+i.dataset.ri].q = toNum(i.value) || 0; });
  if ($("#modal [data-rm]")) { r.manuel = {}; $$("#modal [data-rm]").forEach(i => { r.manuel[i.dataset.rm] = toNum(i.value); }); if (Object.values(r.manuel).every(x => x == null)) r.manuel = null; }
  return r;
}
/* Photo : réduite (800 px max, JPEG) pour rester légère dans le fichier synchronisé */
function shrinkImage(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const k = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.78)); };
    img.onerror = e => { URL.revokeObjectURL(url); rej(e); };
    img.src = url;
  });
}

/* =====================================================================
   Aliments
   ===================================================================== */
function vAliments() {
  const q = UI.nFoodQ || "", cat = UI.nFoodCat || "";
  const list = allFoods().filter(f => nmatch(f.nom, q) && (!cat || f.cat === cat));
  const cats = [...new Set(allFoods().map(f => f.cat).filter(Boolean))];
  return `<div class="ntools"><input type="search" id="food-q" value="${esc(UI.nFoodQ || "")}" placeholder="Rechercher un aliment…"><select id="food-cat" aria-label="Catégorie"><option value="">Toutes les catégories</option>${cats.map(c => `<option ${c === cat ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
    <span class="grow"></span><button class="btn primary" data-act="n-food-new">${ico("plus")} Nouvel aliment</button></div>
  <div class="card flush"><div class="table-wrap"><table class="data"><thead><tr><th>Aliment</th><th class="hide-m">Catégorie</th><th class="num">kcal</th><th class="num">Protéines</th><th class="num">Glucides</th><th class="num">Lipides</th><th class="hide-m">Portion</th></tr></thead><tbody>
    ${list.map(f => `<tr class="click" data-act="n-food-edit" data-id="${f.id}"><td><b>${esc(f.nom)}</b>${f.modifie ? ' <span class="tag">modifié</span>' : !f.base ? ' <span class="tag accent">perso</span>' : ""}</td><td class="hide-m muted">${esc(f.cat || "")}</td><td class="num">${kc(f.kcal)}${f.ml ? ' <small class="muted">/100 ml</small>' : ""}</td><td class="num">${gr(f.p)} g</td><td class="num">${gr(f.g)} g</td><td class="num">${gr(f.l)} g</td><td class="hide-m muted">${f.unite ? `1 ${esc(f.unite)} = ${f.ug} ${fu(f)}` : ""}</td></tr>`).join("") || `<tr><td colspan="7" class="empty">Aucun aliment trouvé.</td></tr>`}
  </tbody></table></div></div><p class="muted small">Valeurs pour 100 g (100 ml pour les liquides). Ce sont des moyennes (ordre de grandeur de la table Ciqual) : clique sur un aliment pour corriger avec l'étiquette de ton produit.</p>`;
}
function foodEditor(f, after) {
  f = f || { nom: "", cat: "Autre", kcal: "", p: "", g: "", l: "", unite: "", ug: "", ml: false };
  const cats = [...new Set([...SportFoods.CATS, ...allFoods().map(x => x.cat).filter(Boolean), "Autre"])];
  const n = (k, l, u) => `<label class="field">${l}<input data-nf="${k}" inputmode="decimal" autocomplete="off" value="${f[k] != null && f[k] !== "" ? String(f[k]).replace(".", ",") : ""}" placeholder="${u}"></label>`;
  modal(f.id ? f.nom : "Nouvel aliment", `<div class="fields" style="grid-template-columns:minmax(0,2fr) minmax(0,1.4fr) minmax(0,.8fr)"><label class="field">Nom<input data-nf="nom" value="${esc(f.nom)}" autofocus></label><label class="field">Catégorie<select data-nf="cat">${cats.map(c => `<option ${c === f.cat ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
      <label class="field">Unité<select data-nf="ml"><option value="g" ${f.ml ? "" : "selected"}>g</option><option value="ml" ${f.ml ? "selected" : ""}>ml</option></select></label></div>
    <h3 class="form-sec">Pour 100 <span class="nf-u">${fu(f)}</span> <span class="muted small">recopie l'étiquette</span></h3><div class="fields">${n("kcal", "Calories", "kcal")}${n("p", "Protéines", "g")}${n("g", "Glucides", "g")}${n("l", "Lipides", "g")}</div>
    <h3 class="form-sec">Portion habituelle <span class="muted small">facultatif</span></h3><div class="fields"><label class="field">Nom de la portion<input data-nf="unite" value="${esc(f.unite || "")}" placeholder="ex. œuf, tranche, pot"></label>${n("ug", `${f.ml ? "Volume" : "Poids"} d'une portion`, fu(f))}</div>`,
    `${f.modifie ? `<button class="btn ghost" data-act="n-food-reset" data-id="${f.id}" style="margin-right:auto">Rétablir les valeurs d'origine</button>` : f.id && !f.base ? `<button class="btn ghost danger" data-act="n-food-del" data-id="${f.id}" style="margin-right:auto">${ico("trash")}</button>` : ""}<button class="btn ghost" data-act="close-modal">Annuler</button><button class="btn primary" id="nf-ok">Enregistrer</button>`);
  $('[data-nf="ml"]').addEventListener("change", e => { const u = e.target.value; $$(".nf-u").forEach(x => x.textContent = u); const ug = $('[data-nf="ug"]'); ug.placeholder = u; ug.closest("label").firstChild.textContent = (u === "ml" ? "Volume" : "Poids") + " d'une portion"; });
  $("#nf-ok").onclick = () => {
    const v = k => $(`[data-nf="${k}"]`).value, nom = v("nom").trim();
    if (!nom) { toast("Donne un nom"); return; }
    const o = { id: f.id || uid("a_"), nom, cat: v("cat"), kcal: toNum(v("kcal")) || 0, p: toNum(v("p")) || 0, g: toNum(v("g")) || 0, l: toNum(v("l")) || 0, unite: v("unite").trim(), ug: toNum(v("ug")) || null, ml: v("ml") === "ml" };
    if (!o.kcal) o.kcal = Math.round(o.p * 4 + o.g * 4 + o.l * 9);
    D.aliments[o.id] = touch(o); FOODS_KEY = null; closeModal(); commit(); toast("Aliment enregistré");
    if (after) after(o.id);
  };
}

/* =====================================================================
   Carte « Nutrition du jour » pour l'accueil
   ===================================================================== */
function nutriCard() {
  const t = today(), n = REPAS.reduce((a, [k]) => a + (dayOf(t).repas[k] || []).length, 0);
  return `<div class="card s12 ncard"><div class="card-title"><h2>Nutrition du jour</h2><a class="more" href="#nutrition">Ouvrir ${ico("arrow")}</a></div>
    <div class="ncard-body">${nutriSummary(t, true)}<div class="ncard-meals">${REPAS.map(([k, l]) => { const mt = mealTotals(t, k), c = (dayOf(t).repas[k] || []).length;
      return `<button class="ncm${c ? " done" : ""}" data-act="n-add-from-home" data-m="${k}"><span>${l}</span><b>${c ? kc(mt.kcal) + " kcal" : "+ ajouter"}</b></button>`; }).join("")}</div></div>
    ${!n && !goals() ? `<p class="muted small" style="margin:10px 0 0">Fixe tes objectifs (prise de masse, maintien…) et note ce que tu manges : tu verras ce qu'il te reste à manger dans la journée.</p>` : ""}</div>`;
}

/* =====================================================================
   Actions
   ===================================================================== */
window.NUTRI_ACT = {
  "n-goals": () => goalsModal(),
  "n-day": el => { const d = +el.dataset.d; if (!d) UI.nDate = today(); else { const x = dateOf(UI.nDate || today()); x.setDate(x.getDate() + d); const iso = isoOf(x); UI.nDate = iso > today() ? today() : iso; } render(); },
  "n-hist": el => { UI.nHist = el.dataset.k; render(); },
  "n-add": el => { const meal = el.dataset.m; pickFood({ title: "Ajouter — " + REPAS.find(r => r[0] === meal)[1], recipes: true, onPick: (kind, ref) => qtyModal(meal, kind, ref) }); },
  "n-add-from-home": el => { UI.nDate = today(); location.hash = "#nutrition"; setTimeout(() => NUTRI_ACT["n-add"](el), 50); },
  "n-pick": el => { const f = UI.modal && UI.modal.npick; if (!f) return; UI.modal.onClose = null; const kind = el.dataset.kind, ref = el.dataset.ref; closeModal(); f(kind, ref); },
  "n-new-food-from-pick": el => { const f = UI.modal && UI.modal.npick; if (UI.modal) UI.modal.onClose = null; closeModal(); foodEditor({ nom: el.dataset.q || "", cat: "Autre" }, id => f && f("a", id)); },
  "n-edit-item": (el, ev) => { if (ev.target.closest("[data-act=n-del-item]")) return; const meal = el.dataset.m, it = (dayOf(UI.nDate || today()).repas[meal] || []).find(x => x.id === el.dataset.id); if (it) qtyModal(meal, it.type, it.ref, it); },
  "n-del-item": el => { const meal = el.dataset.m, id = el.dataset.id; closeModal(); saveDay(UI.nDate || today(), j => { j.repas[meal] = j.repas[meal].filter(x => x.id !== id); }); },
  "n-copy-meal": el => { const meal = el.dataset.m, y = dateOf(UI.nDate || today()); y.setDate(y.getDate() - 1); const src = dayOf(isoOf(y)).repas[meal] || [];
    saveDay(UI.nDate || today(), j => { j.repas[meal].push(...src.map(it => Object.assign({}, it, { id: uid("n") }))); }); toast("Repas copié depuis hier"); },
  "n-copy-day": () => { const y = dateOf(UI.nDate || today()); y.setDate(y.getDate() - 1); const src = dayOf(isoOf(y));
    saveDay(UI.nDate || today(), j => { for (const [k] of REPAS) j.repas[k].push(...(src.repas[k] || []).map(it => Object.assign({}, it, { id: uid("n") }))); }); toast("Journée d'hier copiée"); },
  "n-rec-cat": el => { UI.nRecCat = el.dataset.c; render(); },
  "n-rec-new": () => recEditor(),
  "n-rec-open": el => recView(el.dataset.id),
  "n-rec-edit": el => recEditor(JSON.parse(JSON.stringify(D.recettes[el.dataset.id]))),
  "n-rec-add": el => { const id = el.dataset.id; closeModal(); const h = new Date().getHours(); qtyModal(h < 11 ? "pdj" : h < 15 ? "dej" : h < 18 ? "col" : "din", "r", id); },
  "n-rec-del": el => { const id = el.dataset.id, r = D.recettes[id]; closeModal(); confirmBox("Supprimer la recette ?", `« ${esc(r.nom)} » sera supprimée. Ce que tu as déjà noté dans ton journal ne change pas.`, "Supprimer", () => { D.recettes[id] = touch({ id, suppr: true }); commit(); }, true); },
  "n-rec-noimg": () => { readRec(); UI.recDraft.img = null; recEditor(UI.recDraft); },
  "n-rec-rm": el => { readRec(); UI.recDraft.ingr.splice(+el.dataset.k, 1); recEditor(UI.recDraft); },
  "n-rec-ingr": () => { readRec(); const d = UI.recDraft;
    pickFood({ title: "Ajouter un ingrédient", recipes: false, modalOpts: { onClose: () => recEditor(d) }, onPick: (kind, ref) => { const f = foodById(ref); d.ingr.push({ ref, q: f && f.ug ? f.ug : 100 }); recEditor(d); } }); },
  "n-rec-save": () => { const r = readRec(); if (!r.nom) { toast("Donne un nom à la recette"); return; }
    if (!r.ingr.length && !r.manuel) { toast("Ajoute des ingrédients ou les apports par portion"); return; }
    r.id = r.id || uid("r"); D.recettes[r.id] = touch(JSON.parse(JSON.stringify(r))); UI.recDraft = null; closeModal(); commit(); toast("Recette enregistrée", "accent"); },
  "n-food-new": () => foodEditor(),
  "n-food-edit": el => foodEditor(foodById(el.dataset.id)),
  "n-food-reset": el => { const id = el.dataset.id; D.aliments[id] = touch({ id, suppr: true }); FOODS_KEY = null; closeModal(); commit(); toast("Valeurs d'origine rétablies"); },
  "n-food-del": el => { const id = el.dataset.id; D.aliments[id] = touch({ id, suppr: true }); FOODS_KEY = null; closeModal(); commit(); },
};
window.NUTRI_AFTER = main => {
  const rq = $("#rec-q", main); if (rq) rq.addEventListener("input", () => { UI.nRecQ = rq.value; clearTimeout(rq._t); rq._t = setTimeout(() => { render(); const j = $("#rec-q"); j.focus(); j.setSelectionRange(j.value.length, j.value.length); }, 250); });
  const fq = $("#food-q", main); if (fq) fq.addEventListener("input", () => { UI.nFoodQ = fq.value; clearTimeout(fq._t); fq._t = setTimeout(() => { render(); const j = $("#food-q"); j.focus(); j.setSelectionRange(j.value.length, j.value.length); }, 250); });
  const fc = $("#food-cat", main); if (fc) fc.addEventListener("change", () => { UI.nFoodCat = fc.value; render(); });
};

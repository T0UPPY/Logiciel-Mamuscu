"use strict";
/* ============================================================================
   Modèle de données de Ma Muscu + fusion (PC ↔ iPhone via Dropbox).

   sport.json = {
     format: "ma-muscu", version: 1,
     exercices:  { id: { id, nom, groupe, type: "charge"|"reps"|"temps", reference, maj, suppr? } },
     seances:    { id: { id, date: "AAAA-MM-JJ"|null, debut, fin, titre, modeleId, enCours,
                         exos: [{ exoId, note, series: [{ r, kg, s }] }], note, source, maj, suppr? } },
     mesures:    { id: { id, date, poids, taille, mg, muscle, tourTaille, tourBras, note, maj, suppr? } },
     modeles:    { id: { id, nom, exos: [{ exoId, series, reps }], places: { dossier: { jour } }, maj, suppr? } },   // séances types
     planning:   { "AAAA-MM-JJ": { id, modeleId|null, repos, maj } },                  // jour précis
     semaine:    { maj, 1..7: modeleId|"repos"|null },                                  // semaine type (1 = lundi)
     reglages:   { maj, repos: 120, theme: "auto" },
     aliments:   { id: { id, nom, cat, kcal, p, g, l, unite, ug, maj, suppr? } }  // tes aliments (et corrections de la base)
     recettes:   { id: { id, nom, cat, img, portions, temps, ingr: [{ ref, q }], etapes, manuel, maj } }
     routines:   { id: { id, nom, jours: [1..7], items: [{ nom, detail }], maj } }      // étirements, tendons…
     rfaits:     { "<routine>_<AAAA-MM-JJ>": { id, rid, date, coches: [i], fait, maj } }
     journal:    { "AAAA-MM-JJ": { id, repas: { pdj, dej, col, din: [{ id, type, ref, nom, q, u, per }] }, maj } }
   }
   Chaque enregistrement porte « maj » (horodatage ms). La fusion garde, pour chaque id,
   la version la plus récente ; une suppression est un enregistrement { suppr: true }.
   ========================================================================== */
(function (root) {
  const COLS = ["exercices", "seances", "mesures", "modeles", "planning", "nutrition", "aliments", "recettes", "journal", "routines", "rfaits"];
  const SINGLES = ["semaine", "reglages"];

  function empty() {
    const d = { format: "ma-muscu", version: 1 };
    for (const c of COLS) d[c] = {};
    d.semaine = { maj: 0 }; d.reglages = { maj: 0, repos: 120, theme: "dark", objSemaine: 4 };
    return d;
  }
  function normalize(d) {
    const e = empty();
    if (!d || typeof d !== "object") return e;
    for (const c of COLS) e[c] = d[c] && typeof d[c] === "object" ? d[c] : {};
    for (const s of SINGLES) e[s] = Object.assign(e[s], d[s] || {});
    return e;
  }
  /* Fusion de deux versions : pour chaque enregistrement, la plus récente gagne */
  function merge(a, b) {
    a = normalize(a); b = normalize(b);
    const out = empty();
    for (const c of COLS) {
      const ids = new Set([...Object.keys(a[c]), ...Object.keys(b[c])]);
      for (const id of ids) {
        const x = a[c][id], y = b[c][id];
        out[c][id] = !x ? y : !y ? x : ((y.maj || 0) > (x.maj || 0) ? y : x);
      }
    }
    for (const s of SINGLES) out[s] = (b[s].maj || 0) > (a[s].maj || 0) ? b[s] : a[s];
    return out;
  }
  /* Signature stable du contenu (pour savoir s'il faut réécrire) */
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  const api = { empty, normalize, merge, same, COLS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.SportData = api;
})(typeof self !== "undefined" ? self : this);

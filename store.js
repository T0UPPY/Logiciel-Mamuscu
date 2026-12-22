"use strict";
/* ============================================================================
   Stockage : deux moteurs, même interface.
   - PC (Sport.exe) : le fichier sport.json dans le dossier Dropbox, via Electron.
   - Web (iPhone)   : copie locale (hors-ligne) + API Dropbox pour la synchro.
   Interface : Store.init() → data ; Store.save(data) ; Store.onChange(cb) ;
               Store.status (texte + état) ; Store.onStatus(cb).
   ========================================================================== */
(function () {
  const D = window.SportData;
  const listeners = { change: [], status: [] };
  const emit = (k, v) => listeners[k].forEach(f => { try { f(v); } catch (e) { console.error(e); } });
  const status = { etat: "wait", texte: "Chargement…" };
  const setStatus = (etat, texte) => { status.etat = etat; status.texte = texte; emit("status", status); };

  /* ======================= PC : Electron ======================= */
  function electronStore() {
    const api = window.sportAPI;
    let saving = null, pending = null;
    return {
      kind: "pc",
      async init() {
        const r = await api.init();
        this.info = r;
        setStatus("ok", "Fichier : " + r.path);
        api.onExternal(data => { emit("change", data); setStatus("ok", "Mis à jour depuis Dropbox · " + new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })); });
        return D.normalize(r.data);
      },
      save(data) {
        pending = data;
        if (saving) return;
        saving = (async () => {
          while (pending) {
            const d = pending; pending = null;
            try {
              const r = await api.save(d);
              if (r.merged) emit("change", r.data);
              setStatus("ok", "Enregistré · " + new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
            } catch (e) { setStatus("err", "Erreur d'enregistrement : " + e.message); }
          }
          saving = null;
        })();
      },
      async chooseFile() { const r = await api.chooseFile(); if (r) { this.info = r; emit("change", r.data); setStatus("ok", "Fichier : " + r.path); } return r; },
      async useFile(p) { const r = await api.useFile(p); if (r) { this.info = r; emit("change", r.data); setStatus("ok", "Fichier : " + r.path); } return r; },
      reveal() { api.reveal(); },
    };
  }

  /* ======================= Web : Dropbox ======================= */
  const LS = { data: "muscu.data", dirty: "muscu.dirty", rev: "muscu.rev", dbx: "muscu.dropbox" };
  const FILE = "/sport.json";
  const lsGet = (k, def) => { try { const v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch { return def; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn("stockage local plein ?", e); } };

  const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  async function pkce() {
    const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
    const challenge = b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
    return { verifier, challenge };
  }
  // L'en-tête Dropbox-API-Arg doit être en ASCII
  const apiArg = o => JSON.stringify(o).replace(/[\u007f-￿]/g, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));

  function webStore() {
    let data = D.normalize(lsGet(LS.data, null));
    let timer = null, syncing = null, again = false;
    const auth = () => lsGet(LS.dbx, {});
    const setAuth = a => lsSet(LS.dbx, a);
    const connected = () => !!auth().refresh;

    async function token() {
      const a = auth();
      if (a.access && a.exp > Date.now() + 60000) return a.access;
      const r = await fetch("https://api.dropboxapi.com/oauth2/token", { method: "POST", body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: a.refresh, client_id: a.key }) });
      if (!r.ok) { if (r.status === 400 || r.status === 401) throw Object.assign(new Error("Connexion Dropbox expirée, reconnecte-toi dans Réglages"), { auth: true }); throw new Error("Dropbox " + r.status); }
      const j = await r.json();
      setAuth(Object.assign(a, { access: j.access_token, exp: Date.now() + j.expires_in * 1000 }));
      return j.access_token;
    }
    async function download() {
      const r = await fetch("https://content.dropboxapi.com/2/files/download", { method: "POST", headers: { Authorization: "Bearer " + await token(), "Dropbox-API-Arg": apiArg({ path: FILE }) } });
      if (r.status === 409) return { data: null, rev: null };      // pas encore de fichier
      if (!r.ok) throw new Error("Téléchargement Dropbox : " + r.status);
      const meta = JSON.parse(r.headers.get("dropbox-api-result") || "{}");
      return { data: JSON.parse(await r.text()), rev: meta.rev };
    }
    async function upload(d, rev) {
      const r = await fetch("https://content.dropboxapi.com/2/files/upload", { method: "POST", headers: { Authorization: "Bearer " + await token(), "Content-Type": "application/octet-stream",
        "Dropbox-API-Arg": apiArg({ path: FILE, mode: rev ? { ".tag": "update", update: rev } : { ".tag": "add" }, autorename: false, mute: true }) }, body: JSON.stringify(d) });
      if (r.status === 409) return null;                              // quelqu'un a écrit entre-temps
      if (!r.ok) throw new Error("Envoi Dropbox : " + r.status);
      return (await r.json()).rev;
    }
    async function syncOnce() {
      if (!connected()) { setStatus("wait", "Non connecté à Dropbox — données gardées sur cet appareil"); return; }
      if (!navigator.onLine) { setStatus("wait", lsGet(LS.dirty, false) ? "Hors ligne — envoi dès le retour du réseau" : "Hors ligne"); return; }
      setStatus("wait", "Synchronisation…");
      for (let essai = 0; essai < 4; essai++) {
        const remote = await download();
        const merged = remote.data ? D.merge(remote.data, data) : data;
        let rev = remote.rev;
        if (!remote.data || !D.same(D.normalize(remote.data), merged)) {
          rev = await upload(merged, remote.rev);
          if (!rev) continue;                                         // conflit : on recommence
        }
        lsSet(LS.rev, rev);
        const changed = !D.same(merged, data);
        data = merged; lsSet(LS.data, data); lsSet(LS.dirty, false);
        if (changed) emit("change", data);
        setStatus("ok", "Synchronisé · " + new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
        return;
      }
      throw new Error("Trop de conflits, réessaie");
    }
    function sync() {
      if (syncing) { again = true; return syncing; }
      syncing = (async () => {
        do { again = false; try { await syncOnce(); } catch (e) { setStatus("err", e.message || "Erreur de synchro"); if (e.auth) { const a = auth(); delete a.refresh; setAuth(a); } } } while (again);
        syncing = null;
      })();
      return syncing;
    }
    addEventListener("online", () => sync());
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") sync(); });
    setInterval(() => { if (document.visibilityState === "visible") sync(); }, 5 * 60 * 1000);

    return {
      kind: "web",
      async init() { if (connected()) sync(); else setStatus("wait", "Non connecté à Dropbox — données gardées sur cet appareil"); return data; },
      save(d) {
        data = d; lsSet(LS.data, d); lsSet(LS.dirty, true);
        setStatus("wait", connected() ? "Modifications en attente…" : "Enregistré sur cet appareil (Dropbox non connecté)");
        clearTimeout(timer); timer = setTimeout(sync, 1200);
      },
      sync,
      connected,
      appKey: () => auth().key || "",
      async startAuth(key) {
        const p = await pkce();
        setAuth(Object.assign(auth(), { key: key.trim(), verifier: p.verifier }));
        return "https://www.dropbox.com/oauth2/authorize?" + new URLSearchParams({ client_id: key.trim(), response_type: "code", code_challenge: p.challenge, code_challenge_method: "S256", token_access_type: "offline" });
      },
      async finishAuth(code) {
        const a = auth();
        const r = await fetch("https://api.dropboxapi.com/oauth2/token", { method: "POST", body: new URLSearchParams({ grant_type: "authorization_code", code: code.trim(), client_id: a.key, code_verifier: a.verifier }) });
        if (!r.ok) throw new Error("Code refusé par Dropbox (" + r.status + "). Recommence depuis « Se connecter ».");
        const j = await r.json();
        setAuth({ key: a.key, refresh: j.refresh_token, access: j.access_token, exp: Date.now() + j.expires_in * 1000 });
        await sync();
      },
      disconnect() { const a = auth(); setAuth({ key: a.key }); setStatus("wait", "Non connecté à Dropbox — données gardées sur cet appareil"); },
    };
  }

  const impl = window.sportAPI ? electronStore() : webStore();
  window.Store = Object.assign(impl, {
    status,
    onChange: f => listeners.change.push(f),
    onStatus: f => listeners.status.push(f),
  });
})();

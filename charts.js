"use strict";
/* ============================================================================
   Petits graphiques SVG (une seule série, couleur d'accent, survol avec info-bulle).
   Charts.line(el, { points: [{ x: ms, y, tip }], yFmt, height })
   Charts.bars(el, { bars: [{ label, y, tip, dim }], height })
   ========================================================================== */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

  const DEFS = `<defs><linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent-ui)" stop-opacity=".32"/><stop offset="1" stop-color="var(--accent-ui)" stop-opacity="0"/></linearGradient>
    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent-ui)"/><stop offset="1" stop-color="var(--accent-ui)" stop-opacity=".55"/></linearGradient></defs>`;
  // courbe lissée (Catmull-Rom → Bézier), sans dépasser les points
  function smooth(P) {
    const f = v => v.toFixed(1);
    if (P.length < 3) return P.map((p, i) => (i ? "L" : "M") + f(p[0]) + " " + f(p[1])).join("");
    // pentes « monotones » : la courbe ne recule jamais et ne dépasse pas les points
    const m = P.map((p, i) => { const a = P[i - 1] || p, b = P[i + 1] || p; if (b[0] === a[0]) return 0;
      const s0 = i > 0 ? (p[1] - a[1]) / (p[0] - a[0] || 1) : null, s1 = i < P.length - 1 ? (b[1] - p[1]) / (b[0] - p[0] || 1) : null;
      if (s0 != null && s1 != null && s0 * s1 <= 0) return 0; return (b[1] - a[1]) / (b[0] - a[0]); });
    let d = `M${f(P[0][0])} ${f(P[0][1])}`;
    for (let i = 0; i < P.length - 1; i++) {
      const [x1, y1] = P[i], [x2, y2] = P[i + 1], dx = (x2 - x1) / 3;
      const lo = Math.min(y1, y2), hi = Math.max(y1, y2), cl = v => Math.min(hi, Math.max(lo, v));
      d += `C${f(x1 + dx)} ${f(cl(y1 + m[i] * dx))} ${f(x2 - dx)} ${f(cl(y2 - m[i + 1] * dx))} ${f(x2)} ${f(y2)}`;
    }
    return d;
  }
  function niceTicks(min, max, n) {
    if (min === max) { min -= 1; max += 1; }
    const span = max - min, step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0)));
    const step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(s => s >= step0) || 10 * mag;
    const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
    const t = []; for (let v = lo; v <= hi + step / 2; v += step) t.push(+v.toFixed(6));
    return t;
  }
  function timeTicks(x0, x1, w) {
    const days = (x1 - x0) / 864e5, maxN = Math.max(2, Math.floor(w / 80));
    const t = [], d = new Date(x0); d.setDate(1); d.setHours(0, 0, 0, 0);
    let stepM = [1, 2, 3, 6, 12].find(k => days / 30 / k <= maxN) || 12;
    if (days < 45) { // semaines
      const s = new Date(x0); s.setHours(0, 0, 0, 0);
      const step = Math.max(1, Math.ceil(days / maxN));
      for (let v = s.getTime(); v <= x1; v += step * 864e5) t.push({ v, l: new Date(v).getDate() + " " + MOIS[new Date(v).getMonth()] });
      return t;
    }
    while (d.getTime() <= x1) {
      if (d.getTime() >= x0 && d.getMonth() % stepM === 0) t.push({ v: d.getTime(), l: (d.getMonth() === 0 || stepM === 12 ? MOIS[d.getMonth()] + " " + String(d.getFullYear()).slice(2) : MOIS[d.getMonth()]) });
      d.setMonth(d.getMonth() + 1);
    }
    return t;
  }

  function frame(el, height) {
    el.classList.add("chart"); el.innerHTML = "";
    const w = Math.max(240, el.clientWidth || 600), h = height || 220;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`); svg.setAttribute("height", h);
    el.appendChild(svg);
    const tip = document.createElement("div"); tip.className = "tip"; tip.hidden = true; el.appendChild(tip);
    return { svg, tip, w, h };
  }

  function line(el, o) {
    const pts = (o.points || []).filter(p => p.y != null && isFinite(p.y)).sort((a, b) => a.x - b.x);
    if (!pts.length) { el.innerHTML = `<div class="chart-empty">${esc(o.empty || "Pas encore de données")}</div>`; return; }
    const { svg, tip, w, h } = frame(el, o.height);
    const yFmt = o.yFmt || (v => v);
    const ys = pts.map(p => p.y), ticks = niceTicks(Math.min(...ys), Math.max(...ys), 4);
    const y0 = ticks[0], y1 = ticks[ticks.length - 1];
    const L = 8 + Math.max(...ticks.map(t => String(yFmt(t)).length)) * 6.6, R = 14, T = 10, B = 26;
    let x0 = pts[0].x, x1 = pts[pts.length - 1].x; if (x0 === x1) { x0 -= 864e5 * 3; x1 += 864e5 * 3; }
    const X = v => L + (v - x0) / (x1 - x0) * (w - L - R), Y = v => T + (1 - (v - y0) / (y1 - y0 || 1)) * (h - T - B);
    let s = DEFS + `<g class="grid">${ticks.map(t => `<line x1="${L}" x2="${w - R}" y1="${Y(t)}" y2="${Y(t)}"/>`).join("")}</g>`;
    s += `<g class="axis">${ticks.map(t => `<text x="${L - 8}" y="${Y(t) + 4}" text-anchor="end">${esc(yFmt(t))}</text>`).join("")}`;
    s += (o.xLabels ? pts.map(p => ({ v: p.x, l: p.label })) : timeTicks(x0, x1, w - L - R)).map(t => `<text x="${X(t.v)}" y="${h - 6}" text-anchor="middle">${esc(t.l)}</text>`).join("") + `</g>`;
    const d = smooth(pts.map(p => [X(p.x), Y(p.y)]));
    s += `<path class="area" d="${d}L${X(pts[pts.length - 1].x)} ${h - B}L${X(pts[0].x)} ${h - B}Z"/><path class="line" d="${d}"/>`;
    if (pts.length <= 60) s += pts.map(p => `<circle class="pt" cx="${X(p.x)}" cy="${Y(p.y)}" r="4"/>`).join("");
    s += `<line class="cross" y1="${T}" y2="${h - B}" visibility="hidden"/><circle class="hl" r="5.5" visibility="hidden"/><rect x="${L}" y="0" width="${w - L - R}" height="${h}" fill="transparent"/>`;
    svg.innerHTML = s;
    const cross = svg.querySelector(".cross"), hl = svg.querySelector(".hl"), hit = svg.querySelector("rect");
    const move = ev => {
      const r = svg.getBoundingClientRect(), cx = ((ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left) * (w / r.width);
      let best = pts[0]; for (const p of pts) if (Math.abs(X(p.x) - cx) < Math.abs(X(best.x) - cx)) best = p;
      const px = X(best.x), py = Y(best.y);
      cross.setAttribute("x1", px); cross.setAttribute("x2", px); cross.setAttribute("visibility", "visible");
      hl.setAttribute("cx", px); hl.setAttribute("cy", py); hl.setAttribute("visibility", "visible");
      tip.innerHTML = best.tip || esc(yFmt(best.y)); tip.hidden = false;
      const sx = px * r.width / w; tip.style.left = Math.min(Math.max(sx, 70), r.width - 70) + "px"; tip.style.top = (py * r.height / h) + "px";
    };
    const leave = () => { cross.setAttribute("visibility", "hidden"); hl.setAttribute("visibility", "hidden"); tip.hidden = true; };
    hit.addEventListener("mousemove", move); hit.addEventListener("touchstart", move, { passive: true }); hit.addEventListener("touchmove", move, { passive: true });
    hit.addEventListener("mouseleave", leave); hit.addEventListener("touchend", () => setTimeout(leave, 1800));
    if (o.onClick) hit.addEventListener("click", ev => { move(ev); const r = svg.getBoundingClientRect(), cx = (ev.clientX - r.left) * (w / r.width); let best = pts[0]; for (const p of pts) if (Math.abs(X(p.x) - cx) < Math.abs(X(best.x) - cx)) best = p; o.onClick(best); });
  }

  function bars(el, o) {
    const bs = o.bars || [];
    if (!bs.length) { el.innerHTML = `<div class="chart-empty">Pas encore de données</div>`; return; }
    const { svg, tip, w, h } = frame(el, o.height || 160);
    const max = Math.max(1, o.goal || 0, ...bs.map(b => b.y)), ticks = niceTicks(0, max, 3).filter(t => Number.isInteger(t));
    const top = ticks[ticks.length - 1] || max;
    const L = 26, R = 6, T = 8, B = 22, bw = (w - L - R) / bs.length, gap = bs.length <= 12 ? bw * .45 : Math.min(4, bw * .25);
    const Y = v => T + (1 - v / top) * (h - T - B);
    let s = DEFS + `<g class="grid">${ticks.map(t => `<line x1="${L}" x2="${w - R}" y1="${Y(t)}" y2="${Y(t)}"/>`).join("")}</g>`;
    s += `<g class="axis">${ticks.map(t => `<text x="${L - 6}" y="${Y(t) + 4}" text-anchor="end">${t}</text>`).join("")}`;
    const every = Math.ceil(bs.length / Math.max(2, Math.floor((w - L) / 64)));
    s += bs.map((b, i) => (i % every === 0 && b.label) ? `<text x="${L + i * bw + bw / 2}" y="${h - 6}" text-anchor="middle">${esc(b.label)}</text>` : "").join("") + `</g>`;
    s += bs.map((b, i) => {
      const x = L + i * bw + gap / 2, bh = Math.max(0, h - B - Y(b.y)), r = Math.min(bs.length <= 12 ? 10 : 4, (bw - gap) / 2, bh);
      const y = h - B - bh, ww = bw - gap;
      const path = bh > 0 ? `M${x} ${h - B}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + ww - r}Q${x + ww} ${y} ${x + ww} ${y + r}V${h - B}Z` : "";
      return `<path class="bx${b.dim ? " dim" : ""}" d="${path}"/><rect data-i="${i}" x="${L + i * bw}" y="${T}" width="${bw}" height="${h - T - B}" fill="transparent"/>`;
    }).join("");
    if (o.goal) s += `<line class="goal-ln" x1="${L}" x2="${w - R}" y1="${Y(o.goal)}" y2="${Y(o.goal)}"/><text class="goal-tx" x="${w - R}" y="${Y(o.goal) - 6}" text-anchor="end">${esc(o.goalLabel || "")}</text>`;
    svg.innerHTML = s;
    svg.querySelectorAll("rect[data-i]").forEach(rc => {
      const show = () => { const b = bs[+rc.dataset.i], r = svg.getBoundingClientRect(); tip.innerHTML = b.tip || esc(b.y); tip.hidden = false;
        const sx = (+rc.getAttribute("x") + bw / 2) * r.width / w; tip.style.left = Math.min(Math.max(sx, 70), r.width - 70) + "px"; tip.style.top = (Y(b.y) * r.height / h) + "px"; };
      rc.addEventListener("mouseenter", show); rc.addEventListener("touchstart", show, { passive: true });
      rc.addEventListener("mouseleave", () => tip.hidden = true);
    });
  }

  window.Charts = { line, bars };
})();

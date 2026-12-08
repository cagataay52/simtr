/* SANDIK — SVG Türkiye haritası: katmanlar, kaydırma/yakınlaştırma, seçim, işaretler. */

function createMap(host, opts = {}) {
  const G = TR_GEO, W = G.w, H = G.h, NS = "http://www.w3.org/2000/svg";
  const id = uid("map");
  const interactive = opts.interactive !== false;
  host.classList.add("map-host");
  host.innerHTML = `
  <svg class="map-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" xmlns="${NS}">
    <defs>
      <radialGradient id="${id}sea" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#17506b"/><stop offset=".6" stop-color="#0f3a52"/><stop offset="1" stop-color="#0a2639"/></radialGradient>
      <pattern id="${id}wv" width="38" height="18" patternUnits="userSpaceOnUse"><path d="M0,9 C6,5 13,5 19,9 S32,13 38,9" stroke="#ffffff" stroke-opacity=".045" fill="none" stroke-width="1"/></pattern>
      <linearGradient id="${id}lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f8fb3"/><stop offset="1" stop-color="#23688a"/></linearGradient>
      <linearGradient id="${id}shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
      <clipPath id="${id}land"><path d="${G.outline}"/></clipPath>
      <radialGradient id="${id}glow"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd166" stop-opacity=".55"/><stop offset="1" stop-color="#ffb703" stop-opacity="0"/></radialGradient>
    </defs>
    <rect x="-2000" y="-2000" width="${W + 4000}" height="${H + 4000}" fill="url(#${id}sea)"/>
    <rect x="-2000" y="-2000" width="${W + 4000}" height="${H + 4000}" fill="url(#${id}wv)"/>
    <g class="vp">
      <g class="nb">${G.neighbors.map((n) => `<path d="${n.d}"/>`).join("")}</g>
      <path class="slab3" d="${G.outline}" transform="translate(1.2 6.5)"/>
      <path class="slab2" d="${G.outline}" transform="translate(.6 3.4)"/>
      <path class="coast" d="${G.outline}"/>
      <g class="pvs">${G.provinces.map((p) => `<path class="pv" data-id="${p.id}" d="${p.d}"/>`).join("")}</g>
      <rect class="shine" x="0" y="0" width="${W}" height="${H}" fill="url(#${id}shine)" clip-path="url(#${id}land)" pointer-events="none"/>
      <g class="lakes" pointer-events="none">${G.lakes.map((l) => `<path d="${l.d}" fill="url(#${id}lake)"/>`).join("")}</g>
      <g class="rails" pointer-events="none"></g>
      <g class="snow" pointer-events="none"></g>
      <rect class="night" x="-2000" y="-2000" width="${W + 4000}" height="${H + 4000}" pointer-events="none"/>
      <g class="lights" pointer-events="none"></g>
      <path class="sel" d="" pointer-events="none"/>
      <g class="mk" pointer-events="none"></g>
      <g class="lbl" pointer-events="none"></g>
      <g class="fx" pointer-events="none"></g>
    </g>
  </svg>`;
  const svg = host.querySelector("svg"), vp = svg.querySelector(".vp"), selEl = svg.querySelector(".sel");
  const lblG = svg.querySelector(".lbl"), mkG = svg.querySelector(".mk"), fxG = svg.querySelector(".fx");
  const snowG = svg.querySelector(".snow"), lightG = svg.querySelector(".lights"), railG = svg.querySelector(".rails");
  const pathById = {};
  svg.querySelectorAll(".pv").forEach((el) => (pathById[el.dataset.id] = el));
  const geoById = {};
  G.provinces.forEach((p) => (geoById[p.id] = p));

  let view = { k: 1, x: 0, y: 0 }, selected = null, labelMode = opts.labels || "auto";
  const listeners = { select: [], hover: [] };

  function apply() {
    vp.setAttribute("transform", `translate(${view.x.toFixed(2)} ${view.y.toFixed(2)}) scale(${view.k.toFixed(4)})`);
    svg.style.setProperty("--k", view.k);
    drawLabels();
    if (lastMarkers.length) setMarkers(lastMarkers);
    selEl.setAttribute("stroke-width", (2.4 / view.k).toFixed(2));
  }
  function clampView() {
    const k = view.k;
    view.x = clamp(view.x, W - W * k - W * 0.15 * k, W * 0.15);
    view.y = clamp(view.y, H - H * k - H * 0.2 * k, H * 0.2);
  }
  function toSvg(cx, cy) {
    const m = svg.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const p = svg.createSVGPoint(); p.x = cx; p.y = cy;
    const r = p.matrixTransform(m.inverse());
    return { x: r.x, y: r.y };
  }
  function zoomAt(px, py, factor) {
    const nk = clamp(view.k * factor, 1, 7);
    const f = nk / view.k;
    view.x = px - (px - view.x) * f;
    view.y = py - (py - view.y) * f;
    view.k = nk;
    clampView();
    apply();
  }
  let anim = null;
  function animateTo(target, ms = 450) {
    cancelAnimationFrame(anim);
    const from = { ...view }, t0 = performance.now();
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { view = target; clampView(); apply(); return; }
    const step = (t) => {
      const u = clamp((t - t0) / ms, 0, 1), e = 1 - Math.pow(1 - u, 3);
      view = { k: lerp(from.k, target.k, e), x: lerp(from.x, target.x, e), y: lerp(from.y, target.y, e) };
      apply();
      if (u < 1) anim = requestAnimationFrame(step); else { clampView(); apply(); }
    };
    anim = requestAnimationFrame(step);
  }
  function focus(pid, k = 3) {
    const p = geoById[pid]; if (!p) return;
    const nk = Math.max(view.k, Math.min(k, 2.2 + 3000 / (p.a + 400)));
    animateTo({ k: nk, x: W / 2 - p.x * nk, y: H / 2 - p.y * nk });
  }
  function reset() { animateTo({ k: 1, x: 0, y: 0 }); }

  function drawLabels() {
    if (labelMode === "none") { lblG.innerHTML = ""; return; }
    const k = view.k, fs = 7.4 / Math.pow(k, 0.72);
    let s = "";
    for (const p of G.provinces) {
      const st = PROVS[p.id];
      const big = st.pop >= 1400 || p.a > 2600;
      const show = labelMode === "all" || k >= 1.9 || (k >= 1.35 && (st.pop >= 600 || p.a > 1500)) || big;
      if (!show) continue;
      const isSel = selected === p.id;
      const f = big || isSel ? fs * 1.12 : fs;
      s += `<text x="${p.x}" y="${p.y + f * 0.35}" font-size="${f.toFixed(2)}" stroke-width="${(f * 0.32).toFixed(2)}"${isSel ? ' class="on"' : ""}>${esc(p.name)}</text>`;
    }
    lblG.innerHTML = s;
  }

  function setFills(map, stroke) {
    for (const k in pathById) {
      const c = map[k];
      pathById[k].style.fill = c || "";
    }
  }
  function select(pid) {
    selected = pid;
    selEl.setAttribute("d", pid ? geoById[pid].d : "");
    host.classList.toggle("has-sel", !!pid);
    drawLabels();
  }
  let lastMarkers = [];
  function setMarkers(list) {
    // list: [{id, kind, color}]
    lastMarkers = list || [];
    const byP = {};
    for (const m of list) (byP[m.id] = byP[m.id] || []).push(m);
    let s = "";
    const k = view.k, sc = (1 / Math.pow(k, 0.55)).toFixed(3);
    for (const pid in byP) {
      const p = geoById[pid]; if (!p) continue;
      const ms = byP[pid];
      ms.forEach((m, i) => {
        const ox = (i - (ms.length - 1) / 2) * 9, oy = -9.5;
        s += `<g class="m m-${m.kind}" transform="translate(${p.x} ${p.y}) scale(${sc}) translate(${ox} ${oy})">${markerShape(m)}</g>`;
      });
    }
    mkG.innerHTML = s;
  }
  function markerShape(m) {
    if (m.kind === "mayor") return `<circle r="4.6" fill="${m.color}" stroke="#fff" stroke-width="1.1"/><path d="${starPath(0, 0.3, 3, 1.3)}" fill="#fff"/>`;
    if (m.kind === "build") return `<circle r="4.6" fill="#f5c400" stroke="#1b1b1b" stroke-width=".9"/><path d="M-2.4,2.4 L-2.4,-2.6 L2.6,-2.6 M-2.4,-1 L1,-2.6 M1.6,-2.6 L1.6,0" stroke="#1b1b1b" stroke-width=".9" fill="none"/>`;
    if (m.kind === "office") return `<path d="M0,4 L0,-4.5" stroke="#fff" stroke-width="1"/><path d="M0,-4.5 L5.5,-2.8 L0,-1 Z" fill="${m.color}" stroke="#fff" stroke-width=".5"/>`;
    if (m.kind === "ad") return `<path d="M0,4.2 L0,0.5" stroke="#1b1b1b" stroke-width=".9"/><rect x="-5" y="-4.6" width="10" height="5.6" rx=".9" fill="${m.color}" stroke="#fff" stroke-width=".8"/><path d="M-3,-2.6 H2.4 M-3,-0.9 H1" stroke="#fff" stroke-width=".7"/>`;
    if (m.kind === "alert") return `<circle r="4.6" fill="${m.color}" stroke="#fff" stroke-width="1.1"/><rect x="-0.65" y="-2.9" width="1.3" height="3.6" rx=".6" fill="#fff"/><circle cy="2.05" r=".8" fill="#fff"/>`;
    if (m.kind === "hq") return `<circle r="5" fill="#fff"/><circle r="3.6" fill="${m.color}"/>`;
    if (m.kind === "bus") return busShape(m.color);
    return "";
  }
  function pulse(pid, color = "#fff") {
    const p = geoById[pid]; if (!p) return;
    const g = document.createElementNS(NS, "g");
    g.setAttribute("transform", `translate(${p.x} ${p.y})`);
    g.innerHTML = `<circle class="pulse" r="10" fill="none" stroke="${color}" stroke-width="2.4"/><circle class="pulse d2" r="10" fill="none" stroke="${color}" stroke-width="1.6"/>`;
    fxG.appendChild(g);
    setTimeout(() => g.remove(), 1700);
  }
  function setLabelMode(m) { labelMode = m; drawLabels(); }
  const fxScale = () => (1 / Math.pow(view.k, 0.55)).toFixed(3);
  /* İl merkezinde geçici efekt (miting kalabalığı vb.) */
  function fx(pid, inner, ms = 2000, mult = 1) {
    const p = geoById[pid]; if (!p) return null;
    const g = document.createElementNS(NS, "g");
    g.setAttribute("transform", `translate(${p.x} ${p.y}) scale(${(fxScale() * mult).toFixed(3)})`);
    g.innerHTML = inner;
    fxG.appendChild(g);
    setTimeout(() => g.remove(), ms);
    return g;
  }
  /* Bir ilden diğerine giden nesne (kampanya otobüsü) */
  function travel(from, to, inner, ms, done) {
    const a = geoById[from], b = geoById[to];
    if (!a || !b) { done && done(); return; }
    const g = document.createElementNS(NS, "g");
    g.innerHTML = inner;
    fxG.appendChild(g);
    const t0 = performance.now(), flip = b.x < a.x ? -1 : 1;
    const frame = (t) => {
      const f = Math.min(1, (t - t0) / ms), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
      const x = a.x + (b.x - a.x) * e, y = a.y + (b.y - a.y) * e - Math.sin(f * Math.PI) * 6 - 9.5;
      g.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(fxScale() * 1.5).toFixed(3)}) scale(${flip} 1)`);
      if (f < 1) requestAnimationFrame(frame); else { g.remove(); done && done(); }
    };
    requestAnimationFrame(frame);
  }
  /* Hızlı tren hatları: [[a,b],...]; anim açıkken hat boyunca giden trenler */
  let railKey = "";
  function setRails(edges, anim) {
    const key = edges.map((e) => e.join("-")).join(",") + (anim ? "+" : "");
    if (key === railKey) return;
    railKey = key;
    let s = "";
    const seg = (A, B) => `M${A.x},${A.y} L${B.x},${B.y}`;
    for (const [a, b] of edges) { const A = geoById[a], B = geoById[b]; if (A && B) s += `<path class="rl-bed" d="${seg(A, B)}"/><path class="rl-tie" d="${seg(A, B)}"/>`; }
    for (const pid of new Set(edges.flat())) { const P = geoById[pid]; if (P) s += `<circle class="rl-st" cx="${P.x}" cy="${P.y}" r="1.7"/>`; }
    if (anim) edges.forEach(([a, b], i) => {
      const A = geoById[a], B = geoById[b]; if (!A || !B) return;
      const len = Math.hypot(B.x - A.x, B.y - A.y), dur = (3 + len / 14).toFixed(1);
      s += `<g class="rl-train"><rect x="-3.2" y="-.9" width="6.4" height="1.8" rx=".9"/><animateMotion dur="${dur}s" repeatCount="indefinite" rotate="auto" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear" begin="-${((i * 1.7) % dur).toFixed(1)}s" path="${seg(A, B)}"/></g>`;
    });
    railG.innerHTML = s;
  }
  /* Gece şehir ışıkları ve kışın karlı iller */
  function setLights(list) { lightG.innerHTML = list.map((l) => { const p = geoById[l.id]; return p ? `<circle cx="${p.x}" cy="${p.y}" r="${l.r}" fill="url(#${id}glow)"/>` : ""; }).join(""); }
  function setSnow(ids) {
    snowG.innerHTML = "";
    for (const pid of ids) { const el = pathById[pid]; if (!el) continue; const c = document.createElementNS(NS, "path"); c.setAttribute("d", el.getAttribute("d")); snowG.appendChild(c); }
  }

  // etkileşim
  if (interactive) {
    const pts = new Map();
    let down = null, moved = false, pinch0 = null;
    svg.addEventListener("pointerdown", (e) => {
      svg.setPointerCapture && svg.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) { down = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, target: e.target }; moved = false; }
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), k: view.k, mid: toSvg((a.x + b.x) / 2, (a.y + b.y) / 2), vx: view.x, vy: view.y };
      }
    });
    svg.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId)) {
        const t = e.target.closest && e.target.closest(".pv");
        host.dataset.hover = t ? t.dataset.id : "";
        listeners.hover.forEach((f) => f(t ? +t.dataset.id : null, e));
        return;
      }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && pinch0) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const nk = clamp(pinch0.k * (d / pinch0.d), 1, 7), f = nk / pinch0.k;
        view.k = nk; view.x = pinch0.mid.x - (pinch0.mid.x - pinch0.vx) * f; view.y = pinch0.mid.y - (pinch0.mid.y - pinch0.vy) * f;
        clampView(); apply(); moved = true;
        return;
      }
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true;
      const m = svg.getScreenCTM();
      const s = m ? 1 / m.a : 1;
      view.x = down.vx + dx * s; view.y = down.vy + dy * s;
      clampView(); apply();
      host.classList.add("dragging");
    });
    const end = (e) => {
      const wasDown = down && pts.size === 1;
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch0 = null;
      host.classList.remove("dragging");
      if (wasDown && !moved && e.type === "pointerup") {
        const el = document.elementFromPoint(e.clientX, e.clientY);
        const t = el && el.closest && el.closest(".pv");
        listeners.select.forEach((f) => f(t ? +t.dataset.id : null));
      }
      if (pts.size === 0) down = null;
    };
    svg.addEventListener("pointerup", end);
    svg.addEventListener("pointercancel", end);
    svg.addEventListener("pointerleave", (e) => { if (!pts.has(e.pointerId)) { host.dataset.hover = ""; listeners.hover.forEach((f) => f(null, e)); } });
    svg.addEventListener("wheel", (e) => {
      e.preventDefault();
      const p = toSvg(e.clientX, e.clientY);
      zoomAt(p.x, p.y, Math.exp(-e.deltaY * 0.0016));
    }, { passive: false });
  }

  apply();
  return {
    svg, host, setFills, select, focus, reset, pulse, setMarkers, setLabelMode, fx, travel, setLights, setSnow, setRails,
    zoom(f) { zoomAt(W / 2, H / 2, f); },
    on(ev, f) { listeners[ev].push(f); },
    get view() { return view; },
    path(pid) { return pathById[pid]; },
  };
}

/* Kampanya otobüsü (yaklaşık 13 birim genişliğinde, merkez 0,0) */
function busShape(color) {
  return `<g class="bus"><rect x="-6.5" y="-3.8" width="13" height="6.6" rx="1.8" fill="${color}" stroke="#fff" stroke-width=".8"/>
  <rect x="-5.3" y="-2.8" width="2.7" height="2.1" rx=".4" fill="#dff3ff"/><rect x="-2" y="-2.8" width="2.7" height="2.1" rx=".4" fill="#dff3ff"/><rect x="1.3" y="-2.8" width="3.9" height="2.1" rx=".5" fill="#dff3ff"/>
  <circle cx="-3.6" cy="2.9" r="1.3" fill="#1b1b1b" stroke="#fff" stroke-width=".45"/><circle cx="3.6" cy="2.9" r="1.3" fill="#1b1b1b" stroke="#fff" stroke-width=".45"/></g>`;
}

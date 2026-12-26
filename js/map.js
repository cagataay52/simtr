/* SANDIK — SVG Türkiye haritası: katmanlar, kaydırma/yakınlaştırma, seçim, işaretler. */

/* renk körü dostu desenler: parti sırasına göre (0 desensiz) */
const PAT_INK = `stroke="#0b1a24" stroke-opacity=".34"`;
const MAP_PATTERNS = [
  { w: 6, d: "" },
  { w: 6, r: 45, d: `<line x1="0" y1="0" x2="0" y2="6" ${PAT_INK} stroke-width="1.6"/>` },
  { w: 6, d: `<circle cx="3" cy="3" r="1" fill="#0b1a24" fill-opacity=".36"/>` },
  { w: 5, d: `<line x1="0" y1="2.5" x2="5" y2="2.5" ${PAT_INK} stroke-width="1.3"/>` },
  { w: 7, r: 45, d: `<path d="M0,0 V7 M0,0 H7" ${PAT_INK} stroke-width="1.2" fill="none"/>` },
  { w: 6, r: -45, d: `<line x1="0" y1="0" x2="0" y2="6" ${PAT_INK} stroke-width="1.6"/>` },
  { w: 5, d: `<line x1="2.5" y1="0" x2="2.5" y2="5" ${PAT_INK} stroke-width="1.3"/>` },
  { w: 7, d: `<rect x="1.5" y="1.5" width="4" height="4" fill="none" ${PAT_INK} stroke-width="1"/>` },
];
/* harita birimiyle komşu ülke ve deniz adları: [ad, x, y, tür, boy] */
const GEO_NAMES = [
  ["Karadeniz", 438, 22, "sea", 1.25], ["Akdeniz", 343, 434, "sea", 1.25], ["Ege Denizi", 36, 240, "sea", 1.05],
  ["Bulgaristan", 52, 19, "geo"], ["Gürcistan", 824, 23, "geo"], ["Ermenistan", 922, 140, "geo", 0.85],
  ["İran", 963, 284, "geo"], ["Irak", 854, 427, "geo"], ["Suriye", 637, 425, "geo"],
];
function createMap(host, opts = {}) {
  const G = TR_GEO, W = G.w, H = G.h, NS = "http://www.w3.org/2000/svg";
  const id = uid("map");
  /* emb: dünya haritası. Verilirse iller ayrı bir harita olarak değil, dünya haritasının içine gömülü bir katman olarak
     çizilir (yerel birimden dünya birimine G.wm ile); kaydırma, yakınlaştırma ve dokunma dünya haritasındadır. */
  const emb = opts.world || null;
  const interactive = !emb && opts.interactive !== false;
  const vb = `viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" xmlns="${NS}"`;
  const defsHTML = `<linearGradient id="${id}lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f8fb3"/><stop offset="1" stop-color="#23688a"/></linearGradient>
      <linearGradient id="${id}shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
      <clipPath id="${id}land"><path d="${G.outline}"/></clipPath>
      ${MAP_PATTERNS.map((pt, i) => `<pattern id="${id}pt${i}" width="${pt.w}" height="${pt.w}" patternUnits="userSpaceOnUse"${pt.r ? ` patternTransform="rotate(${pt.r})"` : ""}>${pt.d}</pattern>`).join("")}`;
  const baseHTML = `<path class="coast" d="${G.outline}"/>
      <g class="pvs">${G.provinces.map((p) => `<path class="pv" data-id="${p.id}" d="${p.d}"/>`).join("")}</g>
      <image class="relief" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" pointer-events="none" style="display:none"/>
      <rect class="season" x="0" y="0" width="${W}" height="${H}" clip-path="url(#${id}land)" pointer-events="none"/>
      <g class="pat" pointer-events="none"></g>
      <rect class="shine" x="0" y="0" width="${W}" height="${H}" fill="url(#${id}shine)" clip-path="url(#${id}land)" pointer-events="none"/>
      <g class="lakes" pointer-events="none">${G.lakes.map((l) => `<path d="${l.d}" fill="url(#${id}lake)"/>`).join("")}</g>
      <g class="rails" pointer-events="none"></g>
      <g class="snow" pointer-events="none"></g>`;
  let svg, vps, top, baseG, topG;
  if (emb) {
    host = emb.host;
    svg = emb.svg;
    const wm = G.wm, mtx = `matrix(${wm[0]} 0 0 ${wm[0]} ${wm[1]} ${wm[2]})`, WG = WORLD_GEO;
    svg.querySelector("defs").insertAdjacentHTML("beforeend", defsHTML);
    baseG = emb.layer("trx"); topG = emb.layer("trt");
    baseG.setAttribute("transform", mtx); topG.setAttribute("transform", mtx);
    baseG.innerHTML = baseHTML;
    topG.innerHTML = `<path class="sel trsel" d=""/><g class="lm" aria-hidden="true"></g><g class="mk"></g><g class="lbl trl"></g><g class="fx"></g>`;
    host.insertAdjacentHTML("beforeend", `<i class="map-sky night" aria-hidden="true"></i><i class="map-sky dusk" aria-hidden="true"></i><i class="map-sky dawn" aria-hidden="true"></i>
  <svg class="map-svg map-ov map-lights" viewBox="0 0 ${WG.w} ${WG.h}" preserveAspectRatio="xMidYMid meet" xmlns="${NS}" aria-hidden="true">
    <defs><radialGradient id="${id}glow"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd166" stop-opacity=".55"/><stop offset="1" stop-color="#ffb703" stop-opacity="0"/></radialGradient></defs>
    <g class="vp"><g transform="${mtx}"><g class="lights"></g></g></g>
  </svg>
  <div class="map-ov map-trains" aria-hidden="true"><div class="tr-vp"></div></div>`);
    vps = [];
    top = topG;
  } else {
    host.classList.add("map-host");
    host.innerHTML = `
    <svg class="map-svg map-base" ${vb}>
      <defs>
        <radialGradient id="${id}sea" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#213f4f"/><stop offset=".6" stop-color="#1e3747"/><stop offset="1" stop-color="#192f3d"/></radialGradient>
        <pattern id="${id}wv" width="22" height="12.5" patternUnits="userSpaceOnUse"><path class="wvl" d="M1.7 7.6q3.4 -3.4 6.8 0t6.8 0" fill="none" stroke-width=".75" stroke-linecap="round"/></pattern>
        <linearGradient id="${id}lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f8fb3"/><stop offset="1" stop-color="#23688a"/></linearGradient>
        <linearGradient id="${id}shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
        <clipPath id="${id}land"><path d="${G.outline}"/></clipPath>
        ${MAP_PATTERNS.map((pt, i) => `<pattern id="${id}pt${i}" width="${pt.w}" height="${pt.w}" patternUnits="userSpaceOnUse"${pt.r ? ` patternTransform="rotate(${pt.r})"` : ""}>${pt.d}</pattern>`).join("")}
      </defs>
      <rect x="-2000" y="-2000" width="${W + 4000}" height="${H + 4000}" fill="url(#${id}sea)"/>
      <rect x="-2000" y="-2000" width="${W + 4000}" height="${H + 4000}" fill="url(#${id}wv)"/>
      <g class="vp">
        <g class="shoal" aria-hidden="true">${G.neighbors.map((n) => `<path d="${n.d}"/>`).join("")}<path d="${G.outline}"/></g>
        <g class="nb">${G.neighbors.map((n) => `<path d="${n.d}"/>`).join("")}</g>
        <path class="slab3" d="${G.outline}" transform="translate(1.2 6.5)"/>
        <path class="slab2" d="${G.outline}" transform="translate(.6 3.4)"/>
        <path class="coast" d="${G.outline}"/>
        <g class="pvs">${G.provinces.map((p) => `<path class="pv" data-id="${p.id}" d="${p.d}"/>`).join("")}</g>
        <image class="relief" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" pointer-events="none" style="display:none"/>
        <rect class="season" x="0" y="0" width="${W}" height="${H}" clip-path="url(#${id}land)" pointer-events="none"/>
        <g class="pat" pointer-events="none"></g>
        <rect class="shine" x="0" y="0" width="${W}" height="${H}" fill="url(#${id}shine)" clip-path="url(#${id}land)" pointer-events="none"/>
        <g class="lakes" pointer-events="none">${G.lakes.map((l) => `<path d="${l.d}" fill="url(#${id}lake)"/>`).join("")}</g>
        <g class="rails" pointer-events="none"></g>
        <g class="snow" pointer-events="none"></g>
        <g class="m-aged" pointer-events="none"><image x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none"/><path class="m-fold m-fold-l" d="M${(W / 3).toFixed(1)} 0V${H}M${(W * 2 / 3).toFixed(1)} 0V${H}M0 ${(H / 2).toFixed(1)}H${W}"/><path class="m-fold m-fold-d" d="M${(W / 3).toFixed(1)} 0V${H}M${(W * 2 / 3).toFixed(1)} 0V${H}M0 ${(H / 2).toFixed(1)}H${W}"/></g>
      </g>
    </svg>
    <i class="map-sky night" aria-hidden="true"></i><i class="map-sky dusk" aria-hidden="true"></i><i class="map-sky dawn" aria-hidden="true"></i>
    <svg class="map-svg map-ov map-lights" ${vb} aria-hidden="true">
      <defs><radialGradient id="${id}glow"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd166" stop-opacity=".55"/><stop offset="1" stop-color="#ffb703" stop-opacity="0"/></radialGradient></defs>
      <g class="vp"><g class="lights"></g></g>
    </svg>
    <div class="map-ov map-trains" aria-hidden="true"><div class="tr-vp"></div></div>
    <svg class="map-svg map-ov map-top" ${vb}>
      <g class="vp">
        <path class="sel" d=""/>
        <g class="lm" aria-hidden="true"></g>
        <g class="mk"></g>
        <g class="lbl"></g>
        <g class="fx"></g>
      </g>
    </svg>`;
    svg = host.querySelector(".map-base"); vps = [...host.querySelectorAll(".vp")]; top = host.querySelector(".map-top");
    baseG = svg; topG = top;
  }
  if (!emb && typeof agedFill === "function") agedFill(svg);
  const selEl = topG.querySelector(".sel"), lblG = topG.querySelector(".lbl"), mkG = topG.querySelector(".mk"), fxG = topG.querySelector(".fx");
  const lmG = topG.querySelector(".lm");
  const snowG = baseG.querySelector(".snow"), lightSvg = host.querySelector(".map-lights"), lightG = lightSvg.querySelector(".lights"), railG = baseG.querySelector(".rails");
  const trainSvg = host.querySelector(".map-trains"), trainG = trainSvg.querySelector(".tr-vp");
  const cycEls = [...host.querySelectorAll(".map-sky"), lightSvg];
  const pathById = {};
  baseG.querySelectorAll(".pv").forEach((el) => (pathById[el.dataset.id] = el));
  const geoById = {};
  G.provinces.forEach((p) => (geoById[p.id] = p));

  let view = { k: 1, x: 0, y: 0 }, selected = null, labelMode = opts.labels || "auto";
  const listeners = { select: [], hover: [], press: [], out: [] };
  /* "out" dinleyicisi varsa harita tüm Türkiye'den biraz daha uzaklaşabilir: eşik geçilince dünya haritasına geçilir */
  const outOn = () => listeners.out.length > 0;
  const OUT_K = 0.84;
  let springT = 0;
  function fireOut() { clearTimeout(springT); listeners.out.forEach((f) => f()); }

  /* Kaydırırken yalnızca katmanların dönüşümü değişir. Adlar, simgeler ve işaretler harita biriminde durduğu için
     yalnız yakınlık değişince yeniden boyutlanır; yakınlaştırma sürerken de en fazla 90 ms'de bir (son kare her zaman). */
  let scK = 0, scT = 0, scLast = 0;
  function rescale() {
    clearTimeout(scT); scT = 0;
    if (emb && emb.busy) { scT = setTimeout(rescale, 120); return; }
    scLast = performance.now(); scK = view.k;
    drawLabels();
    drawLandmarks();
    if (lastMarkers.length) setMarkers(lastMarkers);
    selEl.setAttribute("stroke-width", (2.4 / view.k).toFixed(2));
  }
  /* trenler HTML katmanında: harita birimini ekrana çeviren dönüşüm (svg'nin "meet" yerleşimiyle aynı) */
  let hostW = 0, hostH = 0;
  function trainTf() {
    if (!trains.length) return;
    if (!hostW) { hostW = host.clientWidth; hostH = host.clientHeight; }
    if (emb) {
      // yerel birim → dünya birimi (G.wm) → ekran (dünya görünümü ve "meet" yerleşimi)
      const WG = WORLD_GEO, a = Math.min(hostW / WG.w, hostH / WG.h) || 1, ox = (hostW - WG.w * a) / 2, oy = (hostH - WG.h * a) / 2, v = wv, wm = G.wm;
      trainG.style.transform = `translate(${(ox + a * (v.x + v.k * wm[1])).toFixed(1)}px,${(oy + a * (v.y + v.k * wm[2])).toFixed(1)}px) scale(${(a * v.k * wm[0]).toFixed(5)})`;
      return;
    }
    const a = Math.min(hostW / W, hostH / H) || 1, ox = (hostW - W * a) / 2, oy = (hostH - H * a) / 2;
    trainG.style.transform = `translate(${(ox + a * view.x).toFixed(1)}px,${(oy + a * view.y).toFixed(1)}px) scale(${(a * view.k).toFixed(4)})`;
  }
  if (window.ResizeObserver) new ResizeObserver(() => { hostW = 0; kRat = 0; if (emb) { scK = 0; embApply(wv, ""); } else trainTf(); }).observe(host);
  /* Gömülü katman: dünya görünümünden il haritası eşdeğeri yakınlık (kt). kt = 1: Türkiye ekranı, eski il haritasının
     açılışındaki gibi doldurur. Katman kt küçükken gizlidir, büyüdükçe belirir; il adları ekranda sığdıkça yazılır. */
  let wv = { k: 1, x: 0, y: 0 }, kRat = 0, tz = -1, trOp = -1;
  const TZ_IN = 0.16, TZ_FULL = 0.28, TZ_NEAR = 0.45;
  function ratio() {
    if (kRat) return kRat;
    const WG = WORLD_GEO, w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return 1; // ekran henüz yerleşmedi: önbelleğe alınmaz
    return (kRat = Math.min(w / WG.w, h / WG.h) / Math.min(w / W, h / H));
  }
  const ktOf = (k) => k * G.wm[0] * ratio();
  const kwOf = (kt) => kt / (G.wm[0] * ratio());
  function embApply(v, tf) {
    wv = v;
    const kt = ktOf(v.k);
    view = { k: kt, x: 0, y: 0 };
    // görünürlük: 0 gizli, 1 beliriyor, 2 tam, 3 yakın (hava, gece ve trenler de)
    const op = clamp((kt - TZ_IN) / (TZ_FULL - TZ_IN), 0, 1), z = op <= 0 ? 0 : op < 1 ? 1 : kt < TZ_NEAR ? 2 : 3;
    if (z !== tz) {
      tz = z; host.dataset.tz = z;
      const scr = host.closest(".screen"); if (scr) scr.dataset.tz = z;
      if (z) scK = 0;
    }
    const o = z === 1 ? +op.toFixed(2) : 1;
    if (o !== trOp) { trOp = o; const st = o < 1 ? String(o) : ""; baseG.style.opacity = st; topG.style.opacity = st; }
    emb.setTrQuiet(kt >= 0.34);
    if (lightVp && tz >= 3) lightVp.setAttribute("transform", tf || `translate(${v.x.toFixed(2)} ${v.y.toFixed(2)}) scale(${v.k.toFixed(4)})`);
    if (!z) return;
    // dünya haritası uçarken adlar ve simgeler yeniden kurulmaz: varınca bir kez (uçuşun sonundaki çizim)
    if (emb.busy) { trainTf(); return; }
    apply();
  }
  const lightVp = emb ? lightSvg.querySelector(".vp") : null;
  if (emb) {
    emb.hooks.apply.push((v, tf) => embApply(v, tf));
    // parmakla kaydırırken harita resim gibi kayar: ışıklar ve trenler de aynı dönüşümle
    emb.hooks.css.push((tf, org) => { for (const el of [lightSvg, trainSvg]) { el.style.transformOrigin = org || ""; el.style.transform = tf; } });
  }
  function apply(now) {
    if (!emb) {
      const tf = `translate(${view.x.toFixed(2)} ${view.y.toFixed(2)}) scale(${view.k.toFixed(4)})`;
      for (const v of vps) v.setAttribute("transform", tf);
    }
    trainTf();
    if (Math.abs(view.k - scK) <= scK * 0.002) return;
    if (now || performance.now() - scLast > 90) rescale();
    else if (!scT) scT = setTimeout(rescale, 90);
  }
  function clampV(v) {
    const k = v.k;
    // tüm Türkiye'den uzaklaşırken harita ortada küçülür
    if (k < 1) { v.x = (W - W * k) / 2; v.y = (H - H * k) / 2; return v; }
    v.x = clamp(v.x, W - W * k - W * 0.15 * k, W * 0.15);
    v.y = clamp(v.y, H - H * k - H * 0.2 * k, H * 0.2);
    return v;
  }
  function clampView() { clampV(view); }
  function toSvg(cx, cy) {
    const m = svg.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const p = svg.createSVGPoint(); p.x = cx; p.y = cy;
    const r = p.matrixTransform(m.inverse());
    return { x: r.x, y: r.y };
  }
  function zoomAt(px, py, factor) {
    cancelAnimationFrame(anim); animTarget = null; clearTimeout(springT);
    // önce tüm Türkiye görünümünde durur; oradan bir adım daha uzaklaşınca dünya haritasına geçilir
    const nk = clamp(view.k * factor, outOn() && view.k <= 1.001 ? 0.6 : 1, 7);
    const f = nk / view.k;
    view.x = px - (px - view.x) * f;
    view.y = py - (py - view.y) * f;
    view.k = nk;
    clampView();
    apply();
    if (view.k < OUT_K && outOn()) fireOut();
    else if (view.k < 1) springT = setTimeout(() => animateTo({ k: 1, x: 0, y: 0 }, 240), 260);
  }
  let anim = null, animTarget = null;
  function animateTo(target, ms = 450) {
    cancelAnimationFrame(anim);
    animTarget = { ...target };
    const from = { ...view }, t0 = performance.now();
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { view = { ...target }; animTarget = null; clampView(); apply(); return; }
    const step = (t) => {
      const u = clamp((t - t0) / ms, 0, 1), e = 1 - Math.pow(1 - u, 3);
      view = { k: lerp(from.k, target.k, e), x: lerp(from.x, target.x, e), y: lerp(from.y, target.y, e) };
      apply();
      if (u < 1) anim = requestAnimationFrame(step); else { animTarget = null; clampView(); apply(true); }
    };
    anim = requestAnimationFrame(step);
  }
  function focusView(pid, k = 3) {
    const p = geoById[pid]; if (!p) return { ...view };
    const nk = Math.max(view.k, 1, Math.min(k, 2.2 + 3000 / (p.a + 400)));
    return clampV({ k: nk, x: W / 2 - p.x * nk, y: H / 2 - p.y * nk });
  }
  /* yerel noktayı (il merkezi) ekranın ortasına getiren dünya görünümü */
  function worldViewAt(x, y, kt) {
    const WG = WORLD_GEO, wm = G.wm, kw = clamp(kwOf(kt), 1, emb.kmax), wx = x * wm[0] + wm[1], wy = y * wm[0] + wm[2];
    return { k: kw, x: WG.w / 2 - wx * kw, y: WG.h / 2 - wy * kw };
  }
  function focus(pid, k = 3) {
    if (!geoById[pid]) return;
    if (!emb) { animateTo(focusView(pid, k)); return; }
    const p = geoById[pid], kt = Math.max(view.k, 1, Math.min(k, 2.2 + 3000 / (p.a + 400)));
    const v = worldViewAt(p.x, p.y, kt); v.x += emb.shiftX ? emb.shiftX() : 0;
    emb.flyTo(v, 650);
  }
  /* bütün Türkiye: eski il haritasının açılış görünümü */
  const homeView = () => worldViewAt(W / 2, H / 2, 1);
  /* görünümü anında ayarlar (haritalar arası geçişte) */
  function setView(v) { cancelAnimationFrame(anim); animTarget = null; clearTimeout(springT); view = clampV({ k: v.k, x: v.x, y: v.y }); apply(true); }
  /* Türkiye'nin kıyı çizgisinin kutusu (harita biriminde) ve verilen görünümde ekrandaki yeri */
  let trBB = null;
  function trBox() { if (!trBB || !trBB.width) { try { trBB = baseG.querySelector(".coast").getBBox(); } catch (e) { trBB = null; } } return trBB && trBB.width ? trBB : null; }
  function screenRect(v = view) {
    const m = svg.getScreenCTM(), b = trBox(); if (!m || !b || !m.a) return null;
    return { x: m.e + m.a * (v.x + v.k * b.x), y: m.f + m.d * (v.y + v.k * b.y), w: m.a * v.k * b.width, h: m.d * v.k * b.height };
  }
  function reset() { if (emb) { emb.flyTo(homeView(), 700); return; } animateTo({ k: 1, x: 0, y: 0 }); }

  /* Gömülü katmanda il adları: ekranda yeterince büyük görünen ilin adı yazılır, çakışan ad yazılmaz.
     Seçili il ve büyükşehirler önceliklidir. Boyutlar ekran pikseliyle hesaplanır. */
  const lblOrder = G.provinces.slice().sort((p, q) => (PROVS[q.id].pop || 0) - (PROVS[p.id].pop || 0));
  function drawLabelsEmb() {
    if (tz < 1) { lblG.innerHTML = ""; return; }
    if (!hostW) { hostW = host.clientWidth; hostH = host.clientHeight; }
    const ppu = view.k * (Math.min(hostW / W, hostH / H) || 1), placed = [];
    const hit = (b) => placed.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
    const lw = (n) => (typeof lblWidth === "function" ? lblWidth(n, "cap", 0) : n.length * 0.58);
    let s = "";
    const order = selected ? [geoById[selected], ...lblOrder.filter((p) => p.id !== selected)] : lblOrder;
    for (const p of order) {
      const isSel = selected === p.id, sz = Math.sqrt(p.a) * ppu;
      if (!isSel && sz < 22) continue;
      const px = clamp(7.4 + sz / 16, 8.4, isSel ? 13.5 : 12.5), f = px / ppu, tw = lw(p.name) * f;
      if (!isSel && tw * ppu > sz * 1.6) continue;
      const b = [p.x - tw / 2, p.y - f * 0.5, p.x + tw / 2, p.y + f * 0.5];
      if (!isSel && hit(b)) continue;
      placed.push(b);
      s += `<text x="${p.x}" y="${(p.y + f * 0.35).toFixed(2)}" font-size="${f.toFixed(2)}" stroke-width="${(f * 0.3).toFixed(2)}"${isSel ? ' class="on"' : ""}>${esc(p.name)}</text>`;
    }
    lblG.innerHTML = s;
  }
  function drawLabels() {
    if (emb) { drawLabelsEmb(); return; }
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
    /* komşu ülke ve deniz adları: haritayı bir atlas gibi okutur, il adlarından sönük durur */
    for (const [name, x, y, kind, sz] of GEO_NAMES) {
      const f = fs * (sz || 1);
      s += `<text class="${kind}" x="${x}" y="${y}" font-size="${f.toFixed(2)}" stroke-width="${(f * 0.3).toFixed(2)}">${name}</text>`;
    }
    lblG.innerHTML = s;
  }

  /* yakınlaşınca büyükşehirlerin küçük silüetleri; öğeler bir kez kurulur, yalnız ölçekleri güncellenir */
  let lmBuilt = false, lmSc = "";
  function drawLandmarks() {
    const on = opts.landmarks !== false && view.k >= 1.9 && typeof LANDMARKS !== "undefined";
    lmG.classList.toggle("on", on);
    if (!on) return;
    const sc = (1.15 / Math.pow(view.k, 0.55)).toFixed(3);
    if (lmBuilt && sc === lmSc) return;
    lmSc = sc;
    if (!lmBuilt) {
      lmBuilt = true;
      lmG.innerHTML = Object.keys(LANDMARKS).map((id) => geoById[id] ? `<g class="lmk" data-id="${id}"><g transform="translate(-12 4)">${LANDMARKS[id]}</g></g>` : "").join("");
    }
    lmG.querySelectorAll(".lmk").forEach((g) => { const p = geoById[g.dataset.id]; g.setAttribute("transform", `translate(${p.x} ${p.y}) scale(${sc})`); });
  }
  function setFills(map, stroke) {
    for (const k in pathById) {
      const c = map[k] || "", el = pathById[k];
      if (el._f === c) continue;
      el._f = c; el.style.fill = c;
    }
  }
  function select(pid) {
    selected = pid;
    selEl.setAttribute("d", pid ? geoById[pid].d : "");
    host.classList.toggle(emb ? "has-psel" : "has-sel", !!pid);
    drawLabels();
  }
  let lastMarkers = [];
  /* İşaretler yalnız liste değişince yeniden kurulur; yakınlık değişince yalnız ölçekleri güncellenir
     (her yakınlaştırmada yüzlerce düğüm yeniden oluşturulmaz, süren animasyonlar da baştan başlamaz). */
  let mkSig = "", mkSc = "", mkPos = [];
  function setMarkers(list) {
    // list: [{id, kind, color}]
    lastMarkers = list || [];
    const sc = (1 / Math.pow(view.k, 0.55)).toFixed(3);
    const sig = lastMarkers.map((m) => `${m.id}${m.kind}${m.color || ""}${m.c2 || ""}${m.lv || ""}${m.fresh ? "f" + m.d : ""}`).join("|");
    const tf = (q) => `translate(${q[0]} ${q[1]}) scale(${sc}) translate(${q[2]} ${q[3]})`;
    if (sig === mkSig) {
      if (sc === mkSc) return;
      mkSc = sc;
      const els = mkG.children;
      for (let i = 0; i < els.length && i < mkPos.length; i++) els[i].setAttribute("transform", tf(mkPos[i]));
      return;
    }
    mkSig = sig; mkSc = sc; mkPos = [];
    const byP = {};
    for (const m of lastMarkers) (byP[m.id] = byP[m.id] || []).push(m);
    let s = "";
    for (const pid in byP) {
      const p = geoById[pid]; if (!p) continue;
      const ms = byP[pid];
      ms.forEach((m, i) => {
        const q = [p.x, p.y, (i - (ms.length - 1) / 2) * 9, -9.5];
        mkPos.push(q);
        s += `<g class="m m-${m.kind}" transform="${tf(q)}">${markerShape(m)}</g>`;
      });
    }
    mkG.innerHTML = s;
  }
  function markerShape(m) {
    if (m.kind === "build") return `<circle r="4.6" fill="#f5c400" stroke="#1b1b1b" stroke-width=".9"/><path d="M-2.4,2.4 L-2.4,-2.6 L2.6,-2.6 M-2.4,-1 L1,-2.6 M1.6,-2.6 L1.6,0" stroke="#1b1b1b" stroke-width=".9" fill="none"/>`;
    if (m.kind === "ad") return `<path d="M0,4.2 L0,0.5" stroke="#1b1b1b" stroke-width=".9"/><rect x="-5" y="-4.6" width="10" height="5.6" rx=".9" fill="${m.color}" stroke="#fff" stroke-width=".8"/><path d="M-3,-2.6 H2.4 M-3,-0.9 H1" stroke="#fff" stroke-width=".7"/>`;
    if (m.kind === "kriz") return `<g class="mkz"><circle r="9" class="mkz-r"/><circle r="9" class="mkz-r d2"/><path d="M0 -5.6 L5.4 3.8 H-5.4Z" fill="#e5242b" stroke="#fff" stroke-width="1" stroke-linejoin="round"/><rect x="-.6" y="-2.6" width="1.2" height="3.4" rx=".5" fill="#fff"/><circle cy="2.2" r=".7" fill="#fff"/></g>`;
    if (m.kind === "alert") return `<circle r="4.6" fill="${m.color}" stroke="#fff" stroke-width="1.1"/><rect x="-0.65" y="-2.9" width="1.3" height="3.6" rx=".6" fill="#fff"/><circle cy="2.05" r=".8" fill="#fff"/>`;
    if (m.kind === "hq") return `<rect x="-5.5" y="-3.6" width="11" height="8" fill="#f3eee2" stroke="#3a2c20" stroke-width=".6"/><path d="M-6.6 -3.6 L0 -7 L6.6 -3.6z" fill="${m.color}" stroke="#fff" stroke-width=".5"/>${[-3.4, -1.15, 1.15, 3.4].map((x) => `<rect x="${x - 0.45}" y="-2.7" width=".9" height="5.8" fill="#c4b79f"/>`).join("")}<path d="M0 -7 V-12.6" stroke="#3b2a1a" stroke-width=".8"/><path d="M.4 -12.6 h5 v3.1 h-5z" fill="${m.color}" stroke="#fff" stroke-width=".4"/>`;
    if (m.kind === "flag") return `<g class="mfl${m.fresh ? " plant" : ""}" style="${m.fresh ? `animation-delay:${m.d}s` : ""}"><ellipse cx="0" cy="5" rx="2.4" ry=".8" fill="rgba(0,0,0,.35)"/><path d="M0 5 V-8.4" stroke="#3b2a1a" stroke-width="1.1" stroke-linecap="round"/><path d="M.5 -8.4 q3 -1.3 6 0 t6 0 v6.4 q-3 -1.3 -6 0 t-6 0z" fill="${m.color}" stroke="#fff" stroke-width=".6"/><path d="M.5 -5.2 q3 -1.3 6 0 t6 0" stroke="${m.c2 || "#fff"}" stroke-width="1.1" fill="none" opacity=".9"/></g>`;
    if (m.kind === "bina") {
      const lv = clamp(m.lv | 0, 1, 5), h = 4.2 + lv * 1.35;
      let w = "";
      for (let f = 0; f < lv; f++) { const y = 1.1 - 1.35 * (f + 1); w += `<rect x="-2.4" y="${y.toFixed(2)}" width="1.2" height=".85" fill="#e9b949"/><rect x="1.2" y="${y.toFixed(2)}" width="1.2" height=".85" fill="#e9b949"/>`; }
      return `<rect x="-3.7" y="${(4 - h).toFixed(2)}" width="7.4" height="${h.toFixed(2)}" fill="#f3eee2" stroke="#3a2c20" stroke-width=".55"/><rect x="-4.3" y="${(3.3 - h).toFixed(2)}" width="8.6" height="1.5" fill="${m.color}" stroke="#3a2c20" stroke-width=".35"/>${w}<rect x="-.9" y="1.9" width="1.8" height="2.1" fill="#3a2c20"/>`;
    }
    if (m.kind === "bus") return busShape(m.color);
    if (m.kind === "rival") return `<g class="mrv" transform="scale(1.25)"><rect x="-6.4" y="-6.6" width="12.8" height="10.4" rx="3.2" fill="#0d1b26" opacity=".72"/><g transform="translate(0 1.4) scale(.62)">${busShape(m.color)}</g>${[-3.6, -1.2, 1.2, 3.6].map((x, i) => `<path d="M${x - 1.1} -1.4 v-1.1 q1.1 -1.4 2.2 0 v1.1z" fill="${i % 2 ? m.color : shade(m.color, -0.35)}"/><circle cx="${x}" cy="-3.8" r=".85" fill="#e2b48c"/>`).join("")}<path d="M4.6 -5.2 v-4.4" stroke="#ddd" stroke-width=".45"/><path d="M4.8 -9.6 h3 v1.9 h-3z" fill="${m.color}" stroke="#fff" stroke-width=".25"/></g>`;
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
    railG.innerHTML = s;
    trains = [];
    if (anim) edges.forEach(([a, b], i) => {
      const A = geoById[a], B = geoById[b]; if (!A || !B) return;
      const len = Math.hypot(B.x - A.x, B.y - A.y), dur = 3 + len / 14;
      trains.push({ A, B, dur, off: (i * 1.7) % dur, ang: (Math.atan2(B.y - A.y, B.x - A.x) * 180 / Math.PI).toFixed(1) });
    });
    trainG.innerHTML = trains.map(() => `<i class="rl-train"></i>`).join("");
    trains.forEach((tr, i) => {
      tr.el = trainG.children[i];
      /* gidip gelen vagon: ekran kartında çalışan animasyon, ana iş parçacığını hiç yormaz */
      const at = (P) => `translate(${P.x.toFixed(2)}px,${P.y.toFixed(2)}px) rotate(${tr.ang}deg)`;
      tr.an = tr.el.animate([{ transform: at(tr.A) }, { transform: at(tr.B) }], { duration: tr.dur * 500, iterations: Infinity, direction: "alternate", delay: -tr.off * 1000, easing: "linear" });
    });
    trainSvg.style.display = trains.length ? "" : "none";
    trainTf(); trainRun();
  }
  /* Gece şehir ışıkları ve kışın karlı iller */
  const patG = baseG.querySelector(".pat");
  let patKey = "";
  /* renk körü desenleri: { il: desen no } (0 = desensiz) */
  function setPatterns(m) {
    const key = m ? JSON.stringify(m) : "";
    if (key === patKey) return;
    patKey = key;
    patG.innerHTML = m ? Object.keys(m).filter((pid) => m[pid] > 0 && pathById[pid]).map((pid) => `<path d="${pathById[pid].getAttribute("d")}" fill="url(#${id}pt${m[pid]})"/>`).join("") : "";
  }
  const reliefEl = baseG.querySelector(".relief");
  let reliefOn = false;
  function setRelief(on) {
    reliefOn = !!on;
    if (!reliefOn) { reliefEl.style.display = "none"; return; }
    const show = (url) => { if (!url || !reliefOn) return; reliefEl.setAttribute("href", url); reliefEl.style.display = ""; };
    if (RELIEF_URL != null && !RELIEF_BUSY) show(RELIEF_URL);
    else setTimeout(() => buildRelief(show), 60);
  }
  /* Gece-gündüz döngüsü: yalnızca saydamlık oynar, ekran kartı halleder */
  function setCycle(on, delay) { for (const el of cycEls) { el.style.animationDelay = delay; el.classList.toggle("cyc", !!on); } }
  /* Boştayken, sekme gizliyken ya da grafik ayarı düşükken trenler durur */
  let trains = [], trainHold = false;
  function trainRun() {
    const go = !trainHold && !(typeof gfxOn === "function" && !gfxOn("trains"));
    for (const tr of trains) if (tr.an) { if (go) tr.an.play(); else tr.an.pause(); }
  }
  function pauseAnim(p) { trainHold = !!p; trainRun(); }
  function setLights(list) { lightG.innerHTML = list.map((l) => { const p = geoById[l.id]; return p ? `<circle cx="${p.x}" cy="${p.y}" r="${l.r}" fill="url(#${id}glow)"/>` : ""; }).join(""); }
  function setSnow(ids) {
    snowG.innerHTML = "";
    for (const pid of ids) { const el = pathById[pid]; if (!el) continue; const c = document.createElementNS(NS, "path"); c.setAttribute("d", el.getAttribute("d")); snowG.appendChild(c); }
  }

  // etkileşim
  if (interactive) {
    const pts = new Map();
    let down = null, moved = false, pinch0 = null, pressT = 0, pressed = false;
    const cancelPress = () => { clearTimeout(pressT); pressT = 0; if (pressed) { pressed = false; listeners.press.forEach((f) => f(null)); } };
    svg.addEventListener("contextmenu", (e) => { if (e.pointerType !== "mouse") e.preventDefault(); });
    svg.addEventListener("pointerdown", (e) => {
      svg.setPointerCapture && svg.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) {
        if (animTarget) { cancelAnimationFrame(anim); animTarget = null; }
        const m0 = svg.getScreenCTM();
        down = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, target: e.target, s: m0 && m0.a ? 1 / m0.a : 1 }; moved = false; pressed = false;
        // dokunmatikte basılı tutma: il kartı
        if (e.pointerType !== "mouse" && listeners.press.length) {
          clearTimeout(pressT);
          pressT = setTimeout(() => {
            pressT = 0;
            if (!down || moved || pts.size !== 1) return;
            const t = down.target && down.target.closest && down.target.closest(".pv");
            if (!t) return;
            pressed = true;
            listeners.press.forEach((f) => f(+t.dataset.id, { clientX: down.x, clientY: down.y }));
          }, 450);
        }
      }
      if (pts.size === 2) {
        cancelPress();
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
        const nk = clamp(pinch0.k * (d / pinch0.d), outOn() ? 0.6 : 1, 7), f = nk / pinch0.k;
        view.k = nk; view.x = pinch0.mid.x - (pinch0.mid.x - pinch0.vx) * f; view.y = pinch0.mid.y - (pinch0.mid.y - pinch0.vy) * f;
        clampView(); apply(); moved = true;
        return;
      }
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      if (pressed) return;
      moved = true; clearTimeout(pressT);
      /* ölçek basışta bir kez ölçülür: her karede düzen zorlanmaz */
      view.x = down.vx + dx * down.s; view.y = down.vy + dy * down.s;
      clampView(); apply();
      host.classList.add("dragging");
    });
    const end = (e) => {
      const wasDown = down && pts.size === 1;
      pts.delete(e.pointerId);
      if (pts.size < 2 && pinch0) { pinch0 = null; if (view.k < 0.9 && outOn()) fireOut(); else if (view.k < 1) animateTo({ k: 1, x: 0, y: 0 }, 240); else apply(true); }
      host.classList.remove("dragging");
      if (pressed || pressT) { const was = pressed; cancelPress(); if (was) { if (pts.size === 0) down = null; return; } }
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

  if (emb) embApply(emb.view, ""); else apply();
  return {
    svg, host, setFills, select, focus, focusView, setView, screenRect, reset, pulse, setMarkers, setLabelMode, fx, travel, setLights, setSnow, setRails, setRelief, setPatterns, setCycle, pauseAnim,
    zoom(f) { if (emb) emb.zoom(f); else zoomAt(W / 2, H / 2, f); },
    on(ev, f) { listeners[ev].push(f); },
    /* gömülüyken dokunma olaylarını dünya haritası buraya iletir */
    emit(ev, ...a) { (listeners[ev] || []).forEach((f) => f(...a)); },
    homeView: () => (emb ? homeView() : { k: 1, x: 0, y: 0 }),
    worldViewAt: (x, y, kt) => (emb ? worldViewAt(x, y, kt) : null),
    get kt() { return view.k; },
    get tz() { return tz; },
    get view() { return view; },
    /* süren bir kayma varsa varacağı görünüm */
    get target() { return animTarget ? { ...animTarget } : { ...view }; },
    path(pid) { return pathById[pid]; },
  };
}

/* Kampanya otobüsü (yaklaşık 13 birim genişliğinde, merkez 0,0) */
function busShape(color) {
  return `<g class="bus"><rect x="-6.5" y="-3.8" width="13" height="6.6" rx="1.8" fill="${color}" stroke="#fff" stroke-width=".8"/>
  <rect x="-5.3" y="-2.8" width="2.7" height="2.1" rx=".4" fill="#dff3ff"/><rect x="-2" y="-2.8" width="2.7" height="2.1" rx=".4" fill="#dff3ff"/><rect x="1.3" y="-2.8" width="3.9" height="2.1" rx=".5" fill="#dff3ff"/>
  <circle cx="-3.6" cy="2.9" r="1.3" fill="#1b1b1b" stroke="#fff" stroke-width=".45"/><circle cx="3.6" cy="2.9" r="1.3" fill="#1b1b1b" stroke="#fff" stroke-width=".45"/></g>`;
}

/* ---------- Kabartma: illerin engebesinden bir kez üretilen gölge dokusu ----------
   Her ilin engebe değeri (0 düz – 1 çok dağlık) tuvale boyanır, yumuşatılır, sırt gürültüsü eklenir
   ve kuzeybatıdan ışıkla gölgelenir. Sonuç saydam bir resimdir; harita renklerinin üstüne biner. */
const RELIEF_H = {
  1: 0.45, 2: 0.55, 3: 0.45, 4: 0.85, 5: 0.45, 6: 0.32, 7: 0.62, 8: 0.92, 9: 0.3, 10: 0.36, 11: 0.42, 12: 0.85, 13: 0.85,
  14: 0.6, 15: 0.55, 16: 0.48, 17: 0.3, 18: 0.45, 19: 0.45, 20: 0.52, 21: 0.28, 22: 0.06, 23: 0.6, 24: 0.9, 25: 1, 26: 0.3,
  27: 0.32, 28: 0.7, 29: 0.92, 30: 1, 31: 0.45, 32: 0.62, 33: 0.62, 34: 0.12, 35: 0.32, 36: 0.78, 37: 0.56, 38: 0.6, 39: 0.2,
  40: 0.28, 41: 0.26, 42: 0.25, 43: 0.5, 44: 0.6, 45: 0.36, 46: 0.66, 47: 0.35, 48: 0.52, 49: 0.75, 50: 0.4, 51: 0.6, 52: 0.6,
  53: 0.88, 54: 0.3, 55: 0.3, 56: 0.7, 57: 0.4, 58: 0.62, 59: 0.1, 60: 0.52, 61: 0.78, 62: 0.92, 63: 0.12, 64: 0.38, 65: 0.8,
  66: 0.45, 67: 0.48, 68: 0.32, 69: 0.9, 70: 0.45, 71: 0.3, 72: 0.35, 73: 0.88, 74: 0.45, 75: 0.9, 76: 0.42, 77: 0.32, 78: 0.52,
  79: 0.22, 80: 0.5, 81: 0.46,
};
let RELIEF_URL = null, RELIEF_BUSY = false;
const RELIEF_WAIT = [];
function boxBlur(a, w, h, r) {
  const t = new Float32Array(a.length), n = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    const o = y * w; let s = 0;
    for (let x = -r; x <= r; x++) s += a[o + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) { t[o + x] = s / n; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += t[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) { a[y * w + x] = s / n; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; }
  }
}
function buildRelief(done) {
  if (RELIEF_URL) { done(RELIEF_URL); return; }
  RELIEF_WAIT.push(done);
  if (RELIEF_BUSY) return;
  RELIEF_BUSY = true;
  const fin = (url) => { RELIEF_URL = url; RELIEF_BUSY = false; RELIEF_WAIT.splice(0).forEach((f) => f(url)); };
  try {
    const G = TR_GEO, SC = 1, CW = Math.round(G.w * SC), CH = Math.round(G.h * SC), N = CW * CH;
    const cv = document.createElement("canvas"); cv.width = CW; cv.height = CH;
    const ctx = cv.getContext("2d");
    if (!ctx || typeof Path2D === "undefined") { fin(""); return; }
    ctx.setTransform(SC, 0, 0, SC, 0, 0);
    for (const p of G.provinces) {
      const v = Math.round((RELIEF_H[p.id] == null ? 0.3 : RELIEF_H[p.id]) * 255), path = new Path2D(p.d);
      ctx.fillStyle = ctx.strokeStyle = `rgb(${v},${v},${v})`; ctx.lineWidth = 1.2; ctx.fill(path); ctx.stroke(path);
    }
    const px = ctx.getImageData(0, 0, CW, CH).data;
    const base = new Float32Array(N), mask = new Uint8Array(N);
    for (let i = 0; i < N; i++) { const al = px[i * 4 + 3] / 255; base[i] = (px[i * 4] / 255) * al; mask[i] = al > 0.3 ? 1 : 0; }
    for (let k = 0; k < 3; k++) boxBlur(base, CW, CH, 9);
    // sırt gürültüsü (değer gürültüsü, 4 oktav)
    const rnd = mulberry(20231029), octs = [[46, 1], [22, 0.55], [11, 0.3], [5.5, 0.16]];
    const grids = octs.map(([c]) => { const gw = Math.ceil(CW / c) + 2, gh = Math.ceil(CH / c) + 2, g = new Float32Array(gw * gh); for (let i = 0; i < g.length; i++) g[i] = rnd(); return { c, gw, g }; });
    const sAmp = octs.reduce((s, o) => s + o[1], 0), e = new Float32Array(N);
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      const i = y * CW + x, b = base[i];
      if (b < 0.02) { e[i] = b; continue; }
      let n = 0;
      for (let o = 0; o < grids.length; o++) {
        const { c, gw, g } = grids[o], gx = x / c, gy = y / c, ix = gx | 0, iy = gy | 0;
        let fx = gx - ix, fy = gy - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
        const j = iy * gw + ix, a0 = g[j] + (g[j + 1] - g[j]) * fx, a1 = g[j + gw] + (g[j + gw + 1] - g[j + gw]) * fx;
        n += (1 - Math.abs(2 * (a0 + (a1 - a0) * fy) - 1)) * octs[o][1];
      }
      e[i] = b * (0.35 + 0.9 * (n / sAmp));
    }
    const out = ctx.createImageData(CW, CH), od = out.data;
    for (let y = 1; y < CH - 1; y++) for (let x = 1; x < CW - 1; x++) {
      const i = y * CW + x;
      if (!mask[i]) continue;
      const s = Math.max(-1, Math.min(1, (e[i - CW - 1] - e[i + CW + 1]) * 9 + (e[i - 1] - e[i + 1]) * 3));
      const q = i * 4;
      if (s > 0) { od[q] = 255; od[q + 1] = 250; od[q + 2] = 235; od[q + 3] = Math.round(s * 150); }
      else { od[q] = 18; od[q + 1] = 26; od[q + 2] = 34; od[q + 3] = Math.round(-s * 175); }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, CW, CH); ctx.putImageData(out, 0, 0);
    if (cv.toBlob) cv.toBlob((bl) => fin(bl ? URL.createObjectURL(bl) : ""), "image/png");
    else fin(cv.toDataURL("image/png"));
  } catch (er) { fin(""); }
}

/* SANDIK — kaydırmasız arayüz.
   Panel, kitap sayfası ve pencereler hiç kaydırılmaz. İçerik biraz taşıyorsa yazılar hafifçe küçülür;
   çok taşıyorsa içerik sayfalara bölünür. Sayfalar alttaki "‹ 1 / 3 ›" çubuğuyla, fare tekerleğiyle ya da
   parmakla yukarı-aşağı kaydırma hareketiyle değişir. Her ekranda kendiliğinden çalışır: içerik değişince,
   pencere açılınca ya da ekran boyutu değişince yeniden hesaplanır. */

const PG = {
  /* kaydırılabilen her kutu */
  BOX: ".panel, .bk-pg, .modal, .modal-body, .cr-body, .el-res, .eot-pre, .bs-hall, .bs-doc, .mm-list, .search-res, .ph-scr, .st-body, .ts-r",
  /* her sayfada görünen parçalar: başlık, alt sekmeler, alt düğmeler */
  PIN: ".modal-hero, .modal-foot, .dtabs, .bs-seg, .bs-top, .ph-bar, .sm-app, .ph-home, .pg-bar, .pg-pin",
  /* bölünmeyen parçalar */
  ATOM: "svg, canvas, img, video, button, input, select, textarea, label, figure, table, a, .scene, .avatar, .pg-atom",
  /* yalnız küçültme ile sığdırılacak en düşük oran; daha fazlası gerekirse sayfalara bölünür */
  MINZ: 0.8,
  state: new WeakMap(), mem: new Map(), wmem: new WeakMap(), seen: new WeakSet(), zoom: new WeakMap(), parOf: new WeakMap(), psz: new WeakMap(), lt: new WeakMap(), rck: new WeakMap(),
  q: new Set(), roQ: new Set(), roT: 0,
};

const pgKids = (box) => [...box.children].filter((c) => !c.matches(PG.PIN));
const pgDepth = (el) => { let d = 0; for (let n = el; n; n = n.parentElement) d++; return d; };
function pgKey(box) {
  const k = box.closest("[data-pg-key]");
  return k ? k.dataset.pgKey + "|" + (k === box ? "" : String(box.className).replace(/\bpg-\S+/g, "").trim()) : null;
}
function pgRemember(box, i) { const k = pgKey(box); if (k) PG.mem.set(k, i); else PG.wmem.set(box, i); }
function pgRecall(box) { const k = pgKey(box); return (k ? PG.mem.get(k) : PG.wmem.get(box)) || 0; }

/* parçalara uygulanan küçültme; yazı boyutu tercihi (--fs) ile çarpılır */
/* wf verilirse parça bütünüyle (genişliğiyle birlikte) küçülür: tam genişlikteki resim ve sahneler de kısalır */
function pgSetZoom(el, z, wf) {
  if (!PG.zoom.has(el)) PG.zoom.set(el, { inl: el.style.zoom, base: parseFloat(getComputedStyle(el).zoom) || 1, w: el.style.width, ml: el.style.marginLeft, mr: el.style.marginRight });
  const o = PG.zoom.get(el);
  el.style.zoom = String(+(o.base * z).toFixed(4));
  if (wf && wf < 0.999) {
    const cs = getComputedStyle(el);
    if (!/inline/.test(cs.display) && cs.position !== "absolute" && cs.position !== "fixed") { el.style.width = (wf * 100).toFixed(2) + "%"; el.style.marginLeft = el.style.marginRight = "auto"; }
  } else if (o.w !== undefined) { el.style.width = o.w; el.style.marginLeft = o.ml; el.style.marginRight = o.mr; }
}
function pgClearZoom(el) { const o = PG.zoom.get(el); if (o) { el.style.zoom = o.inl; el.style.width = o.w; el.style.marginLeft = o.ml; el.style.marginRight = o.mr; PG.zoom.delete(el); } }

function pgReset(box) {
  const st = PG.state.get(box);
  if (st) {
    for (const el of st.vis.keys()) el.classList.remove("pg-off");
    for (const el of st.zoomed) pgClearZoom(el);
    if (st.bar && st.bar.parentNode) st.bar.remove();
    if (st.lock) box.style.height = st.lockPrev;
    PG.state.delete(box);
  }
  box.querySelectorAll(":scope > .pg-bar").forEach((b) => b.remove());
  box.classList.remove("pg-on", "pg-z", "pg-flex");
}

/* ölçerken giriş animasyonları (kayarak gelen satırlar) yerlerini şaşırtmasın: anlık olarak sonlarına alınır, ölçümden sonra kaldıkları yerden sürer */
function pgFreeze(box) {
  let list = [];
  try { list = box.getAnimations ? box.getAnimations({ subtree: true }) : []; } catch (e) {}
  const saved = [];
  for (const a of list) {
    const t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
    if (!t || !isFinite(t.endTime) || a.playState === "finished") continue;
    saved.push([a, a.currentTime, a.playState]);
    try { a.currentTime = t.endTime; } catch (e) {}
  }
  return () => { for (const [a, ct, ps] of saved) { try { a.currentTime = ct; if (ps === "running") a.play(); } catch (e) {} } };
}

/* kutuyu sığdırır: sığıyorsa dokunmaz, biraz taşıyorsa küçültür, çok taşıyorsa sayfalara böler */
function pgFit(box) {
  if (!box.isConnected) return;
  const thaw = pgFreeze(box);
  try { pgFit0(box); } finally { thaw(); }
  if (box.classList.contains("pg-box")) pgLater(box);
}
/* sayılar sayarak büyüyünce ya da geç gelen bir değişiklikle kutu sonradan taşarsa bir kez daha sığdır (döngüye girmeden) */
function pgLater(box) {
  clearTimeout(PG.lt.get(box));
  PG.lt.set(box, setTimeout(() => {
    if (!box.isConnected || box.scrollHeight <= box.clientHeight + 1) return;
    const now = Date.now(), o = PG.rck.get(box) || { n: 0, t: 0 };
    if (now - o.t > 5000) o.n = 0;
    if (o.n >= 2) return;
    o.n++; o.t = now; PG.rck.set(box, o);
    pgFit(box);
  }, 900));
}
function pgFit0(box) {
  pgReset(box);
  if (!box.getClientRects().length || box.clientHeight < 40 || box.closest(".pg-off")) return;
  if (!PG.seen.has(box)) { PG.seen.add(box); PG.ro && PG.ro.observe(box); }
  /* kendisi kaydırmayan kutular (taşan süsler, oklar) dokunulmadan kalır */
  box.classList.remove("pg-box");
  if (!/auto|scroll|hidden/.test(getComputedStyle(box).overflowY) || box.scrollHeight <= box.clientHeight + 1) return;
  box.classList.add("pg-box");
  const st = { vis: new Map(), zoomed: [], atoms: [], atomOf: new Map(), n: 1, i: 0, bar: null, lock: false, lockPrev: "", acc: 0, t: 0 };
  PG.state.set(box, st);
  const H0 = box.clientHeight;
  /* içeriğe göre boyu değişen kutular (pencereler) sayfa değişirken zıplamasın */
  if (!box.matches(".panel, .bk-pg") && !box.style.height) {
    st.lock = true; st.lockPrev = box.style.height; box.style.height = H0 + "px";
    /* boyu kilitli kutu kendisi büyüyemez: kabı büyüyünce (panel açılınca, ekran dönünce) yeniden ölçülsün */
    const par = box.parentElement;
    if (par && PG.ro) { PG.parOf.set(par, box); if (!PG.seen.has(par)) { PG.seen.add(par); PG.ro.observe(par); } }
  }
  const kids = pgKids(box);
  const fixedH = () => pgFixed(box);

  /* 1) hafif küçültme */
  let fixed = fixedH(), z = 1;
  const S0 = box.scrollHeight;
  for (let k = 0; k < 4; k++) {
    const S = box.scrollHeight;
    if (S <= H0 + 1) break;
    z *= Math.max(0.01, H0 - fixed - 4) / Math.max(1, S - fixed);
    z = Math.floor(z * 1000) / 1000;
    if (z < PG.MINZ) break;
    for (const c of kids) { pgSetZoom(c, z); if (!st.zoomed.includes(c)) st.zoomed.push(c); }
  }
  if (z >= PG.MINZ && box.scrollHeight <= H0 + 1) { box.classList.add("pg-z"); pgMeasured(box, st); return; }
  for (const c of st.zoomed) pgClearZoom(c);
  st.zoomed = [];
  /* yazı küçülünce kısalmayan (resimli) içerik: bütünüyle orantılı küçült */
  let f = Math.max(0.01, H0 - fixed - 4) / Math.max(1, S0 - fixed);
  for (let k = 0; k < 3 && f >= PG.MINZ; k++) {
    f = Math.floor(f * 1000) / 1000;
    for (const c of kids) { pgSetZoom(c, f, f); if (!st.zoomed.includes(c)) st.zoomed.push(c); }
    const S = box.scrollHeight;
    if (S <= H0 + 1) { box.classList.add("pg-z"); pgMeasured(box, st); return; }
    f *= Math.max(0.01, H0 - fixed - 4) / Math.max(1, S - fixed);
  }
  for (const c of st.zoomed) pgClearZoom(c);
  st.zoomed = [];

  /* 2) sayfalara böl */
  const bar = document.createElement("div");
  bar.className = "pg-bar"; bar.setAttribute("role", "navigation"); bar.setAttribute("aria-label", "Sayfalar");
  bar.innerHTML = `<button type="button" class="pg-b" data-pgd="-1" aria-label="Önceki sayfa"><svg class="ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button><span class="pg-n" aria-live="polite"></span><button type="button" class="pg-b" data-pgd="1" aria-label="Sonraki sayfa"><svg class="ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>`;
  const foot = [...box.children].find((c) => c.matches(".modal-foot, .ph-home"));
  box.insertBefore(bar, foot || null);
  st.bar = bar;
  box.classList.add("pg-on");
  /* sayfa çubuğu ve alt düğmeler kutunun dibinde dursun */
  { const cs = getComputedStyle(box); if (cs.display === "block" || (/flex/.test(cs.display) && cs.flexDirection === "column")) box.classList.add("pg-flex"); }
  fixed = fixedH();
  const br = box.getBoundingClientRect(), s = box.offsetHeight ? br.height / box.offsetHeight : 1;
  /* içteki sabit parçalar (iç kutunun sekmeleri gibi): her sayfada görünür, yükseklikleri sayfadan düşülür */
  const deep = new Set([...box.querySelectorAll(PG.PIN)].filter((pn) => {
    /* yalnız kutunun hemen içindeki iç kutunun (pencere gövdesi) sabit parçaları */
    if (pn.parentElement === box || pn.classList.contains("pg-bar") || !pn.parentElement.matches(PG.BOX) || pn.parentElement.parentElement !== box) return false;
    for (let n = pn.parentElement; n && n !== box; n = n.parentElement) if (n.classList.contains("pg-on") || n.classList.contains("pg-off")) return false;
    const pcs = getComputedStyle(pn);
    return pcs.display !== "none" && pcs.position !== "absolute" && pcs.position !== "fixed";
  }));
  let deepH = 0;
  for (const pn of deep) { const pcs = getComputedStyle(pn); deepH += pn.getBoundingClientRect().height / s + (parseFloat(pcs.marginTop) || 0) + (parseFloat(pcs.marginBottom) || 0); }
  const H = H0 - fixed - 2 - deepH;
  if (H < 48) {
    /* kutu çok küçük: bölmek yerine hepsini küçült */
    bar.remove(); st.bar = null; box.classList.remove("pg-on", "pg-flex");
    pgShrink(box, st, kids, H0, fixed);
    pgMeasured(box, st);
    return;
  }

  /* küçük kutularda sayfalar da biraz sıkı dizilir: daha az sayfa */
  st.pz = H0 < 470 ? 0.9 : 1;
  if (st.pz < 1) for (const c of kids) { pgSetZoom(c, st.pz); st.zoomed.push(c); }

  /* parçaları sırayla sayfalara yerleştir; sığmayan bir kabın içine inilerek sayfanın kalan boşluğu doldurulur */
  const atoms = [];
  let page = 0, start = null, last = null;
  const meas = (el, cs) => {
    const r = el.getBoundingClientRect();
    return { el, rt: r.top / s, top: (r.top - (parseFloat(cs.marginTop) || 0)) / s, bot: (r.bottom + (parseFloat(cs.marginBottom) || 0)) / s, pg: 0 };
  };
  const flow = (el, cs) => cs.display !== "none" && cs.position !== "absolute" && cs.position !== "fixed";
  /* boyu içeriğinden bağımsız iç kutu (telefon ekranı gibi) ya da kendi sayfaları olan iç kutu bölünmez */
  const fixedBox = (el) => {
    if (!el.matches(PG.BOX)) return false;
    if (el.classList.contains("pg-on") || el.classList.contains("pg-z")) return true;
    const h = el.offsetHeight; if (h < 60) return false;
    el.classList.add("pg-probe"); const h2 = el.offsetHeight; el.classList.remove("pg-probe");
    return h2 >= h - 1;
  };
  const splittable = (el, cs) => !el.matches(PG.ATOM) && !/inline/.test(cs.display) && [...el.children].some((c) => flow(c, getComputedStyle(c))) && !fixedBox(el);
  const put = (a) => { a.pg = page; atoms.push(a); last = a; };
  const breaks = new Set(), glue = new Set();
  const place = (el) => {
    if (el.matches(".pg-bar") || deep.has(el)) return;
    const cs = getComputedStyle(el);
    if (!flow(el, cs)) return;
    const a = meas(el, cs);
    if (start === null) start = a.top;
    if (breaks.has(el) && last && last.pg === page) { page++; start = a.top; put(a); return; }
    if (glue.has(el)) { put(a); return; }
    const sameRow = last && Math.abs(a.rt - last.rt) < 2;
    if (sameRow || a.bot - start <= H) { put(a); return; }
    const sp = splittable(el, cs);
    if (sp && H - (a.top - start) > 56) { for (const c of [...el.children]) place(c); return; }
    if (last) { page++; start = a.top; }
    if (sp && a.bot - start > H) { for (const c of [...el.children]) place(c); return; }
    put(a);
  };
  /* sabit parçalar (alt sekmeler, başlık) ölçerken akıştan çıkarılır; yükseklikleri zaten ayrıldı */
  const pins = [...box.children].filter((c) => c.matches(PG.PIN));
  pins.forEach((c) => c.classList.add("pg-off"));
  for (const c of kids) place(c);
  /* bir kabın yalnızca başı (başlık, etiket) sayfanın dibinde kaldıysa o baş da sonraki sayfaya geçer */
  for (let pass = 0; pass < 4; pass++) {
    let moved = false;
    for (let i = 0; i < atoms.length - 1; i++) {
      const a = atoms[i], b = atoms[i + 1];
      if (b.pg === a.pg) continue;
      let c = a.el.parentElement; while (c && c !== box && !c.contains(b.el)) c = c.parentElement;
      if (!c || c === box) continue;
      let j = i; while (j > 0 && atoms[j - 1].pg === a.pg && c.contains(atoms[j - 1].el)) j--;
      const onPage = atoms.filter((x) => x.pg === a.pg).length;
      if (a.bot - atoms[j].top > H * 0.3) continue;
      if (i - j + 1 >= onPage) {
        /* sayfada yalnız bir başlık kaldıysa ardından geleni yanına al; sığmazsa sayfa biraz küçülür */
        if (!glue.has(b.el)) { glue.add(b.el); moved = true; }
        continue;
      }
      breaks.add(atoms[j].el); moved = true;
    }
    if (!moved) break;
    atoms.length = 0; page = 0; start = null; last = null;
    for (const c of kids) place(c);
  }
  pins.forEach((c) => c.classList.remove("pg-off"));
  st.n = atoms.length ? atoms[atoms.length - 1].pg + 1 : 1; st.atoms = atoms;
  if (deep.size) {
    const all = Array.from({ length: st.n }, (_, k) => k);
    for (const pn of deep) for (let n = pn; n && n !== box; n = n.parentElement) { let set = st.vis.get(n); if (!set) st.vis.set(n, (set = new Set())); all.forEach((k) => set.add(k)); }
  }
  for (const a of atoms) {
    st.atomOf.set(a.el, a.pg);
    for (let n = a.el; n && n !== box; n = n.parentElement) {
      let set = st.vis.get(n); if (!set) st.vis.set(n, (set = new Set()));
      set.add(a.pg);
    }
  }
  if (st.n < 2) {
    /* bölünemedi (tek uzun parça): küçült */
    bar.remove(); st.bar = null; box.classList.remove("pg-on", "pg-flex");
    pgShrink(box, st, kids, H0, fixedH());
    pgMeasured(box, st);
    return;
  }
  pgShow(box, Math.min(pgRecall(box), st.n - 1));
}

/* her sayfada duran parçaların (başlık, alt düğmeler, sayfa çubuğu) ve iç boşlukların toplam yüksekliği */
function pgFixed(box) {
  const cs = getComputedStyle(box), br = box.getBoundingClientRect(), s = box.offsetHeight ? br.height / box.offsetHeight : 1;
  let f = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
  for (const c of box.children) {
    if (!c.matches(PG.PIN)) continue;
    const ccs = getComputedStyle(c);
    if (ccs.display === "none" || ccs.position === "absolute" || ccs.position === "fixed") continue;
    /* çubuğun üst boşluğu esnek (auto) olabilir; ölçerken yalnızca asıl boşluğu say */
    const mt = c.classList.contains("pg-bar") ? Math.min(8, parseFloat(ccs.marginTop) || 0) : (parseFloat(ccs.marginTop) || 0);
    f += c.getBoundingClientRect().height / s + mt + (parseFloat(ccs.marginBottom) || 0);
  }
  return f;
}
/* tüm görünür parçaları kutuya sığacak kadar küçültür */
function pgShrink(box, st, kids, H0, fixed) {
  /* sayfanın o anki görünüşü bütünüyle (genişliğiyle) küçültülür; böylece resimler de kısalır */
  const vis = kids.filter((c) => !c.classList.contains("pg-off") && c !== st.bar);
  if (!vis.length) return;
  const pz = st.pz || 1;
  let f = 1;
  for (let k = 0; k < 5 && box.scrollHeight > H0 + 1; k++) {
    f = Math.max(0.35 / pz, Math.floor(f * (Math.max(1, H0 - fixed) / Math.max(1, box.scrollHeight - fixed)) * 1000) / 1000);
    for (const c of vis) { pgSetZoom(c, pz * f, f); if (!st.zoomed.includes(c)) st.zoomed.push(c); }
    if (f <= 0.35 / pz) break;
  }
}
function pgMeasured(box, st) { st.w = box.clientWidth; st.h = box.clientHeight; }

function pgShow(box, i, dir) {
  const st = PG.state.get(box); if (!st || !st.bar) return;
  i = Math.max(0, Math.min(st.n - 1, i));
  st.i = i; pgRemember(box, i);
  for (const el of st.zoomed) pgClearZoom(el);
  st.zoomed = [];
  if (st.pz < 1) for (const c of pgKids(box)) if (c !== st.bar) { pgSetZoom(c, st.pz); st.zoomed.push(c); }
  for (const [el, set] of st.vis) el.classList.toggle("pg-off", !set.has(i));
  /* güvenlik: sayfa yine de taşarsa o sayfayı biraz küçült */
  { const thaw = pgFreeze(box);
    try { if (box.scrollHeight > box.clientHeight + 1) pgShrink(box, st, pgKids(box), box.clientHeight, pgFixed(box)); } finally { thaw(); } }
  const n = st.n;
  st.bar.querySelector(".pg-n").innerHTML = (n <= 7 ? Array.from({ length: n }, (_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("") : "") + `<b>${i + 1}</b><span>/ ${n}</span>`;
  st.bar.querySelector('[data-pgd="-1"]').disabled = i === 0;
  st.bar.querySelector('[data-pgd="1"]').disabled = i === n - 1;
  st.bar.classList.toggle("last", i === n - 1);
  pgMeasured(box, st);
  if (dir && !(typeof fxReduced === "function" && fxReduced())) {
    for (const k of pgKids(box)) if (!k.classList.contains("pg-off") && k.animate) k.animate([{ opacity: 0.25, transform: `translateY(${dir > 0 ? 10 : -10}px)` }, { opacity: 1, transform: "none" }], { duration: 200, easing: "ease-out" });
  }
}
function pgGo(box, d) {
  const st = box && PG.state.get(box); if (!st || !st.bar) return false;
  const j = st.i + d;
  if (j < 0 || j >= st.n) return false;
  pgShow(box, j, d);
  if (typeof SFX !== "undefined" && SFX.click) SFX.click();
  return true;
}
/* bir öğenin bulunduğu sayfaya geç (öğretici vurgusu, "göster" bağlantıları) */
function pgReveal(el) {
  for (let box = el.closest(".pg-on"); box; box = box.parentElement && box.parentElement.closest(".pg-on")) {
    const st = PG.state.get(box); if (!st) continue;
    let p = -1;
    for (let n = el; n && n !== box; n = n.parentElement) { const v = st.atomOf.get(n); if (v != null) { p = v; break; } }
    if (p < 0) for (const a of st.atoms) if (el.contains(a.el)) { p = a.pg; break; }
    if (p >= 0 && p !== st.i) pgShow(box, p);
  }
}
const pgSIV = Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView = function (o) { try { pgReveal(this); } catch (e) {} return pgSIV.call(this, o); };

/* yatayda taşan şeritler (üst çubuktaki göstergeler) kaydırılmaz, küçülür */
PG.HBOX = ".hud-stats";
function pgHFit(box) {
  if (!box.isConnected || !box.clientWidth) return;
  const kids = [...box.children];
  kids.forEach((c) => (c.style.zoom = ""));
  for (let k = 0; k < 3 && box.scrollWidth > box.clientWidth + 1; k++) {
    const cur = parseFloat(kids[0] && kids[0].style.zoom) || 1;
    const z = Math.max(0.55, Math.floor(cur * (box.clientWidth / box.scrollWidth) * 1000) / 1000);
    kids.forEach((c) => (c.style.zoom = String(z)));
  }
}
function pgHFitAll() { document.querySelectorAll(PG.HBOX).forEach(pgHFit); }

/* sıradaki kutuları en içtekinden başlayarak sığdır */
function pgFlush(set) {
  const list = [...set].filter((b) => b.isConnected);
  set.clear();
  list.sort((a, b) => pgDepth(b) - pgDepth(a));
  for (const b of list) { try { pgFit(b); } catch (e) { console.warn(e); } }
}
function pgQueueUp(el) { for (let b = el && el.closest(PG.BOX); b; b = b.parentElement && b.parentElement.closest(PG.BOX)) PG.q.add(b); }
function pgRefitAll() { pgHFitAll(); document.querySelectorAll(PG.BOX).forEach((b) => PG.q.add(b)); pgFlush(PG.q); }

const pgClassDiff = (a, b) => {
  const A = new Set(String(a || "").split(/\s+/).filter((x) => x && !x.startsWith("pg-"))), B = new Set(String(b || "").split(/\s+/).filter((x) => x && !x.startsWith("pg-")));
  if (A.size !== B.size) return true;
  for (const x of A) if (!B.has(x)) return true;
  return false;
};
PG.mo = new MutationObserver((recs) => {
  for (const r of recs) {
    const t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
    if (!t || t.closest(".pg-bar")) continue;
    if (r.type === "attributes") {
      if (r.attributeName === "class" ? !pgClassDiff(r.oldValue, t.getAttribute("class")) : false) continue;
      if (t.closest(PG.BOX) || t.querySelector(PG.BOX)) { pgQueueUp(t); t.querySelectorAll && t.querySelectorAll(PG.BOX).forEach((b) => PG.q.add(b)); }
      continue;
    }
    const hb = t.closest(PG.HBOX); if (hb && !PG.hq) { PG.hq = true; queueMicrotask(() => { PG.hq = false; pgHFit(hb); }); }
    let rel = false;
    for (const n of r.addedNodes) if (n.nodeType === 1 && !n.classList.contains("pg-bar")) { rel = true; if (n.matches(PG.BOX)) PG.q.add(n); n.querySelectorAll(PG.BOX).forEach((b) => PG.q.add(b)); }
    for (const n of r.removedNodes) if (n.nodeType === 1 && !n.classList.contains("pg-bar")) rel = true;
    if (rel) pgQueueUp(t);
  }
  if (PG.q.size) pgFlush(PG.q);
});
PG.mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "open"], attributeOldValue: true });

/* boyut değişince (panel büyütüldü, ekran döndü) yeniden hesapla; sürüklerken bekle */
if (window.ResizeObserver) PG.ro = new ResizeObserver((ents) => {
  for (const e of ents) {
    const t = e.target, kid = PG.parOf.get(t);
    if (kid) {
      const sz = t.clientWidth + "x" + t.clientHeight, old = PG.psz.get(t); PG.psz.set(t, sz);
      if (old && old !== sz && kid.isConnected && PG.state.has(kid)) PG.roQ.add(kid);
      if (!t.matches(PG.BOX)) continue;
    }
    const st = PG.state.get(t);
    if (st && st.w === t.clientWidth && st.h === t.clientHeight) continue;
    if (t.matches(PG.BOX)) PG.roQ.add(t);
  }
  if (!PG.roQ.size) return;
  clearTimeout(PG.roT);
  PG.roT = setTimeout(function run() {
    if (document.querySelector(".side.dragging")) { PG.roT = setTimeout(run, 120); return; }
    pgFlush(PG.roQ);
  }, 110);
});
let pgWinT = 0;
addEventListener("resize", () => { clearTimeout(pgWinT); pgWinT = setTimeout(pgRefitAll, 150); });
if (document.fonts && document.fonts.ready) { document.fonts.ready.then(() => pgRefitAll()); document.fonts.addEventListener && document.fonts.addEventListener("loadingdone", () => { clearTimeout(pgWinT); pgWinT = setTimeout(pgRefitAll, 60); }); }
document.addEventListener("load", (e) => { if (e.target && e.target.tagName === "IMG") { pgQueueUp(e.target); pgFlush(PG.q); } }, true);

/* gezinme: düğmeler, tekerlek, parmakla yukarı-aşağı */
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest(".pg-bar [data-pgd]");
  if (!b) return;
  e.stopPropagation(); e.preventDefault();
  pgGo(b.closest(".pg-on"), +b.dataset.pgd);
}, true);
document.addEventListener("wheel", (e) => {
  const box = e.target.closest && e.target.closest(".pg-on"); if (!box) return;
  const st = PG.state.get(box); if (!st) return;
  const now = performance.now();
  if (now - st.t > 600) st.acc = 0;
  st.acc += e.deltaY; st.t2 = now;
  if (Math.abs(st.acc) > 70 && now - (st.flip || 0) > 380) { if (pgGo(box, st.acc > 0 ? 1 : -1)) st.flip = now; st.acc = 0; }
  st.t = now;
}, { passive: true });
let pgTouch = null;
document.addEventListener("touchstart", (e) => {
  const box = e.touches.length === 1 && e.target.closest && !e.target.closest("input, textarea, select, [data-noswipe]") && e.target.closest(".pg-on");
  pgTouch = box ? { box, x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now() } : null;
}, { passive: true });
document.addEventListener("touchend", (e) => {
  if (!pgTouch) return;
  const c = e.changedTouches[0], dx = c.clientX - pgTouch.x, dy = c.clientY - pgTouch.y, dt = performance.now() - pgTouch.t, box = pgTouch.box;
  pgTouch = null;
  if (Math.abs(dy) > 45 && Math.abs(dy) > Math.abs(dx) * 1.5 && dt < 800) pgGo(box, dy < 0 ? 1 : -1);
}, { passive: true });
document.addEventListener("touchcancel", () => (pgTouch = null), { passive: true });

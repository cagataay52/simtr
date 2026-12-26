/* SANDIK — dosya başlığı ve alt sekmeler.
   Her bölüm bir dosyada açılır. Dosyanın başında sabit bir başlık durur: bölümün adı, "Bölümler" düğmesi ve kapatma
   düğmesi. Uzun bölümler alt sekmelere ayrılır (Ülke: Eylemler, Hedef, Yönetim, Haber); içerikteki sg() işaretleri
   ondan sonra gelen kartların hangi alt sekmede olduğunu söyler. Bütün kartlar çizilir, yalnız seçili alt sekmeninkiler
   görünür. "Bölümler" düğmesi bütün kart başlıklarını listeler; birine dokununca o kartın alt sekmesi ve sayfası açılır.
   Başlık, sekmeler ve liste "pg-quiet" taşır: içleri değişince sayfalar yeniden hesaplanmaz. */

const MW_NAME = { il: "İller", ulke: "Ülke", meclis: "Meclis", parti: "Parti", anket: "Anketler", haber: "Haberler", dunya: "Dünya" };
const MW = { secs: [], box: null, open: false, tab: "" };

/* bir kartın başlığı: simge ve yalın ad ("Belediyelerimiz · 31" → "Belediyelerimiz") */
function mwTitleOf(k) {
  if (k.matches(".party-banner")) return { t: "Parti kimliği", ic: icon("flag") };
  if (k.matches(".paper")) return { t: "Gazete", ic: icon("news") };
  if (k.querySelector(":scope > .leader-card")) return { t: "Genel başkan", ic: icon("users") };
  const h = k.querySelector(":scope > h3, :scope > h2, :scope > .card-h h3, :scope > header h3");
  if (!h) return null;
  /* başlığın kendi yazısı; içindeki sayaç, rozet ve küçük notlar alınmaz */
  let t = [...h.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ");
  if (!t.trim()) { const c = h.cloneNode(true); c.querySelectorAll("small, .muted, .badge, .tier-key, button, svg").forEach((x) => x.remove()); t = c.textContent; }
  t = t.replace(/\s+/g, " ").trim().split(" · ")[0].trim();
  if (!t) return null;
  if (t.length > 30) t = t.slice(0, 29).replace(/\s+\S*$/, "") + "…";
  const sv = h.querySelector("svg.ic");
  return { t, ic: sv ? sv.outerHTML : icon("doc") };
}

/* bölümler: başlıklı her üst düzey parça bir bölüm başlatır; başlıksız parçalar öncekine eklenir */
function mwSections(el) {
  const out = [];
  for (const k of [...el.children]) {
    if (k.matches(".pg-pin, .pg-bar, .mw-toc, script, style, template") || k.classList.contains("hidden")) continue;
    const h = mwTitleOf(k);
    if (h) out.push({ root: k, t: h.t, ic: h.ic, pg: 0 });
  }
  return out;
}

/* ---------- alt sekmeler ---------- */
/* içerikte alt sekme başlatır; aynı anahtar birden çok kez kullanılabilir */
const sg = (k, n) => `<i class="sg-mk" data-sg="${k}" data-n="${n}"></i>`;
const SG_NEWS = ["haber", "Haber"];
/* işaretlere göre kartları alt sekmelere ayırır; tek alt sekme varsa çubuk çizilmez */
function sgBuild(el) {
  const mk = el.querySelectorAll(":scope > .sg-mk"), nav = UI.tab === "ulke" || UI.tab === "haber";
  if (!mk.length && !nav) return null;
  const L = [], n = {};
  let cur = null;
  for (const c of [...el.children]) {
    if (c.classList.contains("sg-mk")) { cur = c.dataset.sg; if (!L.some((x) => x[0] === cur)) L.push([cur, c.dataset.n]); c.remove(); continue; }
    if (cur) { c.dataset.sg = cur; n[cur] = (n[cur] || 0) + 1; }
  }
  let list = L.filter(([k]) => n[k]);
  if (nav) list = [...(UI.tab === "haber" ? SG_ULKE : list), SG_NEWS];
  if (list.length < 2) return null;
  UI.seg = UI.seg || {};
  if (UI.tab !== "haber" && !list.some(([k]) => k === UI.seg[UI.tab])) UI.seg[UI.tab] = list[0][0];
  const on = UI.tab === "haber" ? "haber" : UI.seg[UI.tab];
  sgPaint(el, on);
  const bar = document.createElement("div");
  bar.className = "sgbar pg-pin pg-quiet"; bar.setAttribute("role", "tablist");
  bar.innerHTML = list.map(([k, t]) => `<button type="button" role="tab" aria-selected="${k === on}" class="${k === on ? "on" : ""}"${k === "haber" ? ` data-tab="haber"` : ` data-sgk="${k}"`}>${t}</button>`).join("");
  return bar;
}
function sgPaint(el, on) {
  let first = true;
  for (const c of el.children) if (c.dataset.sg) { const off = c.dataset.sg !== on; c.classList.toggle("sg-off", off); c.classList.toggle("pg-1st", !off && first); if (!off) first = false; }
}
/* alt sekmeyi değiştirir: içerik yeniden çizilmez */
function sgShow(k, quiet) {
  const el = document.getElementById("panel"), bar = el && el.querySelector(":scope > .sgbar"); if (!bar) return;
  if (UI.tab === "haber") { UI.tab = "ulke"; UI.seg.ulke = k; renderPanel(); tutEvent("tab:ulke"); return; }
  if (UI.seg[UI.tab] === k) return;
  UI.seg[UI.tab] = k;
  sgPaint(el, k);
  bar.querySelectorAll("[data-sgk]").forEach((b) => { const o = b.dataset.sgk === k; b.classList.toggle("on", o); b.setAttribute("aria-selected", o ? "true" : "false"); });
  pgRemember(el, 0);
  if (!quiet && typeof watchOffscreen === "function") watchOffscreen(el);
}
const SG_ULKE = [["eylem", "Eylemler"], ["hedef", "Hedef"], ["yonet", "Yönetim"]];

/* ---------- dosya başlığı ---------- */
function mwHeadHTML(n) {
  const tab = TABS.find(([k]) => k === UI.tab) || TABS[0], st = UI.tab === "il" && UI.sel ? PROVS[UI.sel] : null;
  return `${st ? `<span class="mw-pl"><i>TR</i>${String(UI.sel).padStart(2, "0")}</span>` : ""}<div class="mw-t"><b>${esc(st ? st.name : navOf(UI.tab) !== UI.tab ? "Ülke" : MW_NAME[UI.tab] || tab[1])}</b>${st ? `<small>${REGIONS[st.reg]} · ${fmtPop(st.pop)}</small>` : ""}</div>
    ${n ? `<button type="button" class="mw-tb" aria-haspopup="dialog" aria-expanded="false" title="Bu dosyadaki bölümler" aria-label="Bölümler">${icon("list", 20, 2)}<span>Bölümler</span></button>` : ""}
    <button type="button" class="mw-cl" aria-label="Dosyayı kapat">${icon("close", 22, 2.2)}</button>`;
}
function mwTocHTML() {
  return `<div class="mw-th"><b>Bölümler</b><button type="button" class="mw-x" aria-label="Kapat">${icon("close", 18, 2.2)}</button></div><div class="mw-tg">${MW.secs.map((s, i) => `<button type="button" data-mwi="${i}" data-pg=""><span class="mw-si">${s.ic}</span><span class="mw-sn">${esc(s.t)}</span></button>`).join("")}</div>`;
}

/* renderPanel içinden: içerik yazıldıktan hemen sonra */
function mwBuild(el) {
  MW.open = false; MW.box = null; MW.tab = UI.tab;
  el.pgHook = null;
  el.dataset.dt = UI.tab === "il" && UI.sel ? UI.dtab : "";
  const bar = sgBuild(el), sub = el.querySelector(":scope > .dtabs"), dh = el.querySelector(":scope > .w-dossier > .w-dh");
  /* il ve ülke dosyalarında bölüm listesi yok: içerik kısa, il dosyasının kendi alt sekmeleri var */
  MW.secs = (UI.tab === "il" && UI.sel) || dh ? [] : mwSections(el);
  if (MW.secs.length < 3) MW.secs = [];
  el.classList.toggle("pg-pack", MW.secs.length > 0);
  if (!bar) { const c = [...el.children].find((x) => x !== sub); if (c) c.classList.add("pg-1st"); }
  const head = document.createElement("div");
  head.className = "mw-head pg-pin pg-quiet";
  head.innerHTML = mwHeadHTML(MW.secs.length);
  /* ülke dosyasının başlığı (geri düğmesi, bayrak, ad) dosyanın başlığı olur */
  if (dh) { head.querySelector(".mw-t").replaceWith(dh); }
  if (sub) el.prepend(sub);
  if (bar) el.prepend(bar);
  el.prepend(head);
}
/* bölüm listesi ve sayfa kancası */
function mwAfter(el) {
  if (!MW.secs.length) return;
  const toc = document.createElement("div");
  toc.className = "mw-toc pg-pin pg-quiet"; toc.setAttribute("role", "dialog"); toc.setAttribute("aria-label", "Bölümler");
  toc.innerHTML = mwTocHTML();
  el.append(toc);
  MW.box = el;
  el.pgHook = () => mwSync();
}

/* bölüm listesindeki işaretler: hangi bölüm hangi sayfada (yalnız liste açılırken ve açıkken hesaplanır) */
function mwSync() {
  const box = MW.box; if (!MW.open || !box || !box.isConnected) return;
  const st = PG.state.get(box), paged = !!(st && st.bar), cur = st ? st.i : 0;
  MW.secs.forEach((s, i) => {
    const off = s.root.classList.contains("sg-off");
    s.pg = off ? -1 : paged ? pgPageOf(s.root, box) : 0;
    const b = document.querySelector(`.mw-toc [data-mwi="${i}"]`);
    if (b) { b.classList.toggle("pg-here", !off && (!paged || s.pg === cur)); b.dataset.pg = paged && s.pg >= 0 ? String(s.pg + 1) : ""; }
  });
}

function mwToggle(o) {
  const toc = document.querySelector("#panel .mw-toc"); if (!toc) return;
  MW.open = o == null ? !MW.open : o;
  if (MW.open) mwSync();
  toc.classList.toggle("pg-show", MW.open);
  if (MW.open) pgFit(toc);
  document.querySelectorAll(".mw-tb").forEach((b) => b.setAttribute("aria-expanded", MW.open ? "true" : "false"));
  if (MW.open) { const f = toc.querySelector(".pg-here") || toc.querySelector("[data-mwi]"); if (f) setTimeout(() => f.focus({ preventScroll: true }), 30); }
}

function mwGo(i) {
  const s = MW.secs[i]; if (!s || !s.root.isConnected) return;
  mwToggle(false);
  pgReveal(s.root);
  if (typeof SFX !== "undefined") SFX.click();
  s.root.classList.remove("pg-flash"); void s.root.offsetWidth; s.root.classList.add("pg-flash");
  setTimeout(() => s.root.classList.remove("pg-flash"), 1300);
}

function bindMW() {
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (t.closest(".mw-tb")) { SFX.click(); mwToggle(); return; }
    if (t.closest(".mw-cl")) { SFX.click(); if (sheetMode()) setSheet("min"); else setBook(false); return; }
    const g = t.closest(".sgbar button");
    if (g) {
      SFX.click();
      if (g.dataset.tab) { if (UI.tab !== g.dataset.tab) { UI.tab = g.dataset.tab; renderPanel(); tutEvent("tab:" + UI.tab); } }
      else { sgShow(g.dataset.sgk); tutEvent("sg:" + g.dataset.sgk); }
      return;
    }
    if (t.closest(".mw-toc .mw-x")) { SFX.click(); mwToggle(false); return; }
    const b = t.closest(".mw-toc [data-mwi]"); if (b) { mwGo(+b.dataset.mwi); return; }
    if (MW.open && !t.closest(".mw-toc")) mwToggle(false);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && MW.open) { e.stopPropagation(); mwToggle(false); } }, true);
}

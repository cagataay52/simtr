/* SANDIK — kaydırmasız arayüz.
   Panel ve pencereler hiç kaydırılmaz. Yazılar okunur boyda kalsın diye küçültülmez (en çok %3);
   sığmayan içerik sayfalara bölünür. Sayfalar alttaki "‹ 1 / 3 ›" çubuğuyla, fare tekerleğiyle ya da
   parmakla yukarı-aşağı kaydırma hareketiyle değişir. Her ekranda kendiliğinden çalışır: içerik değişince,
   pencere açılınca ya da ekran boyutu değişince yeniden hesaplanır. */

const PG = {
  /* kaydırılabilen her kutu */
  BOX: ".panel, .modal, .modal-body, .cr-body, .el-res, .eot-pre, .bs-hall, .bs-doc, .mm-list, .search-res, .ph-scr, .st-body, .ts-r, .mw-toc",
  /* her sayfada görünen parçalar: başlık, alt sekmeler, alt düğmeler */
  PIN: ".modal-hero, .modal-foot, .dtabs, .bs-seg, .bs-top, .ph-bar, .sm-app, .ph-home, .pg-bar, .pg-pin",
  /* bölünmeyen parçalar */
  ATOM: "svg, canvas, img, video, button, input, select, textarea, label, figure, table, a, .scene, .avatar, .pg-atom, .kv > div, .w-reg-st > div, .mk-t, .mk-tr > div, .ag-grp, .ts-item, .ts-stat",
  /* yer açmak gerekince yazılardan önce küçülen resimler */
  PIC: ".cab-pic, .hq-pic, .party-banner, .gl-wall, .alb-stack, .scene, .dossier-head, .cab-stage, .hq-stage, svg.avatar, svg, img, canvas",
  /* ara başlıklar: sayfanın dibinde tek başına kalmaz */
  HEAD: "h2, h3, h4, h5, .pg-head, .nf-month",
  /* yalnız küçültme ile sığdırılacak en düşük oran; daha fazlası gerekirse sayfalara bölünür */
  MINZ: 0.97,
  /* bir bölümün bölünmeden tek sayfada gösterilmesi için inilebilecek en düşük oran */
  SECZ: 0.97,
  /* kısa bir girişle sonraki bölüm aynı sayfada dursun diye sayfanın inebileceği oran */
  GLUEZ: 0.97,
  state: new WeakMap(), mem: new Map(), wmem: new WeakMap(), seen: new WeakSet(), zoom: new WeakMap(), parOf: new WeakMap(), psz: new WeakMap(), lt: new WeakMap(), rck: new WeakMap(),
  q: new Set(), roQ: new Set(), roP: new Set(), roT: 0,
};

const pgKids = (box) => [...box.children].filter((c) => !c.matches(PG.PIN) && !c.classList.contains("sg-off"));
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
    if (st.tops) for (const el of st.tops) el.classList.remove("pg-top");
    if (st.lock) box.style.height = st.lockPrev;
    PG.state.delete(box);
  }
  box.querySelectorAll(":scope > .pg-bar").forEach((b) => b.remove());
  box.classList.remove("pg-on", "pg-z", "pg-flex");
}

/* ölçerken giriş animasyonları (kayarak gelen satırlar) yerlerini şaşırtmasın: anlık olarak sonlarına alınır, ölçümden sonra kaldıkları yerden sürer */
/* belgedeki animasyonlar bir kez alınır, yalnız kutuların içindekiler ve kapları (kitap açılışı, pencere girişi, panelin
   açılıp büyümesi) ayıklanır. Önce hepsi okunur, sonra hepsi sona alınır: okuma ile yazma iç içe olursa her animasyon için
   bütün yerleşim yeniden hesaplanır. */
/* kutunun kendisinde ya da kabında yalnız saydamlık ve dönüşüm oynatan animasyonlar (pencerenin açılırken büyümesi,
   arka planın belirmesi) ölçüme karışmaz: ölçek zaten hesaba katılır. Bunlar dondurulmaz; dondurulsalardı, kutu her
   karede yeniden sığdırıldığında animasyon her seferinde başa sarılır ve hiç başlayamazdı. */
const PG_PAINT = new Set(["opacity", "transform", "translate", "scale", "rotate", "filter", "color", "background-color", "box-shadow", "offset", "composite", "easing", "computedOffset"]);
PG.paintOnly = new WeakMap();
function pgPaintOnly(a) {
  let v = PG.paintOnly.get(a);
  if (v === undefined) {
    v = false;
    try { v = a.effect.getKeyframes().every((k) => Object.keys(k).every((p) => PG_PAINT.has(p))); } catch (e) {}
    PG.paintOnly.set(a, v);
  }
  return v;
}
function pgFreeze(boxes) {
  boxes = Array.isArray(boxes) ? boxes : [boxes];
  let list = [];
  try { list = document.getAnimations ? document.getAnimations() : []; } catch (e) {}
  const pick = [], root = document.documentElement;
  for (const a of list) {
    const ef = a.effect, tg = ef && ef.target;
    if (!tg || tg === root) continue;
    let inner = false, outer = false;
    for (const box of boxes) { if (tg !== box && box.contains(tg)) { inner = true; break; } if (tg === box || tg.contains(box)) outer = true; }
    if (!inner && !(outer && !pgPaintOnly(a))) continue;
    if (a.playState === "finished") continue;
    const t = ef.getComputedTiming ? ef.getComputedTiming() : null;
    if (!t || !isFinite(t.endTime)) continue;
    pick.push([a, a.currentTime, a.playState, t.endTime]);
  }
  for (const [a, , , end] of pick) { try { a.currentTime = end; } catch (e) {} }
  return () => { for (const [a, ct, ps] of pick) { try { a.currentTime = ct; if (ps === "running") a.play(); } catch (e) {} } };
}

/* kutuyu sığdırır: sığıyorsa dokunmaz, biraz taşıyorsa küçültür, çok taşıyorsa sayfalara böler */
function pgFit(box, P, frozen) {
  if (!box.isConnected) return;
  if (P === undefined) P = pgPlanPrep(box);
  const thaw = frozen ? null : pgFreeze(box);
  try { if (!(P && pgPlanOk(box, P))) pgFit0(box); } finally { if (thaw) thaw(); }
  if (box.classList.contains("pg-box")) pgLater(box);
  if (box.pgHook) try { box.pgHook(-1); } catch (e) { console.warn(e); }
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
function pgMakeBar() {
  const bar = document.createElement("div");
  bar.className = "pg-bar"; bar.setAttribute("role", "navigation"); bar.setAttribute("aria-label", "Sayfalar");
  bar.innerHTML = `<button type="button" class="pg-b" data-pgd="-1" aria-label="Önceki sayfa"><svg class="ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button><span class="pg-n" aria-live="polite"></span><button type="button" class="pg-b" data-pgd="1" aria-label="Sonraki sayfa"><svg class="ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>`;
  return bar;
}
function pgBarState(st, i) {
  const n = st.n;
  st.bar.querySelector(".pg-n").innerHTML = (n <= 7 ? Array.from({ length: n }, (_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("") : "") + `<b>${i + 1}</b><span>/ ${n}</span>`;
  st.bar.querySelector('[data-pgd="-1"]').disabled = i === 0;
  st.bar.querySelector('[data-pgd="1"]').disabled = i === n - 1;
  st.bar.classList.toggle("last", i === n - 1);
}

function pgFit0(box) {
  pgReset(box);
  /* görünmeyen kutu (kapalı bölüm listesi, gizli sayfadaki iç kutu) ölçülmeden atlanır: ölçmek bütün yerleşimi hesaplatır */
  if (box.checkVisibility && !box.checkVisibility()) return;
  if (!box.getClientRects().length || box.clientHeight < 40 || box.closest(".pg-off")) return;
  if (!PG.seen.has(box)) { PG.seen.add(box); PG.ro && PG.ro.observe(box); }
  /* kendisi kaydırmayan kutular (taşan süsler, oklar) dokunulmadan kalır */
  box.classList.remove("pg-box");
  if (!/auto|scroll|hidden/.test(getComputedStyle(box).overflowY) || box.scrollHeight <= box.clientHeight + 1) return;
  box.classList.add("pg-box");
  const st = { vis: new Map(), zoomed: [], atoms: [], atomOf: new Map(), n: 1, i: 0, bar: null, lock: false, lockPrev: "", acc: 0, t: 0 };
  PG.state.set(box, st);
  const H0 = box.clientHeight;
  st.h0 = H0;
  /* içeriğe göre boyu değişen kutular (pencereler) sayfa değişirken zıplamasın */
  if (!box.matches(".panel") && !box.style.height) {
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
  const bar = pgMakeBar();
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

  /* parçaları sırayla sayfalara yerleştir; sığmayan bir kabın içine inilerek sayfanın kalan boşluğu doldurulur */
  const atoms = [];
  let page = 0, start = null, last = null;
  const meas = (el, cs) => {
    const r = el.getBoundingClientRect();
    return { el, rt: r.top / s, top: (r.top - (parseFloat(cs.marginTop) || 0)) / s, bot: (r.bottom + (parseFloat(cs.marginBottom) || 0)) / s, pg: 0 };
  };
  /* bölünen bir kartın iç boşlukları her sayfada yeniden yer tutar: üstte ve altta kaç piksel. Sayfanın ilk parçasının üst
     boşluğu atılır, bölüm kartının üst payı kısalır (pg-top sınıfı, css/modern.css) */
  const panel = box.matches(".panel"), num = (v) => parseFloat(v) || 0, bz = box.currentCSSZoom || 1, pads = new Map(), TOP = 4;
  const zof = (el) => (el.currentCSSZoom || 1) / bz;
  const secCard = (el) => panel && el.parentElement === box && el.classList.contains("card");
  const padOf = (el) => {
    const q = el.parentElement; if (!q || q === box) return [0, 0];
    let v = pads.get(q); if (v) return v;
    const cs = getComputedStyle(q), z = zof(q), up = padOf(q);
    v = [up[0] + ((secCard(q) ? Math.min(TOP, num(cs.paddingTop)) : num(cs.paddingTop)) + num(cs.borderTopWidth)) * z, up[1] + (num(cs.paddingBottom) + num(cs.borderBottomWidth) + num(cs.marginBottom)) * z];
    pads.set(q, v); return v;
  };
  const begin = (el, cs, a) => a.rt - padOf(el)[0] + (secCard(el) ? Math.max(0, num(cs.paddingTop) - TOP) * zof(el) : 0);
  const flow = (el, cs) => cs.display !== "none" && cs.position !== "absolute" && cs.position !== "fixed";
  /* boyu içeriğinden bağımsız iç kutu (telefon ekranı gibi) ya da kendi sayfaları olan iç kutu bölünmez */
  const fixedBox = (el) => {
    if (!el.matches(PG.BOX)) return false;
    if (el.classList.contains("pg-on") || el.classList.contains("pg-z")) return true;
    const h = el.offsetHeight; if (h < 60) return false;
    el.classList.add("pg-probe"); const h2 = el.offsetHeight; el.classList.remove("pg-probe");
    return h2 >= h - 1;
  };
  /* kısa satırlar (100 pikselden alçak) ortadan bölünmez */
  const splittable = (el, cs) => !el.matches(PG.ATOM) && el.getBoundingClientRect().height / s > 100 && !/inline/.test(cs.display) && [...el.children].some((c) => flow(c, getComputedStyle(c))) && !fixedBox(el);
  const put = (a) => { a.pg = page; atoms.push(a); last = a; };
  /* başlığın yanında durması için gereken en az yükseklik: bölünebilen kabın ilk parçası */
  const firstH = (el, cs) => {
    const t0 = el.getBoundingClientRect().top;
    for (let n = 0; n < 4 && splittable(el, cs); n++) { const c = [...el.children].find((x) => flow(x, getComputedStyle(x))); if (!c) break; el = c; cs = getComputedStyle(c); }
    return (el.getBoundingClientRect().bottom - t0) / s;
  };
  /* parçanın içindeki en yüksek geniş resim: yer açmak için yarıya kadar küçülebilir (yazının yanındaki portre yer açmaz) */
  const picH = (el) => { let h = 0; const w = el.getBoundingClientRect().width; for (const e of el.matches(PG.PIC) ? [el] : el.querySelectorAll(PG.PIC)) { const r = e.getBoundingClientRect(); if (r.width > w * 0.5) h = Math.max(h, r.height / s); } return h > 70 ? h : 0; };
  const breaks = new Set(), glue = new Set(), cut = new Set(), kwn = new Set(), taken = new Set();
  /* menü pencerelerinde (pg-pack) sığmayan bölüm yeni sayfaya geçerken sayfanın kalan boşluğu
     sonraki küçük bölümlerle doldurulur: yarısı boş sayfa kalmaz */
  const pack = box.classList.contains("pg-pack");
  const fill = (el) => {
    if (!pack || el.parentElement !== box || !last || last.pg !== page) return;
    let room = H - (last.bot - start);
    if (room < H * 0.2) return;
    for (let j = kids.indexOf(el) + 1; j < kids.length && room >= 40; j++) {
      const c = kids[j];
      if (taken.has(c) || breaks.has(c) || glue.has(c) || c.matches(PG.HEAD)) continue;
      const ccs = getComputedStyle(c); if (!flow(c, ccs)) continue;
      const a = meas(c, ccs), h = a.bot - a.top;
      if (h > room) continue;
      taken.add(c); put(a); room -= h;
    }
  };
  const place = (el) => {
    if (el.matches(".pg-bar") || deep.has(el) || taken.has(el)) return;
    const cs = getComputedStyle(el);
    if (!flow(el, cs)) return;
    /* kendi kutusu olmayan kap: çocukları doğrudan yerleşir */
    if (cs.display === "contents") { for (const c of [...el.children]) place(c); return; }
    const a = meas(el, cs), end = a.bot + padOf(el)[1];
    if (start === null) start = begin(el, cs, a);
    /* yan sütunun üstte başlayan parçası (ızgara sırası belge sırasından farklıysa) sayfanın başını yukarı çeker */
    else if (last && last.pg === page && a.rt < last.rt - 2) start = Math.min(start, begin(el, cs, a));
    if (breaks.has(el) && last && last.pg === page) { page++; start = begin(el, cs, a); put(a); return; }
    if (glue.has(el)) {
      let ph = picH(el); for (let k = atoms.length - 1; k >= 0 && atoms[k].pg === page; k--) ph = Math.max(ph, picH(atoms[k].el));
      if ((end - start) * PG.GLUEZ <= H || end - start - ph * 0.45 <= H) { put(a); return; }
    }
    const sameRow = last && Math.abs(a.rt - last.rt) < 2, used = last && last.pg === page;
    if (sameRow && end - start > H && used && splittable(el, cs)) { for (const c of [...el.children]) place(c); return; }
    /* ara başlık sayfanın dibinde tek başına kalmaz: altındaki bölüm (ilk parçası) sığmıyorsa onunla birlikte sonraki sayfaya geçer */
    if (!sameRow && used && end - start <= H && el.matches(PG.HEAD)) {
      const nx = el.nextElementSibling, ncs = nx && getComputedStyle(nx);
      if (nx && flow(nx, ncs)) {
        const nr = nx.getBoundingClientRect(), pb = padOf(el)[1], nh = nr.height / s + pb, rm = H - ((nr.top - (parseFloat(ncs.marginTop) || 0)) / s - start), sp = splittable(nx, ncs);
        const moves = nh > rm && (!sp || (nh * PG.SECZ <= H && !cut.has(nx) && rm < H * 0.28));
        if (moves || Math.min(nh, firstH(nx, ncs) + pb) > rm) { kwn.add(el); page++; start = begin(el, cs, a); put(a); return; }
      }
    }
    if (sameRow || end - start <= H) {
      /* aynı satırdaki bölünemeyen uzun kardeş sığmıyorsa satır bütünüyle sonraki sayfaya geçer */
      if (!sameRow && used && H - (a.top - start) < H * 0.6) {
        let re = 0;
        for (let n = el.nextElementSibling; n; n = n.nextElementSibling) {
          const ncs = getComputedStyle(n); if (!flow(n, ncs)) continue;
          const r = n.getBoundingClientRect(); if (Math.abs(r.top / s - a.rt) > 2) break;
          if (!splittable(n, ncs)) re = Math.max(re, r.bottom / s + padOf(n)[1]);
        }
        if (re - start > H && re - a.top <= H) { page++; start = begin(el, cs, a); }
      }
      put(a); return;
    }
    const sp = splittable(el, cs), room = H - (a.top - start), top = el.parentElement === box;
    const whole = !sp || ((end - a.top) * PG.SECZ <= H && !cut.has(el));
    /* tek sayfaya sığan bölüm, sayfada çok yer kalmadıkça bölünmez: yeni sayfaya geçer. Yer çoksa bölünüp o yeri doldurur. */
    if (!sp || (whole && (!used || room < H * (top ? (H > 440 ? 0.36 : 0.5) : 0.28)))) {
      if (used) { fill(el); page++; start = begin(el, cs, a); }
      put(a); return;
    }
    /* uzun bölüm: sayfanın kalan boşluğundan başlayarak parça parça dizilir; menü penceresinde kalan boşluk
       azsa bölüm yeni sayfada başlar, boşluk küçük bölümlerle dolar */
    if (used && (room <= 56 || (pack && top && room < H * 0.45))) { fill(el); page++; start = begin(el, cs, a); }
    for (const c of [...el.children]) place(c);
  };
  /* sabit parçalar (alt sekmeler, başlık) ölçerken akıştan çıkarılır; yükseklikleri zaten ayrıldı */
  const pins = [...box.children].filter((c) => c.matches(PG.PIN));
  pins.forEach((c) => c.classList.add("pg-off"));
  for (const c of kids) place(c);
  /* bir kabın yalnızca başı (başlık, etiket) sayfanın dibinde kaldıysa o baş da sonraki sayfaya geçer */
  for (let pass = 0; pass < 10; pass++) {
    let moved = false;
    for (let i = 0; i < atoms.length - 1; i++) {
      const a = atoms[i], b = atoms[i + 1];
      if (b.pg === a.pg) continue;
      /* ara başlık altındakiyle birlikte bilerek sonraki sayfaya geçtiyse üstteki parça yerinde kalır */
      if (kwn.has(b.el)) continue;
      let c = a.el.parentElement; while (c && c !== box && !c.contains(b.el)) c = c.parentElement;
      if (!c || c === box) continue;
      let j = i; while (j > 0 && atoms[j - 1].pg === a.pg && c.contains(atoms[j - 1].el)) j--;
      const hd = j > 0 && atoms[j - 1];
      if (hd && hd.pg === a.pg && hd.el.matches(PG.HEAD) && hd.el.nextElementSibling && hd.el.nextElementSibling.contains(atoms[j].el)) j--;
      const onPage = atoms.filter((x) => x.pg === a.pg).length;
      if (a.bot - atoms[j].top > H * 0.3) continue;
      if (i - j + 1 >= onPage) {
        /* sayfada yalnız bir başlık kaldıysa ardından gelen bölünerek yanına alınır; bölünemeyen resim küçülerek sığar */
        if (!cut.has(b.el) && splittable(b.el, getComputedStyle(b.el))) { cut.add(b.el); moved = true; }
        else if (!glue.has(b.el) && !cut.has(b.el)) { glue.add(b.el); moved = true; }
        continue;
      }
      breaks.add(atoms[j].el); moved = true;
    }
    if (!moved) {
      /* birkaç satırlık bir artık kendi sayfasında kalmaz: önceki sayfa biraz küçülerek onu da alır */
      const ext = [];
      for (const x of atoms) {
        const e = ext[x.pg] || (ext[x.pg] = { t: Infinity, b: -Infinity, p: 0 }); e.t = Math.min(e.t, x.top - padOf(x.el)[0]); e.b = Math.max(e.b, x.bot + padOf(x.el)[1]);
        if (x.bot - x.top > H * 0.3) e.p = Math.max(e.p, picH(x.el));
      }
      for (let k = 1; k < ext.length; k++) {
        const e = ext[k], pv = ext[k - 1];
        /* önceki sayfada resim varsa artık için yer, resim küçülerek açılır */
        if (!e || !pv || e.b - e.t >= H * (pv.p ? 0.3 : 0.16) || ((e.b - pv.t) * PG.GLUEZ > H && e.b - pv.t - pv.p * 0.45 > H)) continue;
        for (const x of atoms) if (x.pg === k && !glue.has(x.el)) { glue.add(x.el); moved = true; }
      }
    }
    if (!moved) break;
    atoms.length = 0; page = 0; start = null; last = null; kwn.clear(); taken.clear();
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
  pgMeasured(box, st);
  st.plan = pgPlanSave(box, st);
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
  /* önce yalnız resim ve sahneler küçülür: yazılar okunur boyda kalır */
  const pics = [];
  for (const c of vis) for (const e of c.matches(PG.PIC) ? [c] : c.querySelectorAll(PG.PIC)) if (e.offsetHeight === undefined || e.offsetHeight > 0) { const h = e.getBoundingClientRect().height; if (h > 70 && !pics.some((q) => q.e.contains(e))) pics.push({ e, h }); }
  if (pics.length) {
    const br = box.getBoundingClientRect(), s = box.offsetHeight ? br.height / box.offsetHeight : 1, big = pics.reduce((m, q) => (q.h > m.h ? q : m));
    let f = 1;
    for (let k = 0; k < 4 && box.scrollHeight > H0 + 1; k++) {
      const h = big.e.getBoundingClientRect().height / s, g = (h - (box.scrollHeight - H0) - 1) / h;
      const nf = Math.max(0.5, Math.floor(f * g * 1000) / 1000 || 0); if (nf === f) break;
      f = nf;
      for (const q of pics) { pgSetZoom(q.e, f, f); if (!st.zoomed.includes(q.e)) st.zoomed.push(q.e); }
    }
    if (box.scrollHeight <= H0 + 1) return;
    /* resim yarıya indi, yine az bir taşma kaldıysa yazı en çok yüzde 3 küçülür */
    if ((box.scrollHeight - fixed) * PG.GLUEZ <= H0 - fixed) {
      const z0 = st.pz || 1; let z = 1;
      for (let k = 0; k < 3 && box.scrollHeight > H0 + 1; k++) {
        z = Math.floor(z * (Math.max(1, H0 - fixed - 2) / Math.max(1, box.scrollHeight - fixed)) * 1000) / 1000;
        if (z < PG.SECZ) break;
        for (const c of vis) if (!pics.some((q) => q.e === c)) { pgSetZoom(c, z0 * z); if (!st.zoomed.includes(c)) st.zoomed.push(c); }
      }
      if (box.scrollHeight <= H0 + 1) return;
    }
    for (const q of pics) pgClearZoom(q.e);
    st.zoomed = st.zoomed.filter((e) => !pics.some((q) => q.e === e));
  }
  const pz = st.pz || 1;
  /* önce yalnız yazılar küçülür (genişlik korunur, satırlar yeniden dizilir) */
  let z = 1;
  for (let k = 0; k < 4 && box.scrollHeight > H0 + 1; k++) {
    z = Math.floor(z * (Math.max(1, H0 - fixed - 3) / Math.max(1, box.scrollHeight - fixed)) * 1000) / 1000;
    if (z * pz < PG.SECZ) break;
    for (const c of vis) { pgSetZoom(c, pz * z); if (!st.zoomed.includes(c)) st.zoomed.push(c); }
  }
  if (box.scrollHeight <= H0 + 1) return;
  for (const c of vis) pgSetZoom(c, pz);
  /* resimli içerik yazıyla kısalmaz: sayfa bütünüyle orantılı küçülür */
  let f = 1;
  for (let k = 0; k < 5 && box.scrollHeight > H0 + 1; k++) {
    f = Math.max(0.35 / pz, Math.floor(f * (Math.max(1, H0 - fixed) / Math.max(1, box.scrollHeight - fixed)) * 1000) / 1000);
    for (const c of vis) { pgSetZoom(c, pz * f, f); if (!st.zoomed.includes(c)) st.zoomed.push(c); }
    if (f <= 0.35 / pz) break;
  }
}
function pgMeasured(box, st) { st.w = box.clientWidth; st.h = box.clientHeight; PG.lastSz.set(box, st.w + "x" + st.h); }

/* Sayfa planı: aynı düzende yeniden yazılan panel (gün içinde yenilenen Ordu, ay sonu, bir eylemden sonra)
   için önceki bölünüş yerleşim hesaplanmadan uygulanır; böylece yalnız görünen sayfa biçimlenip ölçülür
   (gizli sayfalar hiç hesaplanmaz). Kutunun boyu, düzeni ya da yazı boyutu değiştiyse ya da görünen sayfa
   taşarsa baştan hesaplanır. */
PG.plans = new WeakMap();
PG.lastSz = new WeakMap();
PG.ep = 0;
const pgSkipEl = (c) => c.classList.contains("pg-bar") || c.classList.contains("pg-sp");
/* sonradan eklenen durum sınıfları (ekran dışındaki çizimin duraklaması, vurgu, giriş) düzeni değiştirmez: karşılaştırmaya girmez */
const PG_VOLATILE = new Set(["paused", "rest", "stuck", "in", "hl", "tut-hl", "idle", "hit", "stamped", "won", "onay"]);
const pgCls = (el) => String(el.getAttribute("class") || "").split(/\s+/).filter((c) => c && !c.startsWith("pg-") && !PG_VOLATILE.has(c)).join(" ");
const pgElN = (el) => { let n = 0; for (let c = el.firstElementChild; c; c = c.nextElementSibling) if (!pgSkipEl(c)) n++; return n; };
const pgFsNow = () => document.documentElement.style.getPropertyValue("--fs");
function pgPathOf(box, el) {
  const p = [];
  for (let n = el; n !== box; n = n.parentElement) {
    if (!n || !n.parentElement) return null;
    let i = 0;
    for (let c = n.previousElementSibling; c; c = c.previousElementSibling) if (!pgSkipEl(c)) i++;
    p.push(i);
  }
  return p.reverse();
}
function pgAtPath(box, p) {
  let n = box;
  for (const i of p) {
    let k = -1, c = n.firstElementChild;
    for (; c; c = c.nextElementSibling) if (!pgSkipEl(c) && ++k === i) break;
    if (!c) return null;
    n = c;
  }
  return n;
}
const pgKidSig = (box) => pgKids(box).filter((c) => !pgSkipEl(c)).map((c) => c.tagName + "." + pgCls(c)).join("|");
function pgPlanSave(box, st) {
  if (!box.matches(".panel") || st.lock) return null;
  const idx = new Map(), ents = [];
  for (const [el, set] of st.vis) {
    const p = pgPathOf(box, el); if (!p) return null;
    idx.set(el, ents.length);
    ents.push({ p, t: el.tagName, c: pgCls(el), k: pgElN(el), v: [...set] });
  }
  const at = [];
  for (const a of st.atoms) { const k = idx.get(a.el); if (k == null) return null; at.push([k, a.pg]); }
  const P = { bc: pgCls(box), ks: pgKidSig(box), fs: pgFsNow(), ep: PG.ep, w: st.w, h: st.h, n: st.n, pz: st.pz || 1, flex: box.classList.contains("pg-flex"), ents, at, shr: new Set() };
  /* aynı düzenin her boyu için bir plan (panel yarım ya da tam açık) */
  const L = (PG.plans.get(box) || []).filter((q) => q.bc !== P.bc || q.ks !== P.ks || q.w !== P.w || q.h !== P.h);
  L.unshift(P); if (L.length > 8) L.length = 8;
  PG.plans.set(box, L);
  return P;
}
/* planı yerleşim hesaplatmadan uygular (yalnız sınıflar); uymazsa hiçbir şeye dokunmaz */
function pgPlanPrep(box) {
  const L = PG.plans.get(box);
  if (!L || !L.length || !box.isConnected) return null;
  const bc = pgCls(box), fs = pgFsNow(), sz = PG.lastSz.get(box);
  let ks = null;
  /* son ölçülen boydaki plan önce denenir */
  for (const P of [...L].sort((a, b) => (b.w + "x" + b.h === sz) - (a.w + "x" + a.h === sz))) {
    if (P.bc !== bc || P.fs !== fs || P.ep !== PG.ep) continue;
    if (ks === null) {
      /* eski sayfa çubuğu ve sınıflar düzeni karıştırmasın */
      const old = PG.state.get(box); if (old && old.plan === P && old.bar && old.bar.isConnected && old.vis.size && [...old.vis.keys()][0].isConnected) return null;
      ks = pgKidSig(box);
    }
    if (P.ks !== ks) continue;
    const els = [];
    for (const e of P.ents) { const el = pgAtPath(box, e.p); if (!el || el.tagName !== e.t || pgCls(el) !== e.c || pgElN(el) !== e.k) { els.length = 0; break; } els.push(el); }
    if (els.length !== P.ents.length) continue;
    pgReset(box);
    const st = { vis: new Map(), zoomed: [], atoms: [], atomOf: new Map(), n: P.n, i: 0, bar: null, lock: false, lockPrev: "", acc: 0, t: 0, pz: P.pz, plan: P };
    PG.state.set(box, st);
    box.classList.add("pg-box", "pg-on"); if (P.flex) box.classList.add("pg-flex");
    const bar = pgMakeBar(), foot = [...box.children].find((c) => c.matches(".modal-foot, .ph-home"));
    box.insertBefore(bar, foot || null); st.bar = bar;
    P.ents.forEach((e, k) => st.vis.set(els[k], new Set(e.v)));
    for (const [k, pg] of P.at) { st.atoms.push({ el: els[k], pg }); st.atomOf.set(els[k], pg); }
    const i = Math.min(pgRecall(box), st.n - 1);
    st.i = i;
    /* önce gizlenecekler gizlenir, sonra küçültülür: biçim yalnız görünen sayfa için hesaplanır */
    for (const [el, set] of st.vis) el.classList.toggle("pg-off", !set.has(i));
    pgTop(box, st, i);
    if (st.pz < 1) for (const c of pgKids(box)) if (c !== bar) { pgSetZoom(c, st.pz); st.zoomed.push(c); }
    return P;
  }
  return null;
}
/* uygulanan plan tuttu mu: kutu aynı boyda ve görünen sayfa sığıyor */
function pgPlanOk(box, P) {
  const st = PG.state.get(box);
  if (!st || st.plan !== P) return false;
  const bad = () => { pgReset(box); return false; };
  if (!box.getClientRects().length || box.clientWidth !== P.w || box.clientHeight !== P.h) return bad();
  pgFitInner(box);
  if (box.scrollHeight > box.clientHeight + 1) {
    /* baştan hesaplamada da bu sayfa küçültülmüştü: aynısı yapılır */
    if (!P.shr.has(st.i)) return bad();
    pgShrink(box, st, pgKids(box), box.clientHeight, pgFixed(box));
  }
  st.h0 = P.h;
  pgRemember(box, st.i);
  pgBarState(st, st.i);
  pgMeasured(box, st);
  return true;
}

/* sayfanın ilk parçası ve kapları: üst boşlukları atılır */
function pgTop(box, st, i) {
  if (st.tops) for (const el of st.tops) el.classList.remove("pg-top");
  st.tops = [];
  const a = st.atoms.find((x) => x.pg === i); if (!a) return;
  for (let n = a.el; n && n !== box; n = n.parentElement) { n.classList.add("pg-top"); st.tops.push(n); }
}
function pgShow(box, i, dir) {
  const st = PG.state.get(box); if (!st || !st.bar) return;
  i = Math.max(0, Math.min(st.n - 1, i));
  st.i = i; pgRemember(box, i);
  for (const el of st.zoomed) pgClearZoom(el);
  st.zoomed = [];
  if (st.pz < 1) for (const c of pgKids(box)) if (c !== st.bar) { pgSetZoom(c, st.pz); st.zoomed.push(c); }
  for (const [el, set] of st.vis) el.classList.toggle("pg-off", !set.has(i));
  pgTop(box, st, i);
  pgFitInner(box);
  /* güvenlik: sayfa yine de taşarsa o sayfayı biraz küçült */
  { const thaw = pgFreeze(box);
    try { if (box.scrollHeight > box.clientHeight + 1) { pgShrink(box, st, pgKids(box), box.clientHeight, pgFixed(box)); if (st.plan) st.plan.shr.add(i); } } finally { thaw(); } }
  pgBarState(st, i);
  pgMeasured(box, st);
  if (box.pgHook) try { box.pgHook(i); } catch (e) { console.warn(e); }
  if (dir && !(typeof fxReduced === "function" && fxReduced())) {
    for (const k of pgKids(box)) if (!k.classList.contains("pg-off") && k.animate) k.animate([{ opacity: 0.25, transform: `translateY(${dir > 0 ? 10 : -10}px)` }, { opacity: 1, transform: "none" }], { duration: 200, easing: "ease-out" });
  }
}
/* bu sayfada yeni görünen iç kutular (telefon ekranı gibi) beklemeden sayfalanır: yarım içerik bir an bile görünmesin */
function pgFitInner(box) {
  for (const nb of box.querySelectorAll(PG.BOX)) {
    if (!nb.getClientRects().length) continue;
    const st = PG.state.get(nb);
    if (st ? st.w === nb.clientWidth && st.h === nb.clientHeight : nb.scrollHeight <= nb.clientHeight + 1) continue;
    try { pgFit(nb); } catch (e) { console.warn(e); }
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
  /* kart başka bir alt sekmedeyse önce o alt sekme açılır ve hemen sayfalanır */
  const g = el.closest("#panel > .sg-off"); if (g && typeof sgShow === "function") { sgShow(g.dataset.sg, true); PG.mo && PG.mo.takeRecords(); pgFit(document.getElementById("panel")); }
  for (let box = el.closest(".pg-on"); box; box = box.parentElement && box.parentElement.closest(".pg-on")) {
    const st = PG.state.get(box); if (!st) continue;
    let p = -1;
    for (let n = el; n && n !== box; n = n.parentElement) { const v = st.atomOf.get(n); if (v != null) { p = v; break; } }
    if (p < 0) for (const a of st.atoms) if (el.contains(a.el)) { p = a.pg; break; }
    if (p >= 0 && p !== st.i) pgShow(box, p);
  }
}
/* bir öğenin bulunduğu sayfa (en dıştaki sayfalı kutuda); sayfalama yoksa 0 */
function pgPageOf(el, box) {
  box = box || el.closest(".pg-on"); if (!box) return 0;
  const st = PG.state.get(box); if (!st || !st.bar) return 0;
  for (let n = el; n && n !== box; n = n.parentElement) { const v = st.atomOf.get(n); if (v != null) return v; }
  for (const a of st.atoms) if (el.contains(a.el)) return a.pg;
  return -1;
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
  if (!list.length) return;
  /* önce dıştaki kutulara önceki sayfa planı uygulanır: gizli sayfalarda kalan iç kutular ölçülmeden atlanır.
     İçeriği yenilenen kutunun eski sayfa sınıfları da şimdi (ilk yerleşim hesabından önce) kaldırılır: sonra kaldırmak
     yeni içeriğin bütün yerleşimini bir kez daha hesaplatır. */
  const prep = new Map();
  for (let k = list.length - 1; k >= 0; k--) {
    const b = list[k];
    try {
      const P = pgPlanPrep(b);
      if (P) { prep.set(b, P); continue; }
      const st = PG.state.get(b);
      if (st && ((st.bar && !st.bar.isConnected) || (st.zoomed.length && !st.zoomed[0].isConnected))) pgReset(b);
    } catch (e) { console.warn(e); }
  }
  /* animasyonlar bütün tur için bir kez sona alınır */
  const thaw = pgFreeze(list);
  try { for (const b of list) { try { pgFit(b, prep.has(b) ? prep.get(b) : null, true); } catch (e) { console.warn(e); } } }
  finally { thaw(); }
}
function pgQueueUp(el) { for (let b = el && el.closest(PG.BOX); b; b = b.parentElement && b.parentElement.closest(PG.BOX)) PG.q.add(b); }
/* içeriği şimdi değişen kutu beklenmeden sayfalanır (sekme değişimi: eski ölçüyle bir an taşma görünmez) */
function pgNow(el) { if (!el) return; pgQueueUp(el); pgFlush(PG.q); }
function pgRefitAll() { PG.ep++; pgHFitAll(); document.querySelectorAll(PG.BOX).forEach((b) => PG.q.add(b)); pgFlush(PG.q); }

const pgClassDiff = (a, b) => {
  const keep = (x) => x && !x.startsWith("pg-") && !PG_VOLATILE.has(x);
  const A = new Set(String(a || "").split(/\s+/).filter(keep)), B = new Set(String(b || "").split(/\s+/).filter(keep));
  if (A.size !== B.size) return true;
  for (const x of A) if (!B.has(x)) return true;
  return false;
};
PG.mo = new MutationObserver((recs) => {
  for (const r of recs) {
    const t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
    if (!t || t.closest(".pg-bar, .pg-quiet")) continue;
    if (r.type === "attributes") {
      /* bir çizimin (SVG) içindeki parçalar kutunun yerleşimini değiştirmez (oylamada renklenen koltuklar gibi) */
      if (t.ownerSVGElement) continue;
      if (r.attributeName === "class" ? !pgClassDiff(r.oldValue, t.getAttribute("class")) : false) continue;
      if (t.closest(PG.BOX) || t.querySelector(PG.BOX)) { pgQueueUp(t); t.querySelectorAll && t.querySelectorAll(PG.BOX).forEach((b) => PG.q.add(b)); }
      continue;
    }
    const hb = t.closest(PG.HBOX); if (hb && !PG.hq) { PG.hq = true; queueMicrotask(() => { PG.hq = false; pgHFit(hb); }); }
    let rel = false;
    for (const n of r.addedNodes) if (n.nodeType === 1 && !n.classList.contains("pg-bar") && !n.classList.contains("pg-sp")) { rel = true; if (n.matches(PG.BOX)) PG.q.add(n); n.querySelectorAll(PG.BOX).forEach((b) => PG.q.add(b)); }
    for (const n of r.removedNodes) if (n.nodeType === 1 && !n.classList.contains("pg-bar") && !n.classList.contains("pg-sp")) rel = true;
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
      if (old && old !== sz && kid.isConnected && PG.state.has(kid)) { PG.roQ.add(kid); PG.roP.add(kid); }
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
    /* bu arada (geçiş bitince) zaten yeniden hesaplanmış kutular atlanır */
    for (const t of PG.roQ) { const st = PG.state.get(t); if (!PG.roP.has(t) && st && st.w === t.clientWidth && st.h === t.clientHeight) PG.roQ.delete(t); }
    PG.roP.clear();
    pgFlush(PG.roQ);
  }, 110);
});
/* panelin boyu geçişle değişip geri dönünce (yarım → tam) ara kare çizilmeyebilir: geçiş bitince boy farklıysa yeniden hesapla */
const pgTrEnd = (e) => {
  if (e.propertyName !== "height") return;
  const t = e.target; if (!t.matches || !t.matches(PG.BOX)) return;
  /* iptal edilen geçişte yeni geçiş hemen başlar: bir kare sonra bak */
  requestAnimationFrame(() => {
    if (!t.isConnected || (t.getAnimations && t.getAnimations().some((a) => a.transitionProperty === "height"))) return;
    const st = PG.state.get(t);
    if (st ? st.h0 === t.clientHeight : t.scrollHeight <= t.clientHeight + 1) return;
    PG.q.add(t); pgFlush(PG.q);
  });
};
document.addEventListener("transitionend", pgTrEnd);
document.addEventListener("transitioncancel", pgTrEnd);
let pgWinT = 0;
addEventListener("resize", () => { clearTimeout(pgWinT); pgWinT = setTimeout(pgRefitAll, 150); });
if (document.fonts && document.fonts.ready) { document.fonts.ready.then(() => pgRefitAll()); document.fonts.addEventListener && document.fonts.addEventListener("loadingdone", (e) => { if (e && e.fontfaces && !e.fontfaces.length) return; clearTimeout(pgWinT); pgWinT = setTimeout(pgRefitAll, 60); }); }
/* yazı tipleri ilk kullanıldıkları anda (oyun ortasında, yeni bir kalınlık ilk kez görünürken) yüklenirse bütün kutular
   yeniden sığdırılır ve yazılar bir an kayar: açılıştan kısa süre sonra, boşta, kullanılan bütün yüzler önceden yüklenir */
if (document.fonts && document.fonts.load) setTimeout(() => {
  const txt = "Aa Ğğ Üü Şş İı Öö Çç 0123456789 %";
  const F = ["500", "600", "700", "800"].map((w) => `${w} 16px Figtree`)
    .concat(["600", "700", "800"].map((w) => `${w} 16px "Barlow Condensed"`))
    .concat(["500", "600"].flatMap((w) => [`${w} 16px "EB Garamond"`, `italic ${w} 16px "EB Garamond"`]));
  for (const f of F) document.fonts.load(f, txt).catch(() => {});
}, 1500);
/* resimler peş peşe yüklenince her biri için ayrı ayrı değil, kısa bir bekleyişten sonra bir kez yeniden hesaplanır */
let pgImgT = 0;
document.addEventListener("load", (e) => { if (e.target && e.target.tagName === "IMG" && !(e.target.getAttribute("width") && e.target.getAttribute("height"))) { pgQueueUp(e.target); clearTimeout(pgImgT); pgImgT = setTimeout(() => pgFlush(PG.q), 80); } }, true);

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

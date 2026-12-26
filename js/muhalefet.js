/* SANDIK — Muhalefetteyken dış politika ve savaş: izle, eleştir, denetle.
   Cumhurbaşkanı değilsen ordu ve dış politika hükümetindir; ama Türkiye bir savaştayken Ordu sekmesinin yerinde
   Harekât sekmesi açılır: harekât haritasını izler, cephedeki durumu görür, yorum yaparsın. Meclis'te araştırma
   önergesi verebilir, hükümetin ek savaş bütçesine oy verirsin; ülke dosyasından hükümetin o ülkeye yönelik
   politikasını eleştirirsin. Her tutumun seçmen gruplarında karşılığı vardır. Sözcükler yansızdır. */

const dvWatch = () => typeof dvLive === "function" && dvLive() && S.president !== "p" && dvWarsOf(DS.me).length > 0;
function ensureMh() { if (!S.mh) S.mh = { yT: -9, aT: -99, bT: -99, eT: {} }; return S.mh; }
const mhGov = () => S.president;
const mhGovName = () => { const G = party(mhGov()); return G ? G.short : "Hükümet"; };

/* ---------- yorum: harekât izlenirken ---------- */
const MH_YORUM = [
  { k: "destek", t: "Askerlerimize destek mesajı", sub: "Milliyetçi ve muhafazakâr seçmen olumlu karşılar" },
  { k: "baris", t: "Barış ve ateşkes çağrısı", sub: "Genç, laik ve Kürt seçmen olumlu; milliyetçiler tepkili" },
  { k: "elestir", t: "Hükümetin savaş yönetimini eleştir", sub: "Savaş kötü gidiyorsa hükümeti yıpratır; iyi gidiyorsa tepki çeker" },
];
function mhWarState() {
  const ws = dvWarsOf(DS.me); if (!ws.length) return null;
  const sc = Math.min(...ws.map((w) => dvScore(w)));
  return { sc, ww: DS.ww || 0, w: ws[0] };
}
function mhYorum(k) {
  const M = ensureMh(), st = mhWarState();
  if (!st) return { ok: false, msg: "Türkiye şu an savaşta değil." };
  if (M.yT === S.turn) return { ok: false, msg: "Bu ay zaten açıklama yaptın." };
  if (!canPay(0, 1)) return { ok: false, msg: "Eylem puanın yetmiyor." };
  S.ap -= 1; M.yT = S.turn;
  const t = dvGovName(dvWarLead(st.w));
  if (k === "destek") {
    gstAdd("p", { mil: 0.012, muh: 0.005, kur: -0.006 });
    if (st.ww > 60) gstAdd("p", { genc: -0.004, lai: -0.003 });
    addNews(`${PL().short}: "Sınırda görev yapan askerlerimizin yanındayız."`, "siyaset");
    return { ok: true, msg: "Destek mesajın milliyetçi seçmende karşılık buldu." };
  }
  if (k === "baris") {
    const m = st.ww > 50 ? 1.5 : 1;
    gstAdd("p", { kur: 0.015 * m, genc: 0.008 * m, lai: 0.006 * m, mil: -0.012 / m });
    addNews(`${PL().short}, ${t} ile ateşkes ve müzakere çağrısı yaptı.`, "siyaset");
    return { ok: true, msg: st.ww > 50 ? "Savaştan yorulan seçmen barış çağrına güçlü destek verdi." : "Barış çağrın genç ve laik seçmende karşılık buldu; milliyetçiler tepkili." };
  }
  // eleştiri: savaşın gidişatına göre
  if (st.sc <= -10 || st.ww >= 45) {
    gstAdd("p", { genc: 0.01, lai: 0.008, emk: 0.006, esn: 0.004 });
    gstAdd(mhGov(), { mil: -0.008, muh: -0.006, esn: -0.004 });
    addNews(`${PL().short}, hükümetin savaşı yönetimini sert dille eleştirdi.`, "siyaset");
    return { ok: true, msg: "Eleştirin karşılık buldu: hükümet savaşın gidişatı yüzünden yıprandı." };
  }
  if (st.sc >= 20) {
    gstAdd("p", { mil: -0.015, muh: -0.006 });
    addNews(`${PL().short}'nin savaş eleştirisi, cephedeki başarılar ortasında tepki çekti.`, "siyaset");
    return { ok: true, msg: "Cephe başarılıyken yapılan eleştiri tepki çekti." };
  }
  gstAdd("p", { genc: 0.004, lai: 0.003, mil: -0.004 });
  return { ok: true, msg: "Eleştirin gündemde sınırlı yankı buldu." };
}

/* ---------- Meclis araştırması önergesi ---------- */
const MH_ARAS = [
  { k: "savas", n: "Savaşın gidişatı ve kayıplar", ok: () => !!mhWarState(), sal: () => 0.06 + (DS.ww || 0) / 400 },
  { k: "ihale", n: "Savunma ihaleleri ve Ar-Ge harcamaları", ok: () => true, sal: () => 0.03 },
  { k: "goc", n: "Göç politikası ve sınır kampları", ok: () => !!(S.world && S.world.itt && S.world.itt.goc), sal: () => 0.07 },
  { k: "yaptirim", n: "Yaptırımların ekonomiye etkisi", ok: () => !!(S.world && S.world.itt && Object.keys(S.world.itt.i || {}).length), sal: () => 0.08 },
  { k: "enerji", n: "Enerji faturası ve dışa bağımlılık", ok: () => true, sal: () => 0.04 },
];
const MH_ARAS_AP = 2, MH_ARAS_CD = 6;
function mhArasCd() { const M = ensureMh(); return Math.max(0, MH_ARAS_CD - (S.turn - M.aT)); }
/* oylama: muhalefet partileri büyük ölçüde kabul, hükümet ve ortakları büyük ölçüde ret */
function mhVote(sal) {
  const gov = new Set([S.president, ...((S.coalition && S.coalition.gov === S.president && S.coalition.partners) || [])]);
  const rows = []; let yes = 0, no = 0, abs = 0;
  for (const P of S.parties) {
    const n = seatsOf(P.id); if (!n) continue;
    let sh, ab;
    if (P.id === "p") { sh = 0.98; ab = 0.01; }
    else if (gov.has(P.id)) { sh = clamp(sal + (Math.random() - 0.5) * 0.04, 0, 0.3); ab = 0.02 + Math.random() * 0.03; }
    else { sh = clamp(0.72 + sal + (Math.random() - 0.5) * 0.2, 0.3, 0.98); ab = 0.04 + Math.random() * 0.06; }
    const y = Math.round(n * sh), a = Math.min(n - y, Math.round(n * ab)), r = n - y - a;
    rows.push({ pid: P.id, y, n: r, a }); yes += y; no += r; abs += a;
  }
  const nx = (S.parliament && S.parliament.x) || 0;
  if (nx) { const y = Math.round(nx * clamp(0.45 + sal, 0.05, 0.95)), a = Math.min(nx - y, Math.round(nx * 0.1)); rows.push({ pid: "x", y, n: nx - y - a, a }); yes += y; no += nx - y - a; abs += a; }
  return { yes, no, abs, pass: yes > no, rows: rows.sort((x, z) => z.y + z.n + z.a - (x.y + x.n + x.a)) };
}
function mhAras(k) {
  const M = ensureMh(), T = MH_ARAS.find((x) => x.k === k);
  if (S.president === "p") return { ok: false, msg: "Araştırma önergesini muhalefet verir." };
  if (!T || !T.ok()) return { ok: false, msg: "Bu konu şu an gündemde değil." };
  if (!seatsOf("p")) return { ok: false, msg: "Meclis'te milletvekilin yok." };
  const cd = mhArasCd(); if (cd) return { ok: false, msg: `${cd} ay sonra yeni bir önerge verebilirsin.` };
  if (!canPay(0, MH_ARAS_AP)) return { ok: false, msg: "Eylem puanın yetmiyor." };
  S.ap -= MH_ARAS_AP; M.aT = S.turn;
  const V = mhVote(T.sal());
  mhVoteModal({ hero: "Meclis araştırması önergesi", title: T.n, text: `${PL().short}, "${T.n.toLocaleLowerCase("tr")}" konusunda Meclis araştırması açılması için önerge verdi. Genel Kurul oylıyor.`, yes: "Kabul", no: "Ret", passTxt: (V) => `Önerge ${V.yes} oyla kabul edildi: araştırma komisyonu kuruluyor.`, failTxt: (V) => `Önerge ${V.no} ret oyuyla reddedildi.` }, V, () => mhArasDone(T, V));
  return { ok: true, msg: "" };
}
function mhArasDone(T, V) {
  if (V.pass) {
    gstAdd("p", { genc: 0.01, lai: 0.008, emk: 0.008, esn: 0.004 });
    gstAdd(mhGov(), { emk: -0.01, esn: -0.008, lai: -0.006, genc: -0.006 });
    if (T.k === "savas" && typeof dvLive === "function" && dvLive()) DS.ww = clamp((DS.ww || 0) + 3, 0, 100);
    addNews(`Meclis, "${T.n.toLocaleLowerCase("tr")}" konusunda araştırma komisyonu kurdu; hükümet zor durumda.`, "siyaset");
  } else {
    gstAdd("p", { genc: 0.004, lai: 0.003, emk: 0.003 });
    addNews(`"${T.n}" konulu araştırma önergesi ${mhGovName()} ve ortaklarının oylarıyla reddedildi.`, "siyaset");
  }
  renderAll(); saveGame();
}
/* oylama penceresi (savaş tezkeresi penceresiyle aynı görünüm) */
function mhVoteModal(o, V, done) {
  const N = V.yes + V.no + V.abs;
  setSpeed && setSpeed(0, true);
  openModal(`<div class="modal-hero"><div class="mi">${icon("scale", 34)}</div><div><small>${esc(o.hero)}</small><h2>${esc(o.title)}</h2></div></div>
  <div class="modal-body"><p style="margin:0 0 8px">${esc(o.text)}</p>${dvSeatsSVG(N)}
  <div class="dv-vote"><span class="dv-v-y"><b class="num" data-vy>0</b><small>${esc(o.yes)}</small></span><span class="dv-v-a"><b class="num" data-va>0</b><small>Çekimser</small></span><span class="dv-v-n"><b class="num" data-vn>0</b><small>${esc(o.no)}</small></span></div>
  <div class="dv-vrows" data-vrows hidden><small class="muted dv-vl">Partilere göre ${esc(o.yes.toLocaleLowerCase("tr"))} · ${esc(o.no.toLocaleLowerCase("tr"))} · çekimser</small>${V.rows.map((r) => { const P = r.pid === "x" ? { color: "#8a8fa3", short: "Bağımsız" } : party(r.pid); return `<span class="dv-vp" style="--c:${P.color}"><i></i><b>${esc(P.short)}</b><small class="num">${r.y} · ${r.n} · ${r.a}</small></span>`; }).join("")}</div>
  <p class="dv-v-res" data-vres></p></div>
  <div class="modal-foot"><button class="btn primary" data-done disabled>Devam</button></div>`, (root) => {
    const dots = [...root.querySelectorAll(".dv-seats circle")];
    const order = []; for (let i = 0; i < V.yes; i++) order.push([i, "y"]); for (let i = 0; i < V.no; i++) order.push([N - 1 - i, "n"]); for (let i = V.yes; i < V.yes + V.abs; i++) order.push([i, "a"]);
    let i = 0, y = 0, n = 0, ab = 0;
    const step = typeof fxReduced === "function" && fxReduced() ? 600 : 24;
    const tick = () => {
      for (let k = 0; k < step && i < order.length; k++, i++) { const [d, v] = order[i]; dots[d] && dots[d].setAttribute("class", "v" + v); if (v === "y") y++; else if (v === "n") n++; else ab++; }
      root.querySelector("[data-vy]").textContent = y; root.querySelector("[data-vn]").textContent = n; root.querySelector("[data-va]").textContent = ab;
      if (i < order.length) { requestAnimationFrame(tick); return; }
      const r = root.querySelector("[data-vres]");
      r.textContent = V.pass ? o.passTxt(V) : o.failTxt(V); r.className = "dv-v-res " + (V.pass ? "ok" : "bad");
      root.querySelector("[data-vrows]").hidden = false;
      const d = root.querySelector("[data-done]"); d.disabled = false; d.focus();
    };
    requestAnimationFrame(tick);
    root.querySelector("[data-done]").addEventListener("click", () => { closeModal(); if (done) done(V); });
  }, false);
}

/* ---------- ek savaş bütçesi (hükümet savaştayken) ---------- */
function mhTurn() {
  const M = ensureMh();
  if (S.president === "p" || !(typeof dvLive === "function" && dvLive())) return;
  const ws = dvWarsOf(DS.me); if (!ws.length) return;
  const mo = Math.max(...ws.map((w) => S.turn - w.t0));
  if (mo >= 2 && S.turn - M.bT >= 6 && seatsOf("p") > 0 && !S.chain.some((x) => x.id === "mh_butce")) { M.bT = S.turn; S.chain.push({ at: S.turn + 1, id: "mh_butce", d: {} }); }
}
const MH_BUTCE_BN = 3; // milyar $
EVENTS.push({
  id: "mh_butce", chain: true, w: 0, cond: () => S.president !== "p" && !!mhWarState() && seatsOf("p") > 0, make: () => ({}),
  view: () => {
    const st = mhWarState();
    return { icon: "scale", theme: "meclis", title: "Ek savaş bütçesi Meclis'te", text: `${mhGovName()} hükümeti, ${dvGovName(dvWarLead(st.w))} ile süren savaşın giderleri için Meclis'ten ek bütçe istedi. Partinin ${seatsOf("p")} milletvekili nasıl oy verecek? Bütçe reddedilirse ordunun fonu kısılır.`,
      choices: [
        { t: "Destekle", sub: "Milliyetçi seçmen olumlu; savaş karşıtları tepkili" },
        { t: "Karşı çık", sub: "Genç, laik ve Kürt seçmen olumlu; milliyetçiler tepkili" },
        { t: "Çekimser kal", sub: "Az tepki; kararsız görünürsün" },
      ] };
  },
  apply: (d, i) => {
    gstAdd("p", [{ mil: 0.015, muh: 0.006, kur: -0.01, genc: -0.004 }, { mil: -0.014, kur: 0.014, genc: 0.008, lai: 0.006 }, { mil: -0.003, genc: -0.002 }][i]);
    const V = mhVote(0); // oyuncu partisinin oyu seçime göre
    const row = V.rows.find((r) => r.pid === "p");
    if (row) { const n = row.y + row.n + row.a; V.yes -= row.y; V.no -= row.n; V.abs -= row.a; row.y = i === 0 ? n : 0; row.n = i === 1 ? n : 0; row.a = i === 2 ? n : 0; V.yes += row.y; V.no += row.n; V.abs += row.a; }
    // ek bütçede muhalefetin bir kısmı da kabul eder; hükümet ve ortakları kabul eder
    const gov = new Set([S.president, ...((S.coalition && S.coalition.gov === S.president && S.coalition.partners) || [])]);
    for (const r of V.rows) if (gov.has(r.pid)) { const n = r.y + r.n + r.a; V.yes += n - r.y; V.no -= r.n; V.abs -= r.a; r.y = n; r.n = 0; r.a = 0; }
    V.pass = V.yes > V.no;
    UI.after = () => mhVoteModal({ hero: "Meclis · ek savaş bütçesi", title: "Ek savaş bütçesi oylaması", text: "Genel Kurul, harekât giderleri için istenen ek bütçeyi oylıyor.", yes: "Kabul", no: "Ret", passTxt: (V) => `Ek bütçe ${V.yes} oyla kabul edildi.`, failTxt: (V) => `Ek bütçe ${V.no} ret oyuyla reddedildi.` }, V, () => mhButceDone(V));
    return ["Partin ek bütçeyi destekleyecek.", "Partin ek bütçeye karşı oy verecek.", "Partin çekimser kalacak."][i];
  },
});
function mhButceDone(V) {
  if (V.pass) { DS.money = +(DS.money + MH_BUTCE_BN).toFixed(4); addNews("Ek savaş bütçesi Meclis'te kabul edildi.", "siyaset"); }
  else {
    DS.money = +(DS.money * 0.6).toFixed(4); DS.ww = clamp((DS.ww || 0) + 5, 0, 100);
    gstAdd(mhGov(), { mil: -0.01, muh: -0.006 });
    addNews("Ek savaş bütçesi Meclis'te reddedildi: hükümet ordunun giderlerini kısmak zorunda.", "siyaset");
  }
  renderAll(); saveGame();
}

/* ---------- dış politikayı eleştir (ülke dosyası) ---------- */
if (typeof W_ACTS !== "undefined") W_ACTS.push({
  id: "elestir", n: "Dış politikayı eleştir", ic: "megaphone", ap: 1, d: "Hükümetin bu ülkeye yönelik politikasını eleştir: ilişkiler kötüyse, savaş ya da yaptırım varsa daha çok ses getirir.",
  ok: () => S.president !== "p", cost: () => 0, cd: 4,
});
function mhElestir(id) {
  const nm = wName(id), r = typeof wRel === "function" ? wRel(id) : 0;
  const war = typeof dvLive === "function" && dvLive() && dvAtWar(DS.me, id);
  const snc = typeof ittSnc === "function" ? ittSnc(id) : {};
  let s = 0.004; const why = [];
  if (war) { s += 0.01; why.push("savaş"); }
  if (snc.o || snc.i) { s += 0.008; why.push("yaptırımlar"); }
  if (r < -30) { s += 0.006; why.push("bozulan ilişkiler"); }
  gstAdd("p", { lai: s, genc: s * 0.8, emk: s * 0.6, esn: s * 0.5 });
  if (why.length) gstAdd(mhGov(), { esn: -s * 0.6, emk: -s * 0.5 });
  // tarihî rakiplere yumuşak çıkış milliyetçileri kızdırır
  if (["GRC", "ARM", "CYP"].includes(id) && r < 0) gstAdd("p", { mil: -0.008 });
  addNews(`${PL().short}, hükümetin ${nm} politikasını eleştirdi${why.length ? ` (${why.join(", ")})` : ""}.`, "siyaset");
  return { ok: true, msg: why.length ? `Eleştirin ses getirdi: ${why.join(", ")} gündemde.` : "Eleştirin sınırlı ilgi gördü." };
}

/* ---------- Harekât sekmesi (muhalefetteyken, savaşta) ---------- */
function mhWatchHTML() {
  const me = DS.me, us = DS.units.filter((u) => u.o === me), tot = us.reduce((t, u) => t + u.n, 0);
  let h = `<div class="card mh-head"><h3>${icon("eye")} Harekâtı izliyorsun</h3><p class="muted" style="margin:0 0 8px;font-size:max(13.5px,var(--fm))">Ordu ${esc(mhGovName())} hükümetinin komutasında. Haritada birlikleri ve cepheyi izler, gelişmeleri yorumlarsın.</p>
    <div class="w-reg-st dv-st4">${dvStat(dvK(tot), "asker")}${dvStat(Math.round(DS.ww || 0), "savaş yorgunluğu")}${dvStat(Math.round(DS.stab), "istikrar")}${dvStat(dvWarsOf(me).length, "savaş")}</div></div>`;
  for (const w of dvWarsOf(me)) {
    const t = dvWarLead(w), sc = dvScore(w), { mine, them } = dvSides(w);
    const lm = mine.reduce((s, c) => s + ((w.l || {})[c] || 0), 0), lt = them.reduce((s, c) => s + ((w.l || {})[c] || 0), 0);
    h += `<div class="card dv-war"><div class="w-dh">${flagSVG(t, 28, "w-dflag")}<div><h3 style="margin:0">${esc(dvGovName(t))}</h3><small class="muted">${dvWarMonths(w)} ay${w.att === me ? "" : " · bize savaş açtılar"}</small></div></div>
      <div class="dv-sc-h"><span>Savaş skoru</span>${dvScoreBar(sc)}</div>
      <div class="w-reg-st dv-st4">${dvStat(dvK(lm), "kaybımız")}${dvStat(dvK(lt), "karşı kayıp")}${dvStat(sc > 0 ? "+" + sc : sc, "skor")}${dvStat(dvWarMonths(w), "ay")}</div>
      ${typeof flWarLine === "function" ? flWarLine(w) : ""}</div>`;
  }
  if (DV.sel >= 0) {
    const p = DV.sel, o = dvOwner(p), k = dvCtl(p), at = dvUnitsAt(p);
    h += `<div class="card dv-reg"><div class="w-reg-h">${flagSVG(o, 30, "w-dflag")}<div><small class="muted">${esc(wName(o))}${k !== o ? ` · ${esc(wName(k))} denetiminde` : ""} · ${esc(dvTer(p).n)}</small><h3 style="margin:0">${esc(dvPName(p))}</h3></div><button class="iconbtn" data-a="dvdesel" aria-label="Bölge seçimini kaldır">${icon("close", 16)}</button></div>
      ${at.length ? `<div class="w-chips">${at.slice(0, 6).map((u) => `<span class="chip">${flagSVG(u.o, 16)} ${esc(u.nm)} <em>${dvK(u.n)}</em></span>`).join("")}</div>` : `<p class="muted" style="margin:6px 0 0;font-size:max(13.5px,var(--fm))">Bu bölgede birlik yok.</p>`}</div>`;
  }
  const M = ensureMh(), done = M.yT === S.turn;
  h += `<div class="card mh-yorum"><h3>${icon("megaphone")} Muhalefetin sesi</h3><div class="choices mh-ch">${MH_YORUM.map((Y) => `<button class="choice" data-a="dvmhy" data-k="${Y.k}"${done ? " disabled" : ""}><span><b>${esc(Y.t)}</b><small>${esc(Y.sub)} · 1 eylem</small></span></button>`).join("")}</div>${done ? `<small class="muted">Bu ay açıklamanı yaptın.</small>` : ""}</div>`;
  h += mhArasCard();
  return h;
}
function mhArasCard() {
  if (S.president === "p" || !seatsOf("p")) return "";
  const cd = mhArasCd(), list = MH_ARAS.filter((T) => T.ok());
  return `<div class="card mh-aras"><h3>${icon("scale")} Meclis araştırması önergesi</h3><p class="muted" style="margin:0 0 8px;font-size:max(13.5px,var(--fm))">Bir konuda araştırma komisyonu kurulmasını iste. Kabul edilirse hükümet yıpranır; reddedilse de konu gündeme gelir. ${MH_ARAS_AP} eylem puanı.</p>
    <div class="w-chips">${list.map((T) => `<button class="chip" data-a="dvmha" data-k="${T.k}"${cd ? " disabled" : ""}>${esc(T.n)}</button>`).join("")}</div>${cd ? `<small class="muted">${cd} ay sonra yeni bir önerge verebilirsin.</small>` : ""}</div>`;
}
/* Meclis sekmesinde (muhalefetteyken) */
function mhMeclisCard() { return mhArasCard(); }
function mhClick(b) {
  const a = b.dataset.a;
  if (a === "dvmhy") return mhYorum(b.dataset.k);
  if (a === "dvmha") { const r = mhAras(b.dataset.k); return r.msg ? r : null; }
  return null;
}

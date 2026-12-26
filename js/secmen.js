/* SANDIK — seçmen grupları ve partinin tutumları.
   Sekiz seçmen grubu illere farklı yoğunlukta dağılır (gruplar kesişir: bir seçmen hem genç hem ücretli olabilir).
   Her partinin her grupla bir "duruşu" vardır (-1..+1): ideolojiden, tutumlardan ve son aylardaki hamlelerden gelir.
   Duruş, grubun yoğun olduğu illerde partinin çekiciliğini değiştirir. */

const GROUPS = [
  { id: "muh", name: "Dindar muhafazakârlar", short: "Muhafazakâr", icon: "home", ideal: [0.1, 0.8, 0.4] },
  { id: "mil", name: "Milliyetçiler", short: "Milliyetçi", icon: "flag", ideal: [0.1, 0.5, 0.95] },
  { id: "lai", name: "Laik cumhuriyetçiler", short: "Laik", icon: "star", ideal: [0, -0.7, 0.4] },
  { id: "kur", name: "Kürt seçmenler", short: "Kürt", icon: "users", ideal: [-0.4, 0.1, -0.9] },
  { id: "genc", name: "Gençler", short: "Genç", icon: "spark", ideal: [0, -0.4, 0] },
  { id: "emk", name: "Emekliler", short: "Emekli", icon: "cap", ideal: [-0.5, 0.2, 0.3] },
  { id: "ucr", name: "İşçi ve memurlar", short: "Ücretli", icon: "factory", ideal: [-0.6, 0, 0.2] },
  { id: "esn", name: "Esnaf ve çiftçiler", short: "Esnaf-çiftçi", icon: "shop", ideal: [0.5, 0.3, 0.2] },
];
const GROUP_K = 0.8; // duruşun il desteğine etkisi
const KUR_METRO = { 34: 0.12, 35: 0.1, 33: 0.16, 1: 0.14, 6: 0.05, 16: 0.05, 31: 0.06, 27: 0.12, 42: 0.03, 41: 0.04 };

/* il başına grup ağırlıkları (seçmenlerin ne kadarı bu grupta) — sabit, eğilim ve etiketlerden */
const GROUP_W = (function () {
  const out = {};
  for (const id of PLATES) {
    const P = PROVS[id], [e, s, g] = P.lean, reg = P.reg, t = P.tags;
    const metro = P.pop > 2000;
    out[id] = {
      muh: clamp(0.26 + 0.32 * s, 0.06, 0.62),
      mil: clamp(0.12 + 0.12 * g + ([2, 3, 4].includes(reg) ? 0.05 : 0) - (reg >= 5 ? 0.1 : 0), 0.02, 0.34),
      lai: clamp(0.17 - 0.3 * s + (t.includes("S") && reg <= 2 ? 0.05 : 0), 0.03, 0.55),
      kur: clamp(Math.max(0, -0.62 * g - 0.08) + (KUR_METRO[id] || 0), 0, 0.78),
      genc: 0.2 + (t.includes("E") ? 0.06 : 0) + (reg >= 5 ? 0.06 : 0),
      emk: clamp(0.17 + P.dev0 / 450 - (reg >= 5 ? 0.06 : 0), 0.08, 0.4),
      ucr: 0.26 + (t.includes("I") ? 0.09 : 0) + (metro ? 0.05 : 0),
      esn: clamp(0.16 + (t.includes("T") ? 0.1 : 0) - (metro ? 0.05 : 0), 0.06, 0.34),
    };
  }
  return out;
})();

/* gerçek partilerin ideolojinin ötesindeki tarihsel bağları */
const REAL_GROUP_ADJ = {
  akp: { muh: 0.45, emk: -0.05, esn: 0.1, genc: -0.15 },
  yeni: { lai: 0.3, genc: 0.2, emk: 0.15, ucr: 0.1 },
  chp: { lai: 0.35, emk: 0.05 },
  mhp: { mil: 0.5, muh: 0.1 },
  dem: { kur: 0.6, genc: 0.05 },
  iyi: { mil: 0.2, lai: 0.1 },
  zafer: { mil: 0.15, lai: 0.15, genc: 0.1, kur: -0.4 },
  yrp: { muh: 0.3, emk: 0.1, esn: 0.05 },
};

/* ---------- Tutumlar ---------- */
const STANCES = [
  { id: "ucret", name: "Asgari ücret ve emekli maaşı", icon: "coin", opts: [
    { t: "Enflasyonun üstünde zam", fx: { ucr: 0.25, emk: 0.3, genc: 0.08, esn: -0.12 }, eco: 0.6 },
    { t: "Enflasyon kadar artış", fx: {} },
    { t: "Mali disiplin önce", fx: { ucr: -0.2, emk: -0.22, esn: 0.16 }, eco: -0.4 },
  ] },
  { id: "cozum", name: "Kürt meselesi ve süreç", icon: "hand", opts: [
    { t: "Barış sürecine tam destek", fx: { kur: 0.42, mil: -0.38, genc: 0.05 } },
    { t: "Temkinli destek", fx: { kur: 0.12, mil: -0.08 } },
    { t: "Sürece karşı", fx: { kur: -0.4, mil: 0.3 } },
  ] },
  { id: "goc", name: "Göç ve sığınmacılar", icon: "door", opts: [
    { t: "Hızlı geri gönderim", fx: { mil: 0.28, lai: 0.14, genc: 0.1, ucr: 0.06, muh: -0.1, kur: -0.05 } },
    { t: "Kademeli ve gönüllü dönüş", fx: { mil: 0.05 } },
    { t: "İnsani kabul ve uyum", fx: { muh: 0.06, kur: 0.06, mil: -0.34, lai: -0.18, ucr: -0.06 } },
  ] },
  { id: "laik", name: "Laiklik ve din eğitimi", icon: "cap", opts: [
    { t: "Laik ve bilimsel eğitim", fx: { lai: 0.34, genc: 0.1, muh: -0.34 } },
    { t: "Herkese saygı, denge", fx: {} },
    { t: "Din eğitimi güçlensin", fx: { muh: 0.34, lai: -0.38, genc: -0.1 } },
  ] },
  { id: "ekonomi", name: "Ekonomi programı", icon: "chart", opts: [
    { t: "Sıkı para, önce enflasyon", fx: { emk: 0.14, esn: -0.24, ucr: -0.04 } },
    { t: "Dengeli program", fx: {} },
    { t: "Ucuz kredi ve büyüme", fx: { esn: 0.3, genc: 0.06, ucr: 0.05, emk: -0.12 } },
  ] },
  { id: "yargi", name: "Yargı ve tutuklu siyasetçiler", icon: "scale", opts: [
    { t: "Yargı reformu ve tahliyeler", fx: { lai: 0.2, kur: 0.24, genc: 0.14, mil: -0.12, muh: -0.08 } },
    { t: "Hukuk sürecine saygı", fx: {} },
    { t: "Terörle mücadelede taviz yok", fx: { mil: 0.22, muh: 0.08, kur: -0.26, lai: -0.1 } },
  ] },
  { id: "tarim", name: "Tarım ve köy", icon: "wheat", opts: [
    { t: "Taban fiyat ve mazot desteği", fx: { esn: 0.3, emk: 0.04, ucr: -0.04 } },
    { t: "Piyasaya bırak", fx: { esn: -0.08 } },
    { t: "İthalatla fiyat dengesi", fx: { esn: -0.3, ucr: 0.1 } },
  ] },
  { id: "genclik", name: "Gençlik ve eğitim", icon: "spark", opts: [
    { t: "Ücretsiz yurt ve karşılıksız burs", fx: { genc: 0.3, ucr: 0.04 } },
    { t: "Sınav ve liyakat reformu", fx: { genc: 0.14, lai: 0.06 } },
    { t: "Mevcut sistem sürsün", fx: { genc: -0.1, muh: 0.05 } },
  ] },
];
const STANCE_COST_AP = 1;
/* Her seçenek bir takastır: kazandırdığı grupların karşılığında geri kalan seçmen biraz uzaklaşır.
   Seçeneğin ülke genelindeki ağırlıklı ortalama etkisi (çoğu) düşülür; böylece herkese yarayan "bedava" tutum olmaz. */
const GROUP_SIZE = (function () {
  const o = {};
  for (const g of GROUPS) o[g.id] = PLATES.reduce((t, id) => t + GROUP_W[id][g.id] * PROVS[id].pop, 0) / TOTAL_POP;
  return o;
})();
for (const st of STANCES) for (const op of st.opts) {
  let m = 0, n = 0;
  for (const g of GROUPS) { m += GROUP_SIZE[g.id] * (op.fx[g.id] || 0); n += GROUP_SIZE[g.id]; }
  op.adj = -0.9 * (m / n);
}

function ideoStanding(P, g) {
  let d2 = 0;
  for (let i = 0; i < 3; i++) d2 += (P.ideo[i] - g.ideal[i]) ** 2;
  return 2 * Math.exp(-d2 / 1.2) - 1;
}
/* bir partinin tutumlarını ideolojisinden çıkar (yapay zekâ ve yeni oyuncu için başlangıç) */
function defaultStances(P) {
  const out = {};
  for (const st of STANCES) {
    let best = 1, bv = -1e9;
    st.opts.forEach((o, i) => {
      let v = 0;
      for (const g of GROUPS) v += (o.fx[g.id] || 0) * ideoStanding(P, g);
      if (i === 1) v += 0.06; // ortadaki seçenek varsayılan
      if (v > bv) { bv = v; best = i; }
    });
    out[st.id] = best;
  }
  return out;
}
function ensureVoterGroups() {
  if (!S) return;
  for (const P of S.parties) {
    if (!P.stance) P.stance = defaultStances(P);
    if (!P.gst) P.gst = {};
  }
  gstDirty();
}
/* duruş: ideoloji + gerçek parti bağları + tutumlar + son hamleler */
let _gst = null;
function gstDirty() { _gst = null; }
function standing(P, gid) {
  if (!_gst || _gst.S !== S || _gst.t !== S.turn) {
    _gst = { S, t: S.turn, m: {}, c: {} };
    for (const X of S.parties) {
      const o = {}, c = {}, adj = (X.real && REAL_GROUP_ADJ[X.real]) || {};
      for (const g of GROUPS) {
        const base = ideoStanding(X, g) + (adj[g.id] || 0);
        let v = base + ((X.gst || {})[g.id] || 0);
        if (X.stance) for (const st of STANCES) { const op = st.opts[X.stance[st.id]]; if (op) v += (op.fx[g.id] || 0) + op.adj; }
        o[g.id] = clamp(v, -1, 1);
        // erişim: grup partiye kimlikten uzaksa tutumla kazanılan oy azdır; çekirdek seçmeni kaybetmek ise pahalıdır
        c[g.id] = clamp((1 + base) / 2, 0.08, 1);
      }
      _gst.m[X.id] = o; _gst.c[X.id] = c;
    }
  }
  return (_gst.m[P.id] || {})[gid] || 0;
}
function groupBoost(P, id) {
  if (!P.stance) return 1;
  const w = GROUP_W[id];
  let x = 0;
  for (const g of GROUPS) x += w[g.id] * standing(P, g.id) * _gst.c[P.id][g.id];
  return Math.exp(GROUP_K * x);
}
/* hamlelerin geçici etkisi; her ay %4 söner */
function gstAdd(pid, fx, k = 1) {
  const P = party(pid); if (!P) return;
  P.gst = P.gst || {};
  for (const g in fx) P.gst[g] = clamp((P.gst[g] || 0) + fx[g] * k, -0.6, 0.6);
  gstDirty();
}
function gstDecay() {
  for (const P of S.parties) if (P.gst) for (const g in P.gst) { P.gst[g] *= 0.96; if (Math.abs(P.gst[g]) < 0.003) delete P.gst[g]; }
  gstDirty();
}

/* ülke genelinde grup içi oy dağılımı (gösterim için): grup içindeki eğilim daha keskindir */
function groupShares() {
  const ids = allIds(), out = {};
  for (const g of GROUPS) { out[g.id] = {}; for (const k of ids) out[g.id][k] = 0; }
  const tot = {};
  for (const id of PLATES) {
    const sh = S.prov[id].sh, w = GROUP_W[id], pop = PROVS[id].pop;
    for (const g of GROUPS) {
      let s = 0; const v = {};
      for (const k of ids) { v[k] = (sh[k] || 0) * Math.exp(2.2 * standing(party(k), g.id)); s += v[k]; }
      const ww = pop * w[g.id];
      for (const k of ids) out[g.id][k] += (v[k] / (s || 1)) * ww;
      tot[g.id] = (tot[g.id] || 0) + ww;
    }
  }
  for (const g of GROUPS) for (const k of ids) out[g.id][k] /= tot[g.id] || 1;
  return out;
}

/* ---------- Oyuncunun tutum değiştirmesi ---------- */
function setStance(sid, i) {
  const P = PL(), cur = P.stance[sid];
  if (cur === i) return { ok: false, msg: "Zaten bu tutumdasın." };
  if (S.ap < STANCE_COST_AP) return { ok: false, msg: "Eylem puanın kalmadı." };
  S.ap -= STANCE_COST_AP;
  S.stanceLog = S.stanceLog || [];
  const recent = S.stanceLog.filter((x) => S.turn - x.t < 12).length;
  // sık sık fikir değiştirmek güveni sarsar
  gainBrand(-0.006 * (1 + recent));
  if (Math.abs(i - cur) === 2) gainBrand(-0.01);
  P.stance[sid] = i;
  S.stanceLog.push({ t: S.turn, id: sid, i });
  if (S.stanceLog.length > 30) S.stanceLog.shift();
  gstDirty();
  updateSupport();
  const st = STANCES.find((x) => x.id === sid), op = st.opts[i];
  addNews(`${P.short} ${st.name.toLocaleLowerCase("tr")} konusunda yeni tutumunu açıkladı: ${op.t}.`, "parti");
  if (op.eco && S.president === "p") { S.eco.boost += op.eco * 0.02; S.eco.inf += op.eco * 0.8; }
  return { ok: true, msg: recent ? "Yeni tutum duyuruldu. Sık değişiklik güveni sarsıyor." : "Yeni tutum duyuruldu." };
}

/* ---------- Arayüz ---------- */
function groupsCardHTML() {
  if (!PL().stance) ensureVoterGroups();
  const gs = groupShares(), ns = S.polls[S.polls.length - 1].s;
  const rows = GROUPS.map((g) => {
    const sh = gs[g.id], me = sh.p || 0;
    const rivals = Object.keys(sh).filter((k) => k !== "p").sort((a, b) => sh[b] - sh[a]);
    const top = rivals[0], T = party(top);
    const stv = standing(PL(), g.id), tone = stv > 0.25 ? "up" : stv < -0.25 ? "down" : "";
    return `<div class="grp-row pg-atom"><span class="grp-ic">${icon(g.icon, 16)}</span><div class="grp-main"><b>${g.name}</b><div class="grp-bar"><i style="width:${Math.max(1.5, me * 100).toFixed(1)}%;background:${PL().color}"></i><i class="gr" style="width:${(sh[top] * 100).toFixed(1)}%;background:${T.color}"></i></div><small>Sen ${fmtPct(me)} · ${esc(T.short)} ${fmtPct(sh[top])}</small></div><span class="grp-st ${tone}" title="Grubun sana bakışı">${stv > 0.25 ? "Olumlu" : stv < -0.25 ? "Mesafeli" : "Nötr"}</span></div>`;
  }).join("");
  return `<div class="card grp-card"><h3>${icon("users")} Seçmen grupları</h3><p class="muted grp-note">Ülke genelinde ${fmtPct(ns.p)} oyun var. Gruplar kesişir; çubuklar grubun içindeki payları gösterir.</p>
    <button class="btn block" data-a="stances" style="margin-bottom:6px">${icon("scale", 16)} Tutumlarını belirle</button>${rows}</div>`;
}

function openStances() {
  const P = PL();
  const draw = () => `<div class="modal-hero"><div class="mi">${icon("scale", 34)}</div><div><small>${esc(P.short)} · her değişiklik ${STANCE_COST_AP} eylem puanı</small><h2>Tutumlar</h2></div></div>
  <div class="modal-body st-body"><p class="muted st-lead">Her tutum bazı seçmen gruplarını yaklaştırır, bazılarını uzaklaştırır. Sık fikir değiştirmek marka güvenini sarsar. Eylem puanın: <b>${S.ap}</b></p>
  ${STANCES.map((st) => `<div class="st-item"><div class="st-h">${icon(st.icon, 16)} <b>${st.name}</b></div><div class="st-opts">${st.opts.map((o, i) => {
    const fx = Object.entries(o.fx).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3);
    return `<button class="st-opt ${P.stance[st.id] === i ? "on" : ""}" data-st="${st.id}" data-i="${i}"><b>${o.t}</b><small>${fx.length ? fx.map(([g, v]) => `<span class="${v > 0 ? "up" : "down"}">${v > 0 ? "▲" : "▼"} ${GROUPS.find((x) => x.id === g).short}</span>`).join(" ") : "<span>Grup dengesi değişmez</span>"}</small></button>`;
  }).join("")}</div></div>`).join("")}
  <div id="stMsg" class="muted" aria-live="polite"></div></div>
  <div class="modal-foot"><button class="btn primary" data-close>Tamam</button></div>`;
  openModal(draw(), (root) => {
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-st]"); if (!b) return;
      const r = setStance(b.dataset.st, +b.dataset.i);
      if (r.ok) { SFX.click(); const y = root.scrollTop, by = (root.querySelector(".st-body") || {}).scrollTop || 0; root.innerHTML = draw(); root.scrollTop = y; const sb = root.querySelector(".st-body"); if (sb) sb.scrollTop = by; renderAll(); }
      const m = root.querySelector("#stMsg"); if (m) m.textContent = r.msg;
      if (r.ok && typeof toast === "function") toast(r.msg);
    });
  });
}

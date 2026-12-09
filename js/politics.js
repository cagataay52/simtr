/* SANDIK — Meclis, yasalar, ittifak ve koalisyon (oyun motoru) */

/* ideo: yasanın ideolojik konumu [ekonomi, toplum, yönetim]; eco: yürürlükteyken her ay ekonomiye etkisi */
const LAWS = [
  { id: "asgari_vergi", name: "Asgari ücrete vergi muafiyeti", issue: "ekonomi", ideo: [-0.45, 0, 0], eco: { dg: 0.015, di: 0.04 }, appr: 0.03, desc: "Asgari ücretliden gelir ve damga vergisi alınmaz." },
  { id: "kira_tavan", name: "Kira artışına tavan", issue: "konut", ideo: [-0.6, 0, 0.25], eco: { dg: -0.01, di: -0.02 }, appr: 0.025, desc: "Konut kiralarındaki yıllık artış enflasyonla sınırlanır." },
  { id: "sosyal_konut", name: "Sosyal konut seferberliği", issue: "konut", ideo: [-0.5, 0.15, 0.35], eco: { dg: 0.03, di: 0.035, du: -0.01 }, appr: 0.02, desc: "Dar gelirliye uzun vadeli, düşük faizli bir milyon konut." },
  { id: "kurumlar_vergi", name: "Kurumlar vergisi indirimi", issue: "issizlik", ideo: [0.7, 0, 0], eco: { dg: 0.04, du: -0.012, di: 0.01 }, appr: 0, desc: "Şirketlerin vergi yükü azalır; yatırım ve istihdam teşvik edilir." },
  { id: "ozellestirme", name: "Kamu işletmelerinin özelleştirilmesi", issue: "ekonomi", ideo: [0.85, 0, 0.1], eco: { dg: 0.02 }, appr: -0.02, stateBud: 40, desc: "Zarar eden kamu işletmeleri satılır, gelir bütçeye aktarılır." },
  { id: "ciftci", name: "Çiftçiye mazot ve gübre desteği", issue: "tarim", ideo: [-0.3, 0.35, 0], eco: { di: 0.015, dg: 0.01 }, appr: 0.02, desc: "Üreticinin girdi maliyetinin yarısı devletçe karşılanır." },
  { id: "iklim", name: "İklim kanunu", issue: "cevre", ideo: [-0.1, -0.55, 0], eco: { dg: -0.015 }, appr: 0.01, desc: "Karbon salımı için azaltım hedefleri ve yenilenebilir enerji teşviki." },
  { id: "yargi", name: "Yargı bağımsızlığı paketi", issue: "adalet", ideo: [0, -0.45, -0.55], eco: { dg: 0.01 }, appr: 0.01, desc: "Hâkim atamalarında meslek içi seçim ve tutuksuz yargılama esası." },
  { id: "yerel_yetki", name: "Yerel yönetimlere yetki devri", issue: "ulasim", ideo: [0, -0.1, -0.85], eco: {}, appr: 0, desc: "Ulaşım, imar ve eğitim bütçelerinin bir kısmı belediyelere geçer." },
  { id: "guvenlik", name: "Kamu düzeni ve güvenlik paketi", issue: "adalet", ideo: [0.1, 0.6, 0.75], eco: {}, appr: 0.015, desc: "Asayiş suçlarında cezalar ağırlaşır, kolluğun yetkileri artar." },
  { id: "aile", name: "Aile destek paketi", issue: "ekonomi", ideo: [-0.2, 0.7, 0.2], eco: { di: 0.015 }, appr: 0.02, desc: "Doğum yardımı, uzun ücretli izin ve çocuk başına aylık destek." },
  { id: "okul_yemek", name: "Ücretsiz okul yemeği", issue: "egitim", ideo: [-0.5, -0.1, 0.2], eco: { di: 0.01 }, appr: 0.025, desc: "Bütün ilk ve ortaokul öğrencilerine her gün bir öğün sıcak yemek." },
  { id: "saglik_prim", name: "Sağlık priminin kaldırılması", issue: "saglik", ideo: [-0.6, 0, 0.2], eco: { di: 0.02 }, appr: 0.025, desc: "Geliri düşük vatandaşlar sağlık hizmetine ücretsiz erişir." },
  { id: "girisim", name: "Genç girişimci ve teknoloji fonu", issue: "genclik", ideo: [0.4, -0.3, 0], eco: { dg: 0.03, du: -0.008 }, appr: 0.01, desc: "Gençlerin kurduğu teknoloji şirketlerine sermaye ve vergi desteği." },
  { id: "intibak", name: "Emekli maaşlarında intibak", issue: "ekonomi", ideo: [-0.4, 0.2, 0.1], eco: { di: 0.025 }, appr: 0.03, desc: "Farklı yıllarda emekli olanların aylıkları eşitlenir." },
  { id: "toplu_tasima", name: "Gençlere ücretsiz toplu taşıma", issue: "ulasim", ideo: [-0.4, -0.2, -0.2], eco: { di: 0.008 }, appr: 0.015, desc: "26 yaş altına şehir içi toplu taşıma ücretsiz olur." },
];
const lawById = (id) => LAWS.find((l) => l.id === id);
const PASS_MIN = 151;

/* ---------- Durum ---------- */
function initPolitics(st) {
  st.laws = st.laws || [];
  st.govBill = st.govBill || null;
  st.rel = st.rel || {};
  st.lawCd = st.lawCd || {};
  st.coalition = st.coalition || null;
  st.minBud = st.minBud || 0;
  st.nextGovBill = st.nextGovBill || (st.turn + 3);
  for (const P of st.parties) if (P.ai && st.rel[P.id] === undefined) st.rel[P.id] = 0;
  if (st.alliance && !st.alliance.lead) st.alliance.lead = "p";
}

const isGov = (pid) => pid === S.president || (S.coalition && S.coalition.partners.includes(pid));
const inCoalition = (pid) => !!(S.coalition && S.coalition.partners.includes(pid));
const seatsOf = (pid) => S.parliament[pid] || 0;
const govSeats = () => seatsOf(S.president) + (S.coalition ? S.coalition.partners.reduce((t, k) => t + seatsOf(k), 0) : 0);
function ideoDist(a, b) { const A = party(a).ideo, B = party(b).ideo; let d = 0; for (let i = 0; i < 3; i++) d += (A[i] - B[i]) ** 2; return Math.sqrt(d); }
function relAdd(pid, v) { if (pid === "p" || S.rel[pid] === undefined) return; S.rel[pid] = clamp(S.rel[pid] + v, -1, 1); }
function roleOf(pid) {
  if (pid === S.president) return "İktidar";
  if (inCoalition(pid)) return "Koalisyon ortağı";
  if (S.alliance && ((pid === "p" && S.alliance.with) || pid === S.alliance.with)) return "İttifak";
  return "Muhalefet";
}

/* ---------- Yasa oylaması ---------- */
/* Tasarı maddeleri: kapsam yasanın ideolojik keskinliğini ve etkisini, finansman ekonomi eksenini ve maliyetini belirler.
   Eski kayıtlardaki "yumuşatılmış" yasa dar kapsama denktir; yapay zekâ tasarıları orta kapsam ve bütçeden finansmanla gelir. */
const KAPSAM = [
  { name: "Dar", ideo: 0.5, eff: 0.6 },
  { name: "Orta", ideo: 1, eff: 1 },
  { name: "Geniş", ideo: 1.25, eff: 1.3 },
];
const FINANS = {
  butce: { name: "Bütçeden", desc: "Mevcut bütçeden karşılanır.", eco: {}, sup: 0, shift: 0 },
  vergi: { name: "Yeni vergiyle", desc: "Yüksek gelire ek vergi. Enflasyonu frenler; piyasacılar karşı çıkar.", eco: { di: -0.012, dg: -0.004 }, sup: 0, shift: -0.3 },
  borc: { name: "Borçlanarak", desc: "Hemen hissedilir ama enflasyonu artırır; mali disiplinciler hoşlanmaz.", eco: { di: 0.015, dg: 0.006 }, sup: -0.06, shift: 0 },
};
function draftOf(soft) {
  if (soft && typeof soft === "object") return { k: soft.k ?? 1, f: FINANS[soft.f] ? soft.f : "butce" };
  return { k: soft ? 0 : 1, f: "butce" };
}
function lawIdeo(law, soft) {
  const d = draftOf(soft), m = KAPSAM[d.k].ideo, sh = FINANS[d.f].shift;
  return law.ideo.map((x, i) => clamp(x * m + (i === 0 ? sh : 0), -1, 1));
}
function lawSupport(pid, law, by, soft, bonus = 0) {
  if (pid === by) return 1;
  const P = party(pid), L = lawIdeo(law, soft);
  let d2 = 0;
  for (let i = 0; i < 3; i++) d2 += (P.ideo[i] - L[i]) ** 2;
  let s = Math.exp(-d2 / 0.9);
  if (P.issues.includes(law.issue)) s += 0.08;
  s += (law.appr || 0) * 3; // halkın sevdiği yasalara karşı çıkmak zordur
  if (isGov(by)) { if (isGov(pid)) s += 0.35; else s -= 0.12; }
  else { if (pid === S.president) s -= 0.22; else if (inCoalition(pid)) s -= 0.15; }
  if (S.alliance && by === "p" && pid === S.alliance.with) s += 0.25;
  if (by === "p") s += (S.rel[pid] || 0) * 0.25;
  s += FINANS[draftOf(soft).f].sup;
  return s + bonus;
}
function voteOf(s) { return s > 0.55 ? "evet" : s < 0.38 ? "hayir" : "cekimser"; }
/* tahmin: gürültüsüz; gerçek oylama: küçük sapmalarla */
function tallyLaw(law, by, soft, bonus = {}, noisy = false, playerVote = null) {
  const out = { evet: 0, hayir: 0, cekimser: 0, by: {} };
  for (const pid of allIds()) {
    const n = seatsOf(pid); if (!n) continue;
    let v;
    if (pid === "p" && playerVote) v = playerVote;
    else v = voteOf(lawSupport(pid, law, by, soft, bonus[pid] || 0) + (noisy ? gauss(S) * 0.06 : 0));
    const att = noisy ? Math.round(n * rnd(S, 0.9, 0.98)) : n;
    out[v] += att; out.by[pid] = { v, n: att };
  }
  out.pass = out.evet > out.hayir && out.evet >= PASS_MIN;
  return out;
}

function enactLaw(law, by, soft) {
  const d = draftOf(soft), m = KAPSAM[d.k].eff;
  S.laws.push({ id: law.id, by, y: S.date.y, m: S.date.m, soft: d.k === 0, k: d.k, f: d.f });
  for (const id of PLATES) if (PROVS[id].issues.includes(law.issue)) S.prov[id].lg[by] = (S.prov[id].lg[by] || 0) + 0.05 * m;
  if (isGov(by) && law.appr) S.eco.boost += law.appr * m;
  if (law.stateBud) S.stateBud += S.president === "p" ? TLD(law.stateBud) : 0;
  if (by === "p") gainBrand(0.035 * m);
  else party(by).brand = clamp(party(by).brand + 0.02 * m, 0.15, 1.8);
}
function lawEcoSum() {
  const t = { dg: 0, di: 0, du: 0 };
  for (const x of S.laws) {
    const L = lawById(x.id); if (!L) continue;
    const d = draftOf(x.k !== undefined ? x : x.soft), m = KAPSAM[d.k].eff, fe = FINANS[d.f].eco;
    for (const k in t) t[k] += (L.eco[k] || 0) * m + (fe[k] || 0);
  }
  return t;
}
function lawAvailable(law) {
  if (S.laws.some((x) => x.id === law.id)) return { ok: false, why: "Yürürlükte" };
  if (S.govBill && S.govBill.id === law.id) return { ok: false, why: "Gündemde" };
  if (S.lawCd[law.id] && S.turn < S.lawCd[law.id]) return { ok: false, why: `${S.lawCd[law.id] - S.turn} ay sonra` };
  return { ok: true };
}
function canPropose() {
  if (S.president === "p") return seatsOf("p") > 0 ? { ok: true } : { ok: false, why: "Meclis'te milletvekilin olmalı." };
  if (seatsOf("p") >= 20) return { ok: true };
  return { ok: false, why: `Kanun teklifi vermek için 20 milletvekili (grup) gerekir. Şu an ${seatsOf("p")}.` };
}
/* Oyuncunun kanun teklifi: bonus = ikna edilen partiler */
function proposeLaw(lawId, soft, bonus) {
  const law = lawById(lawId);
  const t = tallyLaw(law, "p", soft, bonus, true);
  if (t.pass) {
    enactLaw(law, "p", soft);
    Object.assign(S.laws[S.laws.length - 1], { ev: t.evet, ha: t.hayir });
    addNews(`${law.name} ${t.evet} oyla kabul edildi. Teklif ${PL().short} imzalı.`, "meclis");
  } else {
    S.lawCd[law.id] = S.turn + 6;
    gainBrand(0.006);
    addNews(`"${law.name}" teklifi Meclis'te reddedildi (${t.evet} evet, ${t.hayir} hayır). Teklif ${PL().short} imzalıydı.`, "meclis");
  }
  for (const pid in t.by) if (pid !== "p") relAdd(pid, t.by[pid].v === "evet" ? 0.05 : t.by[pid].v === "hayir" ? -0.04 : 0);
  updateSupport();
  return t;
}
function persuadeChance(pid) {
  const st = PL().leader.stats;
  const gov = pid === S.president ? 0.15 : inCoalition(pid) && S.president !== "p" ? 0.07 : 0;
  return clamp(0.25 + (S.rel[pid] || 0) * 0.3 + st.kar * 0.025 + st.org * 0.015 - ideoDist("p", pid) * 0.12 - gov, 0.06, 0.9);
}

/* Hükümet tasarısı (yapay zekâ iktidarı) */
function pickGovBill() {
  const gov = party(S.president);
  // iktidar yalnızca kendi çizgisine yakın tasarıları getirir
  const cand = LAWS.filter((l) => lawAvailable(l).ok).map((l) => {
    let d2 = 0; for (let i = 0; i < 3; i++) d2 += (gov.ideo[i] - l.ideo[i]) ** 2;
    const base = Math.exp(-d2 / 0.5);
    return { l, base, s: base + (gov.issues.includes(l.issue) ? 0.2 : 0) + rnd(S, 0, 0.25) };
  }).filter((x) => x.base > 0.35).sort((a, b) => b.s - a.s);
  return cand.length ? cand[0].l : null;
}
function resolveGovBill() {
  const b = S.govBill; S.govBill = null;
  const law = lawById(b.id);
  const pv = seatsOf("p") ? b.pv || "cekimser" : null;
  const t = tallyLaw(law, b.by, false, {}, true, pv);
  const G = party(b.by);
  if (t.pass) { enactLaw(law, b.by, false); Object.assign(S.laws[S.laws.length - 1], { ev: t.evet, ha: t.hayir }); addNews(`Hükümetin "${law.name}" tasarısı ${t.evet} oyla yasalaştı.`, "meclis"); }
  else { S.lawCd[law.id] = S.turn + 8; addNews(`Hükümetin "${law.name}" tasarısı Meclis'te reddedildi.`, "meclis"); G.brand = clamp(G.brand - 0.02, 0.15, 1.8); }
  if (pv) {
    // oyuncunun tutumu: kendi çizgisine uygunsa marka +, tutarsızsa -
    const align = Math.exp(-PL().ideo.reduce((d, x, i) => d + (x - law.ideo[i]) ** 2, 0) / 0.9);
    if (pv === "evet") { gainBrand((align - 0.45) * 0.04); relAdd(b.by, 0.06); }
    else if (pv === "hayir") { gainBrand((0.45 - align) * 0.03); relAdd(b.by, -0.06); }
    const decisive = pv !== "cekimser" && Math.abs(t.evet - t.hayir) < seatsOf("p");
    if (decisive) { gainBrand(0.01); addNews(`"${law.name}" oylamasında ${PL().short} milletvekillerinin oyu belirleyici oldu.`, "meclis"); }
  }
  return { law, t };
}

/* ---------- İttifak ---------- */
function allianceLead() { return S.alliance ? S.alliance.lead || "p" : null; }
function allianceSupporter() { if (!S.alliance) return null; return allianceLead() === "p" ? S.alliance.with : "p"; }
function allianceOffer(pid) {
  const ns = nationalShares();
  const lead = ns[pid] > ns.p * 1.25 ? pid : "p";
  let c = 0.18 + Math.exp(-(ideoDist("p", pid) ** 2) / 0.8) * 0.45 + (S.rel[pid] || 0) * 0.3;
  if (pid === S.president) c -= 0.25;
  if (lead === "p") c += ns.p > ns[pid] * 1.5 ? 0.12 : -0.05;
  if (ns.p < 0.03) c -= 0.25;
  return { lead, chance: clamp(c, 0.03, 0.92) };
}
function proposeAlliance(pid) {
  if (S.alliance) return { ok: false, msg: "Zaten bir ittifaktasın." };
  if (S.ap < 1) return { ok: false, msg: "Eylem puanın kalmadı." };
  S.ap -= 1;
  const o = allianceOffer(pid);
  if (rngNext(S) < o.chance) {
    S.alliance = { with: pid, lead: o.lead, since: S.turn };
    const is = party(pid).issues[0];
    if (!PL().issues.includes(is)) { PL().issues.push(is); if (PL().issues.length > 4) PL().issues.shift(); }
    relAdd(pid, 0.2);
    addNews(`${PL().short} ile ${party(pid).short} ittifak protokolü imzaladı. Ortak cumhurbaşkanı adayı: ${party(o.lead).leader.name}.`, "parti");
    return { ok: true, msg: `${party(pid).short} ittifak teklifini kabul etti.` };
  }
  relAdd(pid, -0.04);
  return { ok: false, msg: `${party(pid).short} teklifi şimdilik geri çevirdi.` };
}
function breakAlliance(by = "p") {
  if (!S.alliance) return;
  const R = party(S.alliance.with);
  addNews(by === "p" ? `${PL().short}, ${R.short} ile ittifakı sona erdirdi.` : `${R.short} ittifaktan ayrıldığını açıkladı.`, "parti");
  relAdd(R.id, -0.3);
  if (by === "p") gainBrand(-0.01);
  S.alliance = null;
}

/* ---------- Koalisyon ---------- */
function coalitionCandidates(gov) {
  return allIds().filter((k) => k !== gov && seatsOf(k) > 0).sort((a, b) => ideoDist(gov, a) - ideoDist(gov, b));
}
/* Seçimden sonra: yapay zekâ iktidarı çoğunluk arar; sıra oyuncuya gelirse teklif olayı açılır */
function formCoalitionAI(skipP = false, start = []) {
  const gov = S.president;
  S.coalition = { gov, partners: start.slice() };
  let tot = govSeats();
  if (tot >= 301) return;
  for (const k of coalitionCandidates(gov)) {
    if (S.coalition.partners.includes(k)) continue;
    if (tot >= 301) break;
    if (k === "p") { if (skipP) continue; S.pendingEvent = { id: "koalisyon_teklif", d: { gov } }; return; }
    if (ideoDist(gov, k) > 1.35) continue;
    S.coalition.partners.push(k); tot += seatsOf(k);
  }
  if (S.coalition.partners.length) addNews(`${party(gov).short}, ${S.coalition.partners.map((k) => party(k).short).join(" ve ")} ile koalisyon hükümeti kurdu.`, "meclis");
  else if (tot < 301) addNews(`${party(gov).short} azınlık hükümeti kurdu.`, "meclis");
}
function coalitionAccept(pid) {
  return clamp(0.35 + Math.exp(-(ideoDist("p", pid) ** 2) / 0.8) * 0.4 + (S.rel[pid] || 0) * 0.3 + (S.alliance && S.alliance.with === pid ? 0.3 : 0), 0.05, 0.95);
}
function inviteCoalition(pid) {
  if (!S.coalition) S.coalition = { gov: "p", partners: [] };
  if (rngNext(S) < coalitionAccept(pid)) {
    S.coalition.partners.push(pid); relAdd(pid, 0.15);
    if (S.cabinet) { const mid = ["tarim", "sehir", "ulasim"].find((k) => S.cabinet[k] && S.cabinet[k].from === "p"); if (mid) S.cabinet[mid] = { ...makeMinister("parti", pid), since: S.turn }; }
    addNews(`${PL().short} ile ${party(pid).short} koalisyon protokolü imzaladı. Hükümetin Meclis'te ${govSeats()} sandalyesi var.`, "meclis");
    return { ok: true, msg: `${party(pid).short} hükümete katıldı.` };
  }
  relAdd(pid, -0.05);
  return { ok: false, msg: `${party(pid).short} koalisyon teklifini reddetti.` };
}
function leaveCoalition() {
  if (!inCoalition("p")) return;
  S.coalition.partners = S.coalition.partners.filter((k) => k !== "p");
  relAdd(S.president, -0.4);
  gainBrand(S.eco.appr < 0.42 ? 0.025 : -0.01);
  addNews(`${PL().short} koalisyondan çekildi. ${party(S.president).short} hükümeti Meclis'te ${govSeats()} sandalyeye düştü.`, "meclis");
}

/* ---------- Aylık Meclis turu ---------- */
function politicsTurn() {
  const out = { bill: null };
  // ilişkiler sıfıra doğru yavaşça döner
  for (const k in S.rel) S.rel[k] *= 0.985;
  if (S.alliance) relAdd(S.alliance.with, 0.012);
  // ittifak gerginliği
  if (S.alliance && S.rel[S.alliance.with] < -0.25 && rngNext(S) < 0.4) breakAlliance(S.alliance.with);
  // koalisyon ortağı ayrılabilir
  if (S.coalition && S.president === "p") {
    for (const k of S.coalition.partners.slice()) if ((S.rel[k] || 0) < -0.3 && rngNext(S) < 0.35) {
      S.coalition.partners = S.coalition.partners.filter((x) => x !== k);
      addNews(`${party(k).short} hükümetten çekildi. Hükümetin Meclis'te ${govSeats()} sandalyesi kaldı.`, "meclis");
    }
  }
  // küçük ortak olarak bakanlık bütçesi
  if (inCoalition("p")) S.minBud += TLD(4 + seatsOf("p") * 0.04);
  // hükümet tasarısı: önce oylama, sonra yenisi
  if (S.govBill && S.turn >= S.govBill.at) out.bill = resolveGovBill();
  if (!S.govBill && S.president !== "p" && S.turn >= S.nextGovBill && !isCampaign()) {
    const law = pickGovBill();
    if (law) { S.govBill = { id: law.id, by: S.president, at: S.turn + 1, pv: null }; addNews(`Hükümet "${law.name}" tasarısını Meclis'e sundu. Oylama gelecek ay.`, "meclis"); }
    S.nextGovBill = S.turn + rndInt(S, 4, 7);
  }
  return out;
}

/* ---------- Koalisyon olayları (seçimden sonra açılır) ---------- */
EVENTS.push(
  {
    id: "koalisyon_teklif", chain: true, w: 0, cond: () => true, make: () => ({}),
    view: (d) => ({ follow: true, icon: "hand", title: "Koalisyon teklifi", text: `${party(d.gov).leader.name} Meclis çoğunluğu için seni hükümete davet ediyor. ${party(d.gov).short} ${seatsOf(d.gov)}, sen ${seatsOf("p")} sandalyeye sahipsin. Bakanlık alırsın ama hükümetin başarısı da başarısızlığı da sana yazılır.`,
      choices: [{ t: "Hükümete katıl", sub: "Bakanlık bütçesi, devlet yatırımları; hükümet onayı oylarını etkiler" }, { t: "Muhalefette kal", sub: "Bağımsızlık" }] }),
    apply: (d, i) => {
      if (i === 0) { formCoalitionAI(true, ["p"]); relAdd(d.gov, 0.2); addNews(`${PL().short} koalisyon hükümetine katıldı. Hükümet ${govSeats()} sandalyeyle Meclis'te.`, "meclis"); return "Bakanlık koltuğun hazır. Bakanlık bütçenle devlet yatırımı yapabilirsin."; }
      formCoalitionAI(true); return "Muhalefet sıralarında kalmayı seçtin.";
    },
  },
  {
    id: "koalisyon_kur", chain: true, w: 0, cond: () => true, make: () => ({}),
    view: () => { const c = coalitionCandidates("p").slice(0, 3); return { follow: true, icon: "hand", title: "Hükümeti kur", text: `Cumhurbaşkanı seçildin ama Meclis'te ${seatsOf("p")} sandalyen var; çoğunluk için 301 gerekiyor. Yasalarını geçirebilmek için bir ortak arayabilirsin.`,
      choices: c.map((k) => ({ t: `${party(k).name} ile görüş`, sub: `+${seatsOf(k)} sandalye · kabul ihtimali %${Math.round(coalitionAccept(k) * 100)}` })).concat([{ t: "Azınlık hükümeti kur", sub: "Her yasa için ayrı pazarlık" }]) }; },
    apply: (d, i) => {
      const c = coalitionCandidates("p").slice(0, 3);
      if (i < c.length) { const r = inviteCoalition(c[i]); return r.ok ? r.msg : r.msg + " Meclis sekmesinden başka bir partiyle görüşebilirsin."; }
      return "Azınlık hükümeti kuruldu. Her yasa için Meclis'te ikna turu gerekecek.";
    },
  },
);

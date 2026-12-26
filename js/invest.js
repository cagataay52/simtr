/* SANDIK — yatırımlar 2: il özellikleri, yeni projeler, seviyeler, sinerjiler, bakım gideri ve açılış töreni.
   PROJECTS dizisi data.js'te; burada genişletilir. */

/* ---------- İkonlar ---------- */
Object.assign(ICONS, {
  umbrella: "M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9zM12 12v7a2 2 0 0 0 4 0",
  recycle: "M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4",
  basket: "M3 10h18l-2 10H5zM7 10l4-6M17 10l-4-6M9 14v3M12 14v3M15 14v3",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  bus: "M5 17V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v11zM5 11h14M8 17v2M16 17v2M8 14h.01M16 14h.01",
  cable: "M2 5l20-3M12 3.5v4M8 7.5h8l1 7H7zM7 11h10",
  fire: "M12 22a7 7 0 0 0 7-7c0-4-3-6-4-9-1 3-3 4-3 4s-1-2-1-4c-3 2-6 5-6 9a7 7 0 0 0 7 7z",
  rail: "M3 15c0-6 4-10 11-10h3l4 5v5zM3 15h18M9 9h6M6 19l-2 2M18 19l2 2M3 19h18",
  anchor: "M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 7v14M8 11h8M4 14a8 8 0 0 0 16 0M4 14l-1.5 1.5M20 14l1.5 1.5",
  box: "M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8",
  flask: "M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7 15h10",
  gate: "M3 21V7l3-3 3 3v14M15 21V7l3-3 3 3v14M9 10h6M9 14h6M3 21h18",
  mountain: "M2 20l7-12 4 6 3-4 6 10zM7.5 10.5l1.5 1 1.2-1.2",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7",
  lifebuoy: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6",
  scissors: "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.1 7.9L20 19M8.1 16.1L20 5",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
});

/* ---------- İl özellikleri ---------- */
const BORDER_PROVS = [22, 39, 8, 75, 36, 76, 4, 65, 30, 73, 47, 63, 27, 79, 31];
const MOUNTAIN_PROVS = [8, 29, 53, 61, 69, 14, 16, 38];
const PTAGS = [
  { id: "kiyi", name: "Kıyı", icon: "anchor", f: (st) => st.tags.includes("S") },
  { id: "turizm", name: "Turizm", icon: "sun", f: (st) => st.tags.includes("U") },
  { id: "tarim", name: "Tarım", icon: "wheat", f: (st) => st.tags.includes("T") },
  { id: "sanayi", name: "Sanayi", icon: "factory", f: (st) => st.tags.includes("I") },
  { id: "univ", name: "Üniversite", icon: "cap", f: (st) => st.tags.includes("E") },
  { id: "sinir", name: "Sınır", icon: "gate", f: (st) => BORDER_PROVS.includes(st.id) },
  { id: "dag", name: "Dağ", icon: "mountain", f: (st) => st.reg === 5 || MOUNTAIN_PROVS.includes(st.id) },
];
const _ptagCache = {};
function provTags(id) { return _ptagCache[id] || (_ptagCache[id] = PTAGS.filter((t) => t.f(PROVS[id])).map((t) => t.id)); }
const hasPTag = (id, t) => provTags(id).includes(t);
const NEEDS = {
  kiyi: { f: (id) => hasPTag(id, "kiyi"), why: "Kıyı ili gerekir" },
  dag: { f: (id) => hasPTag(id, "dag"), why: "Dağlık il gerekir" },
  sinir: { f: (id) => hasPTag(id, "sinir"), why: "Sınır ili gerekir" },
  dagturizm: { f: (id) => hasPTag(id, "dag") || hasPTag(id, "turizm"), why: "Dağ ya da turizm ili gerekir" },
  buyuk: { f: (id) => PROVS[id].pop >= 700 || hasPTag(id, "sanayi"), why: "Büyük ya da sanayi ili gerekir" },
  hat: { f: (id) => PROVS[id].pop >= 450, why: "Nüfusu 450 binin üstünde il gerekir" },
};
const projNeedOk = (pr, id) => !pr.need || NEEDS[pr.need].f(id);

/* ---------- Yeni projeler ---------- */
PROJECTS.push(
  // belediye
  { id: "sahil", tier: "bel", name: "Sahil bandı", icon: "umbrella", base: 0.8, per: 1.4, months: 3, lg: 0.12, hap: 6, dev: 1, issue: "cevre", need: "kiyi", desc: "Yürüyüş ve bisiklet yolu, düzenli plajlar" },
  { id: "geridonusum", tier: "bel", name: "Geri dönüşüm tesisi", icon: "recycle", base: 0.7, per: 1.3, months: 3, lg: 0.1, hap: 4, dev: 2, issue: "cevre", desc: "Çöp ayrıştırma ve kompost" },
  { id: "pazar", tier: "bel", name: "Kapalı semt pazarı", icon: "basket", base: 0.5, per: 1.0, months: 2, lg: 0.12, hap: 5, issue: "ekonomi", desc: "Üreticiden halka ucuz sebze meyve" },
  { id: "yasli", tier: "bel", name: "Yaşlı bakım evi", icon: "heart", base: 0.6, per: 1.1, months: 3, lg: 0.12, hap: 5, issue: "saglik", desc: "Gündüz bakımı ve evde sağlık hizmeti" },
  { id: "eotobus", tier: "bel", name: "Elektrikli otobüs", icon: "bus", base: 0.8, per: 1.8, months: 2, lg: 0.12, hap: 6, dev: 1, issue: "ulasim", desc: "Sessiz ve temiz toplu taşıma" },
  { id: "teleferik", tier: "bel", name: "Teleferik", icon: "cable", base: 1.2, per: 1.5, months: 5, lg: 0.1, gw: 0.1, hap: 5, dev: 2, issue: "ulasim", need: "dagturizm", desc: "Şehirden zirveye ya da manzaraya hat" },
  { id: "kentsel", tier: "bel", name: "Kentsel dönüşüm", icon: "crane", base: 2.0, per: 3.5, months: 7, lg: 0.2, hap: 8, dev: 3, issue: "konut", need: "buyuk", desc: "Depreme dayanıklı yeni mahalleler" },
  { id: "itfaiye", tier: "bel", name: "Afet ve itfaiye merkezi", icon: "fire", base: 0.7, per: 1.0, months: 2, lg: 0.1, hap: 4, dev: 1, issue: "saglik", desc: "Arama kurtarma ve toplanma alanları" },
  // devlet
  { id: "hizlitren", tier: "dev", name: "Hızlı tren", icon: "rail", base: 30, per: 5, months: 12, lg: 0.24, hap: 6, dev: 7, issue: "ulasim", once: true, need: "hat", desc: "İl merkezine hızlı tren istasyonu; diğer istasyonlara bağlanır" },
  { id: "liman", tier: "dev", name: "Liman", icon: "anchor", base: 24, per: 3, months: 11, lg: 0.2, hap: 5, dev: 7, issue: "issizlik", once: true, need: "kiyi", desc: "Konteyner ve yolcu limanı" },
  { id: "lojistik", tier: "dev", name: "Lojistik merkezi", icon: "box", base: 15, per: 3, months: 8, lg: 0.18, hap: 5, dev: 5, issue: "issizlik", desc: "Depolar, aktarma ve kargo" },
  { id: "teknopark", tier: "dev", name: "Teknopark", icon: "flask", base: 16, per: 4, months: 9, lg: 0.18, hap: 5, dev: 6, issue: "genclik", desc: "Girişimciler ve Ar-Ge şirketleri" },
  { id: "sinirkapi", tier: "dev", name: "Sınır ticaret merkezi", icon: "gate", base: 12, per: 2, months: 7, lg: 0.18, hap: 5, dev: 5, issue: "issizlik", once: true, need: "sinir", desc: "Gümrük kapısı ve serbest bölge" },
  { id: "kayak", tier: "dev", name: "Kış turizmi merkezi", icon: "mountain", base: 14, per: 1, months: 8, lg: 0.16, gw: 0.1, hap: 5, dev: 4, issue: "issizlik", once: true, need: "dag", desc: "Kayak pistleri ve oteller" },
  // parti
  { id: "etut", tier: "parti", name: "Ücretsiz etüt merkezi", icon: "book", base: 0.9, per: 0.5, months: 2, lg: 0.14, hap: 2, issue: "egitim", desc: "Liselilere ücretsiz kurs ve etüt" },
  { id: "kadinkoop", tier: "parti", name: "Kadın kooperatifi", icon: "hand", base: 1.0, per: 0.4, months: 2, lg: 0.14, hap: 2, issue: "issizlik", desc: "El emeği ürünlere satış ağı" },
  { id: "afetgonullu", tier: "parti", name: "Afet gönüllüleri", icon: "lifebuoy", base: 0.8, per: 0.3, months: 1, lg: 0.1, gw: 0.06, hap: 2, issue: "saglik", desc: "Eğitimli arama kurtarma ekibi" }
);
const projById = (k) => PROJECTS.find((p) => p.id === k);

/* ---------- Seviyeler: aynı yatırım üç kez yapılabilir, her seviye daha güçlü ---------- */
const PROJ_LV = {
  park: ["Millet bahçesi", "Kent ormanı", "Yeşil koridor"],
  kres: ["Kreş", "Kreş ağı", "Eğitim kampüsü"],
  altyapi: ["Su ve altyapı", "Arıtma tesisi", "Akıllı su şebekesi"],
  konut: ["Sosyal konut", "Konut mahallesi", "Yaşam vadisi"],
  ulasim: ["Tramvay hattı", "Metro hattı", "Raylı sistem ağı"],
  kultur: ["Kültür merkezi", "Kütüphane ağı", "Sanat kampüsü"],
  spor: ["Spor kompleksi", "Olimpik havuz", "Stadyum"],
  akilli: ["Akıllı şehir", "Dijital belediye", "Şehir veri merkezi"],
  sahil: ["Sahil bandı", "Sahil parkı", "Mavi bayraklı sahil"],
  geridonusum: ["Geri dönüşüm tesisi", "Sıfır atık merkezi", "Biyogaz tesisi"],
  pazar: ["Kapalı semt pazarı", "Üretici pazarı", "Hal ve pazar ağı"],
  yasli: ["Yaşlı bakım evi", "Evde bakım ağı", "Yaşam köyü"],
  eotobus: ["Elektrikli otobüs", "Metrobüs hattı", "Akıllı ulaşım ağı"],
  teleferik: ["Teleferik", "Gondol hattı", "Teleferik ağı"],
  kentsel: ["Kentsel dönüşüm", "Dönüşüm mahallesi", "Güvenli şehir"],
  itfaiye: ["İtfaiye merkezi", "Afet koordinasyon merkezi", "Afet kampüsü"],
  hastane: ["Devlet hastanesi", "Şehir hastanesi", "Tıp merkezi"],
  universite: ["Fakülte", "Üniversite kampüsü", "Araştırma üniversitesi"],
  osb: ["Organize sanayi", "OSB genişlemesi", "Sanayi havzası"],
  otoyol: ["Bölünmüş yol", "Otoyol bağlantısı", "Otoyol kavşağı"],
  sulama: ["Sulama göleti", "Sulama barajı", "Sulama ağı"],
  enerji: ["Güneş tarlası", "Rüzgâr santrali", "Enerji vadisi"],
  lojistik: ["Lojistik merkezi", "Lojistik köyü", "Lojistik üssü"],
  teknopark: ["Teknopark", "Ar-Ge kampüsü", "Teknoloji vadisi"],
  genclikm: ["Gençlik merkezi", "Gençlik kampı", "Gençlik akademisi"],
  kooperatif: ["Tarım kooperatifi", "Kooperatif pazarı", "Üretici birliği"],
  etut: ["Etüt merkezi", "Kurs merkezi", "Eğitim vakfı"],
  kadinkoop: ["Kadın kooperatifi", "El emeği çarşısı", "Kadın girişim merkezi"],
  afetgonullu: ["Afet gönüllüleri", "Arama kurtarma ekibi", "Afet eğitim merkezi"],
};
for (const pr of PROJECTS) if (PROJ_LV[pr.id]) pr.lv = PROJ_LV[pr.id];
const projMaxLv = (pr) => (pr.repeat ? Infinity : pr.once ? 1 : 3);
function projName(pr, lvl) { return pr.lv ? pr.lv[clamp(lvl | 0, 0, pr.lv.length - 1)] : pr.name; }
const lvMult = (lvl) => 1 + 0.15 * Math.min(lvl, 2);

/* ---------- Sinerjiler: iki yatırım aynı ilde buluşunca bir kerelik büyük etki ---------- */
const SYNERGIES = [
  { id: "bilim", a: "universite", b: "teknopark", name: "Bilim vadisi", dev: 3, hap: 2, lg: 0.12, gen: 0.1, desc: "Gençler ilde kalıyor, girişimler çoğalıyor" },
  { id: "koridor", a: "otoyol", b: "osb", name: "Sanayi koridoru", dev: 4, hap: 2, lg: 0.1, eco: 0.02, desc: "Fabrikalar yola bağlandı, iş ilanları arttı" },
  { id: "lojus", a: "hizlitren", b: "lojistik", name: "Lojistik üssü", dev: 4, hap: 2, lg: 0.1, nb: 0.05, desc: "Yük treni ve depolar bölgeyi ticaret merkezi yaptı" },
  { id: "ihracat", a: "liman", b: "osb", name: "İhracat kapısı", dev: 4, hap: 2, lg: 0.12, eco: 0.02, desc: "Fabrikadan gemiye doğrudan ihracat" },
  { id: "ulasimm", a: "hizlitren", b: "havalimani", name: "Ulaşım merkezi", dev: 4, hap: 3, lg: 0.1, nb: 0.04, desc: "Uçak ve hızlı tren aynı şehirde buluştu" },
  { id: "yesil", a: "park", b: "geridonusum", name: "Yeşil şehir", hap: 5, lg: 0.08, desc: "Temiz sokaklar, büyük parklar" },
  { id: "genckent", a: "kultur", b: "spor", name: "Gençlik kenti", hap: 4, lg: 0.1, gen: 0.06, desc: "Sahne, salon ve sahada gençlik" },
  { id: "kis", a: "kayak", b: "teleferik", name: "Kış cenneti", dev: 3, hap: 3, gw: 0.15, desc: "Turist sezonu kışa uzadı" },
];
const synOf = (k) => SYNERGIES.filter((s) => s.a === k || s.b === k);
function synPartner(s, k) { return s.a === k ? s.b : s.a; }
function checkSynergy(id, by) {
  const ps = S.prov[id], st = PROVS[id], out = [];
  ps.syn = ps.syn || {};
  for (const s of SYNERGIES) {
    if (ps.syn[s.id] || !(ps.done[s.a] > 0) || !(ps.done[s.b] > 0)) continue;
    ps.syn[s.id] = by;
    ps.dev = clamp(ps.dev + (s.dev || 0), 0, 100);
    ps.hap = clamp(ps.hap + (s.hap || 0), 0, 100);
    if (s.lg) ps.lg[by] = (ps.lg[by] || 0) + s.lg;
    if (s.gw) ps.gw[by] = (ps.gw[by] || 0) + s.gw;
    if (s.gen && by === "p") ps.gw.p += s.gen;
    if (s.eco) S.eco.boost += s.eco;
    if (s.nb) for (const n of st.nb) S.prov[n].lg[by] = (S.prov[n].lg[by] || 0) + s.nb;
    addNews(`${st.name} artık bir ${s.name.toLocaleLowerCase("tr")}: ${s.desc.charAt(0).toLocaleLowerCase("tr") + s.desc.slice(1)}.`, by === "p" ? "yatirim" : "iktidar", id);
    if (by === "p") { (S.synNew = S.synNew || []).push({ id, s: s.id }); S.stats.syn = (S.stats.syn || 0) + 1; }
    out.push(s);
  }
  return out;
}

/* ---------- Bakım gideri: tamamlanan kalıcı yatırımlar her ay para ister ---------- */
const UPKEEP = { bel: 0.01, dev: 0.004, parti: 0.02 };
function upkeepIn(id, tier) {
  const ps = S.prov[id]; let t = 0;
  for (const k in ps.done) {
    const pr = projById(k); if (!pr || pr.repeat || pr.tier !== tier) continue;
    if (k === "hizlitren" && typeof RAIL_SEED !== "undefined" && RAIL_SEED.includes(+id)) continue; // mevcut ana hat ulusal demiryolu bütçesinden
    t += costProject(pr, id) * UPKEEP[tier] * Math.min(ps.done[k], 3);
  }
  return t;
}
const munUpkeep = (id) => upkeepIn(id, "bel");
function partyUpkeep() { let t = 0; for (const id of PLATES) t += upkeepIn(id, "parti"); return t; }
function stateUpkeep() { let t = 0; for (const id of PLATES) t += upkeepIn(id, "dev"); return t; }
/* belediye kasasından bakım: para yetmezse tesisler bakımsız kalır, memnuniyet düşer */
function munUpkeepPay(id) {
  const ps = S.prov[id], up = munUpkeep(id);
  ps.upk = up;
  if (up <= 0) return;
  if (ps.bud >= up) { ps.bud -= up; return; }
  ps.bud = 0; ps.hap = clamp(ps.hap - 0.8, 5, 100);
}

/* ---------- Açılış töreni ---------- */
const RIBBON_MONTHS = 2;
function ribbonList() { return (S.ribbon || []).filter((r) => S.turn - r.t <= RIBBON_MONTHS); }
function ribbonAdd(id, k, lvl) {
  S.ribbon = ribbonList(); S.ribbon.push({ id, k, lvl, t: S.turn });
  if (S.ribbon.length > 10) S.ribbon.shift();
}
const ribbonTierK = { parti: 0.8, bel: 1, dev: 1.35 };
function actRibbon(i) {
  const L = ribbonList(), r = L[i];
  if (!r) return { ok: false, msg: "Bu açılışın zamanı geçti." };
  if (S.ap < 1) return { ok: false, msg: "Eylem puanın yetmiyor." };
  const pr = projById(r.k), st = PROVS[r.id], ps = S.prov[r.id], k = ribbonTierK[pr.tier] * lvMult(r.lvl);
  S.ap -= 1;
  ps.gw.p += 0.12 * k * cadreMult("sozcu", 0.03);
  for (const n of st.nb) S.prov[n].gw.p += 0.035 * k;
  ps.hap = clamp(ps.hap + 1, 0, 100);
  gainBrand(0.004 * k);
  S.ribbon = S.ribbon.filter((x) => x !== r);
  S.stats.ribbons = (S.stats.ribbons || 0) + 1;
  addNews(`${PL().leader.name}, ${locSuffix(st.name)} ${projName(pr, r.lvl)} açılışını yaptı; kurdeleyi kalabalık bir törenle kesti.`, "yatirim", r.id);
  updateSupport();
  return { ok: true, msg: `${projName(pr, r.lvl)} açıldı. ${st.name} halkı töreni coşkuyla izledi.`, r };
}

/* completeProject sonrası (sim.js) */
function investDone(id, b, pr, lvl) {
  if (b.by === "p") ribbonAdd(id, pr.id, lvl);
  checkSynergy(id, b.by);
}

/* ---------- Arayüz ---------- */
function provTagsHTML(id) {
  const t = provTags(id);
  if (!t.length) return "";
  return `<div class="ptags">${t.map((x) => { const T = PTAGS.find((y) => y.id === x); return `<span>${icon(T.icon, 13)}${T.name}</span>`; }).join("")}</div>`;
}
function synHTML(id) {
  const ps = S.prov[id], got = SYNERGIES.filter((s) => ps.syn && ps.syn[s.id]);
  if (!got.length) return "";
  return `<div class="syn-got">${got.map((s) => `<span title="${esc(s.desc)}">${icon("link", 13)}${s.name}</span>`).join("")}</div>`;
}
/* bir projenin sinerji ipucu: eşi yapılmışsa ya da yapılabilirse */
function synHint(pr, id) {
  const ps = S.prov[id];
  for (const s of synOf(pr.id)) {
    if (ps.syn && ps.syn[s.id]) continue;
    const other = projById(synPartner(s, pr.id));
    if (!other || !projNeedOk(other, id)) continue;
    return { s, ready: (ps.done[other.id] || 0) > 0, other };
  }
  return null;
}
function ribbonCardHTML(id) {
  const L = ribbonList().map((r, i) => ({ r, i })).filter((x) => id == null || x.r.id === id);
  if (!L.length) return "";
  return `<div class="ribbons">${L.map(({ r, i }) => { const pr = projById(r.k); const left = RIBBON_MONTHS - (S.turn - r.t);
    return `<div class="ribbon-row"><span class="bi">${icon(pr.icon, 18)}</span><div class="mp-n"><b>${projName(pr, r.lvl)}</b><small>${id == null ? esc(PROVS[r.id].name) + " · " : ""}${left > 0 ? `Tören için ${left + 1} ay var` : "Tören için son ay"}</small></div><button class="btn small ${S.ap >= 1 ? "" : "off"}" data-a="ribbon" data-i="${i}">${icon("scissors", 15)} Tören · 1 eylem</button></div>`; }).join("")}</div>`;
}
function ribbonHomeHTML() {
  const L = ribbonList();
  if (!L.length) return "";
  return `<div class="card"><h3>${icon("scissors")} Açılış bekleyen yatırımlar</h3><p class="muted" style="font-size:max(14px,var(--fm));margin:0 0 8px">Törene gidersen ilde ve komşularında görünürlüğün artar.</p>${ribbonCardHTML(null)}</div>`;
}
function projScore(pr, id, w) {
  const av = projectAvailable(pr, id); if (!av.ok) return av.why === "Tamamlandı" ? -3 : -1;
  let s = w >= projectCost(pr, id) ? 2 : 0;
  if (PROVS[id].issues.includes(pr.issue)) s += 1.2;
  if (PL().issues.includes(pr.issue)) s += 0.4;
  const h = synHint(pr, id); if (h && h.ready) s += 1;
  if (pr.need) s += 0.6;
  return s;
}
function projTileHTML(pr, id, tier, w) {
  const av = projectAvailable(pr, id), c = projectCost(pr, id), lvl = S.prov[id].done[pr.id] || 0;
  const ok = av.ok && w >= c;
  const lvTxt = pr.lv && lvl > 0 && av.ok ? `Seviye ${lvl + 1} · ` : "";
  const sub = av.ok ? `${lvTxt}${fmtMoney(c)} · ${pr.months} ay` : av.why;
  const h = synHint(pr, id);
  const synB = h ? `<i class="syn-b ${h.ready ? "on" : ""}" title="${esc(`${h.s.name}: ${projName(h.other, 0)} ile`)}">${icon("link", 12)}</i>` : "";
  const title = `${pr.desc}${h ? ` · Sinerji: ${h.s.name} (${projName(h.other, 0)} ile)` : ""}`;
  return `<button class="act tier-${tier} ${ok ? "" : "off"}" data-a="proj" data-p="${pr.id}" title="${esc(title)}">${synB}<span class="ai">${icon(pr.icon, 20)}</span><b>${projName(pr, av.ok ? lvl : lvl - 1)}</b><small>${sub}</small></button>`;
}
function projListHTML(id, tier, w) {
  const list = PROJECTS.filter((p) => p.tier === tier && projNeedOk(p, id));
  const all = (UI.projAll = UI.projAll || {})[tier];
  const LIM = 6;
  let shown = list;
  if (!all && list.length > LIM + 2) shown = list.map((pr, i) => ({ pr, i, s: projScore(pr, id, w) })).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, LIM).sort((a, b) => a.i - b.i).map((x) => x.pr);
  let h = `<div class="acts">${shown.map((pr) => projTileHTML(pr, id, tier, w)).join("")}</div>`;
  if (list.length > LIM + 2) h += `<button class="more-btn" data-a="projMore" data-t="${tier}">${all ? "Önerilenleri göster" : `Tüm projeler (${list.length})`} ${icon("chev", 14)}</button>`;
  return h;
}
function investTurnToasts() {
  for (const x of S.synNew || []) { const s = SYNERGIES.find((y) => y.id === x.s); toast(`Sinerji: ${PROVS[x.id].name} artık bir ${s.name.toLocaleLowerCase("tr")}!`, "ok"); }
  S.synNew = [];
  const fresh = ribbonList().filter((r) => r.t === S.turn - 1).length;
  if (fresh) toast(fresh === 1 ? "Bir yatırım açılış töreni bekliyor (İl sekmesi)." : `${fresh} yatırım açılış töreni bekliyor (İl sekmesi).`, "ok");
}
function investClick(a, b) {
  if (a === "projMore") { UI.projAll = UI.projAll || {}; UI.projAll[b.dataset.t] = !UI.projAll[b.dataset.t]; renderPanel(); return true; }
  if (a === "ribbon") {
    const r = actRibbon(+b.dataset.i);
    if (!r.ok) { toast(r.msg, "bad"); SFX.bad(); return true; }
    toast(r.msg, "ok"); SFX.good();
    if (typeof UI.map.pulse === "function") UI.map.pulse(r.r.id, PL().color);
    if (typeof playRibbon === "function") playRibbon(r.r);
    renderAll(); saveGame();
    return true;
  }
  return false;
}

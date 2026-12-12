/* SANDIK — Ülkelerin doğal kaynakları ve üretimleri.
   Rakamlar 2024 yılı için yaklaşık yıllık üretimdir (petrol günlük); EIA, USGS, Enerji Enstitüsü İstatistik
   Yıllığı ve FAO'nun kamuya açık verilerinden yuvarlanmıştır. Oyunda dünya payını, ülke kartını ve haritadaki
   kaynak simgelerini belirler; piyasa fiyatları üretici ülkelerdeki savaş ve krizlerle bu paylara göre oynar.
   Her kayıt: [üretim, [başlıca üretim bölgeleri]] (bölge adları js/bolge/ verisindeki Türkçe adlardır). */

const RES = {
  petrol: { n: "Ham petrol", ic: "barrel", c: "#3a3330", u: "bin varil/gün", w: 82000, mk: "brent" },
  gaz: { n: "Doğal gaz", ic: "flame", c: "#2f86c9", u: "milyar m³/yıl", w: 4120, mk: "gaz" },
  komur: { n: "Kömür", ic: "coal", c: "#55504a", u: "milyon ton/yıl", w: 9000 },
  altin: { n: "Altın", ic: "gold", c: "#d4a017", u: "ton/yıl", w: 3300, mk: "altin" },
  uranyum: { n: "Uranyum", ic: "atom", c: "#4caf50", u: "ton/yıl", w: 60000 },
  demir: { n: "Demir cevheri", ic: "pick", c: "#9c4a2f", u: "milyon ton/yıl", w: 2500 },
  bakir: { n: "Bakır", ic: "pick", c: "#c46a2c", u: "bin ton/yıl", w: 23000 },
  lityum: { n: "Lityum", ic: "battery", c: "#7e9fb5", u: "ton/yıl", w: 240000 },
  kobalt: { n: "Kobalt", ic: "battery", c: "#3b5bdb", u: "ton/yıl", w: 290000 },
  nadir: { n: "Nadir toprak elementleri", ic: "magnet", c: "#8e44ad", u: "ton/yıl", w: 390000 },
  krom: { n: "Krom", ic: "gem", c: "#5b7f73", u: "bin ton/yıl", w: 44000 },
  bor: { n: "Bor", ic: "gem", c: "#9aa7b0", u: "bin ton/yıl", w: 4600 },
  bugday: { n: "Buğday", ic: "wheat", c: "#c9a227", u: "milyon ton/yıl", w: 790, mk: "bugday" },
};
const RES_ORDER = ["petrol", "gaz", "komur", "altin", "uranyum", "demir", "bakir", "lityum", "kobalt", "nadir", "krom", "bor", "bugday"];

const KAYNAK = {
  USA: { petrol: [13200, ["Teksas", "New Mexico", "Kuzey Dakota", "Alaska"]], gaz: [1030, ["Teksas", "Pensilvanya", "Louisiana"]], komur: [464, ["Wyoming", "Batı Virginia"]], altin: [160, ["Nevada"]], bakir: [1100, ["Arizona"]], bugday: [54, ["Kansas", "Kuzey Dakota"]], uranyum: [700, ["Wyoming"]], nadir: [45000, ["Kaliforniya"]], lityum: [1000, ["Nevada"]], bor: [1000, ["Kaliforniya"]], demir: [48, ["Minnesota"]] },
  RUS: { petrol: [9200, ["Hantı-Mansi", "Tataristan", "Yamalo-Nenets"]], gaz: [630, ["Yamalo-Nenets"]], komur: [427, ["Kemerovo"]], altin: [310, ["Krasnoyarsk", "Yakutistan", "Magadan"]], bugday: [82, ["Krasnodar", "Rostov", "Stavropol"]], demir: [88, ["Belgorod", "Kursk"]], uranyum: [2700, ["Zabaykalskiy"]], bakir: [930, ["Krasnoyarsk"]], kobalt: [8700, ["Krasnoyarsk"]], nadir: [2500, ["Murmansk"]], bor: [70, ["Primorskiy"]] },
  SAU: { petrol: [9000, ["Doğu"]], gaz: [115, ["Doğu"]], altin: [15, ["Medine"]] },
  CAN: { petrol: [4900, ["Alberta"]], gaz: [190, ["Alberta", "Britanya Kolumbiyası"]], uranyum: [14000, ["Saskatchewan"]], bugday: [35, ["Saskatchewan", "Alberta"]], altin: [200, ["Ontario", "Québec"]], demir: [66, ["Québec", "Newfoundland ve Labrador"]], bakir: [400, ["Britanya Kolumbiyası"]], lityum: [4300, ["Québec"]], kobalt: [3900, ["Ontario"]], komur: [47, ["Britanya Kolumbiyası"]] },
  IRQ: { petrol: [4300, ["Basra", "Kerkük", "Erbil"]], gaz: [15, ["Basra"]], bugday: [5, ["Nineve"]] },
  CHN: { petrol: [4250, ["Heilongjiang", "Sincan Uygur"]], gaz: [245, ["Siçuan", "Sincan Uygur", "Şensi"]], komur: [4780, ["Şansi", "İç Moğolistan", "Şensi"]], nadir: [270000, ["İç Moğolistan", "Jiangxi"]], altin: [380, ["Şantung"]], bugday: [140, ["Henan", "Şantung"]], demir: [270, ["Hebei"]], bakir: [1800, ["Jiangxi"]], lityum: [41000, ["Çinghay", "Siçuan"]], uranyum: [1700, ["Sincan Uygur"]], bor: [160, ["Liaoning"]] },
  ARE: { petrol: [3300, ["Abu Dabi Emirliği"]], gaz: [60, ["Abu Dabi Emirliği"]] },
  BRA: { petrol: [3400, ["Rio de Janeiro"]], gaz: [30, ["Rio de Janeiro"]], demir: [440, ["Minas Gerais", "Pará"]], altin: [70, ["Pará", "Minas Gerais"]], lityum: [10000, ["Minas Gerais"]], bugday: [8, ["Paraná", "Rio Grande do Sul"]], nadir: [20, ["Goiás"]] },
  IRN: { petrol: [3300, ["Huzistan"]], gaz: [263, ["Buşehr"]], bakir: [300, ["Kirman"]], demir: [87, ["Kirman"]], bugday: [14, ["Huzistan", "Fars"]] },
  KWT: { petrol: [2450, ["El Ahmedî"]], gaz: [15, ["El Ahmedî"]] },
  KAZ: { petrol: [1800, ["Atırav", "Mangistav"]], gaz: [30, ["Batı Kazakistan"]], uranyum: [23000, ["Türkistan", "Kızılorda"]], komur: [110, ["Karagandı", "Pavlodar"]], bugday: [17, ["Kostanay", "Kuzey Kazakistan", "Akmola"]], bakir: [740, ["Doğu Kazakistan", "Karagandı"]], altin: [130, ["Doğu Kazakistan"]], demir: [60, ["Kostanay"]], krom: [6500, ["Aktöbe"]], bor: [50, ["Batı Kazakistan"]] },
  MEX: { petrol: [1650, ["Campeche", "Tabasco"]], gaz: [33, ["Tamaulipas"]], altin: [130, ["Sonora", "Zacatecas"]], bakir: [700, ["Sonora"]], bugday: [3, ["Sonora"]] },
  NOR: { petrol: [1800, ["Rogaland", "Hordaland"]], gaz: [124, ["Hordaland", "Rogaland"]] },
  NGA: { petrol: [1450, ["Rivers", "Delta", "Bayelsa", "Akwa Ibom"]], gaz: [45, ["Rivers"]], nadir: [13000, ["Plateau"]] },
  QAT: { petrol: [1300, ["Al Khor"]], gaz: [180, ["Al Khor"]] },
  LBY: { petrol: [1200, ["Ajdabiya", "Surt"]], gaz: [13, ["Zawaiya"]] },
  AGO: { petrol: [1120, ["Cabinda", "Zaire"]] },
  DZA: { gaz: [95, ["Lagvat", "Vurkla"]], petrol: [950, ["Vurkla"]], bugday: [3, ["Setif"]] },
  OMN: { petrol: [1000, ["Zufar valiliği", "Ed Dahiliye"]], gaz: [41, ["El Vusta"]] },
  COL: { petrol: [780, ["Meta"]], komur: [55, ["Cesar", "La Guajira"]], altin: [50, ["Antioquia"]] },
  VEN: { petrol: [900, ["Zulia", "Monagas", "Anzoategui"]], gaz: [25, ["Anzoategui"]], altin: [20, ["Bolivar"]] },
  GUY: { petrol: [620, []] },
  AZE: { petrol: [590, ["Abşeron"]], gaz: [37, ["Abşeron"]] },
  IND: { komur: [1085, ["Jharkhand", "Chhattisgarh", "Orissa"]], demir: [270, ["Orissa", "Chhattisgarh"]], bugday: [113, ["Uttar Pradeş", "Pencap", "Madhya Pradeş"]], petrol: [580, ["Racasthan", "Assam"]], gaz: [35, ["Maharaştra"]], uranyum: [600, ["Jharkhand"]], nadir: [2900, ["Kerala"]], altin: [2, ["Karnataka"]], krom: [3500, ["Orissa"]] },
  ARG: { petrol: [720, ["Neuquén"]], gaz: [50, ["Neuquén"]], lityum: [18000, ["Catamarca", "Jujuy", "Salta"]], bugday: [18, ["Buenos Aires"]], altin: [40, ["Santa Cruz", "San Juan"]], bor: [160, ["Salta"]] },
  IDN: { komur: [836, ["Doğu Kalimantan", "Güney Kalimantan", "Güney Sumatra"]], gaz: [60, ["Doğu Kalimantan"]], petrol: [590, ["Riau"]], altin: [140, ["Papua"]], bakir: [1100, ["Papua"]], kobalt: [28000, ["Orta Sulawesi", "Kuzey Maluku"]] },
  GBR: { petrol: [640, ["İskoçya"]], gaz: [31, ["İskoçya"]], bugday: [12, ["Doğu İngiltere"]] },
  MYS: { gaz: [75, ["Saravak"]], petrol: [500, ["Terengganu", "Sabah"]] },
  EGY: { gaz: [49, ["Port Said"]], petrol: [560, ["Kızıldeniz"]], bugday: [9.8, ["Şarkiye", "Buheyre"]], altin: [15, ["Kızıldeniz"]] },
  ECU: { petrol: [470, ["Orellana", "Sucumbios"]] },
  TKM: { gaz: [80, ["Mary", "Lebap"]], petrol: [230, ["Balkan"]] },
  UZB: { gaz: [46, ["Kaşkaderya"]], altin: [120, ["Navoiy"]], uranyum: [4000, ["Navoiy"]], bakir: [180, ["Taşkent"]], bugday: [6, ["Kaşkaderya"]] },
  AUS: { demir: [930, ["Batı Avustralya"]], komur: [445, ["Queensland", "Yeni Güney Galler"]], altin: [290, ["Batı Avustralya"]], lityum: [88000, ["Batı Avustralya"]], gaz: [150, ["Batı Avustralya", "Queensland"]], uranyum: [4500, ["Güney Avustralya"]], bugday: [32, ["Batı Avustralya", "Yeni Güney Galler"]], bakir: [800, ["Güney Avustralya"]], nadir: [13000, ["Batı Avustralya"]], kobalt: [3600, ["Batı Avustralya"]] },
  CHL: { bakir: [5300, ["Antofagasta"]], lityum: [49000, ["Antofagasta"]], altin: [40, ["Atacama"]], bor: [400, ["Antofagasta"]], demir: [18, ["Atacama"]] },
  PER: { bakir: [2600, ["Arequipa", "Ancash"]], altin: [100, ["La Libertad", "Cajamarca"]], bor: [100, ["Arequipa"]], demir: [18, ["Ica"]] },
  COD: { kobalt: [220000, ["Katanga"]], bakir: [3300, ["Katanga"]], altin: [35, ["Doğu"]] },
  ZMB: { bakir: [820, ["Copperbelt"]], kobalt: [4000, ["Copperbelt"]] },
  ZAF: { altin: [100, ["Gauteng"]], komur: [230, ["Mpumalanga"]], demir: [59, ["Kuzey Kap"]], krom: [19000, ["Limpopo", "Kuzeybatı"]], uranyum: [200, ["Kuzeybatı"]] },
  GHA: { altin: [140, ["Ashanti", "Batı"]], petrol: [150, ["Batı"]] },
  MLI: { altin: [70, ["Kayes", "Sikasso"]] },
  BFA: { altin: [60, ["Hauts-Bassins", "Sahel"]] },
  SDN: { altin: [70, ["Nil Nehri", "Kızıl Deniz"]] },
  GIN: { altin: [60, ["Kankan"]] },
  TZA: { altin: [50, ["Geita", "Mara"]] },
  CIV: { altin: [50, []] },
  PNG: { altin: [55, ["Enga"]], bakir: [100, ["Batı"]], kobalt: [2900, ["Madang"]] },
  ZWE: { lityum: [22000, ["Masvingo", "Doğu Mashonaland"]], altin: [30, ["Midlands"]], krom: [1200, ["Midlands"]] },
  NER: { uranyum: [1000, ["Agadez"]] },
  NAM: { uranyum: [7300, ["Erongo"]] },
  MNG: { komur: [85, ["Umnugobi"]], bakir: [300, ["Umnugobi"]], altin: [20, ["Selenge"]] },
  MMR: { nadir: [31000, ["Kachin"]], gaz: [17, ["Rakhine"]] },
  THA: { nadir: [13000, []], gaz: [28, []] },
  MDG: { nadir: [2000, ["Diana"]], kobalt: [3000, ["Alaotra-Mangoro"]] },
  PHL: { kobalt: [3800, ["Caraga"]], altin: [30, ["Cordillera"]] },
  CUB: { kobalt: [3500, ["Holguín"]] },
  UKR: { bugday: [23, ["Odessa", "Harkiv", "Dnipropetrovsk"]], demir: [41, ["Dnipropetrovsk"]], komur: [25, ["Donetsk"]], gaz: [18, ["Harkiv", "Poltava"]], uranyum: [200, ["Kirovograd"]] },
  DEU: { komur: [100, ["Kuzey Ren-Vestfalya", "Brandenburg"]], bugday: [21, ["Aşağı Saksonya", "Bavyera"]] },
  FRA: { bugday: [33, ["Centre-Val de Loire", "Hauts-de-France", "Grand Est"]] },
  POL: { komur: [98, ["Silezya"]], bakir: [400, ["Aşağı Silezya"]], bugday: [13, ["Büyük Polonya"]] },
  ROU: { bugday: [10, ["Köstence", "Teleorman"]], gaz: [9, ["Köstence"]] },
  BGR: { bugday: [6, ["Dobriç"]], komur: [20, ["Eski Zağra"]] },
  HUN: { bugday: [5, []] },
  SRB: { bakir: [300, ["Bor İlçesi"]], komur: [37, ["Kolubara İlçesi"]] },
  GRC: { komur: [10, ["Batı Makedonya"]] },
  SWE: { demir: [33, ["Norrbotten"]] },
  FIN: { krom: [2200, []] },
  ALB: { krom: [900, []] },
  PAK: { bugday: [31, ["Pencap", "Sind"]], gaz: [28, ["Sind", "Belucistan"]], komur: [15, ["Sind"]], bakir: [20, ["Belucistan"]] },
  BOL: { gaz: [12, ["Tarija"]], bor: [120, ["Potosi"]] },
  TTO: { gaz: [25, []] },
  ISR: { gaz: [25, []] },
  SYR: { petrol: [40, ["Hasiçi", "Deyrizor"]], bugday: [2, ["Hasiçi"]] },
  ESP: { bugday: [7.5, ["Kastilya ve León"]] },
  ITA: { bugday: [7, ["Puglia"]] },
  ETH: { bugday: [7, []] },
  AFG: { bugday: [4, []] },
  KGZ: { altin: [20, ["Issık-Göl"]] },
  // Türkiye: üretim bölgeleri il plaka numarasıyla
  TUR: { petrol: [110, [73, 72, 2]], gaz: [4, [67]], komur: [90, [46, 45, 67]], altin: [30, [64, 24, 35, 29]], bor: [2400, [26, 10, 43]], krom: [6000, [23, 48]], demir: [8, [58]], bakir: [100, [37, 8, 23]], nadir: [0, [26]], bugday: [20, [42, 6, 63]] },
};
/* Türkiye'nin enerji dengesi (2024 civarı, yaklaşık): tüketim ve ithalat kaynakları.
   Payları dış ilişkilere, anlaşmalara ve savaşlara göre piyasa etkisini dağıtmak için kullanılır. */
const TR_ENERJI = {
  petrol: { tuk: 1050, ith: { RUS: 0.58, IRQ: 0.12, KAZ: 0.08, NOR: 0.04, AZE: 0.04, SAU: 0.03, _: 0.11 } },
  gaz: { tuk: 53, ith: { RUS: 0.41, AZE: 0.19, IRN: 0.13, USA: 0.09, DZA: 0.07, QAT: 0.03, NGA: 0.02, _: 0.06 } },
};

const resOf = (cid) => KAYNAK[cid] || {};
/* ülkenin kaynakları: dünya payına göre sıralı [{k, v, sh, regs}] */
function resList(cid) {
  const K = resOf(cid);
  return RES_ORDER.filter((k) => K[k] && K[k][0] > 0).map((k) => ({ k, v: K[k][0], sh: K[k][0] / RES[k].w, regs: K[k][1] || [] })).sort((a, b) => b.sh - a.sh);
}
/* bir kaynağın dünyadaki üreticileri, paya göre */
function resProducers(k) {
  return Object.keys(KAYNAK).filter((c) => KAYNAK[c][k] && KAYNAK[c][k][0] > 0).map((c) => ({ c, v: KAYNAK[c][k][0], sh: KAYNAK[c][k][0] / RES[k].w })).sort((a, b) => b.v - a.v);
}
const resRank = (cid, k) => resProducers(k).findIndex((x) => x.c === cid) + 1;
function resAmount(k, v) {
  const s = v >= 100 ? fmtInt(v) : nfTR1.format(v);
  return `${s} ${RES[k].u}`;
}
/* üretim payı ifadesi: "dünyada 2." ya da "dünya üretiminin %9'u" */
function resShareTxt(cid, k) {
  const r = resRank(cid, k), sh = resOf(cid)[k][0] / RES[k].w;
  if (r && r <= 3) return `dünyada ${r}.`;
  return sh >= 0.01 ? `dünyanın %${Math.round(sh * 100)}'i` : "küçük üretici";
}
function resChip(k, small) {
  const R = RES[k];
  return `<span class="rs-chip" style="--rc:${R.c}">${icon(R.ic, small ? 12 : 14)}${R.n}</span>`;
}
/* ülke dosyasındaki kaynaklar kartı */
function resCardHTML(cid) {
  const L = resList(cid);
  if (!L.length) return "";
  const rows = L.slice(0, 6).map((x) => {
    const R = RES[x.k], pct = Math.min(100, x.sh * 100 / 0.45 * 100 / 100);
    return `<div class="rs-row"><span class="rs-ic" style="--rc:${R.c}">${icon(R.ic, 17)}</span><div class="rs-t"><b>${R.n}</b><small>${resAmount(x.k, x.v)} · ${resShareTxt(cid, x.k)}${x.regs.length && typeof x.regs[0] === "string" ? ` · ${x.regs.slice(0, 2).map(esc).join(", ")}` : ""}</small></div><span class="rs-bar"><i style="width:${Math.max(3, pct).toFixed(0)}%;background:${R.c}"></i></span><em class="num">%${x.sh >= 0.1 ? Math.round(x.sh * 100) : nfTR1.format(x.sh * 100)}</em></div>`;
  }).join("");
  const imp = ["petrol", "gaz"].filter((k) => TR_ENERJI[k].ith[cid]).map((k) => `${RES[k].n.toLocaleLowerCase("tr")} ithalatının %${Math.round(TR_ENERJI[k].ith[cid] * 100)}'i`);
  return `<div class="card rs-card"><h3>${icon("gem")} Doğal kaynaklar</h3><div class="rs-list">${rows}</div>${imp.length ? `<p class="muted rs-note">Türkiye ${imp.join(", ")} bu ülkeden.</p>` : ""}<p class="muted rs-src">Yaklaşık 2024 üretimi; çubuk dünya payını gösterir.</p></div>`;
}
/* bölge kartında: o bölgede üretilen kaynaklar */
function regionResHTML(cid, i, tip) {
  const r = bolgeOf(cid, i); if (!r) return "";
  const K = resOf(cid), ks = RES_ORDER.filter((k) => K[k] && (K[k][1] || []).includes(r[0]));
  if (!ks.length) return "";
  if (tip) return `<div class="pc-notes"><div>${ks.map((k) => RES[k].n).join(" · ")}</div></div>`;
  return `<div class="rs-reg"><small class="muted">Bu bölgede üretilen</small><div class="rs-chips">${ks.map((k) => resChip(k)).join("")}</div></div>`;
}
/* haritada "Kaynaklar" görünümü: seçili kaynağın üreticileri boyanır, üretim bölgelerine simge konur */
const wResSel = () => UI.wres || "petrol";
function resFill(cid) {
  const k = wResSel(), x = resOf(cid)[k];
  if (!x || !x[0]) return "#cfc5ad";
  const sh = x[0] / RES[k].w;
  return mix("#efe6cf", RES[k].c, clamp(0.25 + Math.sqrt(sh / 0.3) * 0.75, 0.25, 1));
}
/* simge konumları: üretim bölgesinin etiket noktası (js/kaynak-nokta.js, önceden hesaplanır; bölge dosyası indirilmez),
   bölgesi bilinmiyorsa ülkenin ortası */
function resMarkers() {
  const k = wResSel(), out = [], PT = typeof RES_PT !== "undefined" ? RES_PT : {};
  for (const { c, sh } of resProducers(k)) {
    if (c === "TUR") continue;
    const s = 0.8 + Math.min(1, sh * 4) * 0.5;
    let placed = 0;
    for (const n of KAYNAK[c][k][1] || []) { const p = typeof n === "string" && PT[c + ":" + n]; if (p) { out.push({ x: p[0], y: p[1], kind: "res", ic: RES[k].ic, color: RES[k].c, s }); placed++; } }
    if (!placed && wGeo(c)) out.push({ id: c, kind: "res", ic: RES[k].ic, color: RES[k].c, s });
  }
  // Türkiye'nin kendi üretimi: il merkezlerine
  const tk = (KAYNAK.TUR[k] || [0, []])[1];
  if (tk && typeof WORLD_GEO !== "undefined") for (const pid of tk) { const p = trProvPt(pid); if (p) out.push({ x: p[0], y: p[1], kind: "res", ic: RES[k].ic, color: RES[k].c, s: 0.75 }); }
  return out;
}
/* Türkiye ilinin dünya haritasındaki yaklaşık noktası (yol kutusunun ortası) */
const TR_PT = {};
function trProvPt(pid) {
  if (TR_PT[pid]) return TR_PT[pid];
  const p = WORLD_GEO.tr.provs.find((x) => x.id === pid); if (!p) return null;
  const b = pathBox(p.d);
  return (TR_PT[pid] = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]);
}
function resLegendHTML() {
  const k = wResSel(), R = RES[k], top = resProducers(k).slice(0, 5);
  return `<div class="lg-t">${icon(R.ic, 14)} ${R.n} · başlıca üreticiler</div><div class="rs-pick">${RES_ORDER.map((x) => `<button class="${x === k ? "on" : ""}" data-wres="${x}" title="${RES[x].n}" style="--rc:${RES[x].c}">${icon(RES[x].ic, 15)}</button>`).join("")}</div><div class="lg-items rs-top">${top.map((p) => `<span>${flagSVG(p.c, 11)}${esc(wName(p.c))} %${p.sh >= 0.1 ? Math.round(p.sh * 100) : nfTR1.format(p.sh * 100)}</span>`).join("")}</div>`;
}

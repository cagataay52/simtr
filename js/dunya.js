/* SANDIK — Dünya: dünya haritası, dış ilişkiler ve yurt dışı seçmenleri.
   Ülke biçimleri js/dunya-geo.js'ten gelir (Natural Earth 1:10m/1:50m, kamu malı; tools/build_world.js üretir),
   bayraklar js/bayrak-veri.js'ten (country-flag-icons, MIT; tools/build_flags.js üretir).
   Dünya haritası Türkiye haritasıyla tek harita gibi çalışır: uzaklaşınca dünyaya, Türkiye'ye yaklaşınca ile geçilir.
   İlişki değerleri oyun için yaklaşık başlangıçlardır, ölçüm değildir. */

const WORLD_MODES = [["siyasi", "Siyasi"], ["iliski", "İlişkiler"], ["kaynak", "Kaynaklar"], ["ticaret", "Anlaşmalar"], ["gurbet", "Gurbetçi seçmen"], ["blok", "Bloklar"]];
const W_TR = "TUR";

/* Bloklar (2026 sonu üyelikleri). TDT: Türk Devletleri Teşkilatı (üyeler ve gözlemciler). */
const W_BLOCS = {
  ab: { n: "Avrupa Birliği", c: "#3b6fc4", m: "AUT BEL BGR HRV CYP CZE DNK EST FIN FRA DEU GRC HUN IRL ITA LVA LTU LUX MLT NLD POL PRT ROU SVK SVN ESP SWE" },
  nato: { n: "NATO", c: "#7a93b8", m: "ALB BEL BGR CAN HRV CZE DNK EST FIN FRA DEU GRC HUN ISL ITA LVA LTU LUX MNE NLD MKD NOR POL PRT ROU SVK SVN ESP SWE TUR GBR USA" },
  tdt: { n: "Türk Devletleri Teşkilatı", c: "#1fa39b", m: "TUR AZE KAZ KGZ UZB TKM HUN CYN" },
  korfez: { n: "Körfez İşbirliği Konseyi", c: "#4f9d55", m: "SAU ARE QAT KWT OMN BHR" },
  brics: { n: "BRICS", c: "#d9822b", m: "BRA RUS IND CHN ZAF EGY ETH IRN ARE IDN" },
};
for (const k in W_BLOCS) W_BLOCS[k].set = new Set(W_BLOCS[k].m.split(" "));
const W_BLOC_ORDER = ["tdt", "ab", "korfez", "nato", "brics"];
const wBlocsOf = (id) => W_BLOC_ORDER.filter((k) => W_BLOCS[k].set.has(id));
const wBlocShort = (k) => ({ tdt: "TDT", korfez: "Körfez", ab: "AB" }[k] || W_BLOCS[k].n);

/* Oyunda özel rolü olan ülkeler.
   rel: Türkiye ile başlangıç ilişkisi (−100 gergin … +100 çok yakın).
   v: yurt dışı seçmen kütüğündeki kayıtlı seçmen, bin kişi. Almanya, Fransa ve Hollanda YSK'nın 2023 sayıları; diğerleri yaklaşık.
   lean: o ülkedeki gurbetçi seçmenin eğilimi [ekonomi, muhafazakârlık, milliyetçilik]; partilerin ideo vektörüyle çarpılır.
   tr: ticaret ağırlığı (0–3). */
const W_KEY = {
  DEU: { rel: 35, v: 1501, lean: [0.1, 0.7, -0.1], tr: 3 },
  FRA: { rel: 10, v: 397, lean: [0.1, 0.75, -0.05], tr: 2 },
  NLD: { rel: 25, v: 287, lean: [0.1, 0.7, -0.05], tr: 2 },
  BEL: { rel: 25, v: 150, lean: [0.1, 0.8, 0.05], tr: 1 },
  AUT: { rel: 15, v: 110, lean: [0.1, 0.75, 0.1], tr: 1 },
  CHE: { rel: 30, v: 105, lean: [-0.1, -0.35, -0.6], tr: 2 },
  GBR: { rel: 40, v: 100, lean: [-0.2, -0.85, -0.2], tr: 3 },
  USA: { rel: 20, v: 115, lean: [0, -0.9, 0], tr: 3 },
  SWE: { rel: 15, v: 50, lean: [-0.3, -0.6, -0.6], tr: 1 },
  DNK: { rel: 20, v: 35, lean: [0, 0.3, 0.1], tr: 1 },
  NOR: { rel: 25, v: 15, lean: [-0.2, -0.4, -0.2], tr: 1 },
  AUS: { rel: 30, v: 45, lean: [-0.1, -0.3, 0], tr: 1 },
  CAN: { rel: 25, v: 40, lean: [-0.1, -0.8, -0.1], tr: 1 },
  ITA: { rel: 35, v: 20, lean: [0, -0.4, 0], tr: 2 },
  CYN: { rel: 95, v: 90, lean: [0, -0.1, 0.5], tr: 1 },
  SAU: { rel: 40, v: 40, lean: [0.3, 0.9, 0.4], tr: 2 },
  ARE: { rel: 35, v: 25, lean: [0.4, 0.3, 0.2], tr: 2 },
  RUS: { rel: 30, v: 15, lean: [0.2, 0.2, 0.3], tr: 3 },
  AZE: { rel: 92, v: 10, lean: [0.2, 0.4, 0.8], tr: 2 },
  CHN: { rel: 25, tr: 3 }, JPN: { rel: 45, tr: 1 }, KOR: { rel: 50, tr: 1 }, IND: { rel: 15, tr: 1 },
  ESP: { rel: 40, tr: 2 }, POL: { rel: 40, tr: 1 }, HUN: { rel: 55, tr: 1 }, ROU: { rel: 40, tr: 1 }, BGR: { rel: 35, tr: 1 },
  GRC: { rel: -10, tr: 1 }, CYP: { rel: -40, tr: 0 }, ARM: { rel: -30, tr: 0 }, GEO: { rel: 60, tr: 1 }, UKR: { rel: 50, tr: 1 },
  IRN: { rel: 15, tr: 2 }, IRQ: { rel: 25, tr: 3 }, SYR: { rel: 0, tr: 1 }, ISR: { rel: -45, tr: 1 }, EGY: { rel: 20, tr: 1 },
  QAT: { rel: 78, tr: 1 }, KWT: { rel: 45, tr: 0 }, PAK: { rel: 78, tr: 1 }, LBY: { rel: 40, tr: 1 }, SOM: { rel: 65, tr: 0 },
  KAZ: { rel: 70, tr: 1 }, UZB: { rel: 70, tr: 1 }, KGZ: { rel: 70, tr: 0 }, TKM: { rel: 62, tr: 1 }, BIH: { rel: 70, tr: 0 },
  ALB: { rel: 65, tr: 0 }, KOS: { rel: 70, tr: 0 }, MKD: { rel: 55, tr: 0 }, SRB: { rel: 40, tr: 0 }, PSX: { rel: 70, tr: 0 },
  BRA: { rel: 25, tr: 1 }, MEX: { rel: 25, tr: 1 }, ZAF: { rel: 30, tr: 1 }, NGA: { rel: 35, tr: 0 }, IDN: { rel: 45, tr: 1 }, MYS: { rel: 50, tr: 0 },
};
/* kütükte adı geçmeyen diğer ülkelerdeki gurbetçiler (bin): toplam 3.416 bin seçmene tamamlar */
const W_OTHER_V = 266;
const W_TURNOUT = 0.5;

const wGeo = (id) => (typeof WORLD_GEO !== "undefined" ? WORLD_GEO.countries.find((c) => c.id === id) : null);
const wName = (id) => (wGeo(id) || { n: id }).n;
const wKey = (id) => W_KEY[id] || {};
const wDiaspora = () => Object.keys(W_KEY).filter((id) => W_KEY[id].v).sort((a, b) => W_KEY[b].v - W_KEY[a].v);
function wBaseRel(id) {
  if (W_KEY[id] && W_KEY[id].rel !== undefined) return W_KEY[id].rel;
  const g = wGeo(id), b = wBlocsOf(id);
  if (b.includes("tdt")) return 65;
  if (b.includes("korfez")) return 40;
  if (b.includes("ab")) return 28;
  if (b.includes("nato")) return 30;
  return { Africa: 32, Asia: 25, Europe: 25, "North America": 18, "South America": 22, Oceania: 20 }[g && g.c] ?? 20;
}

/* ---------- Bayraklar ----------
   Her ülkenin küçük bayrağı js/bayrak-veri.js'ten gelir (country-flag-icons, MIT; tools/build_flags.js üretir). */
const flagData = (id) => (typeof FLAG_SVG !== "undefined" && FLAG_SVG[id]) || null;
function flagSVG(id, h = 16, cls = "") {
  const f = flagData(id); if (!f) return "";
  return `<svg class="cflag${cls ? " " + cls : ""}" viewBox="${f[0]}" width="${Math.round(h * 1.5)}" height="${h}" preserveAspectRatio="none" aria-hidden="true">${f[1]}</svg>`;
}
/* dünya haberinde adı geçen ülke (en uzun ad önce denenir; "Almanya'da" gibi ekli biçimler de bulunur) */
let W_NAMES = null;
function newsCountry(txt) {
  if (typeof WORLD_GEO === "undefined" || !txt) return null;
  if (!W_NAMES) W_NAMES = WORLD_GEO.countries.filter((c) => c.id !== W_TR && c.n && c.n.length > 2).map((c) => [c.n, c.id]).sort((a, b) => b[0].length - a[0].length);
  const low = /[a-zçğıöşüâîû]/;
  for (const [n, id] of W_NAMES) {
    let i = txt.indexOf(n);
    while (i >= 0) {
      if (!low.test(txt[i + n.length] || "") && !/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(txt[i - 1] || "")) return id;
      i = txt.indexOf(n, i + 1);
    }
  }
  return null;
}

/* ---------- Durum ---------- */
function ensureWorld() {
  if (!S) return;
  const W = S.world || (S.world = { rel: {}, inf: {}, rep: {}, deals: {}, vis: {}, gv: {} });
  for (const k of ["rel", "inf", "rep", "deals", "vis", "gv"]) W[k] = W[k] || {};
  if (typeof WORLD_GEO !== "undefined") for (const c of WORLD_GEO.countries) if (c.id !== W_TR && W.rel[c.id] === undefined) W.rel[c.id] = wBaseRel(c.id);
  for (const id of wDiaspora()) W.inf[id] = W.inf[id] || {};
  return W;
}
const wRel = (id) => (S.world && S.world.rel[id] !== undefined ? S.world.rel[id] : wBaseRel(id));
function wRelLabel(r) { return r >= 60 ? "Çok yakın" : r >= 30 ? "İyi" : r >= 5 ? "Normal" : r >= -25 ? "Soğuk" : "Gergin"; }
function wRelColor(r) { return r >= 0 ? mix("#e6dfcf", "#159a63", Math.min(1, r / 80)) : mix("#e6dfcf", "#d63c3c", Math.min(1, -r / 60)); }

/* ---------- Gurbetçi seçmen ----------
   Bir ülkedeki pay = yurt içi ulusal pay × ülkedeki eğilim × partinin o ülkedeki çalışması (miting, temsilcilik).
   İktidar partisi konsolosluk hizmetleri sayesinde biraz önde başlar. */
function gurbetShares(id, ids = allIds()) {
  const ns = nationalShares(), k = W_KEY[id] || { lean: [0, 0, 0] }, lean = k.lean || [0, 0, 0];
  const W = S.world || {}, inf = (W.inf && W.inf[id]) || {}, out = {};
  let t = 0;
  for (const pid of ids) {
    const P = party(pid); if (!P || P.gone) continue;
    const base = Math.max(0.0005, ns[pid] || 0);
    const dot = P.ideo ? lean[0] * P.ideo[0] + lean[1] * P.ideo[1] + lean[2] * P.ideo[2] : 0;
    const work = 1 + 2.2 * (inf[pid] || 0) + (pid === "p" && W.rep && W.rep[id] ? 0.3 : 0) + (pid === S.president ? 0.12 : 0);
    out[pid] = Math.pow(base, 0.92) * Math.exp(dot * 1.15) * work;
    t += out[pid];
  }
  for (const pid in out) out[pid] /= t || 1;
  return out;
}
/* bütün yurt dışı (kütükteki ağırlıklarla) */
function gurbetNat(ids = allIds()) {
  const out = {}; let tv = 0;
  const add = (sh, v) => { for (const k in sh) out[k] = (out[k] || 0) + sh[k] * v; tv += v; };
  for (const id of wDiaspora()) add(gurbetShares(id, ids), W_KEY[id].v);
  add(gurbetShares("_", ids), W_OTHER_V);
  for (const k in out) out[k] /= tv || 1;
  return out;
}
const gurbetTotal = () => wDiaspora().reduce((t, id) => t + W_KEY[id].v, 0) + W_OTHER_V; // bin
/* seçim için: yurt dışı oyları (gürültülü) */
function gurbetVotes(ids, quiet, pres) {
  let sh = gurbetNat(ids);
  if (pres) {
    /* aday çıkarmayan partilerin gurbetçi oyu: ittifak ortağı adaya çoğunlukla geçer, kalanı orantılı dağılır */
    const all = gurbetNat(allIds()); sh = {};
    for (const k of ids) sh[k] = all[k] || 0;
    let rest = 0;
    for (const k in all) {
      if (ids.includes(k)) continue;
      const b = typeof blocsAll === "function" ? blocsAll().find((x) => x.mem.includes(k) && ids.includes(x.lead)) : null;
      if (b) { sh[b.lead] += all[k] * 0.75; rest += all[k] * 0.25; } else rest += all[k];
    }
    const t = ids.reduce((a, k) => a + sh[k], 0) || 1;
    for (const k of ids) sh[k] += rest * (sh[k] / t);
  }
  const votes = {};
  const tot = gurbetTotal() * 1000 * (W_TURNOUT + (S.world && Object.keys(S.world.rep || {}).length ? 0.02 : 0));
  let t = 0;
  for (const k of ids) { votes[k] = (sh[k] || 0) * (quiet ? 1 : Math.exp(gauss(S) * 0.05)); t += votes[k]; }
  for (const k of ids) votes[k] = (votes[k] / (t || 1)) * tot;
  return { votes, total: tot, sh };
}

/* ---------- Ekonomiye etki: ticaret anlaşmaları ve iyi ilişkiler ---------- */
/* aylık büyüme itmesinin kalıcı etkisi: büyüme her ay farkın %8'i kadar dengesine döner (sim.js updateEco) */
const ecoShiftTxt = (b) => `${b >= 0 ? "+" : "−"}${nfTR1.format(Math.abs(b / 0.08))} puan`;
function worldEcoBonus() {
  if (!S.world) return 0;
  const b = typeof agEcoBonus === "function" ? agEcoBonus() : 0;
  const tr = Object.keys(W_KEY).filter((id) => W_KEY[id].tr >= 2);
  const avg = tr.reduce((t, id) => t + wRel(id), 0) / tr.length;
  return clamp(b, 0, 0.12) + (avg - 30) * 0.0006 + (typeof ittEcoBonus === "function" ? ittEcoBonus() : 0) + (typeof tcEcoBonus === "function" ? tcEcoBonus() : 0);
}
function worldUpkeep() {
  if (!S || !S.world) return 0;
  return Object.keys(S.world.rep).reduce((t, id) => t + TL(0.15 + (wKey(id).v || 20) / 1000 * 0.3), 0);
}

/* ---------- Eylemler ---------- */
const W_ACTS = [
  { id: "gmiting", n: "Gurbetçi mitingi", ic: "megaphone", ap: 2, d: "O ülkedeki seçmenlerle buluş. Desteğin artar, etkisi aylar içinde söner.", ok: (id) => !!wKey(id).v, cost: (id) => TL(2.5 + wKey(id).v / 1000 * 3) },
  { id: "temsil", n: "Temsilcilik aç", ic: "office", ap: 1, d: "Partinin o ülkede kalıcı bir bürosu olur: desteğin sönmez, aylık gideri vardır.", ok: (id) => !!wKey(id).v && !(S.world.rep[id]), cost: (id) => TL(3 + wKey(id).v / 1000 * 4) },
  { id: "temas", n: "Yurt dışı temasları", ic: "plane", ap: 2, d: "Hükümet dışındayken yetkililer ve iş dünyasıyla görüş. Uluslararası tanınırlığın artar.", ok: (id) => S.president !== "p" && (wKey(id).tr || 0) >= 1, cost: () => TL(2), cd: 6 },
  { id: "ziyaret", n: "Resmî ziyaret", ic: "plane", ap: 2, d: "Cumhurbaşkanı olarak ziyaret et: ilişki belirgin şekilde iyileşir.", ok: () => S.president === "p", cost: () => 0, cd: 6 },
  { id: "sert", n: "Sert açıklama", ic: "news", ap: 1, d: "Hükümet olarak sert bir diplomatik tepki ver: içeride ses getirir, ilişki bozulur.", ok: () => S.president === "p", cost: () => 0, cd: 3 },
];
function wCd(a, id) { const t = S.world.vis[a.id + ":" + id]; return a.cd && t !== undefined && S.turn - t < a.cd ? a.cd - (S.turn - t) : 0; }
function worldAct(aid, id) {
  ensureWorld();
  const a = W_ACTS.find((x) => x.id === aid), W = S.world, k = wKey(id), nm = wName(id);
  if (!a || !wGeo(id) || id === W_TR || !a.ok(id)) return { ok: false, msg: "Bu eylem şu an yapılamaz." };
  const cd = wCd(a, id); if (cd) return { ok: false, msg: `${cd} ay sonra yeniden yapılabilir.` };
  const c = a.cost(id);
  if (!canPay(c, a.ap)) return { ok: false, msg: S.ap < a.ap ? "Eylem puanın yetmiyor." : "Hazinede yeterli para yok." };
  S.money -= c; S.ap -= a.ap; W.vis[a.id + ":" + id] = S.turn;
  const P = PL(), kar = P.leader.stats.kar;
  if (aid === "gmiting") {
    const inf = W.inf[id] || (W.inf[id] = {});
    const recent = W.vis["gm:" + id] !== undefined && S.turn - W.vis["gm:" + id] < 4;
    W.vis["gm:" + id] = S.turn;
    const eff = 0.13 * (0.7 + kar * 0.06) * (recent ? 0.55 : 1) * (isCampaign() ? 1.3 : 1);
    inf.p = clamp((inf.p || 0) + eff * (1 - (inf.p || 0) * 0.6), 0, 1);
    gainBrand(0.004);
    if (id !== "CYN" && (W_BLOCS.ab.set.has(id)) && wRel(id) < 20 && rngNext(S) < 0.25) {
      W.rel[id] = clamp(wRel(id) - 4, -100, 100);
      addNews(`${ek(nm, "da")} yapılan ${P.short} mitingi ev sahibi ülkede tartışma yarattı.`, "dunya");
    } else addNews(`${P.leader.name}, ${ek(nm, "da")} gurbetçilerle buluştu.`, "dunya");
    return { ok: true, msg: recent ? "Miting yapıldı. Kısa sürede yeniden gitmek etkiyi azaltıyor." : `${ek(nm, "da")}ki seçmenler mitinge yoğun ilgi gösterdi.`, fx: "fly" };
  }
  if (aid === "temsil") {
    W.rep[id] = { t: S.turn }; // nesne: ilk turda (0) açılan temsilcilik de "var" sayılır
    const inf = W.inf[id] || (W.inf[id] = {}); inf.p = Math.max(inf.p || 0, 0.12);
    addNews(`${P.short}, ${ek(nm, "da")} temsilcilik açtı.`, "dunya");
    return { ok: true, msg: `${ek(nm, "da")} temsilcilik açıldı. Aylık gideri: ${fmtMoney(TL(0.15 + k.v / 1000 * 0.3))}.`, fx: "fly" };
  }
  if (aid === "temas") {
    gainBrand(0.006 + 0.003 * (k.tr || 0));
    if (W.inf[id]) W.inf[id].p = clamp((W.inf[id].p || 0) + 0.03, 0, 1);
    addNews(`${P.leader.name}, ${ek(nm, "da")} yetkililerle ve iş dünyasıyla görüştü.`, "dunya");
    return { ok: true, msg: "Temaslar basında yer aldı; tanınırlığın arttı.", fx: "fly" };
  }
  if (aid === "ziyaret") {
    const r = wRel(id), up = (8 + rnd(S, 0, 6)) * (1 - Math.max(0, r) / 140);
    W.rel[id] = clamp(r + up, -100, 100);
    if ((k.tr || 0) >= 2) S.eco.boost += 0.006;
    gainBrand(0.003);
    addNews(`Türkiye ile ${nm} arasında üst düzey resmî ziyaret: ilişkilerde yeni sayfa.`, "dunya");
    return { ok: true, msg: `${nm} ile ilişki ${Math.round(up)} puan iyileşti.`, fx: "fly" };
  }
  if (aid === "sert") {
    W.rel[id] = clamp(wRel(id) - 15, -100, 100);
    gainBrand(wRel(id) < 0 ? 0.008 : 0.003);
    addNews(`Ankara'dan ${ek(nm, "a")} sert diplomatik tepki.`, "dunya");
    return { ok: true, msg: `${nm} ile ilişki gerildi; içeride kararlı bir görüntü verdin.` };
  }
  if (aid === "elestir" && typeof mhElestir === "function") return mhElestir(id);
  if (typeof ittAct === "function") { const r = ittAct(aid, id); if (r) return r; }
  return { ok: false, msg: "" };
}

/* ---------- Aylık dünya ---------- */
/* petrol, faiz, durgunluk ve çatışma gibi piyasa şokları js/ekonomi.js'te; burada Türkiye'ye özgü gelişmeler */
const WORLD_EVENTS = [
  { t: "Körfez ülkelerinden Türkiye'ye yatırım ilgisi arttı.", f: () => { S.eco.g += 0.2; for (const id of W_BLOCS.korfez.set) if (S.world.rel[id] !== undefined) S.world.rel[id] += 2; } },
  { t: "Turizm sezonu rekorla kapandı.", f: () => { S.eco.g += 0.15; S.eco.boost += 0.005; } },
  { t: "Türk Devletleri Teşkilatı zirvesinde ortak ulaşım koridoru kararı alındı.", f: () => { for (const id of W_BLOCS.tdt.set) if (S.world.rel[id] !== undefined) S.world.rel[id] += 3; } },
  { t: "AB ile gümrük birliğinin güncellenmesi görüşmeleri yeniden başladı.", f: () => { for (const id of W_BLOCS.ab.set) if (S.world.rel[id] !== undefined) S.world.rel[id] += 2; } },
];
function worldTurn() {
  const W = ensureWorld(); if (!W) return;
  // ilişkiler kendi dengesine doğru yavaşça döner
  for (const id in W.rel) W.rel[id] = clamp(W.rel[id] + (wBaseRel(id) - W.rel[id]) * 0.03 + gauss(S) * 0.8, -100, 100);
  // hükümet yapay zekâdaysa diplomasiyi o yürütür
  if (S.president !== "p" && rngNext(S) < 0.35) {
    const ks = Object.keys(W_KEY), id = ks[Math.floor(rngNext(S) * ks.length)];
    W.rel[id] = clamp(wRel(id) + rnd(S, 3, 8), -100, 100);
    if (rngNext(S) < 0.4) addNews(`Türkiye ile ${wName(id)} arasında üst düzey görüşme yapıldı.`, "dunya");
  }
  // gurbetteki çalışmalar söner; temsilcilik varsa bir taban kalır
  for (const id in W.inf) for (const pid in W.inf[id]) W.inf[id][pid] *= 0.96;
  for (const id in W.rep) { const inf = W.inf[id] || (W.inf[id] = {}); inf.p = Math.max(inf.p || 0, 0.12); }
  // rakipler de gurbette çalışır
  const ai = S.parties.filter((p) => p.ai && !p.gone);
  if (ai.length && rngNext(S) < 0.4 * (S.diffAI || 1) * (isCampaign() ? 1.6 : 1)) {
    const ns = nationalShares(), pool = ai.filter((p) => (ns[p.id] || 0) > 0.03);
    const P = pool.length ? pool[Math.floor(rngNext(S) * pool.length)] : null, ds = wDiaspora();
    if (P) {
      const id = ds[Math.min(ds.length - 1, Math.floor(Math.pow(rngNext(S), 1.8) * ds.length))];
      const inf = W.inf[id] || (W.inf[id] = {});
      inf[P.id] = clamp((inf[P.id] || 0) + 0.09, 0, 1);
      if (rngNext(S) < 0.5) addNews(`${P.short}, ${ek(wName(id), "da")} gurbetçilerle bir araya geldi.`, "rakip");
    }
  }
  // dünya gündemi
  if (S.turn > 1 && rngNext(S) < 0.14) {
    const ev = WORLD_EVENTS[Math.floor(rngNext(S) * WORLD_EVENTS.length)];
    ev.f(); addNews(ev.t, "dunya");
  }
  if (typeof diploTurn === "function") diploTurn();
}

/* ---------- Harita ---------- */
/* Atlas renkleri: komşu ülkeler farklı renkte (Natural Earth MAPCOLOR7), hafif soluk kâğıt tonları */
const W_PAL = ["#d6a596", "#dcc58c", "#a9c191", "#bfa9c7", "#e0b48e", "#9cc1b6", "#cbbd9d"];
const W_TR_FILL = "#c8443c";
/* Yazı genişliği ölçümü (1px yazı boyunda); yazı tipi yüklenince ölçüler yenilenir */
const W_LBLW = new Map(), W_FAM = new Map();
const W_FONTS = { cty: ["600", "--disp", true], sea: ["italic 500", "--atlas", false], cap: ["600", "--disp", false], rg: ["italic 600", "--atlas", false] };
let wLblCtx = null;
function lblWidth(name, kind = "cty", ls = 0.04) {
  const key = kind + "|" + ls + "|" + name;
  let w = W_LBLW.get(key);
  if (w != null) return w;
  if (!wLblCtx) wLblCtx = document.createElement("canvas").getContext("2d");
  const [wt, v, up] = W_FONTS[kind] || W_FONTS.cty;
  /* yazı tipi adı bir kez okunur: her etikette stil okumak, araya giren her değişiklikte sayfayı yeniden hesaplatırdı */
  let fam = W_FAM.get(v);
  if (!fam) W_FAM.set(v, (fam = getComputedStyle(document.documentElement).getPropertyValue(v).trim() || "sans-serif"));
  const t = up ? name.toLocaleUpperCase("tr") : name;
  if (wLblCtx) wLblCtx.font = `${wt} 100px ${fam}`;
  w = wLblCtx ? (wLblCtx.measureText(t).width + t.length * ls * 100) / 100 : t.length * 0.55;
  W_LBLW.set(key, w);
  return w;
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => W_LBLW.clear());

/* Pusula gülü: 4 ana, 4 ara ve 8 küçük yön; her kol açık ve koyu iki yarımdan oluşur (gravür görünümü) */
function wRoseSVG(x, y) {
  let s = "";
  const arm = (ang, len, wid, cls) => {
    const a = (ang - 90) * Math.PI / 180, p = [Math.cos(a) * len, Math.sin(a) * len];
    const l = [Math.cos(a - Math.PI / 2) * wid, Math.sin(a - Math.PI / 2) * wid], r = [Math.cos(a + Math.PI / 2) * wid, Math.sin(a + Math.PI / 2) * wid];
    const f = (v) => v.toFixed(2);
    s += `<path class="${cls}a" d="M0 0L${f(l[0])} ${f(l[1])}L${f(p[0])} ${f(p[1])}Z"/><path class="${cls}b" d="M0 0L${f(r[0])} ${f(r[1])}L${f(p[0])} ${f(p[1])}Z"/>`;
  };
  for (let i = 0; i < 8; i++) arm(22.5 + i * 45, 7.5, 1.3, "rs");
  for (let i = 0; i < 4; i++) arm(45 + i * 90, 11.5, 2.2, "rm");
  for (let i = 0; i < 4; i++) arm(i * 90, 17, 2.9, "rl");
  const lab = [["K", 0, -21.2], ["D", 21.2, 1.4], ["G", 0, 24], ["B", -21.2, 1.4]].map(([t, lx, ly]) => `<text x="${lx}" y="${ly}">${t}</text>`).join("");
  return `<g class="w-rose" transform="translate(${x} ${y}) scale(1.3)"><circle r="14.2" class="rc1"/><circle r="12.6" class="rc2"/><circle r="9" class="rc3"/>${s}<circle r="1.3" class="rc4"/>${lab}</g>`;
}
/* Başlık kartuşu: çift çerçeve, köşe süsleri, başlık ve izdüşüm notu */
function wCartSVG(x, y) {
  const w = 104, h = 30, c = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="2.1" class="cc"/><circle cx="${cx}" cy="${cy}" r=".8" class="cd"/>`;
  return `<g class="w-cart" transform="translate(${x} ${y}) scale(1.4)"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="1.5" class="cb"/><rect x="${-w / 2 + 2.6}" y="${-h / 2 + 2.6}" width="${w - 5.2}" height="${h - 5.2}" class="ci"/>${c(-w / 2 + 2.6, -h / 2 + 2.6)}${c(w / 2 - 2.6, -h / 2 + 2.6)}${c(-w / 2 + 2.6, h / 2 - 2.6)}${c(w / 2 - 2.6, h / 2 - 2.6)}<text y="-1.6" class="ct">DÜNYA SİYASİ HARİTASI</text><path d="M-30 2.4H30" class="cl"/><text y="8.6" class="cs">Winkel Tripel izdüşümü · Sandık atlası</text></g>`;
}

function createWorldMap(host) {
  const G = WORLD_GEO, W = G.w, H = G.h, NS = "http://www.w3.org/2000/svg", id = uid("wm");
  host.classList.add("map-host", "wmap-host");
  const trC = G.countries.find((c) => c.id === W_TR) || { d: "" };
  // çizgi katmanları bölge bölge ayrı yollar olarak gelir (tarayıcı yalnız görünen bölgeyi çizer)
  const tp = (cls, a) => (Array.isArray(a) ? a : [a]).map((d) => `<path class="${cls}" d="${d}"/>`).join("");
  host.innerHTML = `<svg class="map-svg wmap-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" xmlns="${NS}" role="img" aria-label="Dünya siyasi haritası">
    <defs>
      <radialGradient id="${id}sea" cx="52%" cy="40%" r="74%"><stop offset="0" class="w-sea0"/><stop offset=".72" class="w-sea1"/><stop offset="1" class="w-sea2"/></radialGradient>
      <clipPath id="${id}clip"><path d="${G.edge}"/></clipPath>
      <clipPath id="${id}trc"><path d="${trC.d}"/></clipPath>
    </defs>
    <defs class="w-fls"></defs>
    <rect x="-3000" y="-3000" width="${W + 6000}" height="${H + 6000}" class="w-void"/>
    <g class="vp">
      <path class="w-ocean" d="${G.edge}" fill="url(#${id}sea)"/>
      <g clip-path="url(#${id}clip)">
        ${tp("w-grat", G.grat)}
        <g class="w-rings">${tp("w-ring w-ring3", G.coastLo)}${tp("w-ring w-ring2", G.coastLo)}${tp("w-ring w-ring1", G.coastLo)}</g>
        ${tp("w-shal", G.coast)}
      </g>
      <g class="w-cs">${G.countries.filter((c) => c.d).map((c) => `<path class="wc${c.id === W_TR ? " tr" : ""}" data-id="${c.id}" d="${c.d}"/>`).join("")}</g>
      <g class="w-trp" clip-path="url(#${id}trc)">${G.tr.provs.map((p) => `<path class="wtp" data-p="${p.id}" d="${p.d}"/>`).join("")}<path class="w-trb" d="${G.tr.borders}"/></g>
      <g class="w-dvo"></g>
      <g class="w-rgb"></g>
      ${tp("w-lakes", G.lakes)}
      ${tp("w-riv w-riv2", G.rivers[1])}
      ${tp("w-riv w-riv1", G.rivers[0])}
      ${tp("w-bord-c", G.borders)}
      ${tp("w-bord", G.borders)}
      ${tp("w-coast", G.coast)}
      <path class="w-trl" d="${trC.d}"/>
      <g class="w-trx"></g>
      <g class="w-dots">${G.countries.filter((c) => c.dot).map((c) => `<circle class="wc wdot" data-id="${c.id}" cx="${c.x}" cy="${c.y}" r="1.4"/>`).join("")}</g>
      <g class="w-aged" clip-path="url(#${id}clip)"><image x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none"/><path class="w-fold w-fold-l" d="M${(W / 3).toFixed(1)} 0V${H}M${(W * 2 / 3).toFixed(1)} 0V${H}M0 ${(H / 2).toFixed(1)}H${W}"/><path class="w-fold w-fold-d" d="M${(W / 3).toFixed(1)} 0V${H}M${(W * 2 / 3).toFixed(1)} 0V${H}M0 ${(H / 2).toFixed(1)}H${W}"/></g>
      <path class="w-edge w-edge-o" d="${G.edge}"/>
      <path class="w-edge w-edge-i" d="${G.edge}"/>
      ${G.orn ? wRoseSVG(G.orn.rose[0], G.orn.rose[1]) + wCartSVG(G.orn.cart[0], G.orn.cart[1]) : ""}
      <path class="w-rsel" d=""/>
      <path class="sel" d=""/>
      <g class="w-trt"></g>
      <g class="w-dvf"></g>
      <g class="w-dvs"></g>
      <g class="w-arc"></g>
      <g class="w-mk"></g>
      <g class="lbl"></g>
      <g class="w-dvp"></g>
      <g class="w-dvu"></g>
    </g>
  </svg>`;
  const svg = host.querySelector("svg"), vp = svg.querySelector(".vp"), selEl = svg.querySelector(".sel"), lblG = svg.querySelector(".lbl"), mkG = svg.querySelector(".w-mk"), arcG = svg.querySelector(".w-arc");
  const rgG = svg.querySelector(".w-rgb"), rselEl = svg.querySelector(".w-rsel");
  const ringsEl = svg.querySelector(".w-rings"), dotEls = [...svg.querySelectorAll(".wdot")], flDefs = svg.querySelector(".w-fls");
  const usEls = [svg.querySelector(".w-dvu"), svg.querySelector(".w-dvp")].filter(Boolean);
  let lastUs = "";
  /* ülke adlarının üstündeki bayraklar: her bayrak ilk gerektiğinde bir kez tanımlanır, sonra yeniden kullanılır */
  const flDone = new Set();
  function flagSym(cid) {
    if (flDone.has(cid)) return true;
    const f = flagData(cid); if (!f) return false;
    flDefs.insertAdjacentHTML("beforeend", `<symbol id="${id}f${cid}" viewBox="${f[0]}" preserveAspectRatio="none">${f[1]}</symbol>`);
    flDone.add(cid); return true;
  }
  if (typeof agedFill === "function") agedFill(svg);
  const pathById = {}, provById = {}, geo = {};
  svg.querySelectorAll(".wc").forEach((el) => (pathById[el.dataset.id] = el));
  svg.querySelectorAll(".wtp").forEach((el) => (provById[el.dataset.p] = el));
  G.countries.forEach((c) => (geo[c.id] = c));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => drawLabels());
  let view = { k: 1, x: 0, y: 0 }, selected = null, marks = [], busy = false, lastK = 0, trQuiet = false;
  const listeners = { select: [], hover: [], zoom: [], press: [] };
  const emitZoom = () => listeners.zoom.forEach((f) => f(view));
  // Türkiye'nin illeri dünya haritasının içinde durur: il haritasının en yakın görünümü kadar yaklaşılabilir
  const KMAX = typeof TR_GEO !== "undefined" && TR_GEO.wm ? Math.max(14, Math.round(7.2 / (TR_GEO.wm[0] * 0.89))) : 14;
  /* dışarıdan bağlanan katmanlar (il katmanı, gece ışıkları, trenler) her görünüm değişiminde haber alır */
  const hooks = { apply: [], css: [] };
  // hareket sürerken pahalı süs katmanları (sığ su bandı, sınır kenarı) gizlenir, durunca yumuşakça geri gelir
  let mvT = 0;
  function moving() { if (!svg.dataset.mv) svg.dataset.mv = "1"; clearTimeout(mvT); mvT = setTimeout(() => delete svg.dataset.mv, 150); }
  /* Parmakla kaydırma ve yakınlaştırma sürerken harita ekran kartında bir resim gibi kayar ve büyür (svg öğesine CSS dönüşümü):
     binlerce yolun her karede yeniden yerleşip boyanması gerekmez. Görüntü belirgin biçimde kayınca ya da hareket bitince
     gerçek çizim bir kez yapılır. gV: o anda çizili olan görünüm. */
  let gV = null, gM = null;
  /* Kutunun ekrandaki yeri ve ölçeği önbellekte tutulur: harita görünümü değiştikten hemen sonra ölçmek tarayıcıyı
     bütün svg'yi yeniden yerleştirmeye zorlar (telefonda her çizimde onlarca ms). Boyut değişince, sayfa kayınca ve
     her yeni dokunuşta yeniden ölçülür. */
  let meetC = null;
  function meet() {
    if (meetC) return meetC;
    const hr = host.getBoundingClientRect(), a = Math.min(hr.width / W, hr.height / H) || 1;
    const m = { a, ox: (hr.width - W * a) / 2, oy: (hr.height - H * a) / 2, l: hr.left, t: hr.top, w: hr.width, h: hr.height };
    if (hr.width > 0 && hr.height > 0) meetC = m;
    return m;
  }
  const meetReset = () => { meetC = null; };
  if (window.ResizeObserver) new ResizeObserver(meetReset).observe(host);
  addEventListener("resize", meetReset, { passive: true });
  addEventListener("scroll", meetReset, { passive: true, capture: true });
  host.addEventListener("pointerdown", meetReset, { passive: true, capture: true });
  host.addEventListener("pointerenter", meetReset, { passive: true });
  function gStart() {
    if (gV) return;
    gV = { ...view }; gM = meet();
    svg.style.transformOrigin = `${gM.ox.toFixed(1)}px ${gM.oy.toFixed(1)}px`;
    // resim küçülür ya da kayarken kutunun dışında kalan harita da görünsün (kenarda boş şerit açılmasın)
    svg.dataset.bmp = "1";
  }
  function gMove(fly) {
    if (!gV) { apply(); return; }
    const s = view.k / gV.k, tx = gM.a * (view.x - s * gV.x), ty = gM.a * (view.y - s * gV.y);
    // kenarda boşluk görünmeye başlamadan (ya da büyütülen resim bulanıklaşmadan) gerçek çizim yapılır.
    // Uçuşta hareket hızlıdır: biraz bulanıklık ve kenar boşluğu göze batmaz, gerçek çizim daha seyrek yapılır.
    const P = fly ? 0.3 : 0.1, S0 = fly ? 0.62 : 0.9, S1 = fly ? 2 : 1.45;
    const far = Math.abs(tx + (s - 1) * gM.ox) > gM.w * P || Math.abs(ty + (s - 1) * gM.oy) > gM.h * P || s < S0 || s > S1;
    if (far) { svg.style.transform = ""; for (const f of hooks.css) f(""); gV = { ...view }; apply(true); return; }
    const tf = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
    svg.style.transform = tf;
    for (const f of hooks.css) f(tf, svg.style.transformOrigin);
  }
  function gEnd() {
    if (!gV) return false;
    gV = null; svg.style.transform = ""; delete svg.dataset.bmp;
    for (const f of hooks.css) f("");
    apply(true);
    return true;
  }
  /* svg birimi: ekran noktasının görünüm öncesi (kök) koordinatı; CSS dönüşümünden bağımsız */
  function toSvgL(cx, cy) { const m = gM && gV ? gM : meet(); return { x: (cx - m.l - m.ox) / m.a, y: (cy - m.t - m.oy) / m.a }; }
  function apply(still) {
    if (!still) moving();
    // sy: yalnız haritalar arası geçişte; dünya izdüşümündeki Türkiye, il haritasındaki biçimine esnetilir
    const sy = view.sy || 1;
    const tf = `translate(${view.x.toFixed(2)} ${view.y.toFixed(2)}) scale(${view.k.toFixed(4)}${sy !== 1 ? " " + (view.k * sy).toFixed(4) : ""})`;
    vp.setAttribute("transform", tf);
    for (const f of hooks.apply) f(view, tf, still);
    // yakınlık değişince adlar, işaretler ve kıyı çizgileri yeniden ayarlanır (hareket sürerken ertelenir)
    if (Math.abs(view.k - lastK) > lastK * 0.004) { lastK = view.k; zoomStyle(); drawMarks(); if (!busy) drawLabels(); }
    else if (!busy) panLabels();
  }
  // kaydırırken yeni görünen bölgenin adları en fazla 160 ms'de bir yazılır
  let panT = 0, panLast = 0;
  function panLabels() {
    const now = performance.now();
    clearTimeout(panT);
    if (now - panLast > 160) { panLast = now; drawLabels(); } else panT = setTimeout(() => { panLast = performance.now(); drawLabels(); }, 160);
  }
  // ekran ölçeği (svg biriminden piksele) yalnız hareket yokken ölçülür; animasyon karelerinde düzen zorlanmaz
  let scrA = 0;
  function screenA() { const a = meet().a; if (a > 0) scrA = a; return scrA || 1; }
  function zoomStyle() {
    const k = view.k, z = k < 1.8 ? "1" : k < 3.6 ? "2" : "3", op = clamp((3.2 - k) / 1.4, 0, 1).toFixed(2);
    if (svg.dataset.z !== z) svg.dataset.z = z;
    if (ringsEl.style.opacity !== op) ringsEl.style.opacity = op;
    const sk = k * (busy && scrA ? scrA : screenA()), r = (Math.max(1.8, Math.min(3.2, 1.6 + k * 0.12)) / sk).toFixed(2);
    for (const el of dotEls) el.setAttribute("r", r);
    // Devlet modunun birlik simgeleri ekranda hep aynı boyda kalır
    // (değişken yalnız birlik katmanlarına yazılır: bütün haritanın stili yeniden hesaplanmaz)
    const us = (1 / sk).toFixed(5);
    if (us !== lastUs) { lastUs = us; for (const g of usEls) g.style.setProperty("--us", us); }
    // bütün dünya görünümünde birlik rozetleri gizlenir (Türkiye'ye yaklaşınca görünür)
    svg.classList.toggle("zk-far", k < 2.4);
  }
  function clampView() {
    const k = view.k;
    view.x = clamp(view.x, W - W * k - W * 0.1 * k, W * 0.1);
    view.y = clamp(view.y, H - H * k - H * 0.12 * k, H * 0.12);
  }
  let wheelT = 0;
  function zoomAt(px, py, f, bmp) {
    if (anim) stop();
    const nk = clamp(view.k * f, 1, KMAX), r = nk / view.k; view.x = px - (px - view.x) * r; view.y = py - (py - view.y) * r; view.k = nk; clampView();
    busy = true;
    if (bmp) { gStart(); gMove(); } else apply();
    clearTimeout(wheelT); wheelT = setTimeout(() => { busy = false; gEnd(); drawLabels(); }, bmp ? 140 : 90);
    emitZoom();
  }
  /* süren kayma ya da uçuş durdurulur (kullanıcı haritayı tuttuğunda) */
  function stop() {
    gEnd();
    if (!anim) return;
    cancelAnimationFrame(anim); anim = 0; busy = false;
    if (view.sy) { delete view.sy; view.k = clamp(view.k, 1, KMAX); clampView(); apply(); }
  }
  let anim = 0;
  /* Uçuş: yakınlık her eksende üstel değişir, ekranda sabit kalan bir nokta etrafında büyür ya da küçülür.
     Böylece çok büyük yakınlık farklarında da (dünyadan Türkiye'ye) hareket düzgün görünür. */
  function flyTo(t, ms = 600, done) {
    gEnd(); cancelAnimationFrame(anim);
    const sy0 = view.sy || 1, sy1 = t.sy || 1;
    const axis = (p0, p1, k0, k1) => {
      if (Math.abs(k1 - k0) < k0 * 1e-4) return (e) => [k0, lerp(p0, p1, e)];
      const P = (p0 - p1) / (k1 - k0), s0 = p0 + k0 * P;
      return (e) => { const k = k0 * Math.pow(k1 / k0, e); return [k, s0 - k * P]; };
    };
    const fx = axis(view.x, t.x, view.k, t.k), fy = axis(view.y, t.y, view.k * sy0, t.k * sy1);
    const fin = () => { anim = 0; view = { k: t.k, x: t.x, y: t.y }; if (Math.abs(sy1 - 1) > 1e-3) view.sy = sy1; busy = false; if (!gEnd()) apply(); drawLabels(); if (done) done(); };
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { fin(); return; }
    const t0 = performance.now();
    busy = true;
    /* uçuş boyunca harita ekran kartında resim olarak kayar ve büyür; gerçek çizim yalnız resim çok büyüyünce,
       küçülünce ya da kenar boşluğu açılınca ve varınca yapılır (her karede binlerce yol yeniden yerleşmez) */
    const step = (now) => {
      const u = clamp((now - t0) / ms, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      const [kx, x] = fx(e), [ky, y] = fy(e);
      view = { k: kx, x, y };
      if (Math.abs(ky / kx - 1) > 1e-3) { view.sy = ky / kx; gEnd(); apply(); } else { gStart(); gMove(true); }
      if (u < 1) anim = requestAnimationFrame(step); else fin();
    };
    anim = requestAnimationFrame(step);
  }
  function setView(v) { gEnd(); cancelAnimationFrame(anim); anim = 0; busy = false; view = { k: v.k, x: v.x, y: v.y }; if (v.sy && Math.abs(v.sy - 1) > 1e-3) view.sy = v.sy; apply(); drawLabels(); }
  /* Türkiye'nin kutusu (harita biriminde), ekrandaki yeri ve Türkiye'yi verilen ekran dikdörtgenine oturtan görünüm */
  let trBB = null;
  function trBox() { if (!trBB || !trBB.width) { try { trBB = pathById[W_TR].getBBox(); } catch (e) { trBB = null; } } return trBB && trBB.width ? trBB : null; }
  /* ekran yerleri görünüm hesabından çıkar (DOM'dan okunmaz): kaydırma resim olarak sürerken de doğrudur */
  const scr = () => { const q = meet(); return { a: q.a, e: q.l + q.ox, f: q.t + q.oy }; };
  function trRect() {
    const m = scr(), b = trBox(); if (!b || !m.a) return null;
    const ky = view.k * (view.sy || 1);
    return { x: m.e + m.a * (view.x + view.k * b.x), y: m.f + m.a * (view.y + ky * b.y), w: m.a * view.k * b.width, h: m.a * ky * b.height };
  }
  function viewFor(r) {
    const m = scr(), b = trBox(); if (!b || !m.a || !r) return null;
    const kx = r.w / (m.a * b.width), ky = r.h / (m.a * b.height);
    return { k: kx, x: (r.x - m.e) / m.a - kx * b.x, y: (r.y - m.f) / m.a - ky * b.y, sy: ky / kx };
  }
  /* görünen alanın genişliği (harita biriminde) */
  function visW() { const q = meet(); return q.a ? q.w / q.a : W; }
  function animateTo(t, ms = 500) {
    gEnd(); cancelAnimationFrame(anim);
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { view = t; clampView(); apply(); drawLabels(); return; }
    const from = { ...view }, t0 = performance.now();
    busy = true;
    const step = (now) => { const u = clamp((now - t0) / ms, 0, 1), e = 1 - Math.pow(1 - u, 3); view = { k: lerp(from.k, t.k, e), x: lerp(from.x, t.x, e), y: lerp(from.y, t.y, e) }; if (u < 1) { gStart(); gMove(true); anim = requestAnimationFrame(step); } else { anim = 0; clampView(); busy = false; if (!gEnd()) apply(); drawLabels(); } };
    anim = requestAnimationFrame(step);
  }
  /* açık dosya haritanın bir bölümünü örtüyorsa odak, görünen bölümün ortasına kayar */
  const shiftX = () => (typeof mapShift === "function" ? mapShift() / screenA() : 0);
  function focus(cid, k) {
    const c = geo[cid]; if (!c) return;
    const el = pathById[cid], bb = el && el.getBBox ? el.getBBox() : { width: 4, height: 4 };
    const nk = clamp(k || Math.min(W / (Math.max(bb.width, 3) * 3.2), H / (Math.max(bb.height, 3) * 3.2)), Math.max(view.k, 1.6), 10);
    animateTo({ k: nk, x: W / 2 - c.x * nk + shiftX(), y: H / 2 - c.y * nk });
  }
  function reset() { animateTo({ k: 1, x: 0, y: 0 }); }
  function center(x, y, k) { animateTo({ k, x: W / 2 - x * k, y: H / 2 - y * k }); }

  /* Adlar: okyanuslar, Türkiye ve seçili ülke, ülkeler, denizler, başkentler, göller sırasıyla yerleşir;
     çakışan ad o yakınlıkta yazılmaz. Boyutlar ekranda okunur kalacak biçimde hesaplanır. */
  function drawLabels() {
    const a = screenA(), k = view.k, sk = k * a;
    const fs = Math.max(7.2 / Math.pow(k, 0.78), 9 / sk);
    const maxR = sk >= 5 ? 9 : sk >= 3.4 ? 6 : sk >= 2.2 ? 5 : sk >= 1.45 ? 4 : sk >= 0.9 ? 3 : sk >= 0.6 ? 2 : 1;
    // yalnız ekranda görünen bölge (biraz payla) çizilir
    const q = meet(), c0 = { x: -q.ox / q.a, y: -q.oy / q.a }, c1 = { x: (q.w - q.ox) / q.a, y: (q.h - q.oy) / q.a }, pad = 40 / sk;
    const vx0 = (c0.x - view.x) / k - pad, vy0 = (c0.y - view.y) / k - pad, vx1 = (c1.x - view.x) / k + pad, vy1 = (c1.y - view.y) / k + pad;
    const inView = (x, y) => x > vx0 && x < vx1 && y > vy0 && y < vy1;
    const placed = [];
    const hit = (b) => placed.some((p) => b[0] < p[2] && b[2] > p[0] && b[1] < p[3] && b[3] > p[1]);
    const boxOf = (x, y, w, h, rot) => {
      if (!rot) return [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
      const r = rot * Math.PI / 180, c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r)), bw = w * c + h * s, bh = w * s + h * c;
      return [x - bw / 2, y - bh / 2, x + bw / 2, y + bh / 2];
    };
    const f2 = (v) => v.toFixed(2);
    let out = "";
    // okyanuslar ve denizler
    const sea = (cls) => {
      for (const [x, y, n, c, rot] of G.seas) {
        if (c !== cls || !inView(x, y)) continue;
        if (cls === 2 && sk < 0.85) continue;
        if (cls === 3 && sk < 2.1) continue;
        // boyut harita biriminde: küçük ekranda harita ile birlikte küçülür, ama okunur sınırın altına inmez
        const base = cls === 1 ? 11.5 : cls === 2 ? 6.6 : 4.4, minPx = cls === 1 ? 10 : cls === 2 ? 9 : 8.6, maxPx = cls === 1 ? 26 : 17;
        const f = clamp(base / Math.pow(k, 0.55), minPx / sk, maxPx / sk), ls = cls === 1 ? 0.2 : 0.06;
        const b = boxOf(x, y, lblWidth(n, "sea", ls) * f, f * 1.05, rot);
        if (hit(b)) continue;
        placed.push(b);
        out += `<text class="w-sea w-sea${cls}" x="${x}" y="${f2(y + f * 0.32)}" font-size="${f2(f)}" style="letter-spacing:${ls}em"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""}>${esc(n)}</text>`;
      }
    };
    sea(1);
    // ülkeler
    for (const c of labelOrder()) {
      const isSel = selected === c.id, isTr = c.id === W_TR;
      if (isTr && trQuiet) continue;
      if (!(c.r <= maxR || isSel || isTr) || !inView(c.x, c.y)) continue;
      const big = c.r <= 2, ls = c.r <= 2 ? 0.2 : c.r <= 4 ? 0.1 : 0.04;
      const f = (big ? 1.14 : 1) * (isSel ? 1.12 : 1) * (isTr ? 1.1 : 1) * fs;
      const tw = lblWidth(c.n, "cty", ls) * f + f * 0.24, th = f * 0.92;
      // bayrak adın üstünde durur; sığmazsa ad bayraksız yazılır
      const fh = f * (isTr || isSel ? 1.05 : 0.9), fw = fh * 1.5, fy = c.y - th / 2 - fh - f * 0.14;
      let flag = fh * sk >= 7.5 && !!flagData(c.id);
      let b = flag ? [c.x - Math.max(tw, fw) / 2, fy, c.x + Math.max(tw, fw) / 2, c.y + th / 2] : boxOf(c.x, c.y, tw, th);
      if (!isSel && !isTr && hit(b)) {
        if (!flag) continue;
        flag = false; b = boxOf(c.x, c.y, tw, th);
        if (hit(b)) continue;
      }
      placed.push(b);
      if (flag && flagSym(c.id)) out += `<use href="#${id}f${c.id}" x="${f2(c.x - fw / 2)}" y="${f2(fy)}" width="${f2(fw)}" height="${f2(fh)}"/><rect class="w-flb" x="${f2(c.x - fw / 2)}" y="${f2(fy)}" width="${f2(fw)}" height="${f2(fh)}"/>`;
      out += `<text x="${c.x}" y="${f2(c.y + f * 0.35)}" font-size="${f2(f)}" stroke-width="${f2(f * 0.28)}" style="letter-spacing:${ls}em"${isSel ? ' class="on"' : isTr ? ' class="tr"' : ""}>${esc(c.n)}</text>`;
    }
    // eyalet ve iller: ülke ekranda yeterince büyükse sınırları ve sığan bölge adları
    for (const cid of regionPass(vx0, vy0, vx1, vy1, sk)) {
      const d = BOLGE[cid];
      for (let i = 0; i < d.r.length; i++) {
        const r = d.r[i], bb = d.bb[i], isR = rsel && rsel.cid === cid && rsel.i === i;
        if (!inView(r[2], r[3])) continue;
        const bw = (bb[2] - bb[0]) * sk, bh = (bb[3] - bb[1]) * sk;
        if (!isR && (bw < 30 || bh < 12)) continue;
        const px = clamp(7.6 + Math.sqrt(bw * bh) / 70, 8.2, 11.2), f = px / sk, tw = lblWidth(r[0], "rg", 0.05) * f;
        if (!isR && tw * sk > Math.max(bw * 1.15, 46)) continue;
        const b = boxOf(r[2], r[3], tw, f * 1.05);
        if (!isR && hit(b)) continue;
        placed.push(b);
        out += `<text class="w-rg${isR ? " on" : ""}" x="${r[2]}" y="${f2(r[3] + f * 0.34)}" font-size="${f2(f)}" stroke-width="${f2(f * 0.26)}">${esc(r[0])}</text>`;
      }
    }
    sea(2); sea(3);
    // başkentler: Ankara yıldızla; diğerleri yakınlaştıkça
    if (sk >= 1.25) {
      const caps = G.countries.filter((c) => c.cap && (c.id === W_TR || (sk >= 2.2 && (c.r <= maxR - 1 || sk >= 4.2)))).sort((p, q) => (p.id === W_TR ? -1 : q.id === W_TR ? 1 : p.r - q.r || q.pop - p.pop));
      const seen = new Set();
      for (const c of caps) {
        const [x, y, n] = c.cap; if (seen.has(n) || !inView(x, y) || (trQuiet && c.id === W_TR)) continue;
        const isTr = c.id === W_TR, px = isTr ? 10.5 : 9, f = px / sk, dr = (isTr ? 4.4 : 2.3) / sk;
        let withName = isTr ? sk >= 1.9 : true;
        const tw = withName ? lblWidth(n, "cap", 0.02) * f : 0;
        let b = [x - dr, y - Math.max(dr, f * 0.5), x + dr + (withName ? f * 0.45 + tw : 0), y + Math.max(dr, f * 0.5)];
        // Ankara'nın yıldızı hep çizilir; adı Türkiye yazısına binecekse yazılmaz
        if (hit(b)) { if (!isTr) continue; withName = false; b = [x - dr, y - dr, x + dr, y + dr]; }
        placed.push(b); seen.add(n);
        const mark = isTr ? `<path class="w-capstar" transform="translate(${x} ${y}) scale(${f2(dr / 10)})" d="M0-10L2.35-3.24L9.51-3.09L3.8 1.24L5.88 8.09L0 4L-5.88 8.09L-3.8 1.24L-9.51-3.09L-2.35-3.24Z"/>` : `<circle class="w-capdot" cx="${x}" cy="${y}" r="${f2(dr)}" stroke-width="${f2(dr * 0.55)}"/>`;
        out += mark + (withName ? `<text class="w-cap${isTr ? " tr" : ""}" x="${f2(x + dr + f * 0.4)}" y="${f2(y + f * 0.34)}" font-size="${f2(f)}" stroke-width="${f2(f * 0.3)}">${esc(n)}</text>` : "");
      }
    }
    // göller
    if (sk >= 2.4) for (const [x, y, n, cls] of G.lakeLbl) {
      if ((cls === 2 && sk < 4.6) || !inView(x, y)) continue;
      const f = 8.6 / sk, b = boxOf(x, y, lblWidth(n, "sea", 0.04) * f, f);
      if (hit(b)) continue;
      placed.push(b);
      out += `<text class="w-sea w-lake" x="${x}" y="${f2(y + f * 0.32)}" font-size="${f2(f)}" style="letter-spacing:.04em">${esc(n)}</text>`;
    }
    lblG.innerHTML = out;
  }
  /* ---------- eyalet ve iller ----------
     Görünen ve ekranda en az ~40 piksel olan ülkelerin bölge dosyası yüklenir; iç sınırlar ülke başına tek yoldur.
     Uzaklaşınca ya da ülke ekrandan çıkınca gizlenir (silinmez, geri gelince yeniden çizilmez). */
  const RG_SK = 1.9, rgEl = {}, rgShown = new Set();
  let rgForce = new Set();
  let rsel = null, rgT = 0;
  function rgShow(cid, on) {
    if (on === rgShown.has(cid)) return;
    if (on) {
      let el = rgEl[cid];
      if (!el) { el = rgEl[cid] = document.createElementNS(NS, "path"); el.setAttribute("class", "w-rg-b"); el.setAttribute("d", BOLGE[cid].m); rgG.append(el); }
      el.style.display = ""; rgShown.add(cid);
    } else { if (rgEl[cid]) rgEl[cid].style.display = "none"; rgShown.delete(cid); }
  }
  const rgLoaded = () => { clearTimeout(rgT); rgT = setTimeout(() => { if (!busy) drawLabels(); }, 60); };
  function regionPass(vx0, vy0, vx1, vy1, sk) {
    const on = sk >= RG_SK && typeof BOLGE_INDEX !== "undefined", vis = [];
    for (const cid in (typeof BOLGE_INDEX !== "undefined" ? BOLGE_INDEX : {})) {
      const b = BOLGE_INDEX[cid];
      const want = (on && !(b[4] < vx0 || b[2] > vx1 || b[5] < vy0 || b[3] > vy1) && Math.max(b[4] - b[2], b[5] - b[3]) * sk >= 40) || rgForce.has(cid);
      if (want && !BOLGE[cid]) { bolgeLoad(cid, rgLoaded); rgShow(cid, false); continue; }
      rgShow(cid, want);
      if (want) vis.push(cid);
    }
    // seçili bölgenin ülkesi her zaman önce gelir (adı öncelikli yerleşir)
    if (rsel) vis.sort((p, q) => (p === rsel.cid ? -1 : q === rsel.cid ? 1 : 0));
    return vis;
  }
  /* ekrandaki noktanın bölgesi (bölgeleri görünen ülkelerde) */
  function regionAtClient(cid, cx, cy) {
    if (!cid || !rgShown.has(cid)) return -1;
    const p = toSvgL(cx, cy);
    return bolgeAt(cid, (p.x - view.x) / view.k, (p.y - view.y) / (view.k * (view.sy || 1)));
  }
  function selectRegion(cid, i) {
    rsel = cid && i >= 0 && BOLGE[cid] ? { cid, i } : null;
    rselEl.setAttribute("d", rsel ? BOLGE[cid].r[i][4] : "");
    drawLabels();
  }
  /* bölgeye yaklaş: bölgenin kutusu ekranın yaklaşık üçte birini kaplar */
  function focusRegion(cid, i) {
    const d = BOLGE[cid]; if (!d || !d.r[i]) return;
    const bb = d.bb[i], q = meet(), vw = q.a ? q.w / q.a : W, vh = q.a ? q.h / q.a : H;
    const nk = clamp(Math.min(vw / (Math.max(bb[2] - bb[0], 1) * 2.6), vh / (Math.max(bb[3] - bb[1], 1) * 2.6)), Math.max(view.k, 2), KMAX);
    animateTo({ k: nk, x: W / 2 - d.r[i][2] * nk + shiftX(), y: H / 2 - d.r[i][3] * nk });
  }
  function labelOrder() {
    const pri = (c) => (c.id === W_TR ? -3 : c.id === selected ? -2 : c.id === "CYN" ? -1 : c.r);
    return G.countries.slice().sort((p, q) => pri(p) - pri(q) || (q.pop || 0) - (p.pop || 0));
  }
  // yakınlaşırken yalnız ölçek güncellenir, işaretler baştan yazılmaz
  let mkDirty = true;
  function drawMarks() {
    const sc = (1 / Math.pow(view.k, 0.6)).toFixed(3);
    if (!mkDirty) { for (const g of mkG.children) g.setAttribute("transform", `translate(${g.dataset.x} ${g.dataset.y}) scale(${sc})`); return; }
    mkDirty = false;
    mkG.innerHTML = marks.map((m) => { const c = m.x != null ? m : geo[m.id]; if (!c) return ""; return `<g class="wm wm-${m.kind}" data-x="${c.x}" data-y="${c.y}" transform="translate(${c.x} ${c.y}) scale(${sc})">${m.kind === "res" ? `<g transform="scale(${(m.s || 1).toFixed(2)})"><circle r="5" fill="${m.color}" stroke="#fff8ec" stroke-width=".9"/><path d="${ICONS[m.ic] || ""}" transform="translate(-3.3 -3.3) scale(.275)" fill="none" stroke="#fff8ec" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></g>` : m.kind === "ag" ? `<g transform="translate(0 10)"><circle r="4.4" fill="${m.color}" stroke="#fff8ec" stroke-width=".9"/><path d="${ICONS.handshake}" transform="translate(-3 -3) scale(.25)" fill="none" stroke="#fff8ec" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></g>` : m.kind === "war" ? `<g class="wm-warp" transform="translate(0 11)"><circle r="7.4" fill="none" stroke="#c62828" stroke-opacity=".35" stroke-width=".8"/><circle r="5.9" fill="#c62828" fill-opacity=".22"/><circle r="4.2" fill="#c62828" stroke="#fff8ec" stroke-width=".9"/><path d="${ICONS.swords}" transform="translate(-3 -3) scale(.25)" fill="none" stroke="#fff8ec" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></g>` : m.kind === "gurbet" ? `<circle r="${m.r.toFixed(1)}" fill="${m.color}" fill-opacity=".72" stroke="#fff" stroke-width="1"/>` : m.kind === "rep" ? `<g transform="translate(0 -9)"><path d="M0 7l-4-5.5a5 5 0 1 1 8 0z" fill="${m.color}" stroke="#fff" stroke-width="1"/><circle cy="-1" r="1.6" fill="#fff"/></g>` : `<circle r="3" fill="${m.color}" stroke="#fff" stroke-width="1"/>`}</g>`; }).join("");
  }
  // dolgu ile aynı renkte ince kontur, komşu ülkeler arasındaki kenar yumuşatma çizgisini gizler
  function setFills(map) { for (const k in pathById) { const v = map[k] || "", el = pathById[k]; if (el._f === v) continue; el._f = v; el.style.fill = v; el.style.stroke = v; } }
  function setProvFills(map) { for (const k in provById) { const v = map[k] || "", el = provById[k]; if (el._f === v) continue; el._f = v; el.style.fill = v; el.style.stroke = v; } }
  function setMode(mode) { host.dataset.wmode = mode; }
  function select(cid) {
    if (rsel && rsel.cid !== cid) { rsel = null; rselEl.setAttribute("d", ""); }
    selected = cid;
    const c = cid && geo[cid];
    selEl.setAttribute("d", c ? (c.d || `M${c.x - 2} ${c.y}a2 2 0 1 0 4 0a2 2 0 1 0 -4 0`) : "");
    host.classList.toggle("has-sel", !!cid); drawLabels();
  }
  function setMarkers(list) { marks = list || []; mkDirty = true; drawMarks(); }
  /* Ankara'dan hedefe uçuş: yay çizilir, üstünde küçük bir uçak gider */
  function fly(cid, color = "#ffd23f") {
    const b = geo[cid]; if (!b) return;
    const [ax, ay] = G.tr.ankara, bx = b.x, by = b.y, mx = (ax + bx) / 2, my = Math.min(ay, by) - Math.max(18, Math.hypot(bx - ax, by - ay) * 0.28);
    const d = `M${ax} ${ay}Q${mx} ${my} ${bx} ${by}`;
    const g = document.createElementNS(NS, "g");
    g.innerHTML = `<path d="${d}" fill="none" stroke="${color}" stroke-width="${(1.4 / view.k).toFixed(2)}" stroke-dasharray="3 3" opacity=".9"/><g class="w-plane"><path d="M-4 0L3 -1.2L5 0L3 1.2Z M-1 0L-3 -3.5H-1.5L1.5 0L-1.5 3.5H-3Z" fill="${color}" stroke="#0b1a24" stroke-width=".5"/></g>`;
    arcG.append(g);
    const pl = g.querySelector(".w-plane"), path = g.querySelector("path"), L = path.getTotalLength(), t0 = performance.now(), ms = 1300;
    const step = (now) => {
      const u = clamp((now - t0) / ms, 0, 1), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      const p = path.getPointAtLength(e * L), q = path.getPointAtLength(Math.min(L, e * L + 1));
      pl.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI).toFixed(0)}) scale(${(1.3 / Math.pow(view.k, 0.6)).toFixed(2)})`);
      if (u < 1) requestAnimationFrame(step); else g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 500, fill: "forwards" }).onfinish = () => g.remove();
    };
    requestAnimationFrame(step);
  }
  // giriş: sürükleme, tekerlek, iki parmakla yakınlaştırma, dokunma
  const pickAt = (el) => { const du = el && el.closest && el.closest("[data-u]"); if (du) return { cid: null, pid: 0, unit: +du.dataset.u }; const ip = el && el.closest && el.closest(".pv"); if (ip) return { cid: W_TR, pid: +ip.dataset.id }; const pv = el && el.closest && el.closest(".wtp"); if (pv) return { cid: W_TR, pid: +pv.dataset.p }; const t = el && el.closest && el.closest(".wc"); return { cid: t ? t.dataset.id : null, pid: 0 }; };
  // Üst üste binen rozetlerde dokunulan noktaya merkezi en yakın olanı seç
  const nearUnit = (x, y) => {
    let best = 0, bd = 1e9;
    for (const el of document.elementsFromPoint(x, y)) {
      const g = el.closest && el.closest("[data-u]"); if (!g) continue;
      const b = g.querySelector(".dvu-b") || el, r = b.getBoundingClientRect(), d = Math.hypot(r.x + r.width / 2 - x, r.y + r.height / 2 - y);
      if (d < bd) { bd = d; best = +g.dataset.u; }
    }
    return best;
  };
  const pts = new Map();
  let down = null, moved = false, pinch0 = null, pressT = 0, pressed = false;
  const cancelPress = () => { clearTimeout(pressT); pressT = 0; if (pressed) { pressed = false; listeners.press.forEach((f) => f(null)); } };
  svg.addEventListener("contextmenu", (e) => { if (e.pointerType !== "mouse") e.preventDefault(); });
  svg.addEventListener("pointerdown", (e) => {
    stop();
    if (e.pointerType !== "mouse" && listeners.press.length) {
      cancelPress();
      const tg = e.target, x0 = e.clientX, y0 = e.clientY;
      pressT = setTimeout(() => {
        pressT = 0;
        if (!down || moved || pts.size !== 1) return;
        const t = tg && tg.closest && tg.closest(".pv"); if (!t) return;
        pressed = true;
        listeners.press.forEach((f) => f(+t.dataset.id, { clientX: x0, clientY: y0 }));
      }, 450);
    }
    svg.setPointerCapture && e.pointerType !== "mouse" && svg.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) { down = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, s: 1 / (screenA() || 1) }; moved = false; }
    if (pts.size === 2) { cancelPress(); const [p, q] = [...pts.values()]; pinch0 = { d: Math.hypot(p.x - q.x, p.y - q.y), k: view.k, mid: toSvgL((p.x + q.x) / 2, (p.y + q.y) / 2), vx: view.x, vy: view.y }; busy = true; }
  });
  svg.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId)) { const h = pickAt(e.target), rid = h.cid && h.cid !== W_TR && e.pointerType === "mouse" ? regionAtClient(h.cid, e.clientX, e.clientY) : -1; listeners.hover.forEach((f) => f(h.cid, e, h.pid, rid)); return; }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && pinch0) {
      const [p, q] = [...pts.values()], nk = clamp(pinch0.k * (Math.hypot(p.x - q.x, p.y - q.y) / pinch0.d), 1, KMAX), f = nk / pinch0.k;
      view.k = nk; view.x = pinch0.mid.x - (pinch0.mid.x - pinch0.vx) * f; view.y = pinch0.mid.y - (pinch0.mid.y - pinch0.vy) * f; clampView(); gStart(); gMove(); moved = true; emitZoom(); return;
    }
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!moved && Math.hypot(dx, dy) < 6) return;
    if (pressed) return;
    if (!moved) { clearTimeout(pressT); pressT = 0; busy = true; gStart(); }
    moved = true;
    view.x = down.vx + dx * down.s; view.y = down.vy + dy * down.s; clampView(); gMove();
    host.classList.add("dragging");
  });
  const end = (e) => {
    const was = down && pts.size === 1;
    pts.delete(e.pointerId);
    if (pts.size < 2 && pinch0) { pinch0 = null; busy = false; gEnd(); drawLabels(); emitZoom(); }
    if (was && moved) { busy = false; gEnd(); drawLabels(); }
    host.classList.remove("dragging");
    if (pressed || pressT) { const wp = pressed; cancelPress(); if (wp) { if (pts.size === 0) down = null; return; } }
    if (was && !moved && e.type === "pointerup") {
      const h = pickAt(document.elementFromPoint(e.clientX, e.clientY));
      if (h.unit) h.unit = nearUnit(e.clientX, e.clientY) || h.unit;
      const rid = h.cid && h.cid !== W_TR ? regionAtClient(h.cid, e.clientX, e.clientY) : -1;
      listeners.select.forEach((f) => f(h.cid, h.pid, rid, h.unit));
    } else if (was && moved) emitZoom();
    if (pts.size === 0) down = null;
  };
  svg.addEventListener("pointerup", end);
  svg.addEventListener("pointercancel", end);
  svg.addEventListener("pointerleave", (e) => { if (!pts.has(e.pointerId)) listeners.hover.forEach((f) => f(null, e, 0)); });
  svg.addEventListener("wheel", (e) => { e.preventDefault(); const p = toSvgL(e.clientX, e.clientY); zoomAt(p.x, p.y, Math.exp(-e.deltaY * 0.0016), true); }, { passive: false });
  apply(); drawLabels();
  const layer = (n) => svg.querySelector(".w-" + n);
  function forceRegions(set) { rgForce = new Set(set || []); for (const c of rgForce) if (!BOLGE[c]) bolgeLoad(c, rgLoaded); drawLabels(); }
  /* il katmanı Türkiye'nin adını ve Ankara yıldızını kendi yazdığında dünya adları onları atlar */
  function setTrQuiet(on) { on = !!on; if (on === trQuiet) return; trQuiet = on; if (!busy) drawLabels(); }
  return { svg, host, layer, hooks, meet, setTrQuiet, kmax: KMAX, forceRegions, shiftX, unitScale: zoomStyle, setFills, setProvFills, setMode, select, selectRegion, focusRegion, regionsShown: (cid) => rgShown.has(cid), focus, reset, center, setMarkers, fly, flyTo, setView, viewFor, trRect, visW, stop, zoom(f) { zoomAt(W / 2, H / 2, f); }, on(ev, f) { listeners[ev].push(f); }, get view() { return view; }, get busy() { return !!anim; }, path: (cid) => pathById[cid], redraw: drawLabels };
}

/* ---------- Arayüz bağlantıları ----------
   Oyunun tek haritası dünya haritasıdır; Türkiye'nin 81 ili onun içinde bir katmandır ve Türkiye'ye yaklaştıkça belirir.
   worldOn(): Dünya ve Ordu sekmelerinin gösterge ve harita modları (harita aynı kalır). */
const worldOn = () => UI.lv === "world";
/* Ordu sekmesi (başkomutanken) de dünya haritasında açılır */
const wantWorld = () => UI.tab === "dunya" || UI.tab === "ordu";
const opsOn = () => typeof dvOps === "function" && dvOps();
function ensureWmap() {
  if (UI.wmap || typeof WORLD_GEO === "undefined") return UI.wmap;
  const host = $("#wmap");
  host.hidden = false;
  UI.wmap = createWorldMap(host);
  /* Tek harita: Türkiye'nin illeri dünya haritasının içinde bir katmandır. Bir ile dokunmak il dosyasını,
     başka bir ülkeye dokunmak o ülkenin dosyasını açar; uzaktan Türkiye'ye dokununca harita Türkiye'ye yaklaşır. */
  UI.wmap.on("select", (cid, pid, rid, unit) => {
    if (opsOn()) { dvMapSelect(cid, pid, rid, unit); return; }
    if (unit && typeof dvUnitTap === "function") { dvUnitTap(unit); return; }
    if (cid === W_TR) {
      if (!pid) { trHome(true); return; }
      // uzaktan bir ile dokununca il dosyası açılır ve harita o ile yaklaşır
      UI.wsel = null; UI.mxHow = { cam: false }; UI.map.emit("select", pid);
      if (UI.map.kt < 0.5) UI.map.focus(pid);
      return;
    }
    if (!cid) { if (worldOn()) selectCountry(null); else UI.map.emit("select", null); return; }
    selectCountry(cid, rid);
  });
  UI.wmap.on("hover", (cid, e, pid, rid) => {
    if (opsOn()) { dvHover(cid, e, pid, rid); return; }
    if (typeof dvUnitHover === "function" && dvUnitHover(e)) return;
    if (pid && UI.map) { UI.map.emit("hover", pid, e); return; }
    onWorldHover(cid, e, 0, rid);
  });
  UI.wmap.on("press", (pid, e) => { if (UI.map && !opsOn()) UI.map.emit("press", pid, e); });
  const lg = $("#legend");
  if (lg && !lg.dataset.wres) { lg.dataset.wres = "1"; lg.addEventListener("click", (e) => { const b = e.target.closest("[data-wres]"); if (!b) return; UI.wres = b.dataset.wres; SFX.click(); renderWorld(); }); }
  return UI.wmap;
}
/* Türkiye'ye dön: bütün Türkiye görünür (eski il haritasının açılışı); Dünya sekmesindeyken istenirse İl sekmesine geçilir */
function trHome(toTab) {
  if (!UI.map) return;
  UI.map.reset();
  if (toTab && worldOn() && !opsOn()) { UI.tab = "il"; UI.wsel = null; UI.mxHow = { cam: false }; SFX.click(); renderPanel(); if (typeof tutEvent === "function") tutEvent("tab:il"); }
}
/* Türkiye ekranda görünüyor mu (merkezi haritanın görünen alanında mı) */
function trInView() {
  const r = UI.wmap && UI.wmap.trRect(), hr = $("#wmap").getBoundingClientRect();
  if (!r || !hr.width) return false;
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  return cx > hr.left && cx < hr.right && cy > hr.top && cy < hr.bottom;
}
/* Sekme grubu (Türkiye sekmeleri / Dünya ve Ordu) değişince harita aynı kalır; yalnız gösterge, mod listesi ve
   gerekiyorsa kamera değişir. Türkiye sekmelerine geçerken Türkiye uzaktaysa ona yaklaşılır; Dünya'ya geçerken
   illerin içindeysen biraz uzaklaşılır. */
function mapGroup(lv, how = {}) {
  UI.lv = lv;
  const scr = $("#scr-game"); if (scr) scr.dataset.lv = lv;
  buildModeList();
  const tip = $("#tip"); if (tip) tip.classList.add("hidden");
  if (how.cam === false || !UI.wmap || !UI.map) return;
  const kt = UI.map.kt;
  if (lv === "world") {
    if (how.dest) UI.wmap.flyTo(worldDest(how.dest), 800);
    else if (kt > 0.7) UI.wmap.flyTo(worldDest("bolge"), 800);
  } else if (kt < 0.6 || !trInView()) UI.map.reset();
}
function syncWorldView() {
  const scr = $("#scr-game"); if (!scr || typeof WORLD_GEO === "undefined") return;
  ensureWmap();
  const want = wantWorld() ? "world" : "tr";
  const how = UI.mxHow || {}; UI.mxHow = null;
  if (want === UI.lv) return;
  mapGroup(want, how);
  renderMap();
}
/* dünya haritasında varılacak görünüm: geniş ekranda bütün dünya, dar ekranda Avrupa ve Türkiye;
   "bolge": Türkiye ortada, çevresiyle birlikte */
function worldDest(kind) {
  const G = WORLD_GEO;
  if (kind === "ordu" && typeof dvHomeView === "function") { const v = dvHomeView(); if (v) return v; }
  // bölge: Türkiye ortada, illeri görünür (il katmanı tam belirmiş), komşularıyla birlikte
  if (kind === "bolge" && UI.map) return UI.map.worldViewAt(TR_GEO.w / 2, TR_GEO.h / 2, 0.32);
  const hw = $("#wmap").clientWidth;
  if (hw && hw < 640) { const f = G.focus.eu, k = hw < 460 ? 2.6 : 1.8; return { k, x: G.w / 2 - f[0] * k, y: G.h / 2 - f[1] * k }; }
  return { k: 1, x: 0, y: 0 };
}
function selectCountry(cid, rid = -1) {
  const same = cid && UI.wsel === cid;
  if (cid && UI.tab !== "dunya" && !opsOn()) { UI.tab = "dunya"; UI.mxHow = { cam: false }; }
  UI.wsel = cid || null;
  UI.wreg = cid && rid >= 0 ? rid : null;
  if (UI.wmap) {
    UI.wmap.select(UI.wsel);
    UI.wmap.selectRegion(UI.wsel, UI.wreg == null ? -1 : UI.wreg);
    // bölgeler görünecek kadar yakındaysa harita yerinde kalır; değilse ülkeye yaklaşılır
    if (UI.wsel && UI.wreg == null && !(same && UI.wmap.regionsShown(cid))) UI.wmap.focus(UI.wsel);
  }
  if (cid) { SFX.click(); if (sheetMode() && UI.sheet === "full") setSheet("half"); else openSheet(); }
  renderPanel();
}
const wMode = () => UI.wmode || "siyasi";
function worldFill(cid, mode = wMode()) {
  const g = wGeo(cid);
  if (mode === "siyasi") return cid === W_TR ? W_TR_FILL : W_PAL[((g && g.m) || 1) - 1];
  if (mode === "kaynak") return resFill(cid);
  if (cid === W_TR) return W_TR_FILL;
  if (mode === "gurbet") { const v = wKey(cid).v; return v ? mix("#efe2bf", "#c2410c", clamp(Math.log10(v / 8) / Math.log10(1501 / 8), 0.08, 1)) : "#cfc5ad"; }
  if (mode === "blok") { const b = wBlocsOf(cid)[0]; return b ? mix(W_BLOCS[b].c, "#f3ead6", 0.12) : "#cfc5ad"; }
  if (mode === "ticaret") return typeof agFill === "function" ? agFill(cid) : "#cfc5ad";
  return wRelColor(wRel(cid));
}
/* Siyasi görünümde Türkiye'nin illeri, ilde önde olan partinin rengini alır (fark büyüdükçe koyulaşır) */
function trProvFill(id) {
  const L = leaderOf(id), P = party(L.id);
  return P ? mix("#efe3c6", P.color, 0.5 + 0.38 * clamp(L.margin / 0.22, 0, 1)) : "#d8ccb0";
}
function goProvince(pid) {
  const tip = $("#tip"); if (tip) tip.classList.add("hidden");
  UI.wsel = null; UI.mxHow = { cam: false };
  selectProvince(pid, true);
}
function renderWorld() {
  if (!UI.wmap) return;
  const full = worldOn(), mode = full ? wMode() : "siyasi", fills = {};
  for (const c of WORLD_GEO.countries) fills[c.id] = worldFill(c.id, mode);
  UI.wmap.setMode(mode);
  UI.wmap.setFills(fills);
  const pf = {};
  if (mode === "siyasi") for (const id of PLATES) pf[id] = trProvFill(id);
  UI.wmap.setProvFills(pf);
  UI.wmap.select(UI.wsel || null);
  const P = PL(), mk = [];
  if (mode === "gurbet") for (const id of wDiaspora()) { const sh = gurbetShares(id).p || 0; mk.push({ id, kind: "gurbet", r: 2.2 + Math.sqrt(sh) * 9, color: P.color }); }
  for (const id in (S.world && S.world.rep) || {}) mk.push({ id, kind: "rep", color: P.color });
  if (mode === "kaynak") mk.push(...resMarkers());
  if (mode === "ticaret" && typeof agMarkers === "function") mk.push(...agMarkers());
  if (typeof warMarkers === "function") mk.push(...warMarkers());
  UI.wmap.setMarkers(mk);
  if (typeof dvLayers === "function") dvLayers();
  if (!full) return;
  document.querySelectorAll("#mapmodes [data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
  const cur = document.querySelector("#mapmodes .mm-cur span"); if (cur) cur.textContent = WORLD_MODES.find((m) => m[0] === mode)[1];
  renderWorldLegend();
}
function renderWorldLegend() {
  const el = $("#legend"), mode = wMode();
  let h;
  if (opsOn()) h = dvLegendHTML();
  else if (mode === "siyasi") {
    const lead = S.parties.filter((p) => PLATES.some((id) => leaderOf(id).id === p.id));
    h = `<div class="lg-t">Dünya siyasi haritası</div><div class="muted">Türkiye'de illerde önde olan parti · Türkiye'ye yaklaştıkça iller belirir; bir ile dokun: il dosyası açılır</div><div class="lg-items" style="margin-top:5px">${lead.map((p) => `<span>${patSwatch(p.id, p.color)}${esc(p.short)}</span>`).join("")}</div>`;
  } else if (mode === "gurbet") h = `<div class="lg-t">Yurt dışı kayıtlı seçmen · ${nfTR1.format(gurbetTotal() / 1000)} milyon</div><div class="ramp" style="background:linear-gradient(90deg,#efe2bf,#c2410c)"></div><div class="ramp-l"><span>10 bin</span><span>1,5 milyon</span></div><div class="lg-items" style="margin-top:6px"><span><i style="background:${PL().color};border-radius:50%"></i>${esc(PL().short)} desteği</span></div>`;
  else if (mode === "kaynak") h = resLegendHTML();
  else if (mode === "ticaret") h = typeof agLegendHTML === "function" ? agLegendHTML() : "";
  else if (mode === "blok") h = `<div class="lg-t">Bloklar</div><div class="lg-items">${W_BLOC_ORDER.map((k) => `<span><i style="background:${W_BLOCS[k].c}"></i>${wBlocShort(k)}</span>`).join("")}</div>`;
  else h = `<div class="lg-t">Türkiye ile ilişkiler</div><div class="ramp" style="background:linear-gradient(90deg,#d63c3c,#e6dfcf,#159a63)"></div><div class="ramp-l"><span>Gergin</span><span>Çok yakın</span></div>`;
  el.innerHTML = h;
  el.classList.toggle("lg-res", mode === "kaynak" && !opsOn()); // telefonda gösterge gizli; kaynak seçici yine de görünür
}
function buildModeList() {
  const list = document.querySelector("#mapmodes .mm-list"); if (!list) return;
  const modes = worldOn() ? WORLD_MODES : MAP_MODES;
  list.innerHTML = modes.map(([k, n]) => `<button data-mode="${k}">${n}</button>`).join("");
  $("#searchInput") && ($("#searchInput").placeholder = worldOn() ? "Ülke ya da il ara" : "İl ara");
  const zr = $("#zoomReset"), zw = $("#zoomWorld");
  if (zr) { zr.classList.toggle("on", !worldOn()); zr.setAttribute("aria-label", "Tüm Türkiye"); zr.title = zr.getAttribute("aria-label"); }
  if (zw) { zw.classList.toggle("on", worldOn()); zw.setAttribute("aria-label", "Tüm dünya"); zw.title = zw.getAttribute("aria-label"); }
}
function onWorldHover(cid, e, pid, rid = -1) {
  const tip = $("#tip"); if (!tip || (e && e.pointerType && e.pointerType !== "mouse")) return;
  if (!cid) { tip.classList.add("hidden"); return; }
  const key = pid ? "wp" + pid : rid >= 0 ? "wr" + cid + rid : "w" + cid;
  if (tip.dataset.id !== key) { tip.innerHTML = pid ? provCardHTML(pid) + `<div class="muted" style="margin-top:6px">Dokun: il dosyasını aç</div>` : rid >= 0 ? regionTipHTML(cid, rid) : countryCardHTML(cid); tip.dataset.id = key; }
  tip.classList.remove("hidden");
  placeTip(tip, e.clientX, e.clientY);
}
function regionTipHTML(cid, i) {
  const r = bolgeOf(cid, i); if (!r) return countryCardHTML(cid);
  const extra = typeof regionResHTML === "function" ? regionResHTML(cid, i, true) : "";
  return `<div class="pc-h">${flagSVG(cid, 26, "pc-fl")}<div><b>${esc(r[0])}</b><small>${esc(bolgeType(cid, i))} · ${esc(wName(cid))}</small></div></div>${extra}`;
}
function countryCardHTML(cid) {
  if (cid === W_TR) return `<div class="pc-h">${flagSVG(W_TR, 26, "pc-fl")}<div><b>Türkiye</b><small>Bir ile dokun: Türkiye siyasi haritası açılır</small></div></div>`;
  const r = wRel(cid), k = wKey(cid), b = wBlocsOf(cid), notes = [];
  if (k.v) notes.push(`${fmtInt(k.v * 1000)} kayıtlı seçmen · ${esc(PL().short)} ${fmtPct(gurbetShares(cid).p || 0)}`);
  if (b.length) notes.push(b.map((x) => wBlocShort(x)).join(" · "));
  return `<div class="pc-h">${flagSVG(cid, 26, "pc-fl")}<div><b>${esc(wName(cid))}</b><small>Türkiye ile: ${esc(wRelLabel(r))} · ${Math.round(r)}</small></div></div>${notes.length ? `<div class="pc-notes">${notes.map((n) => `<div>${n}</div>`).join("")}</div>` : ""}`;
}

/* ---------- Panel ---------- */
function wShareBars(sh, n = 5) {
  const ids = Object.keys(sh).filter((k) => party(k)).sort((a, b) => sh[b] - sh[a]).slice(0, n);
  if (!ids.includes("p") && sh.p !== undefined) ids.push("p");
  const max = Math.max(...ids.map((k) => sh[k])) || 1;
  return `<div class="bars">${ids.map((k) => `<div class="bar ${k === "p" ? "me" : ""}"><span class="n">${esc(party(k).short)}</span><span class="t"><i style="width:${(sh[k] / max * 100).toFixed(1)}%;background:${party(k).color}"></i></span><span class="p">${fmtPct(sh[k])}</span></div>`).join("")}</div>`;
}
function worldHTML() {
  ensureWorld();
  if (UI.wsel && wGeo(UI.wsel)) return countryDossierHTML(UI.wsel);
  const W = S.world, ids = Object.keys(W.rel), P = PL();
  const near = ids.slice().sort((a, b) => wRel(b) - wRel(a)).slice(0, 6), far = ids.slice().sort((a, b) => wRel(a) - wRel(b)).slice(0, 4);
  const chip = (id) => `<button class="chip w-chip" data-a="wsel" data-id="${id}">${flagSVG(id, 14) || `<i style="background:${wRelColor(wRel(id))}"></i>`}${esc(wName(id))}<em class="num">${Math.round(wRel(id))}</em></button>`;
  const gn = gurbetNat(), reps = Object.keys(W.rep);
  let h = "";
  if (typeof mktCardHTML === "function") h += sg("piyasa", "Piyasalar") + mktCardHTML() + wxCardHTML();
  h += sg("ulke", "Ülkeler");
  h += `<div class="card"><h3>${icon("hand")} Dış ilişkiler</h3><h4>En yakın</h4><div class="w-chips">${near.map(chip).join("")}</div><h4>En gergin</h4><div class="w-chips">${far.map(chip).join("")}</div><p class="muted" style="margin:8px 0 0;font-size:max(13.5px,var(--fm))">Ticaret ve ilişkilerin büyümeye etkisi: <b class="num">${ecoShiftTxt(worldEcoBonus())}</b></p></div>`;
  if (typeof agOverviewHTML === "function") h += agOverviewHTML();
  if (typeof ittOverviewHTML === "function") h += ittOverviewHTML();
  h += sg("gurbet", "Gurbetçi");
  h += `<div class="card"><h3>${icon("users")} Yurt dışı seçmeni</h3>${wShareBars(gn)}<p class="muted" style="margin:8px 0 0;font-size:max(13.5px,var(--fm))">Katılım genelde %${Math.round(W_TURNOUT * 100)} civarı: yaklaşık ${nfTR1.format(gurbetTotal() * W_TURNOUT / 1000)} milyon oy. ${reps.length ? `Temsilciliklerin: ${reps.map((id) => esc(wName(id))).join(", ")}.` : "Henüz yurt dışı temsilciliğin yok."}</p></div>`;
  h += `<div class="card"><h3>${icon("flag")} Gurbetçilerin yoğun olduğu ülkeler</h3><div class="w-list">${wDiaspora().slice(0, 8).map((id) => { const s = gurbetShares(id); return `<button class="w-row" data-a="wsel" data-id="${id}"><b>${flagSVG(id, 14)}${esc(wName(id))}${W.rep[id] ? ` ${icon("office", 13)}` : ""}</b><small class="num">${wKey(id).v >= 1000 ? nfTR1.format(wKey(id).v / 1000) + " Mn" : fmtInt(wKey(id).v) + " bin"}</small><span class="w-me" style="--c:${P.color}"><i style="width:${Math.min(100, (s.p || 0) / 0.6 * 100).toFixed(0)}%"></i></span><em class="num">${fmtPct(s.p || 0, 0)}</em></button>`; }).join("")}</div></div>`;
  h += sg("piyasa", "Piyasalar");
  const wn = S.news.filter((n) => n.kind === "dunya").slice(0, 4);
  if (wn.length) h += `<div class="card"><h3>${icon("news")} Dünya gündemi</h3><div class="ts-news">${wn.map((n) => { const nc = newsCountry(n.txt); return `<div><span class="ni">${nc ? flagSVG(nc, 12) : icon("globe", 15)}</span><span>${esc(n.txt)}</span></div>`; }).join("")}</div></div>`;
  return h;
}
function countryDossierHTML(cid) {
  const W = S.world, k = wKey(cid), r = wRel(cid), P = PL(), b = wBlocsOf(cid), g = wGeo(cid);
  const deal = typeof agOf === "function" ? agOf(cid).length : 0;
  let h = `<div class="card w-dossier"><div class="w-dh"><button class="iconbtn w-back" data-a="wsel" data-id="" aria-label="Tüm dünya">${icon("arrowL", 18)}</button>${flagSVG(cid, 30, "w-dflag")}<div><h3 style="margin:0">${esc(wName(cid))}</h3><small class="muted">${esc({ Africa: "Afrika", Asia: "Asya", Europe: "Avrupa", "North America": "Kuzey Amerika", "South America": "Güney Amerika", Oceania: "Okyanusya" }[g.c] || "")}${g.pop ? ` · ${g.pop >= 1e6 ? nfTR1.format(g.pop / 1e6) + " milyon" : fmtInt(g.pop)} nüfus` : ""}</small></div></div>
  <div class="w-rel"><div class="w-rel-t"><span>Türkiye ile ilişki</span><b style="color:${wRelColor(r)}">${esc(wRelLabel(r))} · ${Math.round(r)}</b></div><div class="w-rel-bar"><i style="left:${((r + 100) / 2).toFixed(1)}%"></i></div></div>
  ${b.length || k.tr || deal ? `<div class="w-chips">${b.map((x) => `<span class="chip">${x === "ab" && flagData("EU") ? flagSVG("EU", 13) : `<i style="background:${W_BLOCS[x].c}"></i>`}${wBlocShort(x)}</span>`).join("")}${k.tr ? `<span class="chip">${icon("coin", 13)} Ticaret ${["", "orta", "önemli", "çok önemli"][k.tr]}</span>` : ""}${deal ? `<span class="chip on">${icon("handshake", 13)} ${deal} anlaşma</span>` : ""}</div>` : ""}${typeof ittDossierHTML === "function" ? ittDossierHTML(cid) : ""}</div>`;
  if (typeof wxCountryCardHTML === "function") h += wxCountryCardHTML(cid);
  if (typeof agCardHTML === "function") h += agCardHTML(cid);
  h += resCardHTML(cid);
  h += regionCardsHTML(cid);
  if (k.v) {
    const s = gurbetShares(cid);
    h += `<div class="card"><h3>${icon("users")} Gurbetçi seçmen</h3><p style="margin:0 0 8px;font-size:max(14.5px,var(--fm))"><b class="num">${fmtInt(k.v * 1000)}</b> kayıtlı seçmen${W.rep[cid] ? ` · ${icon("office", 14)} temsilciliğin var` : ""}</p>${wShareBars(s)}</div>`;
  }
  const acts = W_ACTS.filter((a) => a.ok(cid) || (a.id === "temsil" && k.v && W.rep[cid]));
  if (acts.length) {
    h += `<div class="card"><h3>${icon("bolt")} Eylemler</h3><div class="w-acts">${acts.map((a) => {
      const can = a.ok(cid), cd = wCd(a, cid), c = can ? a.cost(cid) : 0, off = !can || cd || !canPay(c, a.ap);
      const why = a.id === "temsil" && W.rep[cid] ? "Açık" : cd ? `${cd} ay bekle` : "";
      return `<button class="w-act ${off ? "off" : ""}" data-a="wact" data-k="${a.id}" data-id="${cid}"><span class="wa-ic">${icon(a.ic, 20)}</span><span class="wa-t"><b>${a.n}</b><small>${a.d}</small></span><span class="wa-c">${why ? `<em>${why}</em>` : `${c ? `<i>${icon("coin", 13)}${fmtMoney(c)}</i>` : ""}<i>${icon("bolt", 13)}${a.ap}</i>`}</span></button>`;
    }).join("")}</div></div>`;
  } else if (S.president !== "p") h += `<div class="card"><p class="muted" style="margin:0">Bu ülkeyle şu an yapabileceğin bir eylem yok. Cumhurbaşkanı olursan resmî ziyaret ve anlaşma yapabilirsin.</p></div>`;
  return h;
}
/* seçili bölge ve ülkenin idari yapısı */
function regionCardsHTML(cid) {
  const ix = bolgeIdx(cid); if (!ix) return "";
  const d = BOLGE[cid];
  if (!d) { if (!bolgeWait[cid]) bolgeLoad(cid, () => { if (UI.wsel === cid && UI.tab === "dunya") renderPanel(); }); return `<div class="card w-adm"><h3>${icon("pin")} İdari yapı</h3><p class="muted" style="margin:0">${esc(bolgeSummary(cid))} · yükleniyor…</p></div>`; }
  let h = "";
  const ri = UI.wreg != null && d.r[UI.wreg] ? UI.wreg : -1;
  if (ri >= 0) {
    const r = d.r[ri], tot = d.r.reduce((t, x) => t + x[5], 0), rank = d.r.filter((x) => x[5] > r[5]).length + 1;
    h += `<div class="card w-reg"><div class="w-reg-h"><span class="w-reg-ic">${icon("pin", 20)}</span><div><small class="muted">${esc(bolgeType(cid, ri))} · ${esc(wName(cid))}</small><h3 style="margin:0">${esc(r[0])}</h3></div><button class="iconbtn" data-a="wreg" data-id="${cid}" data-i="-1" aria-label="Bölge seçimini kaldır">${icon("close", 16)}</button></div>
      <div class="w-reg-st"><div><b class="num">${fmtInt(r[5])}</b><small>km²</small></div><div><b class="num">%${nfTR1.format(r[5] / (tot || 1) * 100)}</b><small>ülke yüzölçümü</small></div><div><b class="num">${rank}.</b><small>büyüklükte</small></div></div>
      ${typeof regionResHTML === "function" ? regionResHTML(cid, ri) : ""}</div>`;
  }
  const top = d.r.map((r, i) => i).slice(0, sheetMode() || bookMode() ? 7 : 10);
  h += `<div class="card w-adm"><h3>${icon("pin")} İdari yapı <small class="muted">${esc(bolgeSummary(cid))}</small></h3><div class="w-chips">${top.map((i) => `<button class="chip${i === ri ? " on" : ""}" data-a="wreg" data-id="${cid}" data-i="${i}">${esc(d.r[i][0])}</button>`).join("")}${d.r.length > top.length ? `<span class="chip ghost">+${d.r.length - top.length}</span>` : ""}</div><p class="muted" style="margin:6px 0 0;font-size:max(13px,var(--fm))">Haritada yaklaşınca sınırlar görünür; bir bölgeye dokunarak seç.</p></div>`;
  return h;
}
/* seçim gecesi: yurt dışı sandıklarının sonucu */
function gurbetResultCard(sh) {
  const n = S.world && S.world.gv ? S.world.gv.n : 0;
  return `<div class="card"><h3>${icon("globe")} Yurt dışı ve gümrük oyları</h3>${wShareBars(sh, 5)}<p class="muted" style="margin:8px 0 0;font-size:max(13.5px,var(--fm))">${n ? `Yaklaşık ${nfTR1.format(n / 1e6)} milyon oy ` : ""}ulusal toplama eklendi; sandalye hesabında illere geçerli oy payları oranında dağıtıldı.</p></div>`;
}
function worldClick(a, b) {
  if (typeof ecoClick === "function" && ecoClick(a, b)) return true;
  if (typeof agClick === "function" && agClick(a, b)) return true;
  if (typeof fiscClick === "function" && fiscClick(a, b)) return true;
  if (a === "wreg") {
    const cid = b.dataset.id, i = +b.dataset.i;
    UI.wreg = i >= 0 ? i : null;
    if (UI.wmap) { UI.wmap.selectRegion(cid, i); if (i >= 0) UI.wmap.focusRegion(cid, i); }
    SFX.click(); renderPanel(); return true;
  }
  if (a === "wsel") { const id = b.dataset.id || null; UI.wsel = id; UI.wreg = null; if (UI.wmap) { UI.wmap.select(id); if (id) UI.wmap.focus(id); else UI.wmap.reset(); } SFX.click(); renderPanel(); return true; }
  if (a === "wact") {
    const r = worldAct(b.dataset.k, b.dataset.id);
    if (r.ok) { toast(r.msg, "ok"); SFX.good && SFX.good(); if (r.fx === "fly" && UI.wmap) UI.wmap.fly(b.dataset.id, PL().color); tutEvent && tutEvent("wact"); }
    else { toast(r.msg, "bad"); SFX.bad(); }
    checkAchievements().forEach((x) => toast(`Başarım: ${x.name}`, "ok"));
    renderAll(); saveGame();
    return true;
  }
  return false;
}

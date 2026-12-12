/* SANDIK — Dünya: dünya haritası, dış ilişkiler ve yurt dışı seçmenleri.
   Ülke biçimleri js/dunya-geo.js'ten gelir (Natural Earth 1:110m, kamu malı; tools/build_world.py üretir).
   İlişki değerleri oyun için yaklaşık başlangıçlardır, ölçüm değildir. */

const WORLD_MODES = [["iliski", "İlişkiler"], ["gurbet", "Gurbetçi seçmen"], ["blok", "Bloklar"]];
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
function worldEcoBonus() {
  if (!S.world) return 0;
  let b = 0;
  for (const id in S.world.deals) if (S.turn - S.world.deals[id] < 24) b += 0.012 * (wKey(id).tr || 1);
  const tr = Object.keys(W_KEY).filter((id) => W_KEY[id].tr >= 2);
  const avg = tr.reduce((t, id) => t + wRel(id), 0) / tr.length;
  return clamp(b, 0, 0.12) + (avg - 30) * 0.0006;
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
  { id: "anlasma", n: "Ticaret anlaşması", ic: "hand", ap: 3, d: "İlişki iyiyse (30+) iki yıllık ticaret anlaşması imzala: büyümeye katkı yapar.", ok: (id) => S.president === "p" && (wKey(id).tr || 0) >= 1 && wRel(id) >= 30, cost: () => 0, cd: 24 },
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
  if (aid === "anlasma") {
    W.deals[id] = S.turn;
    W.rel[id] = clamp(wRel(id) + 5, -100, 100);
    S.eco.boost += 0.01;
    addNews(`Türkiye ile ${nm} arasında ticaret anlaşması imzalandı.`, "dunya");
    return { ok: true, msg: "Anlaşma iki yıl boyunca büyümeye katkı yapacak.", fx: "fly" };
  }
  if (aid === "sert") {
    W.rel[id] = clamp(wRel(id) - 15, -100, 100);
    gainBrand(wRel(id) < 0 ? 0.008 : 0.003);
    addNews(`Ankara'dan ${ek(nm, "a")} sert diplomatik tepki.`, "dunya");
    return { ok: true, msg: `${nm} ile ilişki gerildi; içeride kararlı bir görüntü verdin.` };
  }
  return { ok: false, msg: "" };
}

/* ---------- Aylık dünya ---------- */
const WORLD_EVENTS = [
  { t: "Küresel petrol fiyatları yükseldi; enerji faturası ağırlaşıyor.", f: () => { S.eco.inf += 1.2; } },
  { t: "Avrupa'da durgunluk: ihracat siparişleri azaldı.", f: () => { S.eco.g -= 0.25; } },
  { t: "Körfez ülkelerinden Türkiye'ye yatırım ilgisi arttı.", f: () => { S.eco.g += 0.2; for (const id of W_BLOCS.korfez.set) if (S.world.rel[id] !== undefined) S.world.rel[id] += 2; } },
  { t: "Turizm sezonu rekorla kapandı.", f: () => { S.eco.g += 0.15; S.eco.boost += 0.005; } },
  { t: "Küresel faiz artışı: gelişen piyasalardan para çıkışı var.", f: () => { S.eco.inf += 0.8; S.eco.g -= 0.15; } },
  { t: "Bölgede çatışma: göç ve güvenlik tartışması yeniden gündemde.", f: () => { S.eco.boost -= 0.004; } },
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
  for (const id in W.deals) if (S.turn - W.deals[id] === 24) addNews(`${wName(id)} ile ticaret anlaşmasının süresi doldu.`, "dunya");
}

/* ---------- Harita ---------- */
/* Etiket genişliği: 1px yazı boyunda, büyük harf ve harf aralığı dahil (yazı tipi yüklenince ölçüler yenilenir) */
const W_LBLW = new Map();
let wLblCtx = null;
function lblWidth(name) {
  let w = W_LBLW.get(name);
  if (w != null) return w;
  if (!wLblCtx) {
    wLblCtx = document.createElement("canvas").getContext("2d");
    const fam = getComputedStyle(document.documentElement).getPropertyValue("--disp").trim() || "sans-serif";
    wLblCtx.font = `600 100px ${fam}`;
  }
  const t = name.toLocaleUpperCase("tr");
  w = wLblCtx ? (wLblCtx.measureText(t).width + t.length * 4) / 100 : t.length * 0.55;
  W_LBLW.set(name, w);
  return w;
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { W_LBLW.clear(); wLblCtx = null; });
function createWorldMap(host) {
  const G = WORLD_GEO, W = G.w, H = G.h, NS = "http://www.w3.org/2000/svg", id = uid("wm");
  host.classList.add("map-host", "wmap-host");
  const vb = `viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" xmlns="${NS}"`;
  host.innerHTML = `<svg class="map-svg wmap-svg" ${vb} role="img" aria-label="Dünya haritası">
    <defs><radialGradient id="${id}sea" cx="55%" cy="40%" r="75%"><stop offset="0" stop-color="#21414f"/><stop offset="1" stop-color="#172c38"/></radialGradient></defs>
    <rect x="-3000" y="-3000" width="${W + 6000}" height="${H + 6000}" class="w-void"/>
    <g class="vp">
      <path class="w-ocean" d="${G.edge}" fill="url(#${id}sea)"/>
      <path class="w-grat" d="${G.grat}"/>
      <g class="w-cs">${G.countries.map((c) => `<path class="wc${c.id === W_TR ? " tr" : ""}" data-id="${c.id}" d="${c.d}"/>`).join("")}</g>
      <path class="w-edge" d="${G.edge}"/>
      <path class="sel" d=""/>
      <g class="w-arc"></g>
      <g class="w-mk"></g>
      <g class="lbl"></g>
    </g>
  </svg>`;
  const svg = host.querySelector("svg"), vp = svg.querySelector(".vp"), selEl = svg.querySelector(".sel"), lblG = svg.querySelector(".lbl"), mkG = svg.querySelector(".w-mk"), arcG = svg.querySelector(".w-arc");
  const pathById = {}, geo = {};
  svg.querySelectorAll(".wc").forEach((el) => (pathById[el.dataset.id] = el));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => drawLabels());
  G.countries.forEach((c) => (geo[c.id] = c));
  let view = { k: 1, x: 0, y: 0 }, selected = null, marks = [];
  const listeners = { select: [], hover: [] };
  const KMAX = 9;
  function apply() {
    vp.setAttribute("transform", `translate(${view.x.toFixed(2)} ${view.y.toFixed(2)}) scale(${view.k.toFixed(4)})`);
    selEl.setAttribute("stroke-width", (1.8 / view.k).toFixed(2));
    drawLabels(); drawMarks();
  }
  function clampView() {
    const k = view.k;
    view.x = clamp(view.x, W - W * k - W * 0.1 * k, W * 0.1);
    view.y = clamp(view.y, H - H * k - H * 0.12 * k, H * 0.12);
  }
  function toSvg(cx, cy) { const m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 }; const p = svg.createSVGPoint(); p.x = cx; p.y = cy; const r = p.matrixTransform(m.inverse()); return { x: r.x, y: r.y }; }
  function zoomAt(px, py, f) { const nk = clamp(view.k * f, 1, KMAX), r = nk / view.k; view.x = px - (px - view.x) * r; view.y = py - (py - view.y) * r; view.k = nk; clampView(); apply(); }
  let anim = 0;
  function animateTo(t, ms = 500) {
    cancelAnimationFrame(anim);
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { view = t; clampView(); apply(); return; }
    const from = { ...view }, t0 = performance.now();
    const step = (now) => { const u = clamp((now - t0) / ms, 0, 1), e = 1 - Math.pow(1 - u, 3); view = { k: lerp(from.k, t.k, e), x: lerp(from.x, t.x, e), y: lerp(from.y, t.y, e) }; apply(); if (u < 1) anim = requestAnimationFrame(step); else { clampView(); apply(); } };
    anim = requestAnimationFrame(step);
  }
  function focus(cid, k) {
    const c = geo[cid]; if (!c) return;
    const bb = pathById[cid].getBBox(), nk = clamp(k || Math.min(W / (bb.width * 3.2), H / (bb.height * 3.2)), Math.max(view.k, 1.6), 6);
    animateTo({ k: nk, x: W / 2 - c.x * nk, y: H / 2 - c.y * nk });
  }
  function reset() { animateTo({ k: 1, x: 0, y: 0 }); }
  function center(x, y, k) { animateTo({ k, x: W / 2 - x * k, y: H / 2 - y * k }); }
  /* adlar ekranda okunur boyda kalır; küçük ekranda yalnızca büyük ülkelerin adı yazılır */
  function drawLabels() {
    const m = svg.getScreenCTM(), a = m && m.a > 0 ? m.a : 1, k = view.k, sk = k * a;
    const fs = Math.max(7.2 / Math.pow(k, 0.78), 8.5 / sk);
    const maxR = sk >= 5 ? 9 : sk >= 3.4 ? 6 : sk >= 2.2 ? 5 : sk >= 1.45 ? 4 : sk >= 0.9 ? 3 : sk >= 0.6 ? 2 : 1;
    // Önce Türkiye ve seçili ülke, sonra büyük ve kalabalık ülkeler yerleşir; çakışan ad yazılmaz
    const placed = [];
    let s = "";
    for (const c of labelOrder()) {
      const isSel = selected === c.id, big = c.r <= 2;
      if (!(c.r <= maxR || isSel || c.id === W_TR)) continue;
      const f = (big ? 1.12 : 1) * (isSel ? 1.15 : 1) * fs;
      const hw = (lblWidth(c.n) * f) / 2 + f * 0.12, hh = f * 0.46;
      const box = [c.x - hw, c.y - hh, c.x + hw, c.y + hh];
      if (!isSel && c.id !== W_TR && placed.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
      placed.push(box);
      s += `<text x="${c.x}" y="${(c.y + f * 0.35).toFixed(1)}" font-size="${f.toFixed(2)}" stroke-width="${(f * 0.3).toFixed(2)}"${isSel ? ' class="on"' : c.id === W_TR ? ' class="tr"' : ""}>${esc(c.n)}</text>`;
    }
    lblG.innerHTML = s;
  }
  function labelOrder() {
    const pri = (c) => (c.id === W_TR ? -3 : c.id === selected ? -2 : c.id === "CYN" ? -1 : c.r);
    return G.countries.slice().sort((a, b) => pri(a) - pri(b) || (b.pop || 0) - (a.pop || 0));
  }
  function drawMarks() {
    const sc = (1 / Math.pow(view.k, 0.6)).toFixed(3);
    mkG.innerHTML = marks.map((m) => { const c = geo[m.id]; if (!c) return ""; return `<g class="wm wm-${m.kind}" transform="translate(${c.x} ${c.y}) scale(${sc})">${m.kind === "gurbet" ? `<circle r="${m.r.toFixed(1)}" fill="${m.color}" fill-opacity=".72" stroke="#fff" stroke-width="1"/>` : m.kind === "rep" ? `<g transform="translate(0 -9)"><path d="M0 7l-4-5.5a5 5 0 1 1 8 0z" fill="${m.color}" stroke="#fff" stroke-width="1"/><circle cy="-1" r="1.6" fill="#fff"/></g>` : `<circle r="3" fill="${m.color}" stroke="#fff" stroke-width="1"/>`}</g>`; }).join("");
  }
  function setFills(map) { for (const k in pathById) pathById[k].style.fill = map[k] || ""; }
  function select(cid) { selected = cid; selEl.setAttribute("d", cid && geo[cid] ? geo[cid].d : ""); host.classList.toggle("has-sel", !!cid); drawLabels(); }
  function setMarkers(list) { marks = list || []; drawMarks(); }
  /* Ankara'dan hedefe uçuş: yay çizilir, üstünde küçük bir uçak gider */
  function fly(cid, color = "#ffd23f") {
    const a = geo[W_TR], b = geo[cid]; if (!a || !b) return;
    const ax = a.x + 6, ay = a.y, bx = b.x, by = b.y, mx = (ax + bx) / 2, my = Math.min(ay, by) - Math.max(18, Math.hypot(bx - ax, by - ay) * 0.28);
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
  const pts = new Map();
  let down = null, moved = false, pinch0 = null;
  svg.addEventListener("pointerdown", (e) => {
    svg.setPointerCapture && e.pointerType !== "mouse" && svg.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) { down = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }; moved = false; }
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), k: view.k, mid: toSvg((a.x + b.x) / 2, (a.y + b.y) / 2), vx: view.x, vy: view.y }; }
  });
  svg.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId)) { const t = e.target.closest && e.target.closest(".wc"); listeners.hover.forEach((f) => f(t ? t.dataset.id : null, e)); return; }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && pinch0) {
      const [a, b] = [...pts.values()], nk = clamp(pinch0.k * (Math.hypot(a.x - b.x, a.y - b.y) / pinch0.d), 1, KMAX), f = nk / pinch0.k;
      view.k = nk; view.x = pinch0.mid.x - (pinch0.mid.x - pinch0.vx) * f; view.y = pinch0.mid.y - (pinch0.mid.y - pinch0.vy) * f; clampView(); apply(); moved = true; return;
    }
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!moved && Math.hypot(dx, dy) < 6) return;
    moved = true;
    const m = svg.getScreenCTM(), s = m ? 1 / m.a : 1;
    view.x = down.vx + dx * s; view.y = down.vy + dy * s; clampView(); apply();
    host.classList.add("dragging");
  });
  const end = (e) => {
    const was = down && pts.size === 1;
    pts.delete(e.pointerId); if (pts.size < 2) pinch0 = null;
    host.classList.remove("dragging");
    if (was && !moved && e.type === "pointerup") {
      const el = document.elementFromPoint(e.clientX, e.clientY), t = el && el.closest && el.closest(".wc");
      listeners.select.forEach((f) => f(t ? t.dataset.id : null));
    }
    if (pts.size === 0) down = null;
  };
  svg.addEventListener("pointerup", end);
  svg.addEventListener("pointercancel", end);
  svg.addEventListener("pointerleave", (e) => { if (!pts.has(e.pointerId)) listeners.hover.forEach((f) => f(null, e)); });
  svg.addEventListener("wheel", (e) => { e.preventDefault(); const p = toSvg(e.clientX, e.clientY); zoomAt(p.x, p.y, Math.exp(-e.deltaY * 0.0016)); }, { passive: false });
  apply();
  return { svg, host, setFills, select, focus, reset, center, setMarkers, fly, zoom(f) { zoomAt(W / 2, H / 2, f); }, on(ev, f) { listeners[ev].push(f); }, get view() { return view; }, path: (cid) => pathById[cid] };
}

/* ---------- Arayüz bağlantıları ---------- */
const worldOn = () => UI.tab === "dunya";
function syncWorldView() {
  const scr = $("#scr-game"); if (!scr) return;
  const on = worldOn(), was = scr.dataset.world === "on";
  if (on && !UI.wmap && typeof WORLD_GEO !== "undefined") {
    const host = $("#wmap");
    UI.wmap = createWorldMap(host);
    UI.wmap.on("select", (cid) => { if (cid === W_TR) cid = null; selectCountry(cid); });
    UI.wmap.on("hover", onWorldHover);
    UI.wmapNew = true;
  }
  if (on === was) return;
  scr.dataset.world = on ? "on" : "";
  $("#wmap").hidden = !on;
  buildModeList();
  if (on) {
    ensureWorld(); renderWorld();
    /* dar ekranda dünya küçük kalır: ilk açılışta gurbetçilerin yoğun olduğu Avrupa ve Türkiye'ye yakınlaşılır */
    if (UI.wmapNew) { UI.wmapNew = false; const hw = $("#wmap").clientWidth; if (hw && hw < 640) requestAnimationFrame(() => UI.wmap.center(528, 110, hw < 460 ? 2.6 : 1.8)); }
  } else { const tip = $("#tip"); if (tip) tip.classList.add("hidden"); renderMap(); }
}
function selectCountry(cid) {
  UI.wsel = cid || null;
  if (UI.wmap) { UI.wmap.select(UI.wsel); if (UI.wsel) UI.wmap.focus(UI.wsel); }
  if (cid) { SFX.click(); if (sheetMode() && UI.sheet === "full") setSheet("half"); else openSheet(); }
  renderPanel();
}
function worldFill(cid) {
  if (cid === W_TR) return "#c8102e";
  const mode = UI.wmode || "iliski";
  if (mode === "gurbet") { const v = wKey(cid).v; return v ? mix("#efe2bf", "#c2410c", clamp(Math.log10(v / 8) / Math.log10(1501 / 8), 0.08, 1)) : "#cfc8b8"; }
  if (mode === "blok") { const b = wBlocsOf(cid)[0]; return b ? mix(W_BLOCS[b].c, "#ffffff", 0.08) : "#cfc8b8"; }
  return wRelColor(wRel(cid));
}
function renderWorld() {
  if (!UI.wmap) return;
  const fills = {};
  for (const c of WORLD_GEO.countries) fills[c.id] = worldFill(c.id);
  UI.wmap.setFills(fills);
  UI.wmap.select(UI.wsel || null);
  const P = PL(), mk = [];
  const mode = UI.wmode || "iliski";
  if (mode === "gurbet") for (const id of wDiaspora()) { const sh = gurbetShares(id).p || 0; mk.push({ id, kind: "gurbet", r: 2.2 + Math.sqrt(sh) * 9, color: P.color }); }
  for (const id in (S.world && S.world.rep) || {}) mk.push({ id, kind: "rep", color: P.color });
  UI.wmap.setMarkers(mk);
  document.querySelectorAll("#mapmodes [data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
  const cur = document.querySelector("#mapmodes .mm-cur span"); if (cur) cur.textContent = WORLD_MODES.find((m) => m[0] === mode)[1];
  renderWorldLegend();
}
function renderWorldLegend() {
  const el = $("#legend"), mode = UI.wmode || "iliski";
  let h;
  if (mode === "gurbet") h = `<div class="lg-t">Yurt dışı kayıtlı seçmen · ${nfTR1.format(gurbetTotal() / 1000)} milyon</div><div class="ramp" style="background:linear-gradient(90deg,#efe2bf,#c2410c)"></div><div class="ramp-l"><span>10 bin</span><span>1,5 milyon</span></div><div class="lg-items" style="margin-top:6px"><span><i style="background:${PL().color};border-radius:50%"></i>${esc(PL().short)} desteği</span></div>`;
  else if (mode === "blok") h = `<div class="lg-t">Bloklar</div><div class="lg-items">${W_BLOC_ORDER.map((k) => `<span><i style="background:${W_BLOCS[k].c}"></i>${wBlocShort(k)}</span>`).join("")}</div>`;
  else h = `<div class="lg-t">Türkiye ile ilişkiler</div><div class="ramp" style="background:linear-gradient(90deg,#d63c3c,#e6dfcf,#159a63)"></div><div class="ramp-l"><span>Gergin</span><span>Çok yakın</span></div>`;
  el.innerHTML = h;
}
function buildModeList() {
  const list = document.querySelector("#mapmodes .mm-list"); if (!list) return;
  const modes = worldOn() ? WORLD_MODES : MAP_MODES;
  list.innerHTML = modes.map(([k, n]) => `<button data-mode="${k}">${n}</button>`).join("");
  $("#searchInput") && ($("#searchInput").placeholder = worldOn() ? "Ülke ara" : "İl ara");
}
function onWorldHover(cid, e) {
  const tip = $("#tip"); if (!tip || (e && e.pointerType && e.pointerType !== "mouse")) return;
  if (!cid) { tip.classList.add("hidden"); return; }
  if (tip.dataset.id !== "w" + cid) { tip.innerHTML = countryCardHTML(cid); tip.dataset.id = "w" + cid; }
  tip.classList.remove("hidden");
  placeTip(tip, e.clientX, e.clientY);
}
function countryCardHTML(cid) {
  if (cid === W_TR) return `<div class="pc-h"><div><b>Türkiye</b><small>İl haritası için İl sekmesine geç</small></div></div>`;
  const r = wRel(cid), k = wKey(cid), b = wBlocsOf(cid), notes = [];
  if (k.v) notes.push(`${fmtInt(k.v * 1000)} kayıtlı seçmen · ${esc(PL().short)} ${fmtPct(gurbetShares(cid).p || 0)}`);
  if (b.length) notes.push(b.map((x) => wBlocShort(x)).join(" · "));
  return `<div class="pc-h"><div><b>${esc(wName(cid))}</b><small>Türkiye ile: ${esc(wRelLabel(r))} · ${Math.round(r)}</small></div></div>${notes.length ? `<div class="pc-notes">${notes.map((n) => `<div>${n}</div>`).join("")}</div>` : ""}`;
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
  const chip = (id) => `<button class="chip w-chip" data-a="wsel" data-id="${id}"><i style="background:${wRelColor(wRel(id))}"></i>${esc(wName(id))}<em class="num">${Math.round(wRel(id))}</em></button>`;
  const gn = gurbetNat(), reps = Object.keys(W.rep);
  let h = `<div class="card w-head"><h3>${icon("globe")} Dünya</h3><p class="muted" style="margin:0">Haritada bir ülkeye dokun. Yurt dışındaki ${nfTR1.format(gurbetTotal() / 1000)} milyon kayıtlı seçmen genel seçimde oy kullanır; ${S.president === "p" ? "cumhurbaşkanı olarak dış ilişkileri sen yürütüyorsun." : "dış ilişkileri hükümet yürütür, sen gurbetçi seçmene ulaşabilirsin."}</p></div>`;
  h += `<div class="card"><h3>${icon("users")} Yurt dışı seçmeni</h3>${wShareBars(gn)}<p class="muted" style="margin:8px 0 0;font-size:13.5px">Katılım genelde %${Math.round(W_TURNOUT * 100)} civarı: yaklaşık ${nfTR1.format(gurbetTotal() * W_TURNOUT / 1000)} milyon oy. ${reps.length ? `Temsilciliklerin: ${reps.map((id) => esc(wName(id))).join(", ")}.` : "Henüz yurt dışı temsilciliğin yok."}</p></div>`;
  h += `<div class="card"><h3>${icon("flag")} Gurbetçilerin yoğun olduğu ülkeler</h3><div class="w-list">${wDiaspora().slice(0, 8).map((id) => { const s = gurbetShares(id); return `<button class="w-row" data-a="wsel" data-id="${id}"><b>${esc(wName(id))}${W.rep[id] ? ` ${icon("office", 13)}` : ""}</b><small class="num">${wKey(id).v >= 1000 ? nfTR1.format(wKey(id).v / 1000) + " Mn" : fmtInt(wKey(id).v) + " bin"}</small><span class="w-me" style="--c:${P.color}"><i style="width:${Math.min(100, (s.p || 0) / 0.6 * 100).toFixed(0)}%"></i></span><em class="num">${fmtPct(s.p || 0, 0)}</em></button>`; }).join("")}</div></div>`;
  h += `<div class="card"><h3>${icon("hand")} Dış ilişkiler</h3><h4>En yakın</h4><div class="w-chips">${near.map(chip).join("")}</div><h4>En gergin</h4><div class="w-chips">${far.map(chip).join("")}</div>${S.president === "p" ? `<p class="muted" style="margin:8px 0 0;font-size:13.5px">Ticaret anlaşmaları ve iyi ilişkiler büyümeye katkı yapar (şu an ${worldEcoBonus() >= 0 ? "+" : "−"}${nfTR1.format(Math.abs(worldEcoBonus()))} puan/ay eğilim).</p>` : ""}</div>`;
  const wn = S.news.filter((n) => n.kind === "dunya").slice(0, 4);
  if (wn.length) h += `<div class="card"><h3>${icon("news")} Dünya gündemi</h3><div class="ts-news">${wn.map((n) => `<div><span class="ni">${icon("globe", 15)}</span><span>${esc(n.txt)}</span></div>`).join("")}</div></div>`;
  return h;
}
function countryDossierHTML(cid) {
  const W = S.world, k = wKey(cid), r = wRel(cid), P = PL(), b = wBlocsOf(cid), g = wGeo(cid);
  const deal = W.deals[cid] !== undefined && S.turn - W.deals[cid] < 24 ? 24 - (S.turn - W.deals[cid]) : 0;
  let h = `<div class="card w-dossier"><div class="w-dh"><button class="iconbtn w-back" data-a="wsel" data-id="" aria-label="Tüm dünya">${icon("arrowL", 18)}</button><div><h3 style="margin:0">${esc(wName(cid))}</h3><small class="muted">${esc({ Africa: "Afrika", Asia: "Asya", Europe: "Avrupa", "North America": "Kuzey Amerika", "South America": "Güney Amerika", Oceania: "Okyanusya" }[g.c] || "")}${g.pop ? ` · ${g.pop >= 1e6 ? nfTR1.format(g.pop / 1e6) + " milyon" : fmtInt(g.pop)} nüfus` : ""}</small></div></div>
  <div class="w-rel"><div class="w-rel-t"><span>Türkiye ile ilişki</span><b style="color:${wRelColor(r)}">${esc(wRelLabel(r))} · ${Math.round(r)}</b></div><div class="w-rel-bar"><i style="left:${((r + 100) / 2).toFixed(1)}%"></i></div></div>
  ${b.length || k.tr ? `<div class="w-chips">${b.map((x) => `<span class="chip"><i style="background:${W_BLOCS[x].c}"></i>${wBlocShort(x)}</span>`).join("")}${k.tr ? `<span class="chip">${icon("coin", 13)} Ticaret ${["", "orta", "önemli", "çok önemli"][k.tr]}</span>` : ""}${deal ? `<span class="chip on">${icon("hand", 13)} Anlaşma: ${deal} ay</span>` : ""}</div>` : ""}</div>`;
  if (k.v) {
    const s = gurbetShares(cid);
    h += `<div class="card"><h3>${icon("users")} Gurbetçi seçmen</h3><p style="margin:0 0 8px;font-size:14.5px"><b class="num">${fmtInt(k.v * 1000)}</b> kayıtlı seçmen${W.rep[cid] ? ` · ${icon("office", 14)} temsilciliğin var` : ""}</p>${wShareBars(s)}</div>`;
  }
  const acts = W_ACTS.filter((a) => a.ok(cid) || (a.id === "temsil" && k.v && W.rep[cid]) || (a.id === "anlasma" && S.president === "p" && (k.tr || 0) >= 1));
  if (acts.length) {
    h += `<div class="card"><h3>${icon("bolt")} Eylemler</h3><div class="w-acts">${acts.map((a) => {
      const can = a.ok(cid), cd = wCd(a, cid), c = can ? a.cost(cid) : 0, off = !can || cd || !canPay(c, a.ap);
      const why = a.id === "temsil" && W.rep[cid] ? "Açık" : a.id === "anlasma" && !can ? "İlişki 30+ olmalı" : cd ? `${cd} ay bekle` : "";
      return `<button class="w-act ${off ? "off" : ""}" data-a="wact" data-k="${a.id}" data-id="${cid}"><span class="wa-ic">${icon(a.ic, 20)}</span><span class="wa-t"><b>${a.n}</b><small>${a.d}</small></span><span class="wa-c">${why ? `<em>${why}</em>` : `${c ? `<i>${icon("coin", 13)}${fmtMoney(c)}</i>` : ""}<i>${icon("bolt", 13)}${a.ap}</i>`}</span></button>`;
    }).join("")}</div></div>`;
  } else h += `<div class="card"><p class="muted" style="margin:0">Bu ülkeyle şu an yapabileceğin bir eylem yok. Cumhurbaşkanı olursan resmî ziyaret ve anlaşma yapabilirsin.</p></div>`;
  return h;
}
/* seçim gecesi: yurt dışı sandıklarının sonucu */
function gurbetResultCard(sh) {
  const n = S.world && S.world.gv ? S.world.gv.n : 0;
  return `<div class="card"><h3>${icon("globe")} Yurt dışı ve gümrük oyları</h3>${wShareBars(sh, 5)}<p class="muted" style="margin:8px 0 0;font-size:13.5px">${n ? `Yaklaşık ${nfTR1.format(n / 1e6)} milyon oy ` : ""}ulusal toplama eklendi; sandalye hesabında illere geçerli oy payları oranında dağıtıldı.</p></div>`;
}
function worldClick(a, b) {
  if (a === "wsel") { const id = b.dataset.id || null; UI.wsel = id; if (UI.wmap) { UI.wmap.select(id); if (id) UI.wmap.focus(id); else UI.wmap.reset(); } SFX.click(); renderPanel(); return true; }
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

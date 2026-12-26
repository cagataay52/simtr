/* SANDIK — Diplomasi: ülkelerle anlaşmalar ve müzakere masası.
   Anlaşma türleri: serbest ticaret, enerji ve tahıl tedariki, swap, yatırım, savunma sanayii, vize serbestisi, maden ortaklığı.
   Her teklifte süre ve taviz seçilir; karşı tarafın kabul ihtimali ilişkiye, çıkarına ve tavize bağlıdır.
   Bazı anlaşmalar üçüncü ülkelerde tepki doğurur. Anlaşmalar devletindir: hükümet değişse de yürürlükte kalır.
   Başlangıçta yürürlükte olan anlaşmalar yaklaşıktır ve ekonominin bugünkü durumuna zaten dahildir. */

const AG_TYPES = {
  sta: { n: "Serbest ticaret anlaşması", s: "Ticaret", ic: "ship", c: "#2f7fb8", ap: 3, durs: [36, 60, 120], minRel: 25, d: "Gümrük vergileri karşılıklı kaldırılır: ihracat ve büyüme artar.",
    tav: [["Yalnız sanayi ürünleri", "Karşı tarafın ilgisi düşük", 0], ["Sanayi ve tarımın bir kısmı", "Esnaf ve çiftçiler biraz rahatsız", 0.12], ["Tarım dahil tam açılım", "Esnaf ve çiftçiler tepkili", 0.25]] },
  tedarik: { n: "Enerji ve tahıl tedariki", s: "Tedarik", ic: "oilrig", c: "#4a4038", ap: 2, durs: [24, 60, 120], minRel: 5, d: "İthalatın bir kısmı uzun vadeli kontratla alınır: fiyat şoklarına karşı kalkan.",
    tav: [["%12 indirim iste", "Pazarlık sert", 0], ["%7 indirim", "Makul", 0.12], ["%3 indirim, alım garantisi", "Karşı taraf memnun", 0.25]] },
  swap: { n: "Swap anlaşması", s: "Swap", ic: "bank", c: "#7d5ba6", ap: 2, durs: [36], minRel: 30, d: "Merkez bankaları karşılıklı para takası yapar: rezervler güçlenir, risk primi düşer.",
    tav: [["Standart koşullar", "", 0], ["Ticarette yerel paraların kullanımı", "İlişki +", 0.12], ["Yerel para ve yatırım kolaylığı", "İlişki ++", 0.22]] },
  yatirim: { n: "Yatırım anlaşması", s: "Yatırım", ic: "crane", c: "#c47a3a", ap: 2, durs: [60], minRel: 30, d: "Karşılıklı yatırımlar korunur; ortak yatırım fonu kurulur.",
    tav: [["Standart koruma", "", 0], ["Vergi teşvikleri", "Devlet bütçesinden teşvik", 0.12], ["Teşvik ve kamu arazisi tahsisi", "Daha büyük teşvik", 0.24]] },
  savunma: { n: "Savunma sanayii işbirliği", s: "Savunma", ic: "shield", c: "#5f6d45", ap: 2, durs: [60, 120], minRel: 40, d: "Ortak üretim ve ihracat: savunma sanayii büyür, ilişki derinleşir.",
    tav: [["Ortak üretim", "", 0], ["Teknoloji paylaşımı", "Milliyetçiler kaygılı", 0.12], ["Teknoloji paylaşımı ve ihracat kredisi", "Devlet bütçesinden kredi", 0.24]] },
  vize: { n: "Vize serbestisi", s: "Vize", ic: "passport", c: "#1fa39b", ap: 1, durs: [0], minRel: 20, d: "Vatandaşlar vizesiz seyahat eder: turizm ve ticaret artar.",
    tav: [["Karşılıklı ve eş zamanlı", "", 0], ["Önce Türkiye kaldırır", "", 0.12], ["Önce Türkiye kaldırır, uçuş sayısı artar", "", 0.2]] },
  pakt: { n: "Karşılıklı savunma paktı", s: "Pakt", ic: "shield", c: "#8b3a3a", ap: 3, durs: [60, 120], minRel: 55, d: "Taraflardan birine saldırılırsa diğeri savunmaya katılır: saldırgan komşular caydırılır. Ama ortak bir savaşa girerse Ankara'dan destek ister.",
    tav: [["Yalnız saldırıya karşı savunma", "", 0], ["Ortak tatbikat ve üs kullanımı", "Komşularda kaygı", 0.12], ["Ortak komuta ve askerî yardım taahhüdü", "Devlet bütçesinden yardım", 0.22]] },
  maden: { n: "Maden ve kritik mineral ortaklığı", s: "Maden", ic: "pick", c: "#9c4a2f", ap: 2, durs: [60, 120], minRel: 20, d: "Kritik madenlerde ortak işletme ve uzun vadeli tedarik.",
    tav: [["Kâr payı yarı yarıya", "", 0], ["Kârın %60'ı ortağa", "Kazanç biraz azalır", 0.12], ["%70 ortağa ve altyapı yatırımı", "Devlet bütçesinden yatırım", 0.24]] },
};
const AG_ORDER = ["sta", "tedarik", "swap", "yatirim", "savunma", "vize", "maden", "pakt"];
/* swap ve yatırım kapasiteleri (milyar $, yaklaşık) */
const AG_SWAP = { CHN: 10, QAT: 15, ARE: 8, SAU: 10, KOR: 3, JPN: 5, KWT: 5, AZE: 2 };
const AG_INV = { SAU: 15, ARE: 15, QAT: 10, KWT: 5, CHN: 6, JPN: 4, KOR: 3, DEU: 4, USA: 4, GBR: 3, FRA: 2, NLD: 2, AZE: 2, ITA: 2, ESP: 2 };
const AG_IND = new Set(["USA", "CHN", "JPN", "KOR", "DEU", "FRA", "ITA", "GBR", "IND", "NLD", "ESP"]); // kritik mineral alıcısı sanayi ülkeleri
const AG_MAJOR = new Set(["USA", "CHN", "JPN", "IND", "BRA", "DEU", "FRA", "GBR"]);
const AG_CRIT = ["lityum", "kobalt", "nadir", "bakir", "uranyum", "krom"];
/* başlangıçta yürürlükte olanlar (yaklaşık): serbest ticaret ve tercihli ticaret anlaşmaları, vize muafiyetleri, savunma işbirlikleri */
const AG_INIT = {
  sta: "GBR KOR ARE MYS SGP EGY GEO AZE PAK SRB MAR CHL BIH ALB MKD KOS TUN MDA",
  vize: "AZE GEO UKR QAT BIH ALB MKD SRB KOS",
  savunma: "AZE PAK QAT UKR",
  pakt: "AZE CYN", // Şuşa Beyannamesi (karşılıklı yardım) ve KKTC'deki garantörlük
};
const AG_TAV_TEDARIK_DISC = [0.12, 0.07, 0.03];

/* ---------- Durum ---------- */
function ensureAg() {
  const W = ensureWorld(); if (!W) return null;
  if (!W.ag) {
    W.ag = [];
    for (const k in AG_INIT) for (const c of AG_INIT[k].split(" ")) W.ag.push({ k, c, t0: -1, dur: 0, i: 1 });
    // eski kayıtlardaki iki yıllık ticaret anlaşmaları
    for (const c in W.deals || {}) if (S.turn - W.deals[c] < 24 && !W.ag.some((a) => a.k === "sta" && a.c === c)) W.ag.push({ k: "sta", c, t0: W.deals[c], dur: 24, tav: 1 });
    W.agCd = {}; W.agEnd = {};
  }
  W.agCd = W.agCd || {}; W.agEnd = W.agEnd || {};
  return W;
}
const agLive = (a) => !a.dur || S.turn - a.t0 < a.dur;
const agLeft = (a) => (a.dur ? a.dur - (S.turn - a.t0) : Infinity);
const isEU = (cid) => W_BLOCS.ab.set.has(cid);
/* bir ülkenin yürürlükteki anlaşmaları (AB üyeleri için AB ile yapılanlar da) */
function agOf(cid) { const W = ensureAg(); return W ? W.ag.filter((a) => agLive(a) && (a.c === cid || (a.c === "EU" && isEU(cid)))) : []; }
function agHas(cid, k, r) { return agOf(cid).some((a) => a.k === k && (!r || a.r === r)); }
const agName = (a) => (a.k === "sta" && a.c === "EU" ? "Gümrük Birliği'nin güncellenmesi" : a.k === "tedarik" && a.r ? `${RES[a.r].n} tedariki` : AG_TYPES[a.k].n);
const agTr = (cid) => (cid === "EU" ? 6 : (W_KEY[cid] || {}).tr || 0.5);

/* ---------- Ekonomiye etkiler ---------- */
function agEcoBonus() {
  const W = ensureAg(); if (!W) return 0;
  let b = 0;
  for (const a of W.ag) {
    if (a.i || !agLive(a)) continue;
    if (a.k === "sta") b += 0.01 * (agTr(a.c) + 0.5);
    else if (a.k === "yatirim") b += Math.min(0.02, 0.006 * (a.amt || 3) / 5);
    else if (a.k === "savunma") b += 0.004;
    else if (a.k === "vize") b += 0.002;
    else if (a.k === "maden") b += 0.005 * (a.w || 1);
  }
  return b;
}
function agSupply(r) {
  const W = S.world; if (!W || !W.ag) return [];
  return W.ag.filter((a) => a.k === "tedarik" && a.r === r && agLive(a)).map((a) => ({ vol: a.vol, fix: a.fix || 0, disc: a.disc || 0 }));
}
function agSwapTotal() {
  const W = S.world; if (!W || !W.ag) return 0;
  return W.ag.filter((a) => a.k === "swap" && agLive(a) && !a.i).reduce((t, a) => t + (a.amt || 0), 0);
}

/* ---------- Uygunluk ---------- */
function agResFor(cid) { return ["petrol", "gaz", "bugday"].filter((r) => wxShare(cid, r) >= (r === "bugday" ? 0.01 : 0.004)); }
function agWhy(cid, k) {
  const T = AG_TYPES[k], W = ensureAg(), r = wRel(cid);
  if (cid === W_TR) return "—";
  const cd = W.agCd[cid + ":" + k]; if (cd !== undefined && S.turn - cd < 6) return `${6 - (S.turn - cd)} ay sonra yeniden denenebilir`;
  if (k === "sta") {
    if (isEU(cid)) { const avg = [...W_BLOCS.ab.set].reduce((t, x) => t + wRel(x), 0) / W_BLOCS.ab.set.size; if (agHas(cid, "sta")) return "Gümrük Birliği güncellendi"; return avg >= 25 ? "" : `AB ile ortalama ilişki 25+ olmalı (şu an ${Math.round(avg)})`; }
    if (agHas(cid, "sta")) return "Yürürlükte";
  }
  if (k === "tedarik") { const rs = agResFor(cid).filter((x) => !agHas(cid, "tedarik", x)); if (!agResFor(cid).length) return "Bu ülke petrol, gaz ya da buğday satıcısı değil"; if (!rs.length) return "Yürürlükte"; }
  else if (k !== "sta" && agHas(cid, k)) return "Yürürlükte";
  if (k === "swap" && !AG_SWAP[cid]) return "Swap kapasitesi olan merkez bankası değil";
  if (k === "yatirim" && !AG_INV[cid]) return "Büyük yatırım fonu yok";
  if (k === "maden" && !AG_CRIT.some((x) => wxShare(cid, x) >= 0.03) && !AG_IND.has(cid)) return "Kritik maden üreticisi ya da alıcısı değil";
  if (k === "pakt") {
    if (W_BLOCS.nato.set.has(cid)) return "NATO müttefiki: kolektif savunma zaten var";
    if (typeof dvLive === "function" && dvLive() && dvAtWar(DS.me, cid)) return "Savaştasınız";
    if (typeof ittSnc === "function") { const s = ittSnc(cid); if (s.o || s.i) return "Yaptırımlar sürüyor"; }
    if (typeof ittPacts === "function" && ittPacts().length >= 5) return "En fazla 5 savunma paktı yapılabilir";
  }
  if (r < T.minRel) return `İlişki ${T.minRel}+ olmalı (şu an ${Math.round(r)})`;
  return "";
}
/* kabul ihtimali */
function agChance(cid, k, tav, renew) {
  const T = AG_TYPES[k], P = PL(), r = wRel(cid);
  let p = 0.22 + (r - T.minRel) / 120 + T.tav[tav][2] + (P.leader.stats.kar - 5) * 0.02 + (P.brand - 0.6) * 0.08 + (S.eco.g - 3) * 0.01;
  if (k === "sta") p += (isEU(cid) ? -0.12 : 0.04 * agTr(cid)) - (AG_MAJOR.has(cid) ? 0.12 : 0);
  if (k === "tedarik") p += 0.15;
  if (k === "swap" || k === "yatirim") p += r >= 60 ? 0.1 : 0;
  if (k === "savunma") p += W_BLOCS.nato.set.has(cid) || W_BLOCS.tdt.set.has(cid) || W_BLOCS.korfez.set.has(cid) ? 0.08 : 0;
  if (k === "maden") p += AG_IND.has(cid) ? 0.05 : 0.1;
  // savunma paktı büyük bir taahhüttür; çatışma tehdidi altındaki ülke ise daha isteklidir
  if (k === "pakt") p += -0.12 + (wxOf(cid).some((C) => wxLv(C.id) >= 1) ? 0.12 : 0) - (AG_MAJOR.has(cid) ? 0.2 : 0);
  if (wxOf(cid).some((C) => wxLv(C.id) === 3)) p -= 0.08;
  if (renew) p += 0.15;
  return clamp(p, 0.05, 0.92);
}
/* üçüncü ülkelerin tepkisi: [ülke, ilişki değişimi] */
function agReact(cid, k) {
  const out = [];
  const eu = ["DEU", "FRA", "NLD", "ITA"];
  if ((k === "tedarik" || k === "savunma" || k === "sta") && (cid === "RUS" || cid === "IRN")) { out.push(["USA", k === "sta" ? -3 : -4]); for (const x of eu) out.push([x, -2]); }
  if (k === "savunma" && cid === "CHN") out.push(["USA", -5]);
  if (k === "sta" && cid === "CHN") out.push(["USA", -2]);
  const R = { UKR: [["RUS", -5]], AZE: [["ARM", -4]], PAK: [["IND", -5]], CYN: [["GRC", -5], ["CYP", -8]], GEO: [["RUS", -3]], IND: [["PAK", -4]], GRC: [], ARM: [["AZE", -6]] };
  if (k === "savunma") out.push(...(R[cid] || []));
  // savunma paktı: ortağın rakipleri ve çatışmadaki karşı tarafı daha sert tepki verir
  if (k === "pakt") {
    for (const [x, d] of R[cid] || []) out.push([x, Math.round(d * 1.6)]);
    for (const C of WX_CONF) if (C.a === cid || C.b === cid) out.push([C.a === cid ? C.b : C.a, -8]);
    if (cid === "RUS" || cid === "IRN" || cid === "CHN") { out.push(["USA", -8]); for (const x of eu) out.push([x, -4]); }
  }
  return out;
}

/* ---------- Teklif ---------- */
function agOffer(cid, k, o) {
  const T = AG_TYPES[k], W = ensureAg();
  if (S.president !== "p") return { ok: false, msg: "Anlaşmaları cumhurbaşkanı imzalar." };
  const why = agWhy(cid, k); if (why) return { ok: false, msg: why + "." };
  if (S.ap < T.ap) return { ok: false, msg: "Eylem puanın yetmiyor." };
  const renew = W.agEnd[cid + ":" + k] !== undefined;
  const p = agChance(cid, k, o.tav, renew), u = rngNext(S);
  S.ap -= T.ap;
  if (u < p) return { ok: true, res: "kabul", a: agSign(cid, k, o) };
  if (u < p + 0.22 && o.tav < 2) return { ok: true, res: "karsi", need: o.tav + 1 };
  W.agCd[cid + ":" + k] = S.turn;
  W.rel[cid] = clamp(wRel(cid) - 2, -100, 100);
  addNews(`Türkiye ile ${wName(cid)} arasındaki ${T.n.toLocaleLowerCase("tr")} görüşmeleri sonuçsuz kaldı.`, "dunya");
  return { ok: true, res: "red" };
}
/* karşı teklifi kabul: ek eylem puanı gerekmez */
function agAcceptCounter(cid, k, o) { return agSign(cid, k, o); }
function agSign(cid, k, o, ai) {
  const T = AG_TYPES[k], W = ensureAg(), e = S.eco;
  const c = k === "sta" && isEU(cid) ? "EU" : cid;
  const a = { k, c, t0: S.turn, dur: o.dur != null ? o.dur : T.durs[0], tav: o.tav || 0 };
  if (k === "tedarik") {
    a.r = o.r; a.vol = o.vol || 0.15;
    const mk = S.mkt && S.mkt.v ? { petrol: S.mkt.v.brent, gaz: gasUSD(S.mkt.v), bugday: S.mkt.v.bugday }[o.r] : 0;
    if (o.fix) { a.fix = +(mk * (1 + 0.03 * a.tav)).toFixed(2); a.disc = 0; } else a.disc = AG_TAV_TEDARIK_DISC[a.tav];
  }
  if (k === "swap") a.amt = AG_SWAP[cid] || 2;
  if (k === "yatirim") { a.amt = AG_INV[cid] || 2; S.stateBud += TLD(a.amt * 2); }
  if (k === "maden") a.w = [1, 0.8, 0.6][a.tav];
  W.ag.push(a);
  // ilişki ve iç siyaset
  const relUp = { sta: 6, tedarik: 4, swap: 5 + 3 * a.tav, yatirim: 5, savunma: 8, vize: 6 + 2 * a.tav, maden: 5, pakt: 12 }[k];
  if (c === "EU") for (const x of W_BLOCS.ab.set) W.rel[x] = clamp(wRel(x) + 3, -100, 100);
  else W.rel[cid] = clamp(wRel(cid) + relUp, -100, 100);
  if (!ai) {
    if (k === "sta" && a.tav) gstAdd("p", { esn: -0.01 * a.tav });
    if (k === "savunma") gstAdd("p", { mil: a.tav === 1 ? -0.006 : 0.012 });
    if (k === "yatirim" && a.tav) S.stateBud = Math.max(0, S.stateBud - TLD(5 + 7 * (a.tav - 1)));
    if (k === "savunma" && a.tav === 2) S.stateBud = Math.max(0, S.stateBud - TLD(10));
    if (k === "maden" && a.tav === 2) S.stateBud = Math.max(0, S.stateBud - TLD(8));
    if (k === "pakt") { gstAdd("p", { mil: 0.01 }); if (a.tav === 2) S.stateBud = Math.max(0, S.stateBud - TLD(8)); }
    gainBrand(0.008 + (c === "EU" ? 0.02 : 0)); e.boost += 0.006;
  }
  for (const [x, d] of agReact(cid, k)) W.rel[x] = clamp(wRel(x) + d, -100, 100);
  delete W.agEnd[cid + ":" + k];
  const nm = c === "EU" ? "Avrupa Birliği" : wName(cid);
  const extra = k === "yatirim" ? `: ${nm} Türkiye'ye ${a.amt} milyar dolarlık yatırım taahhüt etti` : k === "swap" ? ` (${a.amt} milyar dolar karşılığı)` : k === "tedarik" ? `: ithalatın %${Math.round(a.vol * 100)}'i ${a.fix ? "sabit fiyatla" : `piyasa fiyatının %${Math.round(a.disc * 100)} altında`} alınacak` : "";
  addNews(`Türkiye ile ${nm} arasında ${agName(a).toLocaleLowerCase("tr")} ${c === "EU" ? "konusunda uzlaşı sağlandı" : "imzalandı"}${extra}.`, "dunya");
  const re = agReact(cid, k).filter((x) => x[1] <= -3).map((x) => x[0]);
  if (re.length) addNews(`${re.slice(0, 2).map(wName).join(" ve ")} anlaşmaya ilişkin kaygılarını dile getirdi.`, "dunya");
  return a;
}

/* ---------- Aylık ---------- */
function diploTurn() {
  const W = ensureAg(); if (!W) return;
  for (const a of W.ag) if (a.dur && S.turn - a.t0 === a.dur) { W.agEnd[a.c + ":" + a.k] = S.turn; addNews(`${a.c === "EU" ? "Avrupa Birliği" : wName(a.c)} ile ${agName(a).toLocaleLowerCase("tr")} anlaşmasının süresi doldu.`, "dunya"); }
  W.ag = W.ag.filter((a) => agLive(a) || S.turn - a.t0 - a.dur < 1);
  // hükümet yapay zekâdaysa ara sıra anlaşma imzalar (haberde kişi adı geçmez)
  if (S.president !== "p" && S.turn > 1 && rngNext(S) < 0.07) {
    const ks = Object.keys(W_KEY).filter((c) => c !== "CYN" && wGeo(c));
    for (let n = 0; n < 6; n++) {
      const cid = ks[Math.floor(rngNext(S) * ks.length)], k = AG_ORDER[Math.floor(rngNext(S) * AG_ORDER.length)];
      if (agWhy(cid, k)) continue;
      const o = { tav: 1, dur: AG_TYPES[k].durs[Math.min(1, AG_TYPES[k].durs.length - 1)] };
      if (k === "tedarik") { o.r = agResFor(cid).find((r) => !agHas(cid, "tedarik", r)); o.vol = 0.1; }
      agSign(cid, k, o, true); break;
    }
  }
}

/* ---------- Harita ---------- */
function agMain(list) { return list.slice().sort((x, y) => AG_ORDER.indexOf(x.k) - AG_ORDER.indexOf(y.k))[0]; }
function agFill(cid) {
  if (cid === W_TR) return W_TR_FILL;
  const l = agOf(cid);
  if (!l.length) return "#ddd3bd";
  const m = agMain(l), fresh = l.some((a) => !a.i);
  return mix("#f1e8d4", AG_TYPES[m.k].c, clamp(0.38 + l.length * 0.12 + (fresh ? 0.12 : 0), 0.38, 0.86));
}
function agMarkers() {
  const W = ensureAg(); if (!W) return [];
  const seen = new Set(), out = [];
  for (const a of W.ag) {
    if (!agLive(a) || a.i || a.c === "EU" || seen.has(a.c)) continue;
    seen.add(a.c); out.push({ id: a.c, kind: "ag", color: AG_TYPES[agMain(agOf(a.c)).k].c });
  }
  return out;
}
function agLegendHTML() {
  const W = ensureAg(), live = W.ag.filter(agLive), n = live.filter((a) => !a.i).length;
  return `<div class="lg-t">Türkiye'nin anlaşmaları · ${live.length}</div><div class="lg-items">${AG_ORDER.map((k) => `<span><i style="background:${AG_TYPES[k].c}"></i>${AG_TYPES[k].s}</span>`).join("")}</div><div class="muted" style="margin-top:4px">${n ? `${icon("handshake", 12)} Oyunda imzalanan: ${n}` : "Koyu renk: birden çok anlaşma"}</div>`;
}

/* ---------- Panel ---------- */
function agRowHTML(a) {
  const T = AG_TYPES[a.k], left = agLeft(a);
  const fx = a.k === "tedarik" ? `İthalatın %${Math.round(a.vol * 100)}'i · ${a.fix ? `sabit ${a.r === "petrol" ? "$" + nfTR1.format(a.fix) + "/varil" : a.r === "gaz" ? "$" + Math.round(a.fix) + "/1000 m³" : "$" + Math.round(a.fix) + "/ton"}` : `%${Math.round(a.disc * 100)} indirimli`}` : a.k === "swap" || a.k === "yatirim" ? `${a.amt} milyar $` : "";
  return `<div class="ag-row"><span class="ag-ic" style="background:${T.c}">${icon(T.ic, 15)}</span><span class="ag-t"><b>${esc(agName(a))}</b><small>${a.i ? "Yürürlükte" : left === Infinity ? "Süresiz" : `${left} ay kaldı`}${fx ? " · " + fx : ""}</small></span></div>`;
}
function agCardHTML(cid) {
  if (cid === W_TR) return "";
  const l = agOf(cid), me = S.president === "p";
  const avail = me ? AG_ORDER.filter((k) => !agWhy(cid, k)) : [];
  let h = `<div class="card ag-card"><h3>${icon("handshake")} Anlaşmalar</h3>`;
  h += l.length ? `<div class="ag-list">${l.map(agRowHTML).join("")}</div>` : `<p class="muted" style="margin:0 0 6px;font-size:max(14px,var(--fm))">Bu ülkeyle yürürlükte anlaşma yok.</p>`;
  if (isEU(cid)) h += `<p class="muted" style="margin:6px 0 0;font-size:max(13px,var(--fm))">Türkiye ile AB arasında 1996'dan beri Gümrük Birliği var; ticaret anlaşmaları AB ile yapılır.</p>`;
  if (me) h += `<button class="btn ag-open ${avail.length ? "" : "off"}" data-a="agopen" data-id="${cid}">${icon("handshake", 16)} Müzakere masası${avail.length ? ` <em>${avail.length} anlaşma türü</em>` : ""}</button>`;
  else h += `<p class="muted" style="margin:6px 0 0;font-size:max(13px,var(--fm))">Anlaşmaları hükümet imzalar. Cumhurbaşkanı olursan müzakere masasına sen oturursun.</p>`;
  return h + `</div>`;
}
/* Dünya sekmesi: anlaşmaların özeti */
function agOverviewHTML() {
  const W = ensureAg(), live = W.ag.filter(agLive), mine = live.filter((a) => !a.i);
  const by = {}; for (const a of live) by[a.k] = (by[a.k] || 0) + 1;
  const en = S.mkt && typeof trEnergy === "function" ? trEnergy() : null;
  return `<div class="card ag-ov"><h3>${icon("handshake")} Anlaşmalar <small class="muted">${live.length} yürürlükte</small></h3><div class="ag-types">${AG_ORDER.filter((k) => by[k]).map((k) => `<span class="chip"><i style="background:${AG_TYPES[k].c}"></i>${AG_TYPES[k].s}<em class="num">${by[k]}</em></span>`).join("")}</div>
  <div class="mk-tr"><div><small>Büyüme etkisi</small><b class="num">${ecoShiftTxt(clamp(agEcoBonus(), 0, 0.12))}</b></div>${en ? `<div><small>Kontratlı enerji</small><b class="num">%${Math.round(en.cov.gaz * 100)} gaz · %${Math.round(en.cov.petrol * 100)} petrol</b></div>` : ""}<div><small>Swap hatları</small><b class="num">$${nfTR1.format(agSwapTotal())} milyar</b></div></div>
  ${mine.length ? "" : `<p class="muted" style="margin:6px 0 0;font-size:max(13px,var(--fm))">${S.president === "p" ? "Bir ülke seç ve müzakere masasını aç. Haritada “Anlaşmalar” görünümü kimlerle anlaşman olduğunu gösterir." : "Hükümet yeni anlaşmalar imzaladıkça burada görünür."}</p>`}</div>`;
}

/* ---------- Müzakere masası ---------- */
function openAgModal(cid, k0) {
  ensureAg();
  const st = { k: k0 || AG_ORDER.find((k) => !agWhy(cid, k)) || "sta", tav: 1, dur: null, r: null, vol: 0.15, fix: false, phase: "masa" };
  const nm = wName(cid);
  const draw = (root) => {
    const T = AG_TYPES[st.k], why = agWhy(cid, st.k);
    if (st.dur == null || !T.durs.includes(st.dur)) st.dur = T.durs[Math.min(1, T.durs.length - 1)];
    if (st.k === "tedarik") { const rs = agResFor(cid).filter((r) => !agHas(cid, "tedarik", r)); if (!rs.includes(st.r)) st.r = rs[0] || null; }
    const ch = why ? 0 : agChance(cid, st.k, st.tav, ensureAg().agEnd[cid + ":" + st.k] !== undefined);
    const opt = (grp, v, label, on, sub = "") => `<button class="ag-opt ${on ? "on" : ""}" data-g="${grp}" data-v="${v}"><b>${label}</b>${sub ? `<small>${sub}</small>` : ""}</button>`;
    let terms = "";
    if (!why) {
      if (T.durs.length > 1) terms += `<div class="ag-grp"><span>Süre</span><div class="ag-opts">${T.durs.map((d) => opt("dur", d, d ? `${d / 12} yıl` : "Süresiz", st.dur === d)).join("")}</div></div>`;
      if (st.k === "tedarik") {
        terms += `<div class="ag-grp"><span>Ürün</span><div class="ag-opts">${agResFor(cid).map((r) => opt("r", r, RES[r].n, st.r === r, agHas(cid, "tedarik", r) ? "Yürürlükte" : `Dünya payı %${nfTR1.format(wxShare(cid, r) * 100)}`)).join("")}</div></div>`;
        terms += `<div class="ag-grp"><span>Hacim</span><div class="ag-opts">${[0.1, 0.15, 0.25].map((v) => opt("vol", v, `İthalatın %${v * 100}'i`, st.vol === v)).join("")}</div></div>`;
        terms += `<div class="ag-grp"><span>Fiyat</span><div class="ag-opts">${opt("fix", 0, "Piyasaya endeksli", !st.fix, "Fiyat düşerse kazanırsın")}${opt("fix", 1, "Sabit fiyat", st.fix, "Savaş ve krizlerde kalkan")}</div></div>`;
      }
      terms += `<div class="ag-grp"><span>Taviz</span><div class="ag-opts col">${T.tav.map((t, i) => opt("tav", i, t[0], st.tav === i, t[1])).join("")}</div></div>`;
    }
    const fxTxt = { sta: `Büyümeye aylık +${nfTR1.format(0.01 * (agTr(isEU(cid) ? "EU" : cid) + 0.5))} puan eğilim`, tedarik: st.r ? `${RES[st.r].n} faturasının %${Math.round(st.vol * 100)}'i ${st.fix ? "bugünkü fiyata sabitlenir" : `%${Math.round(AG_TAV_TEDARIK_DISC[st.tav] * 100)} indirimli`}` : "", swap: `Rezervlere ${AG_SWAP[cid] || 0} milyar $`, yatirim: `${AG_INV[cid] || 0} milyar $ yatırım taahhüdü; devlet yatırım fonuna ${fmtMoney(TLD((AG_INV[cid] || 0) * 2))}`, savunma: "Savunma ihracatı ve sanayi; milliyetçiler", vize: "Turizm ve ticaret artar", maden: "Kritik madenlerde tedarik güvencesi; büyümeye katkı", pakt: "Saldırıya uğrarsan ortak savaşa katılır; saldırganlar caydırılır" }[st.k];
    const re = agReact(cid, st.k);
    root.innerHTML = `<div class="modal-hero ag-hero">${flagSVG(cid, 46, "ag-fl")}<div><small>Müzakere masası · ${esc(wRelLabel(wRel(cid)))} ilişki (${Math.round(wRel(cid))})</small><h2>${esc(nm)}</h2></div></div>
    <div class="modal-body ag-body">
      <div class="ag-tabs">${AG_ORDER.map((k) => { const w = agWhy(cid, k); return `<button class="ag-tab ${st.k === k ? "on" : ""} ${w ? "dim" : ""}" data-k="${k}"><span style="background:${AG_TYPES[k].c}">${icon(AG_TYPES[k].ic, 15)}</span>${AG_TYPES[k].s}</button>`; }).join("")}</div>
      <div class="ag-pane"><h3>${esc(st.k === "sta" && isEU(cid) ? "AB ile Gümrük Birliği'nin güncellenmesi" : T.n)}</h3><p class="muted">${esc(T.d)}</p>
      ${why ? `<div class="req no">${icon("info", 16)}${esc(why)}</div>` : `${terms}<div class="ag-sum"><div class="ag-gauge"><i style="width:${Math.round(ch * 100)}%"></i></div><div class="ag-sum-t"><b>Kabul ihtimali %${Math.round(ch * 100)}</b><small>${esc(fxTxt || "")}</small>${re.length ? `<small class="bad">Tepki: ${re.map(([x]) => esc(wName(x))).join(", ")}</small>` : ""}</div></div>`}</div>
    </div>
    <div class="modal-foot"><button class="btn" data-close>Kapat</button><button class="btn primary ${why || S.ap < T.ap ? "off" : ""}" data-offer>${icon("handshake", 16)} Teklif sun <em class="num">${icon("bolt", 13)}${T.ap}</em></button></div>`;
    root.querySelector("[data-close]").onclick = closeModal;
    // seçili anlaşma türü sekme şeridinde görünür kalır
    const tabs = root.querySelector(".ag-tabs"), on = tabs && tabs.querySelector(".ag-tab.on");
    if (on && (on.offsetLeft < tabs.scrollLeft || on.offsetLeft + on.offsetWidth > tabs.scrollLeft + tabs.clientWidth)) tabs.scrollLeft = Math.max(0, on.offsetLeft - (tabs.clientWidth - on.offsetWidth) / 2);
    root.querySelectorAll(".ag-tab").forEach((b) => (b.onclick = () => { st.k = b.dataset.k; st.tav = 1; SFX.click(); draw(root); }));
    root.querySelectorAll(".ag-opt").forEach((b) => (b.onclick = () => { const g = b.dataset.g, v = b.dataset.v; st[g] = g === "r" ? v : g === "fix" ? v === "1" : +v; SFX.click(); draw(root); }));
    root.querySelector("[data-offer]").onclick = () => {
      if (why) return;
      if (S.ap < T.ap) { toast("Eylem puanın yetmiyor.", "bad"); SFX.bad(); return; }
      const o = { tav: st.tav, dur: st.dur, r: st.r, vol: st.vol, fix: st.fix };
      const r = agOffer(cid, st.k, o);
      if (!r.ok) { toast(r.msg, "bad"); SFX.bad(); return; }
      result(root, r, o);
    };
  };
  const result = (root, r, o) => {
    const T = AG_TYPES[st.k];
    const body = r.res === "kabul" ? `<div class="ag-res ok">${icon("handshake", 38)}<h3>Anlaşma imzalandı</h3><p>${esc(agName(r.a))} yürürlüğe girdi${r.a.dur ? `; süresi ${r.a.dur / 12} yıl` : ""}.</p></div>`
      : r.res === "karsi" ? `<div class="ag-res mid">${icon("scale", 38)}<h3>Karşı teklif</h3><p>${esc(nm)} heyeti şu koşulla imzaya hazır: <b>${esc(T.tav[r.need][0])}</b>${T.tav[r.need][1] ? ` (${esc(T.tav[r.need][1])})` : ""}.</p></div>`
      : `<div class="ag-res no">${icon("close", 38)}<h3>Teklif reddedildi</h3><p>${esc(nm)} şimdilik bu anlaşmaya yanaşmadı. Altı ay sonra yeniden deneyebilirsin; ilişkiyi geliştirmek ihtimali artırır.</p></div>`;
    root.querySelector(".ag-body").innerHTML = body;
    root.querySelector(".modal-foot").innerHTML = r.res === "karsi" ? `<button class="btn" data-no>Reddet</button><button class="btn primary" data-yes>${icon("check", 16)} Kabul et</button>` : `<button class="btn primary" data-close>Tamam</button>`;
    if (r.res === "kabul") { SFX.good && SFX.good(); if (UI.wmap) UI.wmap.fly(cid, AG_TYPES[st.k].c); }
    else if (r.res === "red") SFX.bad();
    const fin = () => { closeModal(); renderAll(); saveGame(); };
    const c = root.querySelector("[data-close]"); if (c) c.onclick = fin;
    const y = root.querySelector("[data-yes]"); if (y) y.onclick = () => { o.tav = r.need; agAcceptCounter(cid, st.k, o); toast("Anlaşma imzalandı.", "ok"); SFX.good && SFX.good(); if (UI.wmap) UI.wmap.fly(cid, AG_TYPES[st.k].c); fin(); };
    const n = root.querySelector("[data-no]"); if (n) n.onclick = () => { const W = ensureAg(); W.agCd[cid + ":" + st.k] = S.turn; addNews(`Türkiye ile ${nm} arasındaki ${T.n.toLocaleLowerCase("tr")} görüşmelerinde uzlaşı çıkmadı.`, "dunya"); fin(); };
    renderAll(); saveGame();
  };
  openModal(`<div class="ag-modal"></div>`, (root) => { root.classList.add("ag-m"); draw(root); });
}
function agClick(a, b) {
  if (a === "agopen") { if (S.president !== "p") return true; openAgModal(b.dataset.id); return true; }
  return false;
}

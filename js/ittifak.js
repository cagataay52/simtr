/* SANDIK — İttifaklar: savunma paktları, yaptırımlar, BM oylamaları ve göç dalgaları.
   Savunma paktı bir anlaşma türüdür (js/diplomasi.js, "pakt"). Türkiye'ye saldırılırsa pakt ortakları savunmaya katılır;
   bir ortak dünya çatışmalarından birinde (js/ekonomi.js) savaşa girerse Ankara'dan destek ister.
   Yaptırımlar iki yönlüdür: Türkiye uygulayabilir; gerekçesiz bir savaş ya da çok kötü ilişki Türkiye'ye yaptırım getirir.
   Komşuda ya da Türkiye'nin kendi savaşında göç dalgası gelir: bütçeye, ilişkilere ve seçmen gruplarına etkisi vardır.
   Hükümet yapay zekâdaysa kararları o verir. Haberlerde kişi adı geçmez, ifadeler tarafsızdır. */

/* ---------- Durum ---------- */
function ensureItt() {
  const W = ensureWorld(); if (!W) return null;
  if (!W.itt) W.itt = { o: {}, i: {}, goc: null, bm: [] };
  const I = W.itt;
  // eski kayıtlar: başlangıçtaki savunma paktları (Azerbaycan: Şuşa Beyannamesi; KKTC: garantörlük)
  if (!I.pk0) {
    I.pk0 = 1;
    const A = ensureAg();
    if (A) for (const c of AG_INIT.pakt.split(" ")) if (!A.ag.some((a) => a.k === "pakt" && a.c === c)) A.ag.push({ k: "pakt", c, t0: -1, dur: 0, i: 1 });
  }
  return I;
}
const ittName = (id) => (id === "EU" ? "Avrupa Birliği" : wName(id));
const ittDat = (id) => (id === "EU" ? "Avrupa Birliği'ne" : ek(wName(id), "a"));
const ittMembers = (id) => (id === "EU" ? [...W_BLOCS.ab.set] : [id]);
function ittRel(id) { const L = ittMembers(id); return L.reduce((t, x) => t + wRel(x), 0) / L.length; }
function ittRelAdd(id, d) { const W = ensureWorld(); for (const x of ittMembers(id)) if (x !== W_TR) W.rel[x] = clamp(wRel(x) + d, -100, 100); }
const ittTr = (id) => (id === "EU" ? 3 : (W_KEY[id] || {}).tr || 0);
const ittMajor = (id) => id === "EU" || id === "USA" || id === "CHN" || id === "RUS";
/* yürürlükteki savunma paktları (ülke kodları) */
function ittPacts() { const A = S && S.world ? ensureAg() : null; return A ? A.ag.filter((a) => a.k === "pakt" && agLive(a)).map((a) => a.c) : []; }
const ittHasPakt = (cid) => ittPacts().includes(cid);
/* bir ülkeyle yaptırım durumu: o Türkiye uyguluyor, i Türkiye'ye uygulanıyor (AB üyeleri için AB'ninki de) */
function ittSnc(cid) {
  const I = S.world && S.world.itt; if (!I) return {};
  const eu = cid !== "EU" && isEU(cid);
  return { o: I.o[cid] !== undefined || (eu && I.o.EU !== undefined), i: I.i[cid] || (eu ? I.i.EU : null) || null };
}

/* ---------- Ekonomiye etki ---------- */
/* aylık büyüme itmesi (js/dunya.js worldEcoBonus'a eklenir) */
function ittEcoBonus() {
  const I = S && S.world && S.world.itt; if (!I) return 0;
  let b = 0;
  for (const c in I.o) b -= 0.004 * (1 + ittTr(c));
  for (const c in I.i) b -= 0.007 * (1 + ittTr(c)) * (c === "EU" || c === "USA" ? 1.6 : 1);
  if (I.goc && I.goc.open) b -= 0.003;
  return Math.max(-0.1, b);
}
/* risk primine ek (baz puan, js/ekonomi.js cdsTarget) */
function ittRisk() {
  const I = S && S.world && S.world.itt; if (!I) return 0;
  let r = 0;
  for (const c in I.i) r += c === "EU" || c === "USA" ? 45 : 10 * (1 + ittTr(c));
  return Math.min(160, r);
}

/* ---------- Yaptırımlar ---------- */
/* Türkiye yaptırım uygular (oyuncu ya da yapay zekâ hükümeti): ilişki bozulur, anlaşmalar askıya alınır, karşılık gelebilir */
function ittImpose(cid, ai) {
  const I = ensureItt(), r0 = ittRel(cid), nm = ittName(cid);
  I.o[cid] = S.turn;
  ittRelAdd(cid, -25);
  for (const b of cid === "EU" ? [] : wBlocsOf(cid)) for (const x of W_BLOCS[b].set) if (x !== cid && x !== W_TR) ittRelAdd(x, -3);
  const A = ensureAg(), n0 = A.ag.length;
  A.ag = A.ag.filter((a) => !(agLive(a) && (a.c === cid || ittMembers(cid).includes(a.c))));
  const gone = n0 - A.ag.length;
  const gov = ai ? S.president : "p";
  if (r0 < -30) { gainBrand(0.01, party(gov) || PL()); gstAdd(gov, { mil: 0.01 }); }
  else { gainBrand(-0.004, party(gov) || PL()); gstAdd(gov, { esn: -0.006 }); }
  addNews(`Türkiye, ${ittDat(cid)} yönelik ticari yaptırım kararı aldı${gone ? `; ${gone} anlaşma askıya alındı` : ""}.`, "dunya");
  if (!I.i[cid] && rngNext(S) < (ittMajor(cid) ? 0.75 : 0.5)) ittSanctionTR(cid, "karsilik", rndInt(S, 10, 18), true);
}
function ittLift(cid) {
  const I = ensureItt();
  delete I.o[cid];
  ittRelAdd(cid, 8);
  if (I.i[cid] && I.i[cid].why === "karsilik") I.i[cid].end = Math.min(I.i[cid].end, S.turn + 2);
  addNews(`Türkiye, ${ittDat(cid)} yönelik yaptırımları kaldırdı.`, "dunya");
}
/* başka bir ülke (ya da AB) Türkiye'ye yaptırım uygular */
function ittSanctionTR(by, why, mo, quiet) {
  const I = ensureItt(); if (I.i[by]) return;
  ittRelAdd(by, -6);
  // ilişki bu düzeyin belirgin üstüne çıkarsa yaptırım erken kalkar
  I.i[by] = { t0: S.turn, end: S.turn + mo, why, r: Math.round(Math.max(ittRel(by) + 25, why === "iliski" ? -20 : 15)) };
  const txt = { savas: "Türkiye'nin askerî harekâtı gerekçesiyle", karsilik: "Türkiye'nin kararına karşılık olarak", iliski: "ilişkilerdeki gerilim gerekçesiyle" }[why] || "";
  addNews(`${ittName(by)}, ${txt} Türkiye'ye yönelik ekonomik yaptırımlar açıkladı.`, "dunya");
  if (!quiet && typeof toast === "function" && S.president === "p") toast(`${ittName(by)} Türkiye'ye yaptırım uyguladı.`, "bad");
}
/* Türkiye savaş ilan edince (js/savas.js dvDeclare) */
function ittOnDeclare(t, cb) {
  if (!S.world) return;
  // pakt ortağına savaş açılırsa pakt bozulur
  if (ittHasPakt(t)) { const A = ensureAg(); A.ag = A.ag.filter((a) => !(a.k === "pakt" && a.c === t)); addNews(`Türkiye ile ${wName(t)} arasındaki savunma paktı sona erdi.`, "dunya"); }
  const p = cb === "yok" ? 1 : cb === "talep" ? 0.3 : 0;
  if (!p) return;
  const euP = (isEU(t) ? 0.95 : 0.5) * p, usP = (W_BLOCS.nato.set.has(t) ? 0.8 : 0.35) * p;
  const I = ensureItt();
  for (const [by, pr] of [["EU", euP], ["USA", usP]]) {
    if (I.i[by] || rngNext(S) >= pr) continue;
    ittSanctionTR(by, "savas", rndInt(S, 12, 24));
    I.i[by].w = t;
  }
}

/* ---------- Savunma paktı ---------- */
/* yapay zekânın saldırı hesabında pakt ortaklarının ordusu da Türkiye'nin yanında sayılır (caydırıcılık) */
function ittAllyPow(foe) {
  if (typeof dvLive !== "function" || !dvLive()) return 0;
  let t = 0;
  for (const c of ittPacts()) if (c !== foe && dvAlive(c) && !dvWarsOf(c).length) t += dvArmyPow(c) * 0.7;
  return t;
}
/* Türkiye'ye saldırılınca pakt ortakları savunmaya katılır (js/savas.js dvStartWar) */
function ittJoinWar(w) {
  if (!w || !w.d.includes(DS.me) || w.a.includes(DS.me) || !S.world) return;
  const joined = [], far = [];
  // ordusu ulaşabilecek ortaklar (Türkiye'ye ya da saldırgana kara sınırı veya deniz geçişi olanlar) savaşa girer;
  // uzaktakiler teçhizat ve moral desteği verir
  const reach = new Set([...dvNeighbors(DS.me), ...w.a.flatMap((c) => dvNeighbors(c))]);
  for (const c of ittPacts()) {
    if (c === DS.me || w.a.includes(c) || w.d.includes(c) || !dvAlive(c) || DS.sub[c] || dvWarsOf(c).length) continue;
    if (!reach.has(c)) { far.push(c); continue; }
    w.d.push(c);
    const A = DS.ai[c] || (DS.ai[c] = {});
    if (A.mil === undefined) A.mil = dvCS(c).mil;
    A.mx = dvMpMax(c); if (A.mp === undefined) A.mp = A.mx * 0.5;
    A.ww = A.ww || 0;
    if (!DS.units.some((u) => u.o === c)) dvSpawnArmy(c, Math.max(2, A.mil * 0.85), dvEnemies(c));
    dvRelAdd(c, 10);
    ittRelAdd(c, 6);
    joined.push(c);
  }
  if (joined.length) addNews(`${joined.map(wName).join(" ve ")}, savunma paktı gereği Türkiye'nin yanında savaşa katıldı.`, "dunya");
  if (far.length) {
    DS.stab = clamp(DS.stab + 2 * far.length, 0, 100);
    for (const c of far) ittRelAdd(c, 4);
    addNews(`${far.map(wName).join(" ve ")}, savunma paktı gereği Türkiye'ye askerî teçhizat ve lojistik destek gönderdi.`, "dunya");
  }
}
/* dünya çatışmaları tırmanınca (js/ekonomi.js wxSet): pakt ortağı yardım ister, yakın savaş göç getirir */
function ittOnWx(C, from, lv) {
  if (lv !== 3 || from >= 3 || !S.world) return;
  const I = ensureItt();
  for (const X of [C.a, C.b]) {
    if (!ittHasPakt(X)) continue;
    if (S.president === "p") { if (!S.chain.some((x) => x.id === "itt_cagri")) S.chain.push({ at: S.turn + 1, id: "itt_cagri", d: { c: C.id, x: X } }); }
    else ittCagriApply({ c: C.id, x: X }, 1, true);
  }
  if (C.tr >= 0.8 && !I.goc) {
    const nb = typeof dvLive === "function" && dvLive() ? dvNeighbors(DS.me, false) : [];
    const src = (C.th && C.th[0]) || (C.m && C.m[0]) || [C.a, C.b].find((c) => nb.includes(c));
    if (src) ittGocStart(src);
  }
}

/* ---------- Pakt ortağının yardım çağrısı ---------- */
const ITT_AID = 12; // milyar dolar değil: TLD birimi (devlet bütçesi)
function ittCagriApply(d, i, ai) {
  const C = wxConf(d.c), X = d.x, Y = C.a === X ? C.b : C.a, gov = ai ? S.president : "p";
  if (i === 0) {
    if (S.stateBud < TLD(ITT_AID)) i = 1;
    else {
      S.stateBud -= TLD(ITT_AID);
      ittRelAdd(X, 12); ittRelAdd(Y, -20);
      gstAdd(gov, { mil: 0.012, lai: -0.003, genc: -0.003 });
      addNews(`Türkiye, savunma paktı ortağı ${ek(wName(X), "a")} askerî teçhizat ve lojistik destek gönderdi.`, "dunya");
      return `${wName(X)} ile ilişki 12 puan arttı; ${wName(Y)} ile ilişki 20 puan geriledi.`;
    }
  }
  if (i === 1) {
    ittRelAdd(X, 4); ittRelAdd(Y, -6);
    if (S.wx && S.wx.c[C.id]) S.wx.c[C.id].med = -99;
    addNews(`Türkiye, ${C.n} hattında ateşkes çağrısı yaptı ve pakt ortağı ${ek(wName(X), "a")} diplomatik destek verdi.`, "dunya");
    return "Ortağın desteğini takdir etti; arabuluculuk kapısı açık. Dünya sekmesinden arabuluculuk yapabilirsin.";
  }
  ittRelAdd(X, -15);
  if (rngNext(S) < 0.5) {
    const A = ensureAg(); A.ag = A.ag.filter((a) => !(a.k === "pakt" && a.c === X));
    addNews(`${wName(X)}, Türkiye ile savunma paktını askıya aldı.`, "dunya");
    return `${wName(X)} paktı askıya aldı; ilişki 15 puan geriledi.`;
  }
  addNews(`${wName(X)}, Türkiye'nin tarafsız tutumundan duyduğu hayal kırıklığını dile getirdi.`, "dunya");
  return `${wName(X)} ile ilişki 15 puan geriledi; pakt şimdilik sürüyor.`;
}
EVENTS.push({
  id: "itt_cagri", chain: true, w: 0, cond: (d) => S.president === "p" && !!wxConf(d.c) && wxLv(d.c) === 3 && ittHasPakt(d.x), make: () => ({}),
  view: (d) => {
    const C = wxConf(d.c), X = wName(d.x), Y = wName(C.a === d.x ? C.b : C.a);
    return { icon: "shield", art: { lf: "TUR", rf: d.x }, title: `${X} yardım istiyor`, text: `${C.n} hattında çatışmalar savaşa dönüştü. Savunma paktı ortağımız ${X}, Ankara'dan destek istedi. Vereceğin karar paktın değerini ve bölgedeki dengeleri belirleyecek.`,
      choices: [
        { t: "Askerî teçhizat ve lojistik destek gönder", sub: `−${fmtMoney(TLD(ITT_AID))} devlet bütçesi · ${X} ile ilişki ++, ${Y} ile −− · milliyetçiler memnun` },
        { t: "Diplomatik destek ver, ateşkes çağır", sub: `${X} ile ilişki +, ${Y} ile − · arabuluculuk hemen açılır` },
        { t: "Tarafsız kal", sub: `${X} ile ilişki −− · pakt askıya alınabilir` },
      ] };
  },
  apply: (d, i) => ittCagriApply(d, i),
});

/* ---------- Göç dalgası ---------- */
const ITT_GOC = [
  { t: "Kapıları aç, geçici koruma ver", m: 2.5, n: 10, up: 0, rel: 6, eu: 3, g: { muh: 0.012, mil: -0.02, esn: -0.008, ucr: -0.006 }, open: 1 },
  { t: "Sınırda kamp kur, kontrollü kabul et", m: 1, n: 8, up: 10, rel: 2, eu: 1, g: { mil: -0.006, muh: 0.004 } },
  { t: "Sınırı kapat", m: 0, n: 4, up: 0, rel: -6, eu: -3, g: { mil: 0.015, muh: -0.008, kur: -0.006 } },
];
function ittGocStart(src) {
  const I = ensureItt(); if (I.goc || (I.gocT !== undefined && S.turn - I.gocT < 12)) return;
  I.gocT = S.turn;
  if (S.president === "p") { if (!S.chain.some((x) => x.id === "itt_goc")) S.chain.push({ at: S.turn + 2, id: "itt_goc", d: { c: src } }); }
  else ittGocApply(src, 1, true);
}
function ittGocApply(src, i, ai) {
  const I = ensureItt(), O = ITT_GOC[i], gov = ai ? S.president : "p", nm = wName(src);
  if (O.up) S.stateBud = Math.max(0, S.stateBud - TLD(O.up));
  I.goc = { c: src, end: S.turn + O.n, m: TLD(O.m), o: i, open: O.open || 0 };
  ittRelAdd(src, O.rel); ittRelAdd("EU", O.eu);
  gstAdd(gov, O.g);
  addNews([`Türkiye, ${nm} sınırına ulaşan sığınmacılara geçici koruma statüsü verdi.`, `${nm} sınırında kamplar kuruluyor; sığınmacılar kontrollü olarak kabul edilecek.`, `Türkiye, ${nm} sınırındaki geçişleri kapattı.`][i], "dunya");
  return [`${O.n} ay boyunca aylık ${fmtMoney(TLD(O.m))} devlet bütçesinden harcanacak. AB ile ilişki iyileşti.`, `Kamplar için ${fmtMoney(TLD(O.up))} ayrıldı; ${O.n} ay boyunca aylık ${fmtMoney(TLD(O.m))} gider var.`, `${nm} ve AB eleştirdi; milliyetçi seçmen kararı destekliyor.`][i];
}
EVENTS.push({
  id: "itt_goc", chain: true, w: 0, cond: (d) => S.president === "p" && !!wGeo(d.c) && !(S.world.itt && S.world.itt.goc), make: () => ({}),
  view: (d) => {
    const nm = wName(d.c);
    return { icon: "users", title: `${nm} sınırında göç dalgası`, text: `${ek(nm, "da")}ki çatışmalardan kaçan on binlerce kişi sınıra ulaştı. Bölgedeki valilikler ve AFAD, Ankara'nın kararını bekliyor. Karar bütçeyi, dış ilişkileri ve seçmenlerin tutumunu etkileyecek.`,
      choices: ITT_GOC.map((O, i) => ({ t: O.t, sub: [
        `Aylık ${fmtMoney(TLD(O.m))} × ${O.n} ay · AB ve ${nm} ile ilişki + · muhafazakârlar olumlu, milliyetçiler ve esnaf tepkili`,
        `${fmtMoney(TLD(O.up))} hemen, aylık ${fmtMoney(TLD(O.m))} × ${O.n} ay · dengeli tepki`,
        `Maliyet yok · AB ve ${nm} ile ilişki − · milliyetçiler memnun, muhafazakârlar rahatsız`,
      ][i] })) };
  },
  apply: (d, i) => ittGocApply(d.c, i),
});

/* ---------- BM Genel Kurulu oylamaları ----------
   yes: "evet" oyunun ilişkilere etkisi (all: tüm ülkeler, blok kodu ya da ülke kodu); "hayır" tersine ve daha zayıf işler.
   g: "evet" oyunun hükümet partisine seçmen gruplarındaki etkisi. bud: katkı payı (devlet bütçesi). */
const ITT_BM = [
  { id: "iklim", n: "İklim finansmanı fonu", t: "gelişmekte olan ülkelerin iklim değişikliğine uyumu için ortak bir finansman fonu kurulmasını", yes: { ab: 3, korfez: -2 }, g: { genc: 0.012, lai: 0.004, esn: -0.004 }, bud: 3 },
  { id: "nukleer", n: "Nükleer silahsızlanma çağrısı", t: "nükleer silahların tamamen ortadan kaldırılması için yeni bir antlaşma müzakeresi başlatılmasını", yes: { nato: -3, brics: 2 }, g: { muh: 0.006, genc: 0.006, mil: -0.006 } },
  { id: "siber", n: "Siber güvenlik normları", t: "devletlerin kritik altyapıya yönelik siber saldırılardan kaçınmasını öngören ortak normları", yes: { nato: 2, ab: 1, brics: -2 }, g: { genc: 0.004 } },
  { id: "gida", n: "Küresel gıda güvenliği", t: "tahıl ve gübre ticaretindeki engellerin kaldırılmasını ve gıda yardımlarının korunmasını", yes: { all: 1 }, g: { esn: 0.008, emk: 0.003 } },
  { id: "multeci", n: "Mülteci yükünün paylaşımı", t: "en çok mülteciye ev sahipliği yapan ülkelere uluslararası desteğin artırılmasını", yes: { korfez: 1, ab: -1 }, g: { muh: 0.006, mil: 0.004 } },
  { id: "deniz", n: "Deniz hukuku sözleşmesi çağrısı", t: "tüm ülkelerin Birleşmiş Milletler Deniz Hukuku Sözleşmesi'ne taraf olmasını", yes: { ab: 2, GRC: 5, CYP: 5 }, g: { mil: -0.02, lai: -0.004 } },
  { id: "insani", n: "İnsani yardım koridorları", t: "silahlı çatışma bölgelerinde insani yardım koridorlarının açık tutulmasını", yes: { all: 1 }, g: { muh: 0.01, kur: 0.004 }, conf: 1 },
  { id: "yz", n: "Yapay zekâda güvenlik ilkeleri", t: "yapay zekâ sistemlerinin güvenli ve denetlenebilir geliştirilmesi için ortak ilkeleri", yes: { ab: 2, USA: 1 }, g: { genc: 0.006 } },
  { id: "salgin", n: "Salgınlara hazırlık anlaşması", t: "salgınlara karşı aşı ve ilaç paylaşımını düzenleyen küresel bir anlaşmayı", yes: { all: 1, ab: 1 }, g: { emk: 0.006, genc: 0.003 }, bud: 2 },
];
const ITT_VOTE = ["Evet", "Hayır", "Çekimser"];
const ittBm = (id) => ITT_BM.find((x) => x.id === id);
const ittBlocName = (k) => (k === "all" ? "Dünya" : W_BLOCS[k] ? wBlocShort(k) : wName(k));
/* oyun bir ülkeye ya da bloka uygulanır */
function ittRelFx(spec, mul) {
  const W = ensureWorld();
  for (const k in spec) {
    const d = spec[k] * mul;
    if (!d) continue;
    const L = k === "all" ? Object.keys(W.rel) : W_BLOCS[k] ? [...W_BLOCS[k].set] : [k];
    for (const x of L) if (x !== W_TR) W.rel[x] = clamp(wRel(x) + d, -100, 100);
  }
}
/* seçeneğin kısa özeti: ilişkiler ve seçmen grupları */
function ittBmTxt(B, v) {
  const mul = [1, -0.7, 0][v], out = [];
  if (v === 2) return "Kimseyi kızdırmaz ama kararsız görünürsün · itibar −";
  const rel = Object.keys(B.yes).map((k) => [k, B.yes[k] * mul]).filter((x) => Math.abs(x[1]) >= 0.5);
  const up = rel.filter((x) => x[1] > 0).map((x) => ittBlocName(x[0])), dn = rel.filter((x) => x[1] < 0).map((x) => ittBlocName(x[0]));
  if (up.length) out.push(`${up.join(", ")} ile ilişki +`);
  if (dn.length) out.push(`${dn.join(", ")} ile ilişki −`);
  const gs = Object.keys(B.g).map((k) => [k, B.g[k] * mul]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 2);
  const gname = (k) => (GROUPS.find((g) => g.id === k) || { short: k }).short.toLocaleLowerCase("tr");
  const gp = gs.filter((x) => x[1] > 0).map((x) => gname(x[0])), gn = gs.filter((x) => x[1] < 0).map((x) => gname(x[0]));
  if (gp.length) out.push(`${gp.join(" ve ")} memnun`);
  if (gn.length) out.push(`${gn.join(" ve ")} rahatsız`);
  if (v === 0 && B.bud) out.push(`−${fmtMoney(TLD(B.bud))} katkı payı`);
  return out.join(" · ");
}
function ittBmApply(d, v, ai) {
  const B = ittBm(d.b), I = ensureItt(), gov = ai ? S.president : "p", P = party(gov) || PL();
  if (v === 0) { ittRelFx(B.yes, 1); gstAdd(gov, B.g); gainBrand(0.004, P); if (B.bud) S.stateBud = Math.max(0, S.stateBud - TLD(B.bud)); }
  else if (v === 1) { ittRelFx(B.yes, -0.7); gstAdd(gov, B.g, -0.7); gainBrand(-0.001, P); }
  else gainBrand(-0.003, P);
  I.bm.unshift({ b: B.id, v, t: S.turn }); I.bm = I.bm.slice(0, 6);
  const pass = v === 1 ? rngNext(S) < 0.6 : rngNext(S) < 0.85;
  addNews(`BM Genel Kurulu “${B.n}” kararını ${pass ? "kabul etti" : "reddetti"}; Türkiye “${ITT_VOTE[v].toLocaleLowerCase("tr")}” oyu kullandı.`, "dunya");
  return ["Oyun, destekleyen ülkelerde olumlu karşılandı.", "Karşı oyun destekleyen ülkelerde tepki çekti; karşı çıkanlar memnun.", "Çekimser oy dikkat çekmedi."][v];
}
/* yapay zekâ hükümetinin oyu: çoğunlukla evet; deniz hukukunda hayır, silahsızlanmada çekimser */
function ittBmAI() {
  const I = ensureItt(), used = new Set(I.bm.filter((x) => S.turn - x.t < 18).map((x) => x.b));
  const pool = ITT_BM.filter((B) => !used.has(B.id) && (!B.conf || WX_CONF.some((C) => wxLv(C.id) >= 2)));
  if (!pool.length) return;
  const B = pool[Math.floor(rngNext(S) * pool.length)];
  ittBmApply({ b: B.id }, B.id === "deniz" ? 1 : B.id === "nukleer" ? 2 : 0, true);
}
EVENTS.push({
  id: "itt_bm", w: 0.9, cond: () => S.president === "p" && S.turn > 3,
  make: () => {
    const I = ensureItt(), used = new Set(I.bm.filter((x) => S.turn - x.t < 18).map((x) => x.b));
    const pool = ITT_BM.filter((B) => !used.has(B.id) && (!B.conf || WX_CONF.some((C) => wxLv(C.id) >= 2)));
    if (!pool.length) return null;
    return { b: pool[Math.floor(rngNext(S) * pool.length)].id };
  },
  view: (d) => {
    const B = ittBm(d.b);
    return { icon: "globe", art: { lf: "TUR" }, title: `BM oylaması: ${B.n}`, text: `Birleşmiş Milletler Genel Kurulu, ${B.t} öngören karar tasarısını oyluyor. Türkiye'nin oyu müttefiklerde ve içeride yakından izleniyor.`,
      choices: ITT_VOTE.map((t, v) => ({ t, sub: ittBmTxt(B, v) })) };
  },
  apply: (d, v) => ittBmApply(d, v),
});

/* ---------- Aylık ---------- */
function ittTurn() {
  const I = ensureItt(); if (!I) return;
  const me = S.president === "p";
  // yaptırımların süresi dolar; ilişki düzelince ya da savaş bitince erken kalkar
  for (const c in I.i) {
    const x = I.i[c], warOver = x.why === "savas" && x.w && typeof dvAtWar === "function" && dvLive() && !dvAtWar(DS.me, x.w);
    if (S.turn >= x.end || (x.r !== undefined && ittRel(c) > x.r) || (warOver && S.turn - x.t0 >= 6 && rngNext(S) < 0.25)) {
      delete I.i[c];
      addNews(`${ittName(c)}, Türkiye'ye yönelik yaptırımları kaldırdı.`, "dunya");
    }
  }
  // ilişkiler çok kötüyse büyük güçler yaptırım uygulayabilir
  for (const c of ["EU", "USA", "RUS", "CHN"]) if (!I.i[c] && I.o[c] === undefined && ittRel(c) < -55 && rngNext(S) < 0.04) ittSanctionTR(c, "iliski", rndInt(S, 9, 18));
  // göç dalgasının aylık gideri
  if (I.goc) {
    if (S.turn >= I.goc.end) { addNews(`${wName(I.goc.c)} sınırındaki göç dalgası yatıştı; kamplardaki nüfus dengelendi.`, "dunya"); I.goc = null; }
    else if (I.goc.m) { if (S.stateBud >= I.goc.m) S.stateBud -= I.goc.m; else S.eco.boost -= 0.003; }
  }
  // Türkiye'nin kendi savaşı: sınır komşusundan göç
  if (typeof dvLive === "function" && dvLive() && !I.goc) {
    const nb = new Set(dvNeighbors(DS.me, false));
    for (const w of dvWarsOf(DS.me)) {
      if (S.turn - w.t0 < 2 || rngNext(S) > 0.3) continue;
      const src = dvSides(w).them.find((c) => nb.has(c) && wGeo(c));
      if (src) { ittGocStart(src); break; }
    }
  }
  // yapay zekâ hükümeti: BM oyları, yaptırımlar
  if (!me) {
    if (S.turn > 3 && rngNext(S) < 0.06) ittBmAI();
    for (const c in I.o) if (ittRel(c) > -20 && rngNext(S) < 0.2) ittLift(c);
    if (rngNext(S) < 0.02) {
      const bad = Object.keys(W_KEY).filter((c) => wGeo(c) && wRel(c) < -65 && I.o[c] === undefined && !ittHasPakt(c));
      if (bad.length) ittImpose(bad[0], true);
    }
  }
}

/* ---------- Eylemler (ülke dosyası) ---------- */
W_ACTS.push(
  { id: "yaptir", n: "Yaptırım uygula", ic: "lock", ap: 2, d: "Ticareti kısıtla: ilişki sert bozulur, anlaşmalar askıya alınır, karşı yaptırım gelebilir.", ok: (id) => S.president === "p" && id !== "CYN" && !ittSnc(id).o && !ittHasPakt(id), cost: () => 0, cd: 3 },
  { id: "yaptirk", n: "Yaptırımı kaldır", ic: "check", ap: 1, d: "Yaptırımları kaldır: ilişki düzelmeye başlar, karşı yaptırım da kalkar.", ok: (id) => S.president === "p" && S.world.itt && S.world.itt.o[id] !== undefined, cost: () => 0 },
);
/* js/dunya.js worldAct: eylem puanı düşüldükten sonra */
function ittAct(aid, id) {
  if (aid === "yaptir") { ittImpose(id); const I = ensureItt(); return { ok: true, msg: `${wName(id)} ile ilişki 25 puan geriledi.${I.i[id] ? " Karşı yaptırım geldi." : ""}` }; }
  if (aid === "yaptirk") { ittLift(id); return { ok: true, msg: `Yaptırımlar kaldırıldı; ${wName(id)} ile ilişki 8 puan arttı.` }; }
  return null;
}

/* ---------- Panel ---------- */
function ittChip(id, extra = "") {
  const inner = `${flagSVG(id, 14)}${esc(ittName(id))}${extra ? `<em class="num">${extra}</em>` : ""}`;
  return id === "EU" ? `<span class="chip w-chip">${inner}</span>` : `<button class="chip w-chip" data-a="wsel" data-id="${id}">${inner}</button>`;
}
/* Dünya sekmesi: ittifaklar, yaptırımlar, göç ve BM */
function ittOverviewHTML() {
  const I = ensureItt(); if (!I) return "";
  const pk = ittPacts(), so = Object.keys(I.o), si = Object.keys(I.i);
  const eco = ittEcoBonus(), risk = ittRisk(), last = I.bm[0];
  let h = `<div class="card itt-card"><h3>${icon("shield")} İttifaklar ve yaptırımlar</h3>`;
  h += `<h4>Savunma paktları <small class="muted">NATO üyeliğine ek olarak</small></h4><div class="w-chips">${pk.length ? pk.map((c) => ittChip(c)).join("") : `<span class="muted" style="font-size:max(13.5px,var(--fm))">Yok</span>`}</div>`;
  if (so.length || si.length) {
    h += `<h4>Yaptırımlar</h4><div class="w-chips">${so.map((c) => ittChip(c, "uyguluyoruz")).join("")}${si.map((c) => ittChip(c, `${I.i[c].end - S.turn} ay`)).join("")}</div>`;
    h += `<div class="mk-tr"><div><small>Büyüme etkisi</small><b class="num">${ecoShiftTxt(eco)}</b></div><div><small>Risk primi</small><b class="num">+${Math.round(risk)} bp</b></div></div>`;
  }
  if (I.goc) h += `<p class="itt-goc">${icon("users", 15)} <span>${esc(wName(I.goc.c))} sınırında göç: ${["kapılar açık", "kontrollü kabul", "sınır kapalı"][I.goc.o]} · ${I.goc.end - S.turn} ay${I.goc.m ? ` · aylık ${fmtMoney(I.goc.m)}` : ""}</span></p>`;
  if (last) h += `<p class="muted itt-bm">${icon("globe", 14)} <span>Son BM oyu: “${esc(ittBm(last.b).n)}” · <b>${ITT_VOTE[last.v]}</b></span></p>`;
  if (!pk.length && !so.length && !si.length && !I.goc && !last) h += `<p class="muted" style="margin:0;font-size:max(13.5px,var(--fm))">Cumhurbaşkanı olunca müzakere masasından savunma paktı imzalayabilir, ülke dosyasından yaptırım uygulayabilirsin.</p>`;
  return h + `</div>`;
}
/* ülke dosyası: pakt ve yaptırım durumu */
function ittDossierHTML(cid) {
  const I = S.world && S.world.itt; if (!I || cid === W_TR) return "";
  const s = ittSnc(cid), pk = ittHasPakt(cid), out = [];
  if (pk) out.push(`<span class="chip itt-ok">${icon("shield", 13)} Savunma paktı ortağı</span>`);
  if (s.o) out.push(`<span class="chip itt-bad">${icon("lock", 13)} Türkiye yaptırım uyguluyor</span>`);
  if (s.i) out.push(`<span class="chip itt-bad">${icon("lock", 13)} Türkiye'ye yaptırım · ${s.i.end - S.turn} ay</span>`);
  return out.length ? `<div class="w-chips itt-st">${out.join("")}</div>` : "";
}

/* ---------- Olay çizimleri ---------- */
/* sınırda çadır kampı: tel örgü, çadırlar, yürüyen insanlar */
if (typeof EV_ART !== "undefined") {
  EV_ART.kamp = (g, o) => {
    let t = "";
    for (let i = 0; i < 9; i++) { const x = 150 + i * 19 + (i % 2) * 6, y = 78 + (i % 3) * 7, w = 18 + (i % 3) * 3; t += `<path d="M${x - w / 2} ${y} L${x} ${y - w * 0.62} L${x + w / 2} ${y}z" fill="${i % 3 ? "#e9eef2" : "#cfe0ea"}" stroke="#8aa1b1" stroke-width=".8"/><path d="M${x} ${y} L${x} ${y - w * 0.62}" stroke="#8aa1b1" stroke-width=".7"/>`; }
    let p = "";
    for (let i = 0; i < 7; i++) { const x = 22 + i * 15, y = 92 + (i % 2) * 4, c = ["#5b6b7a", "#8a5a44", "#4f6d5a", "#6b5b95"][i % 4]; p += `<circle cx="${x}" cy="${y - 13}" r="2.6" fill="#3a2c20"/><rect x="${x - 2.6}" y="${y - 10.5}" width="5.2" height="9" rx="2" fill="${c}"/><path d="M${x - 1.6} ${y - 1.5} l-1 5 M${x + 1.6} ${y - 1.5} l1 5" stroke="#3a2c20" stroke-width="1.3"/>`; }
    let f = "";
    for (let x = 128; x <= 136; x += 8) f += `<path d="M${x} 104 V50" stroke="#6b6f73" stroke-width="2"/>`;
    for (let y = 56; y <= 100; y += 9) f += `<path d="M126 ${y} H138" stroke="#9aa0a5" stroke-width="1" stroke-dasharray="2 2"/>`;
    return `${_E.bg(g, "#9fc1d8", "#e6dcc8")}${_E.sun(40, 20, 9, "#fff3c4")}<path d="M0 66 Q80 52 160 64 T320 58 V120 H0z" fill="#c9b58e"/><path d="M0 84 Q100 74 200 84 T320 80 V120 H0z" fill="#b39d74"/>${t}${f}${p}<path d="M246 40 V18" stroke="#3b2a1a" stroke-width="1.4"/><path d="M246.6 18 h16 v10 h-16z" fill="#e30a17"/><circle cx="252" cy="23" r="2.6" fill="#fff"/><circle cx="253" cy="23" r="2.1" fill="#e30a17"/>`;
  };
}
if (typeof EV_THEME !== "undefined") Object.assign(EV_THEME, { itt_cagri: ["diplomasi"], itt_goc: ["kamp"], itt_bm: ["diplomasi"] });

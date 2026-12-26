/* SANDIK — Ar-Ge: savunma sanayii, sanayi ve enerji teknolojileri.
   Üç alanda beşer kademe vardır. Bir seferde bir proje yürür; hızı Ar-Ge bütçesine, sanayi kademesine, savunma ve
   maden ortaklıklarına bağlıdır, Batı'nın yaptırımları yavaşlatır. Cumhurbaşkanıyken projeyi ve bütçeyi sen seçersin;
   değilken hükümet (yapay zekâ) yürütür. Savunma kademeleri birliklerin gücünü artırır, bakımı ve tümen toplamayı
   ucuzlatır, ihracat geliri getirir; sanayi büyümeyi artırır; enerji ithalat faturasını düşürür.
   Türkiye bugünkü düzeyiyle başlar; etkiler başlangıç düzeyine göre hesaplanır. Adlar geneldir, ürün adı yoktur. */

const TC = {
  sav: { n: "Savunma sanayii", s: "Savunma", ic: "shield", c: "#9a4a3e", lv: [
    { n: "Yerli zırhlı araç ve piyade silahları", fx: "Birlik gücü +%5 · bakım ve tümen −%4", m: 4 },
    { n: "Silahlı insansız hava araçları", fx: "Birlik gücü +%7 · ihracat artar", m: 6 },
    { n: "Yerli tank ve obüs", fx: "Birlik gücü +%6 · bakım ve tümen −%4", m: 8 },
    { n: "Katmanlı hava savunma", fx: "Topraklarımıza saldıranın gücü −%12", m: 10 },
    { n: "Milli muharip uçak", fx: "Birlik gücü +%8 · caydırıcılık · ihracat artar", m: 12 },
  ] },
  san: { n: "Sanayi ve teknoloji", s: "Sanayi", ic: "factory", c: "#2f6f9f", lv: [
    { n: "Organize sanayi ve ihracat teşviki", fx: "Büyüme +0,1 puan", m: 4 },
    { n: "Yerli elektronik ve otomotiv", fx: "Büyüme +0,1 puan · Ar-Ge hızı +%8", m: 6 },
    { n: "Yarı iletken ve çip üretimi", fx: "Büyüme +0,15 puan · ordu bakımı −%4", m: 8 },
    { n: "Robotik ve yapay zekâ", fx: "Büyüme +0,15 puan · Ar-Ge hızı +%8", m: 10 },
    { n: "Uzay ve uydu sanayii", fx: "Büyüme +0,2 puan · birlik gücü +%3 (keşif)", m: 12 },
  ] },
  enr: { n: "Enerji", s: "Enerji", ic: "bolt", c: "#b5841c", lv: [
    { n: "Rüzgâr ve güneş yatırımları", fx: "Doğal gaz ithalatı −%5", m: 4 },
    { n: "Yerli gaz sahaları ve depolama", fx: "Doğal gaz ithalatı −%7", m: 6 },
    { n: "Nükleer santral", fx: "Doğal gaz ithalatı −%8 · petrol −%2", m: 8 },
    { n: "Akıllı şebeke ve batarya", fx: "Doğal gaz −%5 · petrol −%4 (elektrikli ulaşım)", m: 10 },
    { n: "Yeni nesil reaktör ve yeşil hidrojen", fx: "Doğal gaz −%7 · petrol −%8", m: 12 },
  ] },
};
const TC_ORDER = ["sav", "san", "enr"];
/* birikimli etkiler (kademe 0–5) */
const TC_Q = [0, 0.05, 0.12, 0.18, 0.18, 0.26]; // birlik gücü
const TC_UP = [0, 0.04, 0.04, 0.08, 0.08, 0.08]; // bakım ve tümen indirimi
const TC_GROW = [0, 0.1, 0.2, 0.35, 0.5, 0.7]; // büyüme (puan)
const TC_GAS = [0, 0.05, 0.12, 0.2, 0.25, 0.32], TC_OIL = [0, 0, 0, 0.02, 0.06, 0.14];
const TC_EXP = [0, 0.5, 1.5, 2.2, 3, 5]; // savunma ihracatı, aylık (TLD)
/* Ar-Ge bütçesi: hız çarpanı ve aylık maliyet (TLD) */
const TC_FUND = [
  { n: "Kısıtlı", sp: 0.6, c: 1.5 },
  { n: "Normal", sp: 1, c: 3 },
  { n: "Seferberlik", sp: 1.7, c: 6.5 },
];

function ensureTech() {
  if (!S.tech) {
    // bugünkü düzey: zırhlı araçlar ve insansız hava araçları, sanayi bölgeleri, yenilenebilir enerji ve yerli gaz;
    // nükleer santralin ilk ünitesi tamamlanmak üzere
    const lv = { sav: 2, san: 1, enr: 2 };
    S.tech = { lv, lv0: { ...lv }, cur: "enr", pr: 6, fund: 1, ex: 0, fair: 0, stall: 0 };
  }
  return S.tech;
}
const tcLv = (k) => ensureTech().lv[k] || 0;
/* kademe dizisinde başlangıca göre kazanç */
const tcGain = (arr, k) => { const T = ensureTech(); return arr[T.lv[k] || 0] - arr[T.lv0[k] || 0]; };
const tcNext = (k) => { const l = tcLv(k); return l < 5 ? TC[k].lv[l] : null; };

/* ---------- etkiler ---------- */
/* Türk birliklerinin gücü (ordu.js dvPower) */
function tcQ() {
  if (!S || !S.tech) return 1;
  const T = S.tech, q = (l) => 1 + TC_Q[l] + (T.lv.san >= 5 && l === T.lv.sav ? 0.03 : 0);
  return q(T.lv.sav) / (1 + TC_Q[T.lv0.sav] + (T.lv0.san >= 5 ? 0.03 : 0));
}
/* bakım ve tümen maliyeti çarpanı */
function tcUp() {
  if (!S || !S.tech) return 1;
  const T = S.tech, d = (lv) => TC_UP[lv.sav] + (lv.san >= 3 ? 0.04 : 0);
  return Math.max(0.7, 1 - (d(T.lv) - d(T.lv0)));
}
/* katmanlı hava savunma: topraklarımızda saldıranın gücü */
const tcAD = () => (S && S.tech && S.tech.lv.sav >= 4 && S.tech.lv0.sav < 4 ? 0.88 : 1);
/* büyüme (worldEcoBonus ile aynı ölçek: 0,08 = 1 puan) */
const tcEcoBonus = () => (S && S.tech ? tcGain(TC_GROW, "san") * 0.08 : 0);
/* enerji ithalatındaki azalma (ekonomi.js trEnergy) */
const tcGasCut = () => (S && S.tech ? Math.max(0, tcGain(TC_GAS, "enr")) : 0);
const tcOilCut = () => (S && S.tech ? Math.max(0, tcGain(TC_OIL, "enr")) : 0);

/* ---------- hız ---------- */
function tcPartners(k) {
  if (typeof agOf !== "function" || !S.world) return [];
  const A = typeof ensureAg === "function" ? ensureAg() : null; if (!A) return [];
  const want = k === "sav" ? ["savunma", "pakt"] : k === "san" ? ["maden", "yatirim"] : ["tedarik"];
  return [...new Set(A.ag.filter((a) => want.includes(a.k) && (typeof agLive !== "function" || agLive(a))).map((a) => a.c))];
}
function tcWest() { return typeof ittSnc === "function" && (ittSnc("EU").i || ittSnc("USA").i); }
function tcSpeedParts(k) {
  const T = ensureTech(), out = [];
  const f = TC_FUND[T.fund] || TC_FUND[1];
  out.push([`Bütçe: ${f.n.toLocaleLowerCase("tr")}`, f.sp]);
  const s = (T.lv.san >= 2 ? 0.08 : 0) + (T.lv.san >= 4 ? 0.08 : 0);
  if (s) out.push(["Sanayi", 1 + s]);
  const pn = Math.min(3, tcPartners(k).length);
  if (pn && k !== "enr") out.push(["Ortaklıklar", 1 + pn * (k === "sav" ? 0.1 : 0.08)]);
  if (tcWest() && k !== "enr") out.push(["Yaptırımlar", k === "sav" ? 0.7 : 0.85]);
  if (typeof dvLive === "function" && dvLive() && k === "sav" && dvWarsOf(DS.me).length) out.push(["Savaş seferberliği", 1.15]);
  return out;
}
const tcSpeed = (k) => tcSpeedParts(k).reduce((m, [, x]) => m * x, 1);
const tcMonthsLeft = () => { const T = ensureTech(); if (!T.cur) return 0; const L = tcNext(T.cur); return L ? Math.max(1, Math.ceil((L.m - T.pr) / Math.max(0.1, tcSpeed(T.cur)))) : 0; };

/* ---------- savunma ihracatı ---------- */
function tcBuyers() {
  const set = new Set(tcPartners("sav"));
  // insansız hava araçları ve zırhlı araçlar birçok ülkeye satılır: iyi ilişkideki ülkeler
  if (S.world) for (const c of ["AZE", "PAK", "QAT", "UKR", "IDN", "MYS", "SAU", "ARE", "MAR", "NGA", "POL", "ROU"]) if ((S.world.rel[c] || 0) >= 45) set.add(c);
  return [...set].filter((c) => !(typeof ittSnc === "function" && (ittSnc(c).o || ittSnc(c).i)));
}
function tcExport() {
  const T = ensureTech(), b = tcBuyers().length;
  let v = TC_EXP[T.lv.sav] * (1 + 0.06 * Math.min(8, b));
  if (T.fair > S.turn) v *= 1.25;
  if (tcWest()) v *= 0.7;
  return TLD(v);
}

/* ---------- ay sonu ---------- */
function tcAIPick() {
  const T = ensureTech();
  const war = typeof dvLive === "function" && dvLive() && dvWarsOf(DS.me).length > 0;
  if (war && T.lv.sav < 5) return "sav";
  const open = TC_ORDER.filter((k) => T.lv[k] < 5);
  if (!open.length) return null;
  return open.sort((a, b) => T.lv[a] - T.lv[b] || ["enr", "san", "sav"].indexOf(a) - ["enr", "san", "sav"].indexOf(b))[0];
}
function tcTurn() {
  const T = ensureTech(), me = S.president === "p";
  // savunma ihracatı devlet bütçesine (iktidardayken)
  T.ex = tcExport();
  if (me && T.ex > 0) S.stateBud += T.ex;
  if (!me) { if (T.fund > 1) T.fund = 1; if (!T.cur) T.cur = tcAIPick(); }
  if (!T.cur) return;
  const L = tcNext(T.cur); if (!L) { T.cur = null; T.pr = 0; return; }
  if (me) {
    const c = TLD((TC_FUND[T.fund] || TC_FUND[1]).c);
    if (S.stateBud < c) { if (!T.stall) addNews("Ar-Ge projesi ödenek yetmediği için bu ay ilerlemedi.", "ekonomi"); T.stall = 1; return; }
    S.stateBud -= c; T.stall = 0;
  }
  T.pr = +(T.pr + tcSpeed(T.cur)).toFixed(3);
  if (T.pr >= L.m) tcDone(T.cur, me);
}
function tcDone(k, me) {
  const T = ensureTech(), l = T.lv[k], L = TC[k].lv[l];
  T.lv[k] = l + 1; T.pr = 0; T.cur = null;
  addNews(`Ar-Ge: ${L.n} tamamlandı (${TC[k].n.toLocaleLowerCase("tr")}, ${l + 1}. kademe).`, "ekonomi");
  if (typeof dvRefresh === "function" && typeof dvLive === "function" && dvLive()) DS.fin = dvFinCalc();
  if (me) {
    if (S.chain && !S.chain.some((x) => x.id === "tc_tor")) S.chain.push({ at: S.turn + 1, id: "tc_tor", d: { k, l } });
  } else T.cur = tcAIPick();
}

/* ---------- eylemler ---------- */
function tcStart(k) {
  const T = ensureTech();
  if (S.president !== "p") return { ok: false, msg: "Ar-Ge projelerini hükümet seçer." };
  if (!TC[k] || T.lv[k] >= 5) return { ok: false, msg: "Bu alanda bütün kademeler tamamlandı." };
  if (T.cur === k) return { ok: false, msg: "Bu proje zaten sürüyor." };
  if (T.cur && T.pr > 0) {
    // yarım kalan proje: ilerlemenin yarısı korunur, sonra kaldığı yerden sürer
    T.keep = T.keep || {}; T.keep[T.cur] = +(T.pr / 2).toFixed(2);
  }
  T.cur = k; T.pr = (T.keep && T.keep[k]) || 0; if (T.keep) delete T.keep[k];
  return { ok: true, msg: `Ar-Ge: ${tcNext(k).n} projesi başladı (yaklaşık ${tcMonthsLeft()} ay).` };
}
function tcFund(i) {
  const T = ensureTech();
  if (S.president !== "p") return { ok: false, msg: "Ar-Ge bütçesini hükümet belirler." };
  T.fund = clamp(i, 0, 2);
  return { ok: true, msg: `Ar-Ge bütçesi: ${TC_FUND[T.fund].n} (aylık ${fmtMoney(TLD(TC_FUND[T.fund].c))}).` };
}

/* ---------- açılış töreni ---------- */
const TC_TOR = [
  { t: "Görkemli bir törenle tanıt", c: 2, g: { mil: 0.02, muh: 0.008 } },
  { t: "Uluslararası fuarda tanıt", c: 1, g: { mil: 0.008 } },
  { t: "Sade bir açılışla hizmete al", c: 0, g: { mil: 0.004 } },
];
EVENTS.push({
  id: "tc_tor", chain: true, w: 0, cond: (d) => S.president === "p" && !!TC[d.k], make: () => ({}),
  view: (d) => {
    const L = TC[d.k].lv[d.l], sav = d.k === "sav";
    return { icon: TC[d.k].ic, theme: { sav: "hangar", san: "fabrika", enr: "enerji" }[d.k], title: `${L.n}: proje tamamlandı`, text: `${TC[d.k].n} alanındaki proje tamamlandı: ${L.n.toLocaleLowerCase("tr")} hizmete girmeye hazır. Mühendisler ve işçiler törene davet edildi; nasıl tanıtılacağı kamuoyunda ve dış piyasalarda karşılık bulacak.`,
      choices: [
        { t: TC_TOR[0].t, sub: `${fmtMoney(TLD(TC_TOR[0].c))} devlet bütçesi · milliyetçiler ve muhafazakârlar memnun` },
        { t: TC_TOR[1].t, sub: sav ? `${fmtMoney(TLD(TC_TOR[1].c))} · savunma ihracatı 12 ay %25 artar · alıcılarla ilişki +` : `${fmtMoney(TLD(TC_TOR[1].c))} · yabancı yatırımcı ilgisi: büyümeye kısa süreli katkı` },
        { t: TC_TOR[2].t, sub: "Maliyet yok · daha az ses getirir" },
      ] };
  },
  apply: (d, i) => {
    const T = ensureTech(), O = TC_TOR[i], L = TC[d.k].lv[d.l];
    if (O.c) S.stateBud = Math.max(0, S.stateBud - TLD(O.c));
    gstAdd("p", O.g);
    if (i === 1) {
      if (d.k === "sav") { T.fair = S.turn + 12; for (const c of tcBuyers().slice(0, 6)) if (typeof ittRelAdd === "function") ittRelAdd(c, 3); return "Fuarda yoğun ilgi: savunma ihracatı bir yıl boyunca artacak."; }
      if (S.eco) S.eco.boost = (S.eco.boost || 0) + 0.012;
      return "Yabancı yatırımcılar ilgi gösterdi; yeni yatırımlar büyümeyi destekleyecek.";
    }
    if (i === 0) return `${L.n} görkemli bir törenle tanıtıldı; milliyetçi ve muhafazakâr seçmen memnun.`;
    return `${L.n} sade bir açılışla hizmete alındı.`;
  },
});

/* ---------- Ordu › Sanayi bölümü ---------- */
function tcPips(k) { const l = tcLv(k); return `<span class="tc-pips" aria-label="${l} / 5 kademe">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < l ? "on" : ""}${i === l && ensureTech().cur === k ? " go" : ""}"></i>`).join("")}</span>`; }
/* özet kartı: yürüyen proje, bütçe ve hız */
function tcHeadCard() {
  const T = ensureTech(), me = S.president === "p", k = T.cur, L = k && tcNext(k);
  let h = `<div class="card tc-head"><h3>${icon("atom")} Ar-Ge</h3>`;
  if (L) {
    h += `<div class="tc-cur"><span class="tc-ic" style="--c:${TC[k].c}">${icon(TC[k].ic, 18)}</span><div><small class="muted">${esc(TC[k].n)} · ${tcLv(k) + 1}. kademe</small><b>${esc(L.n)}</b></div><em class="num">${tcMonthsLeft()} ay</em></div>
      ${dvBar(T.pr, L.m, TC[k].c)}
      <p class="tc-sp muted">${tcSpeedParts(k).map(([n, x]) => `${esc(n)} ×${nfTR1.format(x)}`).join(" · ")}${T.stall ? ` · <span class="down">ödenek yetmedi</span>` : ""}</p>`;
  } else h += `<p class="muted" style="margin:4px 0 0;font-size:max(13.5px,var(--fm))">${me ? "Yürüyen proje yok: bir alan seçip Araştır’a dokun." : "Hükümet yeni projeyi seçiyor."}</p>`;
  h += `<div class="tc-fund" role="group" aria-label="Ar-Ge bütçesi">${TC_FUND.map((f, i) => `<button class="chip${T.fund === i ? " on" : ""}" data-a="tcfund" data-i="${i}"${me ? "" : " disabled"}>${esc(f.n)} <small>${fmtMoney(TLD(f.c))}/ay</small></button>`).join("")}</div>`;
  return h + `</div>`;
}
/* üç alanın kartları ve savunma ihracatı */
function tcHTML() {
  const T = ensureTech(), me = S.president === "p";
  let h = "";
  for (const k of TC_ORDER) {
    const X = TC[k], l = T.lv[k], N = tcNext(k), run = T.cur === k;
    const done = X.lv.slice(0, l).map((x) => x.n);
    h += `<div class="card tc-track" style="--c:${X.c}"><div class="tc-th"><span class="tc-ic">${icon(X.ic, 18)}</span><h3>${esc(X.n)}</h3>${tcPips(k)}</div>
      ${N ? `<div class="tc-next"><b>${esc(N.n)}</b><small>${esc(N.fx)} · ${Math.ceil(N.m / Math.max(0.1, tcSpeed(k)))} ay</small></div>` : `<p class="tc-next"><b>Bütün kademeler tamamlandı</b></p>`}
      ${done.length ? `<p class="tc-done muted" title="${esc(done.join(" · "))}">${icon("check", 13)} ${esc(done[done.length - 1])}${done.length > 1 ? ` <span>+${done.length - 1}</span>` : ""}</p>` : ""}
      ${N ? `<button class="btn small${run ? "" : " primary"}" data-a="tcres" data-k="${k}"${!me || run ? " disabled" : ""}>${run ? `${icon("check", 14)} Sürüyor` : `${icon("atom", 14)} Araştır`}</button>` : ""}</div>`;
  }
  const B = tcBuyers();
  h += `<div class="card tc-exp"><h3>${icon("plane")} Savunma ihracatı</h3><div class="w-reg-st dv-st4">${dvStat(fmtMoney(T.ex || tcExport()), "aylık gelir")}${dvStat(B.length, "alıcı ülke")}${dvStat(`×${nfTR1.format(tcQ())}`, "birlik gücü")}${dvStat(`−%${Math.round((1 - tcUp()) * 100)}`, "bakım")}</div>
    ${B.length ? `<div class="w-chips">${B.slice(0, 6).map((c) => `<span class="chip">${flagSVG(c, 16)} ${esc(wName(c))}</span>`).join("")}${B.length > 6 ? `<span class="chip">+${B.length - 6}</span>` : ""}</div>` : ""}
    <small class="muted">${me ? "Gelir her ay devlet bütçesine yazılır." : "Gelir hükümetin bütçesine yazılır."}${T.fair > S.turn ? ` Fuar etkisi: ${T.fair - S.turn} ay.` : ""}${tcWest() ? " Batı yaptırımları ihracatı ve savunma Ar-Ge'sini yavaşlatıyor." : ""}</small></div>`;
  return h;
}
function tcClick(b) {
  const a = b.dataset.a;
  if (a === "tcres") return tcStart(b.dataset.k);
  if (a === "tcfund") return tcFund(+b.dataset.i);
  return null;
}

/* ---------- olay çizimi: hangar ---------- */
if (typeof EV_ART !== "undefined") {
  EV_ART.hangar = (g, o) => {
    // hangar kapısı, içinde insansız hava aracı; önünde zırhlı araç
    const uav = `<g transform="translate(160 52)"><path d="M-46 0 L46 0 L40 3 L-40 3z" fill="#c9ced3"/><path d="M-10 -2 Q0 -8 14 -2 L16 4 L-10 4z" fill="#dfe3e6"/><path d="M18 1 L34 -6 L36 -5 L24 2z" fill="#b8bec4"/><circle cx="-10" cy="1" r="1.5" fill="#596470"/></g>`;
    const apc = `<g transform="translate(232 90)"><rect x="-26" y="-14" width="48" height="12" rx="3" fill="#6b7a4c"/><path d="M-18 -14 l6 -7 h18 l6 7z" fill="#7d8c59"/><rect x="2" y="-24" width="20" height="2.6" fill="#55633b"/>${[-18, -6, 6, 16].map((x) => `<circle cx="${x}" cy="0" r="4.6" fill="#2d3136"/>`).join("")}</g>`;
    return `${_E.bg(g, "#8fb1c9", "#d9e3ea")}${_E.ground(84, "#9aa3a9")}<path d="M86 84 V36 Q160 6 234 36 V84z" fill="#5d6770"/><path d="M98 84 V42 Q160 18 222 42 V84z" fill="#2f363c"/>${uav}<rect x="98" y="66" width="124" height="18" fill="#3a4248"/>${apc}${_E.cflag(56, 44, "TUR", 1.1) || ""}<path d="M0 104 H320" stroke="#c7cdd2" stroke-width="2" stroke-dasharray="14 10"/>`;
  };
}
if (typeof EV_THEME !== "undefined") EV_THEME.tc_tor = ["hangar"];

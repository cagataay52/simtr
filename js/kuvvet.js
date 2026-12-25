/* SANDIK — Deniz ve hava kuvvetleri.
   Türkiye'nin üç filosu (Karadeniz, Ege, Akdeniz) ve hava kuvvetleri soyut güç puanlarıyla tutulur. Savaşta her ay
   denizde ve havada çarpışma olur; güç oranı denetimi belirler. Deniz üstünlüğü karşı tarafı abluka altına alır
   (muharebe gücü düşer, savaş skoru artar); denizi kaybetmek ticaret yollarını keser (büyüme ve muharebe gücü düşer).
   Hava kuvvetlerinin görevi seçilir: hava üstünlüğü (düşman uçaklarını yıpratır), yakın destek (muharebe gücü) ya da
   ikmal (düşman topraklarındaki birliklere). Yeni gemi ve hava filosu savunma fonundan alınır ve birkaç ayda
   hizmete girer; yerli savunma sanayii (js/teknoloji.js) ucuzlatır, milli muharip uçak hava gücünü artırır.
   Barışta hasarlı gemi ve uçaklar onarılır. Sözcükler yansızdır; sivillere yönelik eylem yoktur. */

const FL_SEA = {
  kdz: { n: "Karadeniz", x: 558, y: 150 },
  ege: { n: "Ege", x: 540.2, y: 165 },
  akd: { n: "Akdeniz", x: 553.5, y: 173.5 },
};
const FL_ORDER = ["kdz", "ege", "akd"];
/* Karadeniz'den Boğazlar ve Ege üzerinden Akdeniz'e deniz yolu */
const FL_LANE = [[558, 150], [548.6, 153.1], [545.6, 155.9], [541.6, 158.4], [540.2, 165], [545, 171.4], [553.5, 173.5]];
/* bu denizlerdeki donanmalar ve hava kuvvetleri (Türkiye'nin hava kuvvetleri = 100): yaklaşık, yalnız oyun dengesi içindir */
const FL_NAVY = {
  TUR: { kdz: 22, ege: 36, akd: 34 }, GRC: { ege: 44, akd: 14 }, RUS: { kdz: 46, akd: 12 }, UKR: { kdz: 4 }, ROU: { kdz: 7 },
  BGR: { kdz: 4 }, GEO: { kdz: 1 }, CYP: { akd: 2 }, SYR: { akd: 3 }, LBN: { akd: 1 }, ISR: { akd: 20 }, EGY: { akd: 34 },
  LBY: { akd: 3 }, ITA: { akd: 60 }, FRA: { akd: 45 }, USA: { akd: 90, ege: 10 }, GBR: { akd: 25 }, ESP: { akd: 20 },
  DZA: { akd: 14 }, TUN: { akd: 3 }, MLT: { akd: 1 }, ALB: { akd: 1 }, HRV: { akd: 3 }, CYN: { akd: 1 },
};
const FL_AIR = {
  TUR: 100, GRC: 70, RUS: 260, IRN: 45, IRQ: 12, SYR: 18, ARM: 6, GEO: 3, AZE: 14, BGR: 12, CYP: 2, ISR: 120, EGY: 85,
  SAU: 90, ARE: 45, UKR: 30, ROU: 20, USA: 900, FRA: 120, GBR: 110, ITA: 90, DEU: 80, PAK: 90, IND: 180, CHN: 400, CYN: 0,
};
const flAirOf = (c) => (FL_AIR[c] !== undefined ? FL_AIR[c] : clamp(Math.sqrt(dvCS(c).gdp) * 2.2 * dvCS(c).q, 1, 300));
const flNavyOf = (c, s) => ((FL_NAVY[c] || {})[s] || 0);
const FL_MIS = {
  ust: { n: "Hava üstünlüğü", d: "Düşman uçaklarını daha hızlı yıpratır; kendi kaybın azalır." },
  destek: { n: "Yakın destek", d: "Kara muharebelerinde güç; hava üstünlüğün oranında artar." },
  ikmal: { n: "İkmal", d: "Düşman topraklarındaki birliklerin ikmali güçlenir." },
};
const FL_SHIP = { n: 6, mo: 8, c: 1.2 }, FL_WING = { n: 8, mo: 5, c: 1.5 };
const FL_MAX_SEA = 90, FL_MAX_AIR = 240;

function ensureFl() {
  if (!DS.fl) {
    const T = FL_NAVY.TUR, sea = {};
    for (const s of FL_ORDER) sea[s] = { n: T[s], m: T[s] };
    DS.fl = { sea, air: { n: 100, m: 100, mis: "destek" }, bq: [], base: FL_ORDER.reduce((t, s) => t + T[s], 0) + 100 };
  }
  return DS.fl;
}
/* milli muharip uçak hava gücünü artırır */
const flAirQ = () => (S && S.tech && S.tech.lv.sav >= 5 && S.tech.lv0.sav < 5 ? 1.25 : 1);
const flCost = (B) => B.c * DV_CF() * (typeof tcUp === "function" ? tcUp() : 1);
/* yeni alınan gemi ve uçakların aylık bakımı (milyar $): başlangıçtaki kuvvetler savunma ödeneğinin içindedir */
function flUpkeep() {
  if (!DS.fl) return 0;
  const F = DS.fl, tot = FL_ORDER.reduce((t, s) => t + F.sea[s].m, 0) + F.air.m;
  return Math.max(0, tot - F.base) * DS.uc * 1.2 * (typeof tcUp === "function" ? tcUp() : 1);
}

/* ---------- savaşta ---------- */
const flWarsMe = () => DS.wars.filter((w) => w.a.includes(DS.me) || w.d.includes(DS.me));
function flWarInit(w) {
  if (w.fl) return w.fl;
  const { mine, them } = dvSides(w), sea = {}, al = { air: 0, sea: {} };
  let air = 0;
  for (const c of them) { air += flAirOf(c) * 0.8; for (const s of FL_ORDER) sea[s] = (sea[s] || 0) + flNavyOf(c, s) * 0.85; }
  for (const c of mine) if (c !== DS.me) { al.air += flAirOf(c) * 0.5; for (const s of FL_ORDER) al.sea[s] = (al.sea[s] || 0) + flNavyOf(c, s) * 0.5; }
  w.fl = { air: +air.toFixed(1), sea, al, ar: 0.5, sc: {}, cut: {} };
  return w.fl;
}
/* hava üstünlüğü payı (0–1) */
function flAirShare(w) {
  const F = ensureFl(), X = flWarInit(w), A = F.air.n * flAirQ() + X.al.air;
  return A + X.air > 0 ? A / (A + X.air) : 0.5;
}
function flMonthWar() {
  const F = ensureFl(), wars = flWarsMe(), mult = { [DS.me]: 1 };
  for (const w of wars) {
    const X = flWarInit(w), { mine, them } = dvSides(w), sign = mine === w.a ? 1 : -1;
    // hava
    const ours = F.air.n * flAirQ(), A = ours + X.al.air, E = X.air, ust = F.air.mis === "ust";
    if (A + E > 0) {
      X.ar = A / (A + E);
      const ad = typeof tcAD === "function" && tcAD() < 1 ? 1.15 : 1;
      X.air = Math.max(0, +(E - A * 0.035 * (ust ? 1.6 : 1) * ad).toFixed(2));
      if (A > 0) F.air.n = Math.max(0, +(F.air.n - (E * 0.035 * (ust ? 0.75 : 1) * (ours / A)) / flAirQ()).toFixed(2));
    }
    const edge = (X.ar - 0.5) * 2;
    mult[DS.me] *= 1 + edge * (F.air.mis === "destek" ? 0.12 : 0.05);
    for (const c of them) mult[c] = (mult[c] || 1) * (1 - edge * 0.06);
    // deniz
    for (const s of FL_ORDER) {
      const Es = X.sea[s] || 0; if (Es < 0.5) { delete X.sc[s]; continue; }
      const own = F.sea[s].n, N = own + (X.al.sea[s] || 0), c = N / Math.max(0.1, N + Es);
      X.sc[s] = +c.toFixed(3);
      X.sea[s] = Math.max(0, +(Es - N * 0.04).toFixed(2));
      if (N > 0) F.sea[s].n = Math.max(0, +(own - Es * 0.04 * (own / N)).toFixed(2));
      if (c >= 0.65) {
        // abluka: karşı tarafın gücü düşer, savaş skoru artar
        for (const x of them) mult[x] = (mult[x] || 1) * 0.96;
        w.bs = +((w.bs || 0) + sign * 1.5).toFixed(1);
      } else if (c <= 0.35) {
        mult[DS.me] *= 0.97;
        if (S.eco) S.eco.boost = (S.eco.boost || 0) - 0.003;
        if (!X.cut[s]) { X.cut[s] = 1; dvNews(`${FL_SEA[s].n}'de deniz denetimi kaybedildi: ticaret yolları aksıyor.`); }
      }
    }
  }
  for (const c in mult) mult[c] = +clamp(mult[c], 0.75, 1.25).toFixed(3);
  DS.flm = wars.length ? mult : null;
}
/* muharebe gücü çarpanı (ordu.js dvPower) */
const flMul = (c) => (DS.flm && DS.flm[c]) || 1;
/* ikmal görevi: düşman topraklarındaki Türk birlikleri */
function flSupBonus(u) {
  if (u.o !== DS.me || !DS.fl || DS.fl.air.mis !== "ikmal") return 0;
  const w = flWarsMe()[0]; if (!w) return 0;
  return (w.fl ? w.fl.ar : 0.5) >= 0.4 ? 0.15 : 0.05;
}

/* ---------- ay sonu ---------- */
function flMonth() {
  const F = ensureFl();
  // tersane ve hava üssü
  for (const q of F.bq) q.mo--;
  for (const q of F.bq.filter((x) => x.mo <= 0)) {
    if (q.k === "air") { F.air.m = Math.min(FL_MAX_AIR, F.air.m + q.n); F.air.n = Math.min(F.air.m, F.air.n + q.n); dvNews(`Yeni bir hava filosu hizmete girdi.`); }
    else { const X = F.sea[q.k]; X.m = Math.min(FL_MAX_SEA, X.m + q.n); X.n = Math.min(X.m, X.n + q.n); dvNews(`${FL_SEA[q.k].n} filosuna yeni gemiler katıldı.`); }
  }
  F.bq = F.bq.filter((x) => x.mo > 0);
  if (flWarsMe().length) flMonthWar();
  else {
    DS.flm = null;
    // barışta onarım
    for (const s of FL_ORDER) { const X = F.sea[s]; X.n = Math.min(X.m, +(X.n + X.m * 0.05).toFixed(2)); }
    F.air.n = Math.min(F.air.m, +(F.air.n + F.air.m * 0.06).toFixed(2));
  }
  // muhalefetteyken hükümet yakın desteği seçer
  if (!dvCmd()) F.air.mis = "destek";
}

/* ---------- eylemler ---------- */
function flBuild(k) {
  const F = ensureFl(), air = k === "air", B = air ? FL_WING : FL_SHIP;
  if (!dvCmd()) return { ok: false, msg: "Kuvvetleri hükümet yönetir." };
  if (!air && !FL_SEA[k]) return { ok: false, msg: "" };
  const cap = air ? F.air.m + F.bq.filter((q) => q.k === "air").length * B.n >= FL_MAX_AIR : F.sea[k].m + F.bq.filter((q) => q.k === k).length * B.n >= FL_MAX_SEA;
  if (cap) return { ok: false, msg: "Bu kuvvet en büyük boyutuna ulaştı." };
  if (F.bq.length >= 4) return { ok: false, msg: "Tersaneler ve üsler dolu: önce süren işler bitsin." };
  const c = flCost(B);
  if (DS.money < c) return { ok: false, msg: "Savunma fonunda yeterli para yok." };
  DS.money = +(DS.money - c).toFixed(4);
  F.bq.push({ k, mo: B.mo, n: B.n });
  return { ok: true, msg: air ? `Yeni hava filosu siparişi verildi (${B.mo} ay).` : `${FL_SEA[k].n} filosu için yeni gemiler tersanede (${B.mo} ay).` };
}
function flMission(m) {
  if (!dvCmd()) return { ok: false, msg: "Kuvvetleri hükümet yönetir." };
  if (!FL_MIS[m]) return null;
  ensureFl().air.mis = m;
  return { ok: true, msg: `Hava kuvvetlerinin görevi: ${FL_MIS[m].n.toLocaleLowerCase("tr")}.` };
}
function flClick(b) {
  const a = b.dataset.a;
  if (a === "dvflb") return flBuild(b.dataset.k);
  if (a === "dvflm") return flMission(b.dataset.k);
  return null;
}

/* ---------- Ordu › Filolar ---------- */
function flState(s) {
  const ws = flWarsMe().filter((w) => w.fl && w.fl.sc[s] !== undefined);
  if (!ws.length) return null;
  const c = Math.min(...ws.map((w) => w.fl.sc[s]));
  return { c, t: c >= 0.65 ? "Deniz üstünlüğü" : c <= 0.35 ? "Denetim kaybedildi" : "Çekişmeli", k: c >= 0.65 ? "ok" : c <= 0.35 ? "bad" : "mid" };
}
function flHeadCard() {
  const F = ensureFl(), w = flWarsMe()[0], me = dvCmd();
  const sea = FL_ORDER.reduce((t, s) => t + F.sea[s].n, 0);
  let h = `<div class="card fl-head"><h3>${icon("plane")} Hava kuvvetleri</h3><div class="w-reg-st dv-st4">${dvStat(fmtInt(F.air.n), "hava gücü")}${dvStat(fmtInt(sea), "deniz gücü")}${dvStat(w ? `%${Math.round(flAirShare(w) * 100)}` : "—", "hava üstünlüğü")}${dvStat(dvMoney(flUpkeep()), "ek bakım")}</div>`;
  if (w) h += `<div class="dv-mp"><span>Hava üstünlüğü</span>${dvBar(flAirShare(w), 1, flAirShare(w) >= 0.5 ? "#2e8b57" : "#d63c3c")}</div>`;
  h += `<div class="fl-mis" role="group" aria-label="Hava kuvvetlerinin görevi">${Object.entries(FL_MIS).map(([k, M]) => `<button class="chip${F.air.mis === k ? " on" : ""}" data-a="dvflm" data-k="${k}"${me ? "" : " disabled"}>${esc(M.n)}</button>`).join("")}</div>
    <p class="fl-d muted">${esc(FL_MIS[F.air.mis].d)}</p>
    <div class="dv-btns"><button class="btn small primary" data-a="dvflb" data-k="air"${me && DS.money >= flCost(FL_WING) ? "" : " disabled"}>${icon("plane", 15)} Hava filosu kur · ${dvMoney(flCost(FL_WING))}</button></div></div>`;
  return h;
}
function flHTML() {
  const F = ensureFl(), me = dvCmd();
  let h = `<div class="card fl-sea"><h3>${icon("ship")} Deniz kuvvetleri</h3><div class="fl-rows">`;
  for (const s of FL_ORDER) {
    const X = F.sea[s], st = flState(s);
    h += `<div class="fl-row"><div class="fl-rh"><b>${esc(FL_SEA[s].n)}</b>${st ? `<span class="fl-st ${st.k}">${esc(st.t)} · %${Math.round(st.c * 100)}</span>` : `<span class="fl-st">Barış</span>`}<em class="num">${fmtInt(X.n)}<small> / ${fmtInt(X.m)}</small></em><button class="btn small" data-a="dvflb" data-k="${s}"${me && DS.money >= flCost(FL_SHIP) ? "" : " disabled"}>${icon("ship", 14)} Gemi · ${dvMoney(flCost(FL_SHIP))}</button></div>
      ${dvBar(X.n, FL_MAX_SEA, st ? (st.k === "bad" ? "#d63c3c" : st.k === "ok" ? "#2e8b57" : "#d08a1e") : "")}</div>`;
  }
  h += `</div><small class="muted">Deniz üstünlüğü karşı tarafı abluka altına alır; denizi kaybetmek ticaret yollarını keser.</small></div>`;
  if (F.bq.length) h += `<div class="card"><h3>${icon("crane")} Tersane ve üsler</h3><div class="w-list">${F.bq.map((q) => `<div class="w-row dv-row"><b>${q.k === "air" ? "Hava filosu" : `${esc(FL_SEA[q.k].n)}: yeni gemiler`}</b><small>+${q.n} güç</small><em class="num">${q.mo} ay</em></div>`).join("")}</div></div>`;
  return h;
}
/* savaş kartında hava ve deniz durumu */
function flWarLine(w) {
  if (!w.fl) return "";
  const seas = FL_ORDER.filter((s) => w.fl.sc[s] !== undefined).map((s) => { const c = w.fl.sc[s]; return `${FL_SEA[s].n} %${Math.round(c * 100)}`; });
  return `<p class="muted fl-wl">${icon("plane", 13)} Hava %${Math.round((w.fl.ar || 0.5) * 100)}${seas.length ? ` · ${icon("ship", 13)} ${seas.join(", ")}` : ""}</p>`;
}

/* ---------- harita: filolar ve deniz yolu ---------- */
function flMapHTML() {
  if (!DS.fl) return "";
  const F = DS.fl, wars = flWarsMe();
  let out = "";
  for (const s of FL_ORDER) {
    const S0 = FL_SEA[s], X = F.sea[s], st = flState(s), col = DS.color, ink = readableOn(col);
    out += `<g class="dvf${st ? " " + st.k : ""}" transform="translate(${S0.x} ${S0.y})"><g class="dvu-s"><rect class="dvf-b" x="-21" y="-10" width="42" height="20" rx="10" fill="${col}"/><path class="dvf-i" d="${ICONS.ship}" transform="translate(-17 -6.5) scale(.54)" stroke="${ink}"/><text class="dvu-n" x="7" y="4.3" fill="${ink}">${dvNum(X.n)}</text></g></g>`;
    // karşı taraf donanması
    const foe = wars.map((w) => w.fl && w.fl.sea[s] > 0.5 ? { n: w.fl.sea[s], c: dvWarLead(w) } : null).filter(Boolean)[0];
    if (foe) {
      const fc = dvColor(foe.c), fi = readableOn(fc);
      out += `<g class="dvf foe" transform="translate(${S0.x} ${S0.y})"><g class="dvu-s"><g transform="translate(0 23)"><rect class="dvf-b" x="-21" y="-10" width="42" height="20" rx="10" fill="${fc}"/><path class="dvf-i" d="${ICONS.ship}" transform="translate(-17 -6.5) scale(.54)" stroke="${fi}"/><text class="dvu-n" x="7" y="4.3" fill="${fi}">${dvNum(foe.n)}</text></g></g></g>`;
    }
  }
  return out;
}
function flLaneHTML() {
  if (!DS.fl) return "";
  const cut = FL_ORDER.some((s) => { const st = flState(s); return st && st.k === "bad"; });
  return `<path class="dvf-l${cut ? " cut" : ""}" d="M${FL_LANE.map((p) => p.join(" ")).join("L")}"/>`;
}

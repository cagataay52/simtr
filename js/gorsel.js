/* Sandık — oyunun genel görsel katmanları: hazine akışı, kriz havası, özel günler, mevsimler, ekran geçişleri, şehir simgeleri */

/* ---------- Hazine: para akışı ---------- */
/* gelir boruları kasaya akar, kasadan gider boruları çıkar; boru kalınlığı tutarla orantılı */
function finFlowHTML(fin) {
  const ins = [["Üye aidatları", fin.aidat], ["Bağışlar", fin.bagis], ["Hazine yardımı", fin.hazine]];
  const outs = [["Personel ve binalar", fin.gider], ["Tesis bakımı", fin.bakim], ["Tanıtım ekibi", fin.reklam || 0]].filter((x) => x[1] >= 0.01);
  const inc = ins.reduce((t, x) => t + x[1], 0), out = outs.reduce((t, x) => t + x[1], 0);
  const T = Math.max(inc, out, 0.1), K = 60; // kasaya giren/çıkan bant toplam yüksekliği (en fazla)
  const W = 340, H = 196, kx = 142, kw = 56, ky = 46, kh = 116, cy = ky + kh / 2, L = 88, R = 252;
  const band = (v) => (v <= 0 ? 0 : Math.max(2.5, (v / T) * K));
  const rowsY = (n) => Array.from({ length: n }, (_, i) => (n === 1 ? cy : 36 + (i * (H - 72)) / (n - 1)));
  /* iki ucu farklı yükseklikte duran şerit (sankey bandı) ve ortasından akan noktalar */
  const ribbon = (x0, y0, x1, y1, w, cls, o) => {
    const m = (x0 + x1) / 2, h = w / 2;
    return `<path d="M${x0} ${y0 - h} C${m} ${y0 - h} ${m} ${y1 - h} ${x1} ${y1 - h} L${x1} ${y1 + h} C${m} ${y1 + h} ${m} ${y0 + h} ${x0} ${y0 + h}Z" class="kf-pipe ${cls}" style="--o:${o}"/><path d="M${x0} ${y0} C${m} ${y0} ${m} ${y1} ${x1} ${y1}" class="kf-run" stroke-width="${Math.min(3, w * 0.45).toFixed(1)}"/>`;
  };
  let s = "";
  // gelir şeritleri
  const ly = rowsY(ins.length), inH = ins.map((x) => band(x[1])), inTot = inH.reduce((a, b) => a + b, 0);
  let acc = cy - inTot / 2;
  ins.forEach(([n, v], i) => {
    const w = inH[i], y0 = ly[i], y1 = acc + w / 2; acc += w;
    if (v <= 0) s += `<path d="M${L} ${y0} h20" stroke="var(--dim)" stroke-width="2" stroke-dasharray="3 3" fill="none"/><text x="${L + 24}" y="${y0 + 3.5}" font-size="9" fill="var(--dim)" font-weight="700">KAPALI</text>`;
    else s += ribbon(L, y0, kx, y1, w, "in", (0.92 - i * 0.2).toFixed(2));
    s += `<text x="${L - 4}" y="${y0 - 3}" text-anchor="end" class="kf-n">${n}</text><text x="${L - 4}" y="${y0 + 13}" text-anchor="end" class="kf-v ${v > 0 ? "up" : "z"}">${v > 0 ? "+" + nfTR1.format(v) : "0"}</text>`;
  });
  // gider şeritleri
  const ry = rowsY(Math.max(outs.length, 1)), outH = outs.map((x) => band(x[1])), outTot = outH.reduce((a, b) => a + b, 0);
  acc = cy - outTot / 2;
  outs.forEach(([n, v], i) => {
    const w = outH[i], y1 = ry[i], y0 = acc + w / 2; acc += w;
    s += ribbon(kx + kw, y0, R, y1, w, "out", (0.92 - i * 0.2).toFixed(2));
    s += `<text x="${R + 4}" y="${y1 - 3}" class="kf-n">${n}</text><text x="${R + 4}" y="${y1 + 13}" class="kf-v down">−${nfTR1.format(v)}</text>`;
  });
  // kasa: kapak, gösterge ve içindeki altın yığını (kasadaki paraya göre)
  const lv = clamp(Math.sqrt(Math.max(S.money, 0) / 60), 0.04, 1), ch = (kh - 24) * lv;
  s += `<g class="kf-safe"><rect x="${kx - 3}" y="${ky - 3}" width="${kw + 6}" height="${kh + 6}" rx="7" fill="#1d2b36" stroke="#0a1218" stroke-width="1.5"/>
    <rect x="${kx + 5}" y="${ky + 5}" width="${kw - 10}" height="${kh - 10}" rx="4" fill="#2b3d4b"/>
    <clipPath id="kfClip"><rect x="${kx + 8}" y="${ky + 8}" width="${kw - 16}" height="${kh - 16}" rx="3"/></clipPath>
    <g clip-path="url(#kfClip)"><rect x="${kx + 8}" y="${ky + kh - 8 - ch}" width="${kw - 16}" height="${ch}" fill="url(#kfGold)"/>${Array.from({ length: Math.ceil(ch / 6) }, (_, k) => `<path d="M${kx + 8} ${ky + kh - 8 - k * 6} h${kw - 16}" stroke="#b7791f" stroke-width=".8" opacity=".55"/>`).join("")}</g>
    <circle cx="${kx + kw / 2}" cy="${ky + 26}" r="11" fill="#c9d3db" stroke="#0a1218" stroke-width="1.4"/><g class="kf-dial"><path d="M${kx + kw / 2} ${ky + 17} v4 M${kx + kw / 2} ${ky + 31} v4 M${kx + kw / 2 - 9} ${ky + 26} h4 M${kx + kw / 2 + 5} ${ky + 26} h4" stroke="#0a1218" stroke-width="1.4"/><circle cx="${kx + kw / 2}" cy="${ky + 26}" r="3" fill="#0a1218"/></g>
    <rect x="${kx + kw - 8}" y="${cy - 10}" width="4" height="20" rx="2" fill="#c9d3db"/>
    <rect x="${kx - 3}" y="${ky + kh + 3}" width="10" height="6" fill="#0a1218"/><rect x="${kx + kw - 7}" y="${ky + kh + 3}" width="10" height="6" fill="#0a1218"/></g>`;
  s += `<text x="${kx + kw / 2}" y="${ky - 12}" text-anchor="middle" class="kf-n b">KASA</text><text x="${kx + kw / 2}" y="${H - 6}" text-anchor="middle" class="kf-v">${fmtMoney(S.money)}</text>`;
  const defs = `<defs><linearGradient id="kfGold" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffd76a"/><stop offset="1" stop-color="#d69a2d"/></linearGradient></defs>`;
  const net = fin.net, hist = (S.finH || []).slice(-12);
  let bars = "";
  if (hist.length > 1) {
    const m = Math.max(...hist.map((v) => Math.abs(v)), 0.5);
    bars = `<div class="kf-hist" title="Son ${hist.length} ayın neti">${hist.map((v) => `<i class="${v >= 0 ? "up" : "down"}" style="height:${Math.max(6, (Math.abs(v) / m) * 100).toFixed(0)}%"></i>`).join("")}<small>son ${hist.length} ay</small></div>`;
  }
  return `<div class="kf"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Geçen ayın gelir ve giderleri">${defs}${s}</svg>
    <div class="kf-foot"><span class="kf-net ${net >= 0 ? "up" : "down"}">${icon(net >= 0 ? "up" : "down", 15)}<b>${net >= 0 ? "+" : "−"}${nfTR1.format(Math.abs(net))} Mn</b><small>bu ay net</small></span>${bars}</div></div>`;
}
/* aylık netin kısa geçmişi (kasa grafiği için) */
function recordFinHist(net) {
  (S.finH || (S.finH = [])).push(+net.toFixed(2));
  if (S.finH.length > 24) S.finH.splice(0, S.finH.length - 24);
}

/* ---------- Kriz havası ----------
   Afet, skandal ya da ekonomik çöküş ayında harita kenarlardan kararır, üstte SON DAKİKA bandı akar.
   Afet bir ile bağlıysa o il haritada kırmızı yanıp söner. */
const CRISIS_IDS = new Set(["deprem", "sel", "yangin", "kuraklik", "maden", "salgin", "banka", "kur", "dogalgaz", "hacker", "su_kesintisi",
  "bakan_skandal", "belediye_skandal", "ihale_skandali", "aday_skandal", "bagisci_ifsa", "imar_ifsa", "anket_ifsa", "kadro_kriz", "lider_saglik", "kamu_grev", "belediye_grev"]);
function noteCrisis(pe, v) {
  if (!pe || !CRISIS_IDS.has(pe.id)) return;
  const id = pe.d && typeof pe.d.id === "number" && PROVS[pe.d.id] ? pe.d.id : null;
  const fresh = !(S.crisis && S.crisis.t === S.turn && S.crisis.title === v.title);
  S.crisis = { t: S.turn, title: v.title, id };
  if (fresh && typeof addMemory === "function") addMemory(EV_ART[pe.id] ? pe.id : "sehir", v.title);
  applyMood(true);
}
function crisisNow() {
  if (!S || !S.eco) return null;
  if (S.crisis && S.crisis.t === S.turn) return { title: S.crisis.title, prov: S.crisis.id, lvl: 2 };
  const e = S.eco;
  if (e.g < -1.5) return { title: `Ekonomi daralıyor: büyüme ${nfTR1.format(e.g)}`, lvl: 1 };
  if (e.inf > 55) return { title: `Enflasyon %${nfTR0.format(e.inf)} ile rekor kırdı`, lvl: 1 };
  if (S.money < -5) return { title: `${PL().short} kasası eksiye düştü`, lvl: 1 };
  return null;
}
function crisisBandHTML(c) {
  const rel = S.news.filter((n) => n.t === S.turn && n.txt !== c.title).slice(0, 3).map((n) => esc(n.txt));
  const run = [`<b>${esc(c.title)}</b>`, ...rel].join(" <i>•</i> ");
  return `<span class="kb-tag"><i></i>SON DAKİKA</span><span class="kb-run"><span>${run} <i>•</i> ${run} <i>•</i></span></span><button class="kb-x" aria-label="Bandı kapat">${icon("close", 14)}</button>`;
}

/* ---------- Ruh hâli katmanı: kriz, özel günler, mevsim ---------- */
const MOOD = { key: "" };
function applyMood(force = false) {
  if (!S || !S.date) return;
  const c = crisisNow();
  const key = `${S.turn}|${S.date.y}-${S.date.m}|${c ? c.title : ""}|${UI.krizHide || ""}|${fxEnabled()}`;
  if (!force && key === MOOD.key) return;
  MOOD.key = key;
  const H = document.documentElement, stage = $(".stage"); if (!stage) return;
  H.classList.toggle("kriz", !!c);
  H.classList.toggle("kriz2", !!c && c.lvl === 2);
  let band = $("#krizBand");
  const show = c && UI.krizHide !== `${S.turn}|${c.title}`;
  H.classList.toggle("kb-on", !!show);
  if (show) {
    if (!band) { band = document.createElement("div"); band.id = "krizBand"; band.className = "kriz-band"; band.setAttribute("role", "status"); stage.appendChild(band); }
    band.innerHTML = crisisBandHTML(c);
    band.querySelector(".kb-x").onclick = (e) => { e.stopPropagation(); UI.krizHide = `${S.turn}|${c.title}`; applyMood(); };
    band.onclick = () => { if (c.prov) selectProvince(c.prov, true); };
  } else if (band) band.remove();
  if (!$("#krizVig")) stage.insertAdjacentHTML("beforeend", `<div id="krizVig" class="kriz-vig" aria-hidden="true"></div>`);
  applySpecial();
  applySeason();
}

/* ---------- Özel günler ----------
   Oyun aylarla ilerler: o ayın içindeki bayram ve özel gün haritaya süs, takvim yaprağına not olarak düşer.
   Dini bayramlar ay takvimiyle her yıl ~11 gün öne kayar (354,37 günlük yıl). */
const DAY_MS = 86400000;
function lunarFeast(y, base) {
  const step = 354.367;
  let t = base, n = 0;
  const lo = Date.UTC(y, 0, 1), hi = Date.UTC(y + 1, 0, 1), out = [];
  t = base + Math.floor((lo - base) / DAY_MS / step) * step * DAY_MS;
  for (n = 0; n < 3; n++, t += step * DAY_MS) if (t >= lo && t < hi) out.push(new Date(t));
  return out;
}
const RAMAZAN0 = Date.UTC(2026, 2, 20), KURBAN0 = Date.UTC(2026, 4, 27);
function specialDays(y, m) {
  const out = [];
  const fixed = [[0, 1, "yilbasi", "Yılbaşı", "Yeni yıl"], [3, 23, "cocuk", "23 Nisan Ulusal Egemenlik ve Çocuk Bayramı", "23 Nisan"], [4, 19, "bayrak", "19 Mayıs Gençlik ve Spor Bayramı", "19 Mayıs"],
    [7, 30, "bayrak", "30 Ağustos Zafer Bayramı", "30 Ağustos"], [9, 29, "bayrak", "29 Ekim Cumhuriyet Bayramı", "Cumhuriyet Bayramı"]];
  for (const [fm, d, id, name, short] of fixed) if (fm === m) out.push({ id, d, name, short });
  for (const [base, name, short] of [[RAMAZAN0, "Ramazan Bayramı", "Ramazan Bayramı"], [KURBAN0, "Kurban Bayramı", "Kurban Bayramı"]])
    for (const dt of lunarFeast(y, base)) if (dt.getUTCMonth() === m) out.push({ id: "bayram", d: dt.getUTCDate(), name, short });
  // 29 Ekim her zaman önde; dini bayram öteki ulusal günlerin önüne geçer
  const rank = (x) => (x.d === 29 && m === 9 ? 0 : x.id === "bayram" ? 1 : 2);
  return out.sort((a, b) => rank(a) - rank(b));
}
const specialDay = (y, m) => specialDays(y, m)[0] || null;

/* süs şeritleri: tekrar eden küçük SVG karolar (flama gibi) */
function svgURL(svg) { return "data:image/svg+xml," + svg.replace(/#/g, "%23").replace(/</g, "%3C").replace(/>/g, "%3E"); }
function trFlagMini(x, y, w) {
  const h = w * 2 / 3, r = h * 0.25, cx = x + w * 0.38, cy = y + h / 2;
  return `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='#e30a17'/><circle cx='${cx}' cy='${cy}' r='${r}' fill='#fff'/><circle cx='${cx + r * 0.25}' cy='${cy}' r='${r * 0.8}' fill='#e30a17'/><circle cx='${cx + r * 1.15}' cy='${cy}' r='${r * 0.32}' fill='#fff'/>`;
}
const GARLANDS = {
  bayrak: () => svgURL(`<svg xmlns='http://www.w3.org/2000/svg' width='60' height='24' viewBox='0 0 60 24'><path d='M0 2Q30 8 60 2' stroke='#d9dde2' stroke-width='.9' fill='none'/><path d='M14 4.5v14 M44 4.5v14' stroke='#8a9097' stroke-width='.8'/>${trFlagMini(14.4, 4.6, 16)}${trFlagMini(44.4, 4.6, 16)}</svg>`),
  bayram: () => svgURL(`<svg xmlns='http://www.w3.org/2000/svg' width='72' height='40' viewBox='0 0 72 40'><path d='M0 2Q36 10 72 2' stroke='#d9c48a' stroke-width='.9' fill='none'/><path d='M36 6v6' stroke='#d9c48a' stroke-width='.8'/><path d='M31 12h10l-1 3h-8z' fill='#b8862e'/><path d='M31.5 15h9q2 7 -1.5 13h-6q-3.5 -6 -1.5 -13z' fill='#ffcf5c' stroke='#b8862e' stroke-width='.9'/><path d='M36 15v13 M33 16q-1 6 1 12 M39 16q1 6 -1 12' stroke='#b8862e' stroke-width='.6' fill='none'/><path d='M33 28h6l-1 3h-4z' fill='#b8862e'/><path d='M12 4v4 M60 4v4' stroke='#d9c48a' stroke-width='.7'/><circle cx='12' cy='10' r='2.2' fill='#ffe08a'/><circle cx='60' cy='10' r='2.2' fill='#ffe08a'/></svg>`),
  yilbasi: (on) => svgURL(`<svg xmlns='http://www.w3.org/2000/svg' width='64' height='22' viewBox='0 0 64 22'><path d='M0 3Q16 10 32 3Q48 10 64 3' stroke='#2f4a3a' stroke-width='1.2' fill='none'/>${[[8, "#ff4d4d"], [24, "#ffd34d"], [40, "#4dd2ff"], [56, "#7dff7a"]].map(([x, c], i) => { const y = 3 + 7 * Math.sin(((x % 32) / 32) * Math.PI) * 0.9; const lit = (i % 2 === 0) === on; return `<rect x='${x - 1.3}' y='${y}' width='2.6' height='2.2' fill='#2f4a3a'/><ellipse cx='${x}' cy='${y + 5.6}' rx='2.6' ry='3.6' fill='${c}' opacity='${lit ? 1 : 0.35}'/>`; }).join("")}</svg>`),
};
function kiteSVG(c1, c2, k) {
  return `<svg class="kite k${k}" viewBox="0 0 60 120" aria-hidden="true"><path d="M30 2 L52 30 L30 66 L8 30Z" fill="${c1}" stroke="#fff" stroke-width="1.4"/><path d="M30 2 L30 66 M8 30 H52" stroke="#fff" stroke-width="1" opacity=".8"/><path d="M30 2 L52 30 L30 30Z" fill="${c2}"/><path class="tail" d="M30 66 q-8 10 0 18 q8 8 0 16 q-8 8 0 16" stroke="#fff" stroke-width="1.2" fill="none"/>${[78, 94, 110].map((y, i) => `<path d="M${26 + (i % 2) * 6} ${y} l4 -3 l0 6z" fill="${[c2, c1, c2][i]}"/>`).join("")}</svg>`;
}
function specialDecorHTML(sd) {
  if (!sd) return "";
  if (sd.id === "cocuk") return kiteSVG("#e30a17", "#ffd23f", 1) + kiteSVG("#2f80ed", "#ff7ac0", 2) + kiteSVG("#27ae60", "#ffd23f", 3);
  if (sd.id === "bayram") return `<svg class="sd-moon" viewBox="0 0 60 60" aria-hidden="true"><circle cx="28" cy="30" r="18" fill="#ffe7a3"/><circle cx="36" cy="25" r="16" fill="var(--sea)"/><path d="M47 22l1.8 4.2 4.5.3-3.5 2.9 1.1 4.4-3.9-2.4-3.9 2.4 1.1-4.4-3.5-2.9 4.5-.3z" fill="#ffe7a3"/></svg>`;
  return "";
}
function applySpecial() {
  const H = document.documentElement, stage = $(".stage"); if (!stage) return;
  const sd = fxEnabled() ? specialDay(S.date.y, S.date.m) : null;
  ["bayrak", "bayram", "cocuk", "yilbasi"].forEach((k) => H.classList.toggle("sd-" + k, !!sd && sd.id === k));
  let el = $("#sdDecor");
  if (!sd) { el && el.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "sdDecor"; el.className = "sd-decor"; el.setAttribute("aria-hidden", "true"); stage.appendChild(el); }
  const g = GARLANDS[sd.id];
  el.style.setProperty("--sd-g", g ? `url("${g(true)}")` : "none");
  el.style.setProperty("--sd-g2", sd.id === "yilbasi" ? `url("${g(false)}")` : "none");
  el.innerHTML = `<div class="sd-line"></div>${specialDecorHTML(sd)}<div class="sd-tag">${sd.id === "bayram" ? "İyi bayramlar" : sd.id === "yilbasi" ? "Mutlu yıllar" : esc(sd.short)}</div>`;
}

/* ---------- Mevsimler ----------
   Haritanın karası ve komşu ülkeler aya göre renk alır: kışın karlı beyaz, baharda taze yeşil,
   yazın sarı-saman, sonbaharda pas turuncusu. Renkler ay ay geçer, sert sınır yoktur. */
const SEASON_C = ["#eef4fa", "#e4edf2", "#a8cf8a", "#6fbf5a", "#5fb04e", "#a6b44a", "#d9b44a", "#d6a444", "#cf9a48", "#c8743a", "#9c7a5a", "#dfe8ef"];
const SEASON_O = [0.15, 0.12, 0.05, 0.07, 0.07, 0.05, 0.07, 0.08, 0.06, 0.08, 0.06, 0.12];
const seasonName = (m) => (m === 11 || m <= 1 ? "kis" : m <= 4 ? "bahar" : m <= 7 ? "yaz" : "guz");
function applySeason() {
  const H = document.documentElement, on = fxEnabled(), m = S.date.m;
  H.style.setProperty("--ss-c", SEASON_C[m]);
  H.style.setProperty("--ss-o", on ? SEASON_O[m] : 0);
  ["kis", "bahar", "yaz", "guz"].forEach((k) => H.classList.toggle("ss-" + k, on && seasonName(m) === k));
  H.classList.toggle("ss-on", on);
}

/* ---------- Ekran geçişleri ----------
   Oyuna girerken perde açılır; diğer ekranlar yumuşakça belirir; sekmeler gidilen yönden kayar. */
function panelEnter(dir, px = 18) {
  const pn = $("#panel"); if (!pn || !dir || !sceneAnimOn()) return;
  if (typeof bookMode === "function" && bookMode() && UI.book) { bookFlip(pn, dir); return; }
  pn.animate([{ transform: `translateX(${dir > 0 ? px : -px}px)`, opacity: 0.35 }, { transform: "none", opacity: 1 }], { duration: 240, easing: "cubic-bezier(.2,.8,.2,1)" });
}
/* kitapta sekme değişince boş bir yaprak sırttan öbür yana döner */
function bookFlip(pn, dir) {
  pn.querySelector(".bk-flap")?.remove();
  const f = document.createElement("i"), one = !!pn.querySelector(".bk-cols.one");
  f.className = "bk-flap" + (dir > 0 ? " fw" : " bw") + (one ? " one" : "");
  pn.appendChild(f);
  const a = f.animate(one
    ? [{ transform: `perspective(1400px) rotateY(0deg)`, opacity: 1 }, { transform: `perspective(1400px) rotateY(${dir > 0 ? -90 : 90}deg)`, opacity: 0.6 }]
    : [{ transform: "perspective(1600px) rotateY(0deg)", filter: "brightness(1)" }, { transform: `perspective(1600px) rotateY(${dir > 0 ? -90 : 90}deg)`, filter: "brightness(1.25)", offset: 0.5 }, { transform: `perspective(1600px) rotateY(${dir > 0 ? -180 : 180}deg)`, filter: "brightness(0.85)", opacity: 1, offset: 0.92 }, { transform: `perspective(1600px) rotateY(${dir > 0 ? -180 : 180}deg)`, opacity: 0 }],
    { duration: one ? 260 : 480, easing: "cubic-bezier(.35,.1,.25,1)" });
  a.onfinish = a.oncancel = () => f.remove();
  pn.querySelectorAll(".bk-pg").forEach((g) => g.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: one ? 260 : 420, easing: "ease-out" }));
}
function screenEnter(id) {
  if (fxReduced()) return;
  const el = document.getElementById(id); if (!el) return;
  if (id === "scr-game") { curtainOpen(); return; }
  el.classList.remove("scr-enter"); void el.offsetWidth; el.classList.add("scr-enter");
  setTimeout(() => el.classList.remove("scr-enter"), 500);
}
function curtainOpen() {
  document.querySelector(".curtain")?.remove();
  const P = S && S.parties ? PL() : null, c = P ? P.color : "#8e0f1c";
  const d = document.createElement("div");
  d.className = "curtain"; d.setAttribute("aria-hidden", "true");
  d.style.setProperty("--cc", mix(c, "#5a0710", 0.45));
  d.innerHTML = `<i class="cu l"></i><i class="cu r"></i><i class="cu-top">${P ? `<b>${esc(P.short)}</b>` : ""}</i>`;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 1700);
}

/* ---------- Büyükşehir simgeleri ----------
   24×20 birimlik küçük silüetler; harita yakınlaşınca il adının altında belirir. */
const LM_W = "#f4ead6", LM_B = "#2e2418";
const LANDMARKS = {
  34: `<path d="M0 13.5h24v1.6H0z" fill="${LM_W}"/><path d="M6 2.5h2v15H6zM16 2.5h2v15h-2z" fill="${LM_W}"/><path d="M0 11Q4 5 7 3Q12 13 17 3Q20 5 24 11" fill="none" stroke="${LM_B}" stroke-width=".8"/><path d="M1 17.6q2-1 4 0t4 0 4 0 4 0 4 0 2 0" fill="none" stroke="#7fb6d6" stroke-width=".9"/>`,
  6: `<path d="M2 20h20v-2H2zM4 18h16v-2H4z" fill="${LM_W}"/><path d="M5 16V9h14v7z" fill="${LM_W}"/><path d="M7 9.5v6M9.5 9.5v6M12 9.5v6M14.5 9.5v6M17 9.5v6" stroke="${LM_B}" stroke-width=".6"/><path d="M4 9h16l-1-2.2H5z" fill="${LM_W}"/>`,
  35: `<path d="M8 20h8v-2H8z" fill="${LM_W}"/><path d="M10 18V9h4v9z" fill="${LM_W}"/><path d="M9.4 9h5.2L12 3.5z" fill="${LM_W}"/><circle cx="12" cy="12" r="1.3" fill="#fff" stroke="${LM_B}" stroke-width=".5"/><path d="M19.5 20v-9" stroke="#7a5a3a" stroke-width="1"/><path d="M19.5 11q-3-1-4 1M19.5 11q3-1 4 1M19.5 11q-2-2.5-4-2M19.5 11q2-2.5 4-2" fill="none" stroke="#3f8f5a" stroke-width="1.1"/>`,
  16: `<path d="M0 20L9 6l4 5 3-3 8 12z" fill="#9fb59a"/><path d="M7.2 8.8L9 6l1.9 2.9-1 .6-.9-.9-1 .7z" fill="#fff"/><path d="M1 4.5L23 13" stroke="${LM_B}" stroke-width=".5"/><path d="M13 7.6h2.2v2H13z" fill="#d23"/>`,
  7: `<circle cx="17" cy="7" r="3.2" fill="#ffd35a"/><path d="M0 17q3-1.6 6 0t6 0 6 0 6 0V20H0z" fill="#4aa3d1"/><path d="M6 17v-9" stroke="#7a5a3a" stroke-width="1"/><path d="M6 8q-3-1-4 1.2M6 8q3-1 4 1.2M6 8q-2-2.6-4.2-2M6 8q2-2.6 4.2-2" fill="none" stroke="#3f8f5a" stroke-width="1.2"/>`,
  42: `<path d="M8.5 20v-8h7v8z" fill="${LM_W}"/><path d="M8.5 12L12 2.5l3.5 9.5z" fill="#4fae7c"/><path d="M10.2 12l1.8-9.5M13.8 12L12 2.5M12 12V2.5" stroke="#2c7a50" stroke-width=".5"/><path d="M4 20v-4.5a2.5 2.5 0 0 1 5 0V20zM15 20v-4.5a2.5 2.5 0 0 1 5 0V20z" fill="${LM_W}"/>`,
  1: `<path d="M0 10.5h24v3.4H0z" fill="#d9c7a3"/><path d="M1.5 20v-6.1a3 3 0 0 1 5 0V20zM7.5 20v-6.1a3 3 0 0 1 5 0V20zM13.5 20v-6.1a3 3 0 0 1 5 0V20zM19.5 20v-6.1a3 3 0 0 1 4.5 0V20z" fill="#4aa3d1"/>`,
  27: `<path d="M2 20V10h3V8h2v2h2V8h2v2h2V8h2v2h2V8h2v2h3v10z" fill="#d9c7a3"/><path d="M9 20v-4a3 3 0 0 1 6 0v4z" fill="${LM_B}" opacity=".7"/>`,
  61: `<path d="M0 20L3.5 4 10 1.5l3 7L24 20z" fill="#8a7a62"/><path d="M5 9h7v4.5H5z" fill="${LM_W}"/><path d="M6.2 10.2h1.2v1.6H6.2zM8.4 10.2h1.2v1.6H8.4zM10.4 10.2h1.2v1.6h-1.2z" fill="${LM_B}"/><path d="M14 20q3-6 10-5v5z" fill="#4f9a5a"/>`,
  21: `<path d="M0 20v-7h24v7z" fill="#5c534c"/><path d="M2 13a3 3 0 0 1 6 0M10 13a3 3 0 0 1 6 0M18 13a3 3 0 0 1 6 0" fill="#5c534c"/><path d="M1 10.6h1.4v-1.4h1.4v1.4h1.4M9 10.6h1.4v-1.4h1.4v1.4h1.4M17 10.6h1.4v-1.4h1.4v1.4h1.4" fill="none" stroke="#5c534c" stroke-width=".9"/><path d="M11 20v-3.4a1.5 1.5 0 0 1 3 0V20z" fill="#2a241f"/>`,
  63: `<path d="M5.5 20V9.5H3V6h8v3.5H8.5V20z" fill="#d9c7a3"/><path d="M15 20v-7.5h-2V10h6.5v2.5h-2V20z" fill="#d9c7a3"/><path d="M5.5 13l2 1.5M15 15l1.5 1" stroke="${LM_B}" stroke-width=".5"/>`,
  38: `<path d="M0 20L8 5l3 4 3.4-6.5L24 20z" fill="#8c9aa6"/><path d="M6.3 8.2L8 5l1.8 2.6-.9.6-.9-.8-.9.8zM12.6 5.6l1.8-3.1 1.8 3.4-1 .5-.8-.7-.9.6z" fill="#fff"/>`,
  50: `<path d="M2 20q.8-8 2-10.5L3 9h3l-1 .5Q6 12 6.6 20zM7 20q.6-6 1.6-8L7.8 11.4h2.6l-.8.6q1 2 1.4 8z" fill="#e0c79a"/><circle cx="18" cy="6.5" r="4.2" fill="#e5484d"/><path d="M13.8 6.5h8.4M18 2.3v8.4" stroke="#ffd35a" stroke-width=".9"/><path d="M16 10.5l1 3.2h2l1-3.2" fill="none" stroke="${LM_B}" stroke-width=".45"/><path d="M16.8 13.7h2.4v1.6h-2.4z" fill="#8a5a2a"/>`,
  65: `<ellipse cx="12" cy="16" rx="12" ry="4" fill="#4aa3d1"/><path d="M7 16q5-4.5 10 0z" fill="#8a7a62"/><path d="M10.6 14.2v-3h2.8v3z" fill="${LM_W}"/><path d="M10.2 11.2L12 8.2l1.8 3z" fill="#9a6a3a"/>`,
  20: `<path d="M0 20h24v-2.5H0zM2 17.5h20V15H2zM5 15h14v-2.5H5zM8 12.5h8V10H8z" fill="#fbfbf6"/><path d="M1 18.8h22M3 16.3h18M6 13.8h12M9 11.3h6" stroke="#7fc4dd" stroke-width=".9"/>`,
  55: `<path d="M2 14h20l-3 5H5z" fill="#e8eef2"/><path d="M7 14v-3.5h9V14z" fill="${LM_W}"/><path d="M11.5 10.5v-7" stroke="${LM_B}" stroke-width=".7"/><path d="M11.5 3.5l4 2.5-4 1z" fill="#e30a17"/><path d="M0 19.4q3-1.2 6 0t6 0 6 0 6 0" fill="none" stroke="#4aa3d1" stroke-width="1"/>`,
  33: `<path d="M3.5 20V5h1.6v15zM3.5 5h13v1.3h-13z" fill="#f0a020"/><path d="M14.6 6.3v5" stroke="${LM_B}" stroke-width=".5"/><path d="M8 20v-4h6v4zM14 20v-4h6v4zM11 16v-3.6h6V16z" fill="#2f80ed"/><path d="M14 20v-4h6v4z" fill="#e5484d"/>`,
  25: `<path d="M7 20v-9h10v9z" fill="#d9c7a3"/><path d="M10 20v-4.5a2 2 0 0 1 4 0V20z" fill="${LM_B}" opacity=".65"/><path d="M6.5 20V5.5h2.4V20zM15.1 20V5.5h2.4V20z" fill="#c98a5a"/><path d="M6.5 5.5l1.2-3.4 1.2 3.4zM15.1 5.5l1.2-3.4 1.2 3.4z" fill="#3f6f9a"/>`,
  53: `<path d="M0 20q4-10 12-8t12 8z" fill="#3f8f5a"/><path d="M2.5 17q4-5 9.5-4.5M4.5 18.6q4-4 13-3.4M9 14.4q6-1 11 3" fill="none" stroke="#7cc47f" stroke-width=".8"/>`,
};

/* SANDIK — Cumhurbaşkanlığı yönetimi (kabine, bütçe, krizler) ve belediye yönetimi */

const MINISTRIES = [
  { id: "hazine", name: "Hazine ve Maliye", issue: "ekonomi", icon: "coin" },
  { id: "egitim", name: "Millî Eğitim", issue: "egitim", icon: "cap" },
  { id: "saglik", name: "Sağlık", issue: "saglik", icon: "cross" },
  { id: "tarim", name: "Tarım ve Orman", issue: "tarim", icon: "wheat" },
  { id: "sehir", name: "Çevre ve Şehircilik", issue: "konut", icon: "home" },
  { id: "ulasim", name: "Ulaştırma", issue: "ulasim", icon: "train" },
  { id: "adalet", name: "Adalet", issue: "adalet", icon: "scale" },
];
const BUDGET_CATS = [
  { id: "yatirim", name: "Yatırım", desc: "Devlet yatırımları için kasaya", icon: "crane" },
  { id: "sosyal", name: "Sosyal destek", desc: "Hükümete onay artar, enflasyon biraz yükselir", icon: "hand" },
  { id: "hizmet", name: "Eğitim ve sağlık", desc: "Bütün illerde kalıcı itibar", icon: "cross" },
  { id: "borc", name: "Borç ödeme", desc: "Enflasyon düşer", icon: "coin" },
];
const MUN_POLICIES = [
  { id: "dengeli", name: "Dengeli", desc: "Standart gelir ve hizmet", bud: 1, hap: 0, dev: 0, lg: 0 },
  { id: "sosyal", name: "Sosyal belediyecilik", desc: "Aşevi, kreş, ulaşım indirimi: memnuniyet artar, kasa erir", bud: 0.55, hap: 1.05, dev: 0, lg: 0.004 },
  { id: "altyapi", name: "Altyapı", desc: "Yol, su, kanalizasyon: kalkınma artar", bud: 0.75, hap: 0.5, dev: 0.08, lg: 0.002 },
  { id: "kultur", name: "Kültür ve yeşil", desc: "Park, festival, kütüphane: gençlerde ve kentlilerde itibar", bud: 0.75, hap: 0.8, dev: 0, lg: 0.005 },
  { id: "tasarruf", name: "Tasarruf", desc: "Kasa dolar, memnuniyet düşer", bud: 1.45, hap: -0.8, dev: 0, lg: 0 },
];
const munPol = (ps) => MUN_POLICIES.find((x) => x.id === (ps.pol || "dengeli")) || MUN_POLICIES[0];

/* ---------- Kişiler ---------- */
function personName(g) { return `${pick(S, g === "k" ? NAMES_F : NAMES_M)} ${pick(S, SURNAMES)}`; }
function makeMinister(kind, from = "p") {
  const g = rngNext(S) < 0.4 ? "k" : "e";
  const look = randomLook(g, () => rngNext(S));
  look.age = rndInt(S, 38, 66);
  const P = party(from === "tek" ? "p" : from);
  look.tie = P.color;
  const st = kind === "tek" ? { comp: rndInt(S, 7, 10), loy: rndInt(S, 2, 5) } : kind === "sadik" ? { comp: rndInt(S, 3, 6), loy: rndInt(S, 8, 10) } : { comp: rndInt(S, 4, 8), loy: rndInt(S, 5, 8) };
  return { name: personName(g), g, look, from: kind === "tek" ? "tek" : from, ...st, since: S.turn };
}
function newCabinet() {
  const c = {};
  for (const m of MINISTRIES) c[m.id] = makeMinister("parti");
  return c;
}
function ministerCandidates() {
  const list = [makeMinister("tek"), makeMinister("sadik"), makeMinister("parti")];
  const partners = S.coalition ? S.coalition.partners : [];
  if (partners.length) list.push(makeMinister("parti", partners[0]));
  return list;
}
function appointMinister(mid, m) {
  const old = S.cabinet[mid];
  if (old && old.from !== "p" && old.from !== "tek" && old.from !== m.from) { relAdd(old.from, -0.3); addNews(`${party(old.from).short}, bakanının görevden alınmasına tepkili.`, "meclis"); }
  if (m.from !== "p" && m.from !== "tek") relAdd(m.from, 0.15);
  S.cabinet[mid] = { ...m, since: S.turn };
  addNews(`${MINISTRIES.find((x) => x.id === mid).name} Bakanlığına ${m.name} atandı.`, "iktidar");
}
function hazineSkill() { return S.cabinet && S.cabinet.hazine ? S.cabinet.hazine.comp : 5; }

/* ---------- Bütçe ---------- */
function budgetShift(cat, dir) {
  const b = S.budget;
  if (dir > 0) {
    const donor = BUDGET_CATS.map((c) => c.id).filter((k) => k !== cat && b[k] >= 10).sort((x, y) => b[y] - b[x])[0];
    if (!donor) return;
    b[donor] -= 10; b[cat] += 10;
  } else {
    if (b[cat] < 10) return;
    const to = cat === "yatirim" ? "borc" : "yatirim";
    b[cat] -= 10; b[to] += 10;
  }
}
function stateIncome() { return TLD(45) * (1 + S.eco.g / 20); }

/* ---------- Aylık yönetim turu (ay sonunda) ---------- */
function govTurn() {
  if (S.president === "p") {
    const inc = stateIncome(), b = S.budget, e = S.eco;
    const part = (k) => (inc * b[k]) / 100, pu = (k) => part(k) / TLD(1); // etkiler fiyat düzeyinden bağımsız
    S.stateBud = Math.max(0, S.stateBud + part("yatirim") - stateUpkeep());
    e.boost += pu("sosyal") * 0.0004; e.inf += pu("sosyal") * 0.01;
    for (const id of PLATES) S.prov[id].lg.p += pu("hizmet") * 0.00012;
    e.inf -= pu("borc") * 0.02; e.g += pu("borc") * 0.002;
    // bakanların işi illere yansır
    if (S.cabinet) for (const m of MINISTRIES) {
      const x = S.cabinet[m.id]; if (!x) continue;
      const d = (x.comp - 5) * 0.0015;
      for (const id of PLATES) if (PROVS[id].issues.includes(m.issue)) S.prov[id].lg.p += d;
    }
    // vasat bakan: skandal ihtimali
    if (S.cabinet && !S.pendingEvent && rngNext(S) < 0.06) {
      const bad = MINISTRIES.map((m) => ({ m, x: S.cabinet[m.id] })).filter((o) => o.x && o.x.loy + o.x.comp < 11);
      if (bad.length) { const o = pick(S, bad); S.chain.push({ at: S.turn, id: "bakan_skandal", d: { mid: o.m.id } }); }
    }
  }
  // oyuncunun belediyeleri
  for (const id of PLATES) {
    const ps = S.prov[id];
    if (ps.mayor !== "p") continue;
    const mm = mayorMonth(id), pol = munPol(ps);
    ps.bud += munIncome(id) * pol.bud * mm.eff;
    munUpkeepPay(id);
    ps.hap = clamp(ps.hap - 0.45 + pol.hap + mm.hap + rnd(S, -0.6, 0.6), 5, 100);
    ps.dev = clamp(ps.dev + pol.dev, 0, 100);
    if (pol.lg) ps.lg.p += pol.lg * (pol.id === "kultur" && !(PROVS[id].metro || PROVS[id].tags.includes("E") || PROVS[id].tags.includes("U")) ? 0.4 : 1);
    if (pol.id === "sosyal" && ps.bud < TLB(0.3)) { ps.pol = "dengeli"; ps.dir = null; addNews(`${PROVS[id].name} Belediyesi kasası boşaldı; sosyal programlar dengeli bütçeye döndü.`, "uyari", id); }
    (ps.hapH = ps.hapH || []).push(Math.round(ps.hap * 10) / 10);
    if (ps.hapH.length > 6) ps.hapH.shift();
  }
  munReport();
}

/* ---------- Olaylar ---------- */
EVENTS.push(
  {
    id: "bakan_skandal", chain: true, w: 0, cond: (d) => S.president === "p" && !!S.cabinet && !!S.cabinet[d.mid], make: () => ({}),
    view: (d) => { const M = MINISTRIES.find((x) => x.id === d.mid), x = S.cabinet[d.mid]; return { follow: true, icon: "news", title: `${M.name} Bakanı tartışmada`, text: `${x.name} hakkında akrabalarına ihale verildiği iddia ediliyor. Muhalefet istifa çağrısı yapıyor.`,
      choices: [{ t: "Görevden al, teknokrat ata", sub: "Marka +" + (x.from !== "p" && x.from !== "tek" ? ", ortak partiyle ilişki -" : "") }, { t: "Soruşturma bitene kadar bekle", sub: "Riskli" }, { t: "Bakanını savun", sub: "Sadakat +, marka -" }] }; },
    apply: (d, i) => {
      const x = S.cabinet[d.mid];
      if (i === 0) { appointMinister(d.mid, makeMinister("tek")); gainBrand(0.015); return "Yeni bakan göreve başladı."; }
      if (i === 1) { if (rngNext(S) < 0.5) { gainBrand(-0.03); S.eco.boost -= 0.02; return "Soruşturma derinleşti; hükümet yıprandı."; } return "İddialar kanıtlanamadı."; }
      x.loy = Math.min(10, x.loy + 2); gainBrand(-0.025); S.eco.boost -= 0.015; return "Savunman tabanda karşılık buldu ama kamuoyu tepkili.";
    },
  },
  {
    id: "salgin", w: 0.35, cond: () => S.president === "p",
    make: () => ({}),
    view: () => ({ icon: "cross", title: "Salgın alarmı", text: "Yeni bir solunum yolu virüsü hızla yayılıyor. Hastaneler dolmaya başladı; Bilim Kurulu kararını bekliyor.",
      choices: [{ t: "Sıkı kısıtlama ve destek paketi", sub: `-${fmtMoney(TLD(30))} devlet bütçesi, büyüme -, sağlık illerinde itibar` }, { t: "Hedefli önlemler", sub: "Dengeli; Sağlık Bakanının yetkinliği belirleyici" }, { t: "Ekonomi durmasın", sub: "Büyüme korunur, onay riskli" }] }),
    apply: (d, i) => {
      const e = S.eco, sc = S.cabinet && S.cabinet.saglik ? S.cabinet.saglik.comp : 5;
      if (i === 0) { S.stateBud = Math.max(0, S.stateBud - TLD(30)); e.g -= 1.4; e.boost += 0.04; lgWhere((id, st) => (st.issues.includes("saglik") ? 1 : 0.3), 0.03); return "Sokaklar sessiz ama hastaneler nefes aldı."; }
      if (i === 1) { if (rngNext(S) < 0.25 + sc * 0.07) { e.boost += 0.035; e.g -= 0.4; return "Salgın kontrol altına alındı; bakanın övgü topluyor."; } e.boost -= 0.02; e.g -= 0.6; return "Önlemler yetersiz kaldı; vaka sayıları arttı."; }
      if (rngNext(S) < 0.4) { e.boost += 0.01; return "Salgın beklenenden hafif seyretti."; } e.boost -= 0.06; e.g -= 0.8; return "Hastaneler çöktü; hükümete öfke büyük.";
    },
  },
  {
    id: "banka", w: 0.4, cond: () => S.president === "p" && (S.eco.inf > 35 || S.eco.g < 1),
    make: () => ({}),
    view: () => ({ icon: "chart", title: "Bankacılıkta kriz", text: "Orta ölçekli iki bankada mevduat çekilişi başladı. Piyasalar paniğin yayılmasından korkuyor.",
      choices: [{ t: "Kamu kurtarma paketi", sub: `-${fmtMoney(TLD(35))} devlet bütçesi, güven geri gelir` }, { t: "Bankaları kamulaştır", sub: "Piyasacı illerde tepki, devletçi illerde destek" }, { t: "Piyasaya bırak", sub: "Büyüme ve onay riskli" }] }),
    apply: (d, i) => {
      const e = S.eco, hs = hazineSkill();
      if (i === 0) { if (S.stateBud < TLD(35)) { e.inf += 3; e.g -= 0.8; return "Bütçe yetmedi; para basıldı, enflasyon sıçradı."; } S.stateBud -= TLD(35); e.g -= 0.3; e.boost += 0.01; return "Mevduatlar güvence altında; panik dindi."; }
      if (i === 1) { gwWhere((id, st) => (st.lean[0] < 0 ? 1 : -1), 0.05); e.g -= 0.6; e.inf += 1; return "Bankalar devlete geçti; piyasalar tedirgin."; }
      if (rngNext(S) < 0.2 + hs * 0.06) { e.boost += 0.02; return "Piyasa kendini toparladı; Hazine Bakanının sakinliği takdir gördü."; } e.g -= 2; e.un += 1; e.boost -= 0.05; return "Kriz yayıldı; işsizlik arttı.";
    },
  },
  {
    id: "kamu_grev", w: 0.45, cond: () => S.president === "p",
    make: () => ({}),
    view: () => ({ icon: "users", title: "Kamu çalışanları iş bıraktı", text: "Memur sendikaları enflasyon karşısında eriyen maaşlar için ülke çapında iş bıraktı. Okullar ve hastaneler yarı kapasite çalışıyor.",
      choices: [{ t: "Ek zam ver", sub: `-${fmtMoney(TLD(20))} devlet bütçesi, onay +, enflasyon +` }, { t: "Toplu sözleşmeyi öne çek", sub: "Dengeli" }, { t: "Geri adım atma", sub: "Onay -" }] }),
    apply: (d, i) => {
      const e = S.eco;
      if (i === 0) { S.stateBud = Math.max(0, S.stateBud - TLD(20)); e.boost += 0.03; e.inf += 1; return "Sendikalar anlaşmayı imzaladı."; }
      if (i === 1) { e.boost += 0.005; S.stateBud = Math.max(0, S.stateBud - TLD(8)); return "Masaya oturuldu; grev askıya alındı."; }
      e.boost -= 0.04; return "Grev bir hafta sürdü; hükümetin onayı düştü.";
    },
  },
  {
    id: "bakan_istifa", w: 0.3, cond: () => S.president === "p" && !!S.cabinet,
    make: () => { if (!S.cabinet) return null; const c = MINISTRIES.filter((m) => S.cabinet[m.id] && S.cabinet[m.id].loy <= 5); if (!c.length) return null; return { mid: pick(S, c).id }; },
    view: (d) => { const M = MINISTRIES.find((x) => x.id === d.mid), x = S.cabinet[d.mid]; return { icon: "office", title: `${M.name} Bakanı istifa etmek istiyor`, text: `${x.name}, hükümet politikalarıyla ilgili görüş ayrılığı nedeniyle istifasını masana bıraktı.`,
      choices: [{ t: "İstifayı kabul et, sadık birini ata", sub: "Sadakat +, yetkinlik -" }, { t: "İkna etmeye çalış", sub: "Karizmana bağlı" }] }; },
    apply: (d, i) => {
      if (i === 0) { appointMinister(d.mid, makeMinister("sadik")); return "Yeni bakan yemin etti."; }
      if (rngNext(S) < 0.3 + statOf("kar") * 0.05) { S.cabinet[d.mid].loy += 2; return "Bakan görevine devam ediyor."; }
      appointMinister(d.mid, makeMinister("parti")); gainBrand(-0.01); return "Bakan istifasında ısrar etti; kabine değişti.";
    },
  },
  {
    id: "belediye_skandal", w: 0.5, cond: () => PLATES.some((id) => S.prov[id].mayor === "p" && S.prov[id].hap < 45),
    make: () => { const l = PLATES.filter((id) => S.prov[id].mayor === "p" && S.prov[id].hap < 45); return l.length ? { id: pick(S, l) } : null; },
    view: (d) => ({ icon: "office", title: `${PROVS[d.id].name} Belediyesi'nde yolsuzluk iddiası`, text: `Memnuniyetin düştüğü ${PROVS[d.id].name} Belediyesi'nde ihaleye fesat iddiasıyla gözaltılar var. Belediye başkanın${S.prov[d.id].mName ? " " + S.prov[d.id].mName : ""} suçlamaları reddediyor.`,
      choices: [{ t: "Başkanı partiden ihraç et", sub: "Marka +, ilde destek -" }, { t: "Bağımsız denetim başlat", sub: `-${fmtTL(0.5)}, memnuniyet +` }, { t: "Siyasi operasyon de", sub: "Riskli" }] }),
    apply: (d, i) => {
      const ps = S.prov[d.id];
      if (i === 0) { gainBrand(0.015); ps.lg.p -= 0.08; mayorVacate(d.id); return `Başkanvekili ${ps.mName} göreve başladı.`; }
      ps.scand = S.turn; if (ps.may) ps.may.scand = (ps.may.scand || 0) + 1;
      if (i === 1) { if (!evPay(0.5)) return "Hazine yetmedi."; ps.hap = clamp(ps.hap + 6, 0, 100); gainBrand(0.006); return "Denetim raporu kamuoyuyla paylaşıldı."; }
      if (rngNext(S) < 0.45) { gainBrand(0.005); return "İddialar mahkemede çöktü."; } gainBrand(-0.04); ps.lg.p -= 0.12; return "Deliller ağır; parti zarar gördü.";
    },
  },
);

/* ---------- Arayüz parçaları ---------- */
function pips(v, max = 10) { return `<span class="pips sm">${Array.from({ length: max }, (_, i) => `<i class="${i < v ? "on" : ""}"></i>`).join("")}</span>`; }
/* kabine masası: bakanlar oval masanın çevresinde; halka rengi yetkinliği, "!" düşük sadakati gösterir */
const MIN_SHORT = { hazine: "Hazine", egitim: "Eğitim", saglik: "Sağlık", tarim: "Tarım", sehir: "Şehircilik", ulasim: "Ulaştırma", adalet: "Adalet" };
function cabinetTableSVG() {
  const P = PL(), cx = 180, cy = 112;
  const compC = (v) => (v >= 7 ? "#3ddc97" : v >= 4 ? "#ffc857" : "#ff5a66");
  const fromC = (x) => (x.from === "tek" ? "#7c8b96" : party(x.from === "p" ? "p" : x.from).color);
  const seat = (i) => { const t = -Math.PI / 2 + (i / 8) * Math.PI * 2; return { x: cx + Math.cos(t) * 142, y: cy - 6 + Math.sin(t) * 64, back: Math.sin(t) < -0.01 }; };
  const head = (x, y, look, bg, ring, mood) => `<rect x="${x - 25}" y="${y - 30}" width="50" height="40" rx="12" fill="#2a2420"/><g transform="translate(${x - 19} ${y - 23})" clip-path="url(#cabclip)">${renderAvatar(look, { crop: "head", w: 38, h: 38, bg, mood, svgImg: true })}</g><circle cx="${x}" cy="${y - 4}" r="19.5" fill="none" stroke="${ring}" stroke-width="3.4"/>`;
  const plate = (x, y, txt, c = "#0f1c27") => `<rect x="${x - txt.length * 2.9 - 6}" y="${y + 19}" width="${txt.length * 5.8 + 12}" height="15" rx="3.5" fill="${c}"/><text x="${x}" y="${y + 30}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" font-family="Barlow">${esc(txt)}</text>`;
  /* arkadaki koltuklarda yüz masadan önce, isim kartı masanın üstüne çizilir */
  const minister = (m, i, part) => {
    const x = S.cabinet[m.id], p = seat(i + 1), risk = x.loy <= 3;
    const mood = x.comp >= 7 && x.loy >= 6 ? "mutlu" : risk ? "kizgin" : undefined;
    const face = part !== "deco" ? head(p.x, p.y, x.look, fromC(x), compC(x.comp), mood) : "";
    const deco = part !== "face" ? `<circle cx="${p.x - 16}" cy="${p.y + 12}" r="5" fill="${fromC(x)}" stroke="#fff" stroke-width="1.4"/>${risk ? `<g transform="translate(${p.x + 17} ${p.y - 22})"><circle r="7" fill="#e5484d" stroke="#fff" stroke-width="1.4"/><text y="3.6" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="Barlow">!</text></g>` : ""}${plate(p.x, p.y, MIN_SHORT[m.id] || m.name)}` : "";
    return `<g class="cab-seat" data-a="minChange" data-m="${m.id}"><title>${esc(m.name)}: ${esc(x.name)} · Yetkinlik ${x.comp} · Sadakat ${x.loy}. Değiştirmek için dokun.</title>${face}${deco}</g>`;
  };
  const order = MINISTRIES.map((m, i) => ({ m, i, s: seat(i + 1) }));
  const backs = order.filter((o) => o.s.back), fronts = order.filter((o) => !o.s.back);
  const pres = seat(0);
  const props = Array.from({ length: 8 }, (_, i) => { const t = -Math.PI / 2 + (i / 8) * Math.PI * 2, x = cx + Math.cos(t) * 92, y = cy + Math.sin(t) * 34; return `<rect x="${(x - 7).toFixed(1)}" y="${(y - 4).toFixed(1)}" width="14" height="9" rx="1" fill="#f4efe4" transform="rotate(${(Math.cos(t) * 14).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/><circle cx="${(x + 10).toFixed(1)}" cy="${(y - 2).toFixed(1)}" r="2.4" fill="#bfe3f5" opacity=".85"/>`; }).join("");
  return `<svg class="cab-svg" viewBox="0 0 360 214" role="img" aria-label="Kabine masası">
    <defs><clipPath id="cabclip"><circle cx="19" cy="19" r="18.5"/></clipPath><radialGradient id="cabw" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#9a6a42"/><stop offset="1" stop-color="#5c3b22"/></radialGradient><radialGradient id="cabf" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#2a3b52"/><stop offset="1" stop-color="#0e1724"/></radialGradient></defs>
    <rect width="360" height="214" rx="12" fill="url(#cabf)"/><ellipse cx="${cx}" cy="${cy + 8}" rx="176" ry="94" fill="#8b1a2b" opacity=".35"/><ellipse cx="${cx}" cy="${cy + 8}" rx="170" ry="88" fill="none" stroke="#c9a14a" stroke-width="1" opacity=".35"/>
    ${head(pres.x, pres.y, leaderLook(P), P.color, "#f5c400", "mutlu")}
    ${backs.map((o) => minister(o.m, o.i, "face")).join("")}
    <ellipse cx="${cx}" cy="${cy + 6}" rx="118" ry="48" fill="#3a2414"/><ellipse cx="${cx}" cy="${cy}" rx="118" ry="48" fill="url(#cabw)"/><ellipse cx="${cx}" cy="${cy}" rx="104" ry="40" fill="none" stroke="#c9a46a" stroke-width="1" opacity=".5"/>
    <g transform="translate(${cx} ${cy})"><circle r="17" fill="#e30a17"/><circle cx="-2" r="9" fill="#fff"/><circle cx="0.6" r="7.2" fill="#e30a17"/><path d="M8.6 0 l-5.2 1.8 3.2 -4.4 v5.4 l-3.2 -4.4z" fill="#fff"/></g>${props}
    ${plate(pres.x, pres.y, "Cumhurbaşkanı", "#7a5a00")}${backs.map((o) => minister(o.m, o.i, "deco")).join("")}${fronts.map((o) => minister(o.m, o.i)).join("")}</svg>`;
}
function cabinetCardHTML() {
  if (S.president !== "p" || !S.cabinet) return "";
  return `<div class="card"><h3>${icon("users")} Kabine</h3><p class="muted" style="font-size:14px;margin:0 0 8px">Yetkin bakanlar ilgili konuda bütün illerde itibar kazandırır; sadakati ve yetkinliği düşük bakanlar skandal üretir. Bir bakana dokunup değiştirebilirsin (1 eylem).</p>
  <div class="cab-pic">${cabinetTableSVG()}</div>
  <div class="hq-legend cab-legend"><span><i style="background:#3ddc97"></i>Yetkin</span><span><i style="background:#ffc857"></i>Orta</span><span><i style="background:#ff5a66"></i>Zayıf</span><span><i class="amb">!</i>Sadakati düşük</span><span><i style="background:#7c8b96;border-radius:50%"></i>Teknokrat</span></div>
  <details class="cab-list"><summary>Bakan listesi</summary><div class="cabinet">${MINISTRIES.map((m) => { const x = S.cabinet[m.id]; const tag = x.from === "tek" ? "Teknokrat" : x.from === "p" ? PL().short : party(x.from).short; return `<div class="minister"><span class="mava">${renderAvatar(x.look, { crop: "head", w: 44, h: 44, bg: x.from === "tek" ? "#5b6b77" : party(x.from === "p" ? "p" : x.from).color, img: true })}</span><div class="mp-n"><small>${m.name}</small><b>${esc(x.name)}</b><small>${tag} · Yetkinlik ${pips(x.comp)} Sadakat ${pips(x.loy)}</small></div><button class="btn small ${S.ap >= 1 ? "" : "off"}" data-a="minChange" data-m="${m.id}">Değiştir</button></div>`; }).join("")}</div></details></div>`;
}
function budgetCardHTML() {
  if (S.president !== "p") return "";
  const inc = stateIncome();
  return `<div class="card"><h3>${icon("coin")} Bütçe dağılımı</h3><p class="muted" style="font-size:14px;margin:0 0 8px">Aylık devlet geliri <b class="num">${fmtMoney(inc)}</b>. Dağılım her ay uygulanır. Tamamlanan devlet yatırımlarının bakımı yatırım payından düşer: aylık <b class="num">${fmtMoney(stateUpkeep())}</b>.</p>
  <div class="budget">${BUDGET_CATS.map((c) => `<div class="bud-row"><span class="ai">${icon(c.icon, 18)}</span><div class="mp-n"><b>${c.name} · %${S.budget[c.id]}</b><small>${c.desc} · ${fmtMoney((inc * S.budget[c.id]) / 100)}</small></div><div class="bud-ctl"><button class="iconbtn sm" data-a="bud" data-c="${c.id}" data-d="-1" aria-label="Azalt">${icon("minus", 16)}</button><button class="iconbtn sm" data-a="bud" data-c="${c.id}" data-d="1" aria-label="Artır">${icon("plus", 16)}</button></div><span class="bud-bar"><i style="width:${S.budget[c.id]}%"></i></span></div>`).join("")}</div></div>`;
}
function munCardHTML(id) {
  const ps = S.prov[id];
  if (ps.mayor !== "p") return "";
  const pol = munPol(ps), inc = munMonthly(id);
  return `<div class="card"><h3>${icon("office")} Belediye yönetimi</h3>${munAlertsHTML(id)}${mayorSectionHTML(id)}
  <div class="kv" style="margin:12px 0 10px"><div><div class="k">Kasa</div><div class="v">${fmtMoney(ps.bud)}</div></div><div><div class="k">Memnuniyet</div><div class="v" style="color:${ps.hap >= 55 ? "var(--up)" : ps.hap < 40 ? "var(--down)" : "var(--warn)"}">%${Math.round(ps.hap)}</div></div><div><div class="k">Aylık gelir</div><div class="v">${fmtMoney(inc)}</div>${munUpkeep(id) >= 0.01 ? `<div class="k">Bakım −${nfTR1.format(munUpkeep(id))}</div>` : ""}</div></div>
  <h4>Hizmet politikası${ps.may && !ps.may.manual ? ` <small class="muted" style="font-weight:600">(seçtiğin politika ${DIR_MONTHS} aylık talimat olur)</small>` : ""}</h4><div class="policy">${MUN_POLICIES.map((x) => `<button class="${pol.id === x.id ? "on" : ""}" data-a="munPol" data-p="${x.id}"><b>${x.name}</b><small>${x.desc}</small></button>`).join("")}</div></div>`;
}
function myMunsHTML() { return munOverviewHTML(); }
function openMinisterModal(mid) {
  const M = MINISTRIES.find((x) => x.id === mid), cur = S.cabinet[mid];
  const cands = ministerCandidates();
  const kindName = (x) => (x.from === "tek" ? "Teknokrat" : x.from === "p" ? (x.loy >= 8 ? "Sadık parti kadrosu" : "Parti kadrosu") : `${party(x.from).short} kontenjanı`);
  openModal(`<div class="modal-hero"><div class="mi">${icon(M.icon, 34)}</div><div><small>Kabine değişikliği · 1 eylem</small><h2>${M.name} Bakanlığı</h2></div></div>
  <div class="modal-body"><p class="muted" style="font-size:15px">Şu anki bakan: <b>${esc(cur.name)}</b> (yetkinlik ${cur.comp}, sadakat ${cur.loy})</p>
  <div class="choices">${cands.map((x, i) => `<button class="choice cand-min" data-i="${i}"><span class="mava">${renderAvatar(x.look, { crop: "head", w: 48, h: 48, bg: x.from === "tek" ? "#5b6b77" : party(x.from).color , img: true})}</span><span><b>${esc(x.name)}</b><small>${kindName(x)} · Yetkinlik ${x.comp} · Sadakat ${x.loy}</small></span></button>`).join("")}</div></div>
  <div class="modal-foot"><button class="btn" data-close>Vazgeç</button></div>`, (root) => {
    root.querySelector("[data-close]").addEventListener("click", closeModal);
    root.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => {
      if (S.ap < 1) { toast("Eylem puanın kalmadı.", "bad"); SFX.bad(); return; }
      S.ap -= 1; appointMinister(mid, cands[+b.dataset.i]);
      closeModal(); toast(`${cands[+b.dataset.i].name} göreve başladı.`, "ok"); SFX.good(); renderAll(); saveGame();
    }));
  });
}
function govClick(a, b) {
  if (mayorClick(a, b)) return true;
  if (a === "minChange") { if (S.ap < 1) { toast("Eylem puanın kalmadı.", "bad"); SFX.bad(); return true; } openMinisterModal(b.dataset.m); return true; }
  if (a === "bud") { budgetShift(b.dataset.c, +b.dataset.d); SFX.click(); renderPanel(); saveGame(); return true; }
  if (a === "munPol") { const ps = S.prov[UI.sel]; if (ps && ps.mayor === "p") { toast(munDirective(UI.sel, b.dataset.p), "ok"); SFX.click(); renderPanel(); renderMap(); saveGame(); } return true; }
  return false;
}

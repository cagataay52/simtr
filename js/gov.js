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
function stateIncome() { return 45 * (1 + S.eco.g / 20); }

/* ---------- Aylık yönetim turu (ay sonunda) ---------- */
function govTurn() {
  if (S.president === "p") {
    const inc = stateIncome(), b = S.budget, e = S.eco;
    const part = (k) => (inc * b[k]) / 100;
    S.stateBud += part("yatirim");
    e.boost += part("sosyal") * 0.0004; e.inf += part("sosyal") * 0.01;
    for (const id of PLATES) S.prov[id].lg.p += part("hizmet") * 0.00012;
    e.inf -= part("borc") * 0.02; e.g += part("borc") * 0.002;
    // bakanların işi illere yansır
    if (S.cabinet) for (const m of MINISTRIES) {
      const x = S.cabinet[m.id]; if (!x) continue;
      const d = (x.comp - 5) * 0.003;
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
    ps.bud += (0.25 + (PROVS[id].pop / 1000) * 1.0) * pol.bud * mm.eff;
    ps.hap = clamp(ps.hap - 0.45 + pol.hap + mm.hap + rnd(S, -0.6, 0.6), 5, 100);
    ps.dev = clamp(ps.dev + pol.dev, 0, 100);
    if (pol.lg) ps.lg.p += pol.lg * (pol.id === "kultur" && !(PROVS[id].metro || PROVS[id].tags.includes("E") || PROVS[id].tags.includes("U")) ? 0.4 : 1);
    if (pol.id === "sosyal" && ps.bud < 0.3) { ps.pol = "dengeli"; addNews(`${PROVS[id].name} Belediyesi kasası boşaldı; sosyal programlar dengeli bütçeye döndü.`, "uyari", id); }
  }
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
      choices: [{ t: "Sıkı kısıtlama ve destek paketi", sub: `-${fmtMoney(30)} devlet bütçesi, büyüme -, sağlık illerinde itibar` }, { t: "Hedefli önlemler", sub: "Dengeli; Sağlık Bakanının yetkinliği belirleyici" }, { t: "Ekonomi durmasın", sub: "Büyüme korunur, onay riskli" }] }),
    apply: (d, i) => {
      const e = S.eco, sc = S.cabinet && S.cabinet.saglik ? S.cabinet.saglik.comp : 5;
      if (i === 0) { S.stateBud = Math.max(0, S.stateBud - 30); e.g -= 1.4; e.boost += 0.04; lgWhere((id, st) => (st.issues.includes("saglik") ? 1 : 0.3), 0.03); return "Sokaklar sessiz ama hastaneler nefes aldı."; }
      if (i === 1) { if (rngNext(S) < 0.25 + sc * 0.07) { e.boost += 0.035; e.g -= 0.4; return "Salgın kontrol altına alındı; bakanın övgü topluyor."; } e.boost -= 0.02; e.g -= 0.6; return "Önlemler yetersiz kaldı; vaka sayıları arttı."; }
      if (rngNext(S) < 0.4) { e.boost += 0.01; return "Salgın beklenenden hafif seyretti."; } e.boost -= 0.06; e.g -= 0.8; return "Hastaneler çöktü; hükümete öfke büyük.";
    },
  },
  {
    id: "banka", w: 0.4, cond: () => S.president === "p" && (S.eco.inf > 35 || S.eco.g < 1),
    make: () => ({}),
    view: () => ({ icon: "chart", title: "Bankacılıkta kriz", text: "Orta ölçekli iki bankada mevduat çekilişi başladı. Piyasalar paniğin yayılmasından korkuyor.",
      choices: [{ t: "Kamu kurtarma paketi", sub: `-${fmtMoney(35)} devlet bütçesi, güven geri gelir` }, { t: "Bankaları kamulaştır", sub: "Piyasacı illerde tepki, devletçi illerde destek" }, { t: "Piyasaya bırak", sub: "Büyüme ve onay riskli" }] }),
    apply: (d, i) => {
      const e = S.eco, hs = hazineSkill();
      if (i === 0) { if (S.stateBud < 35) { e.inf += 3; e.g -= 0.8; return "Bütçe yetmedi; para basıldı, enflasyon sıçradı."; } S.stateBud -= 35; e.g -= 0.3; e.boost += 0.01; return "Mevduatlar güvence altında; panik dindi."; }
      if (i === 1) { gwWhere((id, st) => (st.lean[0] < 0 ? 1 : -1), 0.05); e.g -= 0.6; e.inf += 1; return "Bankalar devlete geçti; piyasalar tedirgin."; }
      if (rngNext(S) < 0.2 + hs * 0.06) { e.boost += 0.02; return "Piyasa kendini toparladı; Hazine Bakanının sakinliği takdir gördü."; } e.g -= 2; e.un += 1; e.boost -= 0.05; return "Kriz yayıldı; işsizlik arttı.";
    },
  },
  {
    id: "kamu_grev", w: 0.45, cond: () => S.president === "p",
    make: () => ({}),
    view: () => ({ icon: "users", title: "Kamu çalışanları iş bıraktı", text: "Memur sendikaları enflasyon karşısında eriyen maaşlar için ülke çapında iş bıraktı. Okullar ve hastaneler yarı kapasite çalışıyor.",
      choices: [{ t: "Ek zam ver", sub: `-${fmtMoney(20)} devlet bütçesi, onay +, enflasyon +` }, { t: "Toplu sözleşmeyi öne çek", sub: "Dengeli" }, { t: "Geri adım atma", sub: "Onay -" }] }),
    apply: (d, i) => {
      const e = S.eco;
      if (i === 0) { S.stateBud = Math.max(0, S.stateBud - 20); e.boost += 0.03; e.inf += 1; return "Sendikalar anlaşmayı imzaladı."; }
      if (i === 1) { e.boost += 0.005; S.stateBud = Math.max(0, S.stateBud - 8); return "Masaya oturuldu; grev askıya alındı."; }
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
    make: () => { const id = pick(S, PLATES.filter((id) => S.prov[id].mayor === "p" && S.prov[id].hap < 45)); return { id }; },
    view: (d) => ({ icon: "office", title: `${PROVS[d.id].name} Belediyesi'nde yolsuzluk iddiası`, text: `Memnuniyetin düştüğü ${PROVS[d.id].name} Belediyesi'nde ihaleye fesat iddiasıyla gözaltılar var. Belediye başkanın${S.prov[d.id].mName ? " " + S.prov[d.id].mName : ""} suçlamaları reddediyor.`,
      choices: [{ t: "Başkanı partiden ihraç et", sub: "Marka +, ilde destek -" }, { t: "Bağımsız denetim başlat", sub: `-${fmtMoney(0.5)}, memnuniyet +` }, { t: "Siyasi operasyon de", sub: "Riskli" }] }),
    apply: (d, i) => {
      const ps = S.prov[d.id];
      if (i === 0) { gainBrand(0.015); ps.lg.p -= 0.08; ps.may = { ...makeMayor(d.id, "sadik"), since: { y: S.date.y, m: S.date.m }, terms: 1 }; ps.mName = ps.may.name; return `Başkanvekili ${ps.mName} göreve başladı.`; }
      if (i === 1) { if (!evPay(0.5)) return "Hazine yetmedi."; ps.hap = clamp(ps.hap + 6, 0, 100); gainBrand(0.006); return "Denetim raporu kamuoyuyla paylaşıldı."; }
      if (rngNext(S) < 0.45) { gainBrand(0.005); return "İddialar mahkemede çöktü."; } gainBrand(-0.04); ps.lg.p -= 0.12; return "Deliller ağır; parti zarar gördü.";
    },
  },
);

/* ---------- Arayüz parçaları ---------- */
function pips(v, max = 10) { return `<span class="pips sm">${Array.from({ length: max }, (_, i) => `<i class="${i < v ? "on" : ""}"></i>`).join("")}</span>`; }
function cabinetCardHTML() {
  if (S.president !== "p" || !S.cabinet) return "";
  return `<div class="card"><h3>${icon("users")} Kabine</h3><p class="muted" style="font-size:14px;margin:0 0 8px">Yetkin bakanlar ilgili konuda bütün illerde itibar kazandırır; sadakati ve yetkinliği düşük bakanlar skandal üretir. Değişiklik 1 eylem puanı ister.</p>
  <div class="cabinet">${MINISTRIES.map((m) => { const x = S.cabinet[m.id]; const tag = x.from === "tek" ? "Teknokrat" : x.from === "p" ? PL().short : party(x.from).short; return `<div class="minister"><span class="mava">${renderAvatar(x.look, { crop: "head", w: 44, h: 44, bg: x.from === "tek" ? "#5b6b77" : party(x.from === "p" ? "p" : x.from).color })}</span><div class="mp-n"><small>${m.name}</small><b>${esc(x.name)}</b><small>${tag} · Yetkinlik ${pips(x.comp)} Sadakat ${pips(x.loy)}</small></div><button class="btn small ${S.ap >= 1 ? "" : "off"}" data-a="minChange" data-m="${m.id}">Değiştir</button></div>`; }).join("")}</div></div>`;
}
function budgetCardHTML() {
  if (S.president !== "p") return "";
  const inc = stateIncome();
  return `<div class="card"><h3>${icon("coin")} Bütçe dağılımı</h3><p class="muted" style="font-size:14px;margin:0 0 8px">Aylık devlet geliri <b class="num">${fmtMoney(inc)}</b>. Dağılım her ay uygulanır.</p>
  <div class="budget">${BUDGET_CATS.map((c) => `<div class="bud-row"><span class="ai">${icon(c.icon, 18)}</span><div class="mp-n"><b>${c.name} · %${S.budget[c.id]}</b><small>${c.desc} · ${fmtMoney((inc * S.budget[c.id]) / 100)}</small></div><div class="bud-ctl"><button class="iconbtn sm" data-a="bud" data-c="${c.id}" data-d="-1" aria-label="Azalt">${icon("minus", 16)}</button><button class="iconbtn sm" data-a="bud" data-c="${c.id}" data-d="1" aria-label="Artır">${icon("plus", 16)}</button></div><span class="bud-bar"><i style="width:${S.budget[c.id]}%"></i></span></div>`).join("")}</div></div>`;
}
function munCardHTML(id) {
  const ps = S.prov[id];
  if (ps.mayor !== "p") return "";
  const pol = munPol(ps), inc = (0.25 + (PROVS[id].pop / 1000) * 1.0) * pol.bud * (ps.may ? 0.9 + ps.may.st.yon * 0.02 + (ps.may.type === "isinsani" ? 0.05 : 0) : 1);
  return `<div class="card"><h3>${icon("office")} Belediye yönetimi</h3>${mayorSectionHTML(id)}
  <div class="kv" style="margin:12px 0 10px"><div><div class="k">Kasa</div><div class="v">${fmtMoney(ps.bud)}</div></div><div><div class="k">Memnuniyet</div><div class="v" style="color:${ps.hap >= 55 ? "var(--up)" : ps.hap < 40 ? "var(--down)" : "var(--warn)"}">%${Math.round(ps.hap)}</div></div><div><div class="k">Aylık gelir</div><div class="v">${fmtMoney(inc)}</div></div></div>
  <h4>Hizmet politikası${ps.may && !ps.may.manual ? ` <small class="muted" style="font-weight:600">(seçersen elle yönetime geçer)</small>` : ""}</h4><div class="policy">${MUN_POLICIES.map((x) => `<button class="${pol.id === x.id ? "on" : ""}" data-a="munPol" data-p="${x.id}"><b>${x.name}</b><small>${x.desc}</small></button>`).join("")}</div>
  ${ps.hap < 45 ? `<p class="muted" style="font-size:14px;margin:8px 0 0;color:var(--warn)">Memnuniyet düşük: yolsuzluk iddiaları ve seçim kaybı riski artıyor.</p>` : ""}</div>`;
}
function myMunsHTML() {
  const list = PLATES.filter((id) => S.prov[id].mayor === "p").sort((a, b) => PROVS[b].pop - PROVS[a].pop);
  if (!list.length) return "";
  return `<div class="card"><h3>${icon("office")} Belediyelerimiz · ${list.length}</h3>${munDocHTML()}<h4>Belediyeler</h4><div class="muns">${list.map((id) => { const ps = S.prov[id]; return `<button class="mun" data-a="sel" data-id="${id}"><b>${esc(PROVS[id].name)}</b><small>${ps.may ? esc(ps.may.name) + (ps.may.manual ? " · elle" : "") + " · " : ""}${munPol(ps).name} · ${fmtMoney(ps.bud)}</small><span class="hap" style="color:${ps.hap >= 55 ? "var(--up)" : ps.hap < 40 ? "var(--down)" : "var(--warn)"}">%${Math.round(ps.hap)}</span></button>`; }).join("")}</div></div>`;
}
function openMinisterModal(mid) {
  const M = MINISTRIES.find((x) => x.id === mid), cur = S.cabinet[mid];
  const cands = ministerCandidates();
  const kindName = (x) => (x.from === "tek" ? "Teknokrat" : x.from === "p" ? (x.loy >= 8 ? "Sadık parti kadrosu" : "Parti kadrosu") : `${party(x.from).short} kontenjanı`);
  openModal(`<div class="modal-hero"><div class="mi">${icon(M.icon, 34)}</div><div><small>Kabine değişikliği · 1 eylem</small><h2>${M.name} Bakanlığı</h2></div></div>
  <div class="modal-body"><p class="muted" style="font-size:15px">Şu anki bakan: <b>${esc(cur.name)}</b> (yetkinlik ${cur.comp}, sadakat ${cur.loy})</p>
  <div class="choices">${cands.map((x, i) => `<button class="choice cand-min" data-i="${i}"><span class="mava">${renderAvatar(x.look, { crop: "head", w: 48, h: 48, bg: x.from === "tek" ? "#5b6b77" : party(x.from).color })}</span><span><b>${esc(x.name)}</b><small>${kindName(x)} · Yetkinlik ${x.comp} · Sadakat ${x.loy}</small></span></button>`).join("")}</div></div>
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
  if (a === "munPol") { const ps = S.prov[UI.sel]; if (ps && ps.mayor === "p") { ps.pol = b.dataset.p; const wasAuto = ps.may && !ps.may.manual; if (ps.may) ps.may.manual = true; toast(`${PROVS[UI.sel].name}: ${munPol(ps).name} politikası.${wasAuto ? " Belediyeyi artık sen yönetiyorsun." : ""}`, "ok"); SFX.click(); renderPanel(); saveGame(); } return true; }
  return false;
}

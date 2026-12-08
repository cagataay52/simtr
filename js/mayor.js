/* SANDIK — belediye başkanları: kişiler, yerel seçim öncesi aday belirleme, başkanların kendi yönetimi */

const MAYOR_TYPES = {
  teknokrat: { name: "Teknokrat", desc: "Bütçeyi iyi yönetir, altyapı ve ulaşıma önem verir.", st: { yon: [7, 9], hlk: [3, 6], dur: [6, 9], sad: [4, 7], hir: [2, 5] }, vote: 0, likes: ["altyapi", "ulasim", "akilli"] },
  yerel: { name: "Sevilen yerel isim", desc: "İlde herkes tanır ve sever; oy getirir.", st: { yon: [4, 7], hlk: [7, 10], dur: [4, 8], sad: [3, 7], hir: [4, 8] }, vote: 0.05, likes: ["park", "kres", "konut"] },
  sadik: { name: "Parti sadığı", desc: "Partinin çizgisinden çıkmaz, sorun çıkarmaz.", st: { yon: [4, 7], hlk: [4, 7], dur: [6, 9], sad: [8, 10], hir: [1, 4] }, vote: 0, likes: [] },
  genc: { name: "Genç aktivist", desc: "Gençlerde ve büyük şehirlerde heyecan yaratır; tecrübesi az.", st: { yon: [3, 6], hlk: [6, 9], dur: [7, 10], sad: [5, 8], hir: [6, 9] }, vote: 0.02, likes: ["kultur", "spor", "akilli"] },
  isinsani: { name: "İş insanı", desc: "Kaynak bulur, kasayı büyütür; dürüstlüğü tartışmalı.", st: { yon: [6, 9], hlk: [4, 7], dur: [2, 6], sad: [3, 6], hir: [5, 8] }, vote: 0.01, likes: ["konut", "ulasim"] },
};
const MAYOR_STATS = [["yon", "Yönetim"], ["hlk", "Halkla ilişkiler"], ["dur", "Dürüstlük"], ["sad", "Sadakat"], ["hir", "Hırs"]];
const MUN_DOCS = [
  { id: "serbest", name: "Başkanlara bırak", desc: "Her başkan kendi tarzına ve iline göre karar verir." },
  { id: "sosyal", name: "Sosyal belediyecilik", desc: "Memnuniyet önce; kasa izin verdikçe." },
  { id: "altyapi", name: "Altyapı", desc: "Yol, su, ulaşım: kalkınma önce." },
  { id: "kultur", name: "Kültür ve yeşil", desc: "Park, festival, gençlik." },
  { id: "tasarruf", name: "Tasarruf", desc: "Kasa dolsun, büyük projelere para birikin." },
];
const NOM_MONTHS = 8;
const mayorType = (M) => MAYOR_TYPES[M.type] || MAYOR_TYPES.sadik;
const munIncome = (id) => 0.25 + (PROVS[id].pop / 1000) * 1.0;
const nomOpen = () => { const m = monthsTo(S.nextLocal); return m >= 0 && m <= NOM_MONTHS; };

function makeMayor(id, type, q = "orta") {
  const T = MAYOR_TYPES[type] || MAYOR_TYPES.sadik;
  const g = rngNext(S) < (type === "genc" ? 0.5 : 0.36) ? "k" : "e";
  const age = type === "genc" ? rndInt(S, 28, 36) : rndInt(S, 40, 64);
  const look = randomLook(g, () => rngNext(S));
  look.age = age; look.tie = PL().color;
  const st = {};
  for (const [k] of MAYOR_STATS) { const [a, b] = T.st[k]; st[k] = clamp(rndInt(S, a, b) + (q === "iyi" && k !== "hir" ? 1 : q === "zayif" && k !== "hir" ? -1 : 0), 1, 10); }
  S.mUid = (S.mUid || 0) + 1;
  return { uid: S.mUid, name: personName(g), g, age, look, type, st, home: id, since: null, manual: false, terms: 0 };
}
/* teşkilatın önereceği aday tipi: ilin yapısına göre */
function suggestType(id) {
  const st = PROVS[id], r = rngNext(S);
  if (st.metro) return r < 0.4 ? "teknokrat" : r < 0.75 ? "yerel" : r < 0.88 ? "genc" : "isinsani";
  if (st.tags.includes("U")) return r < 0.4 ? "genc" : r < 0.7 ? "yerel" : "teknokrat";
  return r < 0.45 ? "yerel" : r < 0.75 ? "sadik" : r < 0.9 ? "teknokrat" : "isinsani";
}
function defaultCand(id) {
  const ps = S.prov[id];
  if (ps.candPre) { const c = ps.candPre; ps.candPre = null; return c; }
  if (ps.mayor === "p" && ps.may) return ps.may; // görevdeki başkan yeniden aday
  return makeMayor(id, suggestType(id), ps.off >= 3 ? "iyi" : ps.off <= 1 ? "zayif" : "orta");
}
/* adayın o ildeki oy etkisi (çarpan) */
function candVote(c, id) {
  const T = mayorType(c), st = PROVS[id];
  let v = 1 + T.vote + (c.st.hlk - 5) * 0.015;
  if (c.type === "genc" && (st.metro || st.tags.includes("U"))) v += 0.04;
  if (c.since) v += 0.02; // tanınan başkan
  return clamp(v, 0.88, 1.3);
}
const fmtVote = (v) => { const p = Math.round((v - 1) * 100); return (p >= 0 ? "+%" : "−%") + Math.abs(p); };

/* eski kayıtlar ve yeni oyun için alanları kur (idempotent) */
function ensureMayors() {
  if (!S) return;
  if (!S.munDoc) S.munDoc = "serbest";
  if (!S.munLog) S.munLog = [];
  let fixed = 0;
  for (const id of PLATES) {
    const ps = S.prov[id];
    if (ps.mayor === "p" && !ps.may) {
      ps.may = makeMayor(id, suggestType(id));
      if (ps.mName) ps.may.name = ps.mName;
      ps.may.since = { y: S.date.y, m: S.date.m }; ps.may.terms = 1;
      ps.mName = ps.may.name; fixed++;
    }
    if (ps.mayor !== "p" && ps.may) ps.may = null;
  }
  if (fixed && S.turn > 0 && !S.mayNote) { S.mayNote = 1; addNews(`Belediyelerimizi artık başkanlar yönetiyor. İstediğin belediyede "Elle yönet" seçeneğiyle kontrolü alabilirsin.`, "parti"); }
}

/* her ay: aday belirleme ve başkanların kararları */
function mayorTurn() {
  ensureMayors();
  if (nomOpen()) {
    let n = 0;
    for (const id of PLATES) { const ps = S.prov[id]; if (ps.off > 0 && !ps.cand) { ps.cand = defaultCand(id); n++; } }
    if (n && S.nomFor !== S.nextLocal.y) {
      S.nomFor = S.nextLocal.y;
      S.chain.push({ at: S.turn, id: "aday_belirleme", d: { n: candCount() } });
    } else if (n) addNews(`${n} ilde teşkilatlar yerel seçim adayını önerdi.`, "secim");
  }
}
const candCount = () => PLATES.filter((id) => S.prov[id].cand).length;
function munLog(id, k, v) { S.munLog.unshift({ t: S.turn, id, k, v }); if (S.munLog.length > 80) S.munLog.length = 80; }

/* başkanın aylık etkisi ve kararları (gov.js govTurn içinden) */
function mayorMonth(id) {
  const ps = S.prov[id], M = ps.may;
  if (!M) return { eff: 1, hap: 0 };
  if (!M.manual) mayorDecide(id);
  return { eff: 0.9 + M.st.yon * 0.02 + (M.type === "isinsani" ? 0.05 : 0), hap: (M.st.hlk - 5) * 0.06 };
}
function mayorPolicy(id) {
  const ps = S.prov[id], M = ps.may, inc = munIncome(id), doc = S.munDoc || "serbest";
  if (doc !== "serbest") {
    if (doc === "sosyal" && ps.bud < inc) return "dengeli";
    if (doc === "tasarruf" && ps.hap < 40) return "dengeli";
    return doc;
  }
  if (ps.hap < 42) return ps.bud > inc * 2 ? "sosyal" : "dengeli";
  switch (M.type) {
    case "teknokrat": return ps.dev < 70 ? "altyapi" : "dengeli";
    case "yerel": return ps.bud > inc * 2 ? "sosyal" : "dengeli";
    case "genc": return "kultur";
    case "isinsani": return ps.bud < inc * 3 ? "tasarruf" : "altyapi";
    default: return PL().issues.some((k) => k === "cevre" || k === "genclik") ? "kultur" : "dengeli";
  }
}
function mayorProject(id) {
  const ps = S.prov[id], M = ps.may, T = mayorType(M), st = PROVS[id];
  const reserve = 0.6 + M.st.yon * 0.03;
  let best = null, bs = 0;
  for (const pr of PROJECTS) {
    if (pr.tier !== "bel" || !projectAvailable(pr, id).ok) continue;
    const c = projectCost(pr, id);
    if (c > ps.bud * reserve) continue;
    let s = ((pr.hap || 0) + pr.lg * 40) / c;
    if (st.issues.includes(pr.issue)) s *= 2;
    if (T.likes.includes(pr.id)) s *= 1.4;
    if (M.type === "sadik" && PL().issues.includes(pr.issue)) s *= 1.4;
    s *= rnd(S, 0.8, 1.2);
    if (s > bs) { bs = s; best = pr; }
  }
  return best;
}
function mayorDecide(id) {
  const ps = S.prov[id], M = ps.may, inc = munIncome(id);
  const crisis = ps.hap < 40 || ps.bud < inc * 0.4;
  if (crisis || (S.turn + id) % 3 === 0) {
    const want = mayorPolicy(id);
    if (want !== (ps.pol || "dengeli")) { ps.pol = want; munLog(id, "pol", want); }
  }
  const busy = ps.builds.some((b) => b.by === "p" && PROJECTS.find((p) => p.id === b.k).tier === "bel");
  if (!busy && rngNext(S) < 0.3 + M.st.yon * 0.05) {
    const pr = mayorProject(id);
    if (pr && actProject(id, pr.id).ok) munLog(id, "proj", pr.id);
  }
}
/* seçim sonrası: kazanılan illere adayları başkan yap */
function installMayors(winners) {
  for (const id of PLATES) {
    const ps = S.prov[id];
    if (winners[id] === "p") {
      const c = ps.cand || defaultCand(id);
      if (ps.may && ps.may.uid === c.uid) ps.may.terms++;
      else { ps.may = { ...c, since: { y: S.date.y, m: S.date.m }, terms: 1, manual: false }; }
      ps.mName = ps.may.name;
    } else ps.may = null;
    ps.cand = null; ps.cAlt = null;
  }
}

/* ---------- Arayüz ---------- */
const pips5 = (v) => `<span class="pips sm">${Array.from({ length: 10 }, (_, i) => `<i class="${i < v ? "on" : ""}"></i>`).join("")}</span>`;
function mayorTag(M) { return `<span class="mtype t-${M.type}">${mayorType(M).name}</span>`; }
function personRow(M, id, extra = "") {
  return `<span class="mava">${renderAvatar(M.look, { crop: "head", w: 48, h: 48, bg: PL().color })}</span><div class="mp-n"><b>${esc(M.name)} ${mayorTag(M)}</b><small>${M.age} yaşında${M.since ? ` · ${M.terms}. dönem` : ""}${extra}</small></div>`;
}
function statsBlock(M) {
  return `<div class="mstats">${MAYOR_STATS.map(([k, n]) => `<div><span>${n}</span>${pips5(M.st[k])}</div>`).join("")}</div>`;
}
/* il dosyası: belediye yönetimi kartının başkan bölümü */
function mayorSectionHTML(id) {
  const ps = S.prov[id], M = ps.may;
  if (!M) return "";
  const last = S.munLog.filter((x) => x.id === id).slice(0, 3);
  const logTxt = (x) => x.k === "pol" ? `${MUN_POLICIES.find((p) => p.id === x.v).name} politikasına geçti` : `${PROJECTS.find((p) => p.id === x.v).name} projesini başlattı`;
  return `<div class="mayor-head">${personRow(M, id)}</div>${statsBlock(M)}
  <div class="seg" role="group" aria-label="Yönetim"><button class="${M.manual ? "" : "on"}" data-a="mayMode" data-v="auto">Başkan yönetsin</button><button class="${M.manual ? "on" : ""}" data-a="mayMode" data-v="manual">Elle yönet</button></div>
  <p class="muted" style="font-size:14px;margin:8px 0 0">${M.manual ? "Politikayı ve belediye projelerini sen seçiyorsun. Başkanın yetenekleri gelir ve memnuniyeti yine etkiler." : `Başkan politikayı ve belediye projelerini kendisi seçiyor. Parti ilkesi: <b>${MUN_DOCS.find((d) => d.id === S.munDoc).name}</b>.`}</p>
  ${last.length ? `<div class="mlog">${last.map((x) => `<div><small>${fmtDate(2027 + Math.floor(x.t / 12), x.t % 12)}</small>${esc(M.name.split(" ")[0])} ${logTxt(x)}.</div>`).join("")}</div>` : ""}`;
}
/* il dosyası: aday kartı (aday belirleme döneminde) */
function candCardHTML(id) {
  const ps = S.prov[id];
  if (!nomOpen()) return "";
  if (!ps.cand) return "";
  const c = ps.cand, inc = ps.may && ps.may.uid === c.uid;
  return `<div class="card"><h3>${icon("ballot")} Belediye başkan adayı</h3><div class="mayor-head">${personRow(c, id, ` · oy etkisi <b class="${candVote(c, id) >= 1 ? "up" : "down"}">${fmtVote(candVote(c, id))}</b>`)}</div>
  <p class="muted" style="font-size:14px;margin:6px 0 10px">${inc ? "Görevdeki başkanın yeniden aday. " : ""}${mayorType(c).desc} Yerel seçim ${fmtDate(S.nextLocal.y, S.nextLocal.m)}.</p>
  <div class="row-btns"><button class="btn small" data-a="candChg" data-id="${id}">Adayı değiştir</button><button class="btn small ghost" data-a="candList">Tüm adaylar</button></div></div>`;
}
function openCandChooser(id, back) {
  const ps = S.prov[id];
  if (!ps.cand) return;
  if (!ps.cAlt) {
    const used = new Set([ps.cand.type]);
    const types = Object.keys(MAYOR_TYPES).filter((t) => !used.has(t));
    const a = pick(S, types), b = pick(S, types.filter((t) => t !== a));
    ps.cAlt = [makeMayor(id, a, ps.off >= 3 ? "iyi" : "orta"), makeMayor(id, b, "orta")];
  }
  const list = [ps.cand, ...ps.cAlt.filter((x) => x.uid !== ps.cand.uid)];
  if (ps.may && ps.may.uid !== ps.cand.uid && !list.some((x) => x.uid === ps.may.uid)) list.push(ps.may);
  openModal(`<div class="modal-hero"><div class="mi">${icon("ballot", 34)}</div><div><small>${PROVS[id].name} · yerel seçim ${fmtDate(S.nextLocal.y, S.nextLocal.m)}</small><h2>Belediye başkan adayı</h2></div></div>
  <div class="modal-body"><div class="choices">${list.map((c, i) => `<button class="choice cand-pick ${c.uid === ps.cand.uid ? "cur" : ""}" data-u="${c.uid}">${personRow(c, id, ` · oy etkisi ${fmtVote(candVote(c, id))}`)}<div class="cp-more"><small class="muted">${mayorType(c).desc}</small>${statsBlock(c)}</div>${c.uid === ps.cand.uid ? `<span class="tag-cur">Şu anki aday</span>` : ""}</button>`).join("")}</div></div>
  <div class="modal-foot"><button class="btn" data-close>${back ? "Listeye dön" : "Kapat"}</button></div>`, (root) => {
    root.querySelector("[data-close]").addEventListener("click", () => { closeModal(); if (back) back(); });
    root.querySelectorAll("[data-u]").forEach((b) => b.addEventListener("click", () => {
      const c = list.find((x) => x.uid === +b.dataset.u);
      if (c && c.uid !== ps.cand.uid) { ps.cand = c; updateSupport(); toast(`${PROVS[id].name} adayı: ${c.name}.`, "ok"); SFX.click(); saveGame(); renderAll(); }
      closeModal(); if (back) back();
    }));
  });
}
function openCandList() {
  const ids = PLATES.filter((id) => S.prov[id].cand).sort((a, b) => PROVS[b].pop - PROVS[a].pop);
  openModal(`<div class="modal-hero"><div class="mi">${icon("ballot", 34)}</div><div><small>Yerel seçim · ${fmtDate(S.nextLocal.y, S.nextLocal.m)}</small><h2>Belediye başkan adayları</h2></div></div>
  <div class="modal-body"><p class="muted" style="font-size:14.5px">Teşkilatların ${ids.length} ilde aday önerdi. Önerileri olduğu gibi bırakabilir, önemsediğin illerde adayı değiştirebilirsin. Seçimi kazandığın illerde aday başkan olur ve belediyeyi o yönetir.</p>
  <div class="cand-list">${ids.map((id) => { const c = S.prov[id].cand; return `<div class="cand-row">${personRow(c, id, ` · <b>${esc(PROVS[id].name)}</b> · ${fmtVote(candVote(c, id))}`)}<button class="btn small ghost" data-id="${id}">Değiştir</button></div>`; }).join("") || `<div class="empty">Teşkilatın olan il yok.</div>`}</div></div>
  <div class="modal-foot"><button class="btn primary" data-close>Tamam</button></div>`, (root) => {
    root.querySelector("[data-close]").addEventListener("click", closeModal);
    root.querySelectorAll("[data-id]").forEach((b) => b.addEventListener("click", () => openCandChooser(+b.dataset.id, openCandList)));
  });
}
function munDocHTML() {
  const cur = MUN_DOCS.find((d) => d.id === S.munDoc);
  return `<h4>Parti belediyecilik ilkesi</h4><div class="chips doc">${MUN_DOCS.map((d) => `<button class="chip ${S.munDoc === d.id ? "on" : ""}" data-a="munDoc" data-v="${d.id}">${d.name}</button>`).join("")}</div><p class="muted doc-desc">${cur.desc}</p>`;
}
function mayorClick(a, b) {
  if (a === "mayMode") { const ps = S.prov[UI.sel]; if (ps && ps.may) { ps.may.manual = b.dataset.v === "manual"; toast(ps.may.manual ? `${PROVS[UI.sel].name} Belediyesi'ni sen yönetiyorsun.` : `${ps.may.name} belediyeyi yönetecek.`, "ok"); SFX.click(); renderPanel(); saveGame(); } return true; }
  if (a === "munDoc") { S.munDoc = b.dataset.v; toast(`Belediyecilik ilkesi: ${MUN_DOCS.find((d) => d.id === S.munDoc).name}.`, "ok"); SFX.click(); renderPanel(); saveGame(); return true; }
  if (a === "candChg") { openCandChooser(+b.dataset.id); return true; }
  if (a === "candList") { openCandList(); return true; }
  return false;
}

/* ---------- Olaylar ---------- */
EVENTS.push({
  id: "aday_belirleme", chain: true, w: 0, cond: () => nomOpen() && candCount() > 0, make: () => ({}),
  view: (d) => ({ icon: "ballot", title: "Yerel seçim adayları belirlendi", text: `Yerel seçime ${monthsTo(S.nextLocal)} ay kaldı. Teşkilatların ${d.n} ilde belediye başkan adayını önerdi. Seçimi kazandığın illerde bu adaylar başkan olacak ve belediyeyi yönetecek.`,
    choices: [{ t: "Aday listesini gözden geçir", sub: "Önemsediğin illerde adayı değiştir" }, { t: "Teşkilatların önerilerini onayla", sub: "Adayları sonra il sayfasından da değiştirebilirsin" }] }),
  apply: (d, i) => { if (i === 0 && typeof UI !== "undefined") UI.after = openCandList; return i === 0 ? "Aday listesi açılıyor." : "Teşkilatların önerdiği adaylar onaylandı."; },
});

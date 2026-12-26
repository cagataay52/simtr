/* SANDIK — Meclis sekmesi: yasalar, oylamalar, ittifak ve koalisyon */

const VOTE_TXT = { evet: "Evet", hayir: "Hayır", cekimser: "Çekimser" };
const VOTE_COL = { evet: "#3ddc97", hayir: "#ff6b6b", cekimser: "#a7b8c3" };

function relBar(v) {
  const pct = ((v + 1) / 2) * 100;
  return `<span class="relbar" title="İlişki ${Math.round(v * 100)}"><i style="left:calc(${pct.toFixed(0)}% - 4px);background:${v > 0.15 ? "var(--up)" : v < -0.15 ? "var(--down)" : "var(--warn)"}"></i></span>`;
}
function tallyBar(t) {
  const tot = t.evet + t.hayir + t.cekimser || 1;
  return `<div class="tally"><i style="width:${(t.evet / tot) * 100}%;background:${VOTE_COL.evet}"></i><i style="width:${(t.cekimser / tot) * 100}%;background:${VOTE_COL.cekimser}"></i><i style="width:${(t.hayir / tot) * 100}%;background:${VOTE_COL.hayir}"></i></div>
  <div class="tally-l"><span style="color:${VOTE_COL.evet}">Evet ${t.evet}</span><span>Çekimser ${t.cekimser}</span><span style="color:${VOTE_COL.hayir}">Hayır ${t.hayir}</span></div>`;
}
function lawEffects(law) {
  const e = [];
  if (law.eco.dg) e.push(law.eco.dg > 0 ? "büyüme +" : "büyüme −");
  if (law.eco.di) e.push(law.eco.di > 0 ? "enflasyon +" : "enflasyon −");
  if (law.eco.du) e.push(law.eco.du < 0 ? "işsizlik −" : "işsizlik +");
  if (law.appr > 0) e.push("halk desteği +");
  if (law.stateBud) e.push("bütçeye gelir");
  e.push(`${ISSUES[law.issue].toLowerCase()} önceliği olan illerde itibar`);
  return e.join(" · ");
}

function meclisHTML() {
  const P = PL();
  let h = sg("koltuk", "Koltuklar");
  // hükümet tasarısı: kanun kartı görünümü ve canlı oy dağılımı
  if (S.govBill) {
    const law = lawById(S.govBill.id), G = party(S.govBill.by), pv = seatsOf("p") ? S.govBill.pv || "cekimser" : null;
    const t = tallyLaw(law, S.govBill.by, false, {}, false, pv);
    h += `<div class="card bill-card gb" style="--ic:${ISSUE_COL[law.issue]}"><div class="gb-top"><div class="gb-art">${lawArtSVG(law)}</div><div><small class="muted">Meclis gündemi · hükümet tasarısı · ${esc(G.short)}</small><h4>${esc(law.name)}</h4><p>${esc(law.desc)}</p></div></div>
    <div class="fx-row">${impactBadges(law, null)}</div>
    <div class="gb-vote"><div class="gb-hemi">${hemiVoteSVG(t, { label: t.pass ? "evet · geçer" : "evet · yetmez" })}</div><div class="gb-side">${tallyBar(t)}<p class="muted" style="font-size:max(13px,var(--fm));margin:6px 0 0">Oylama ay sonunda.</p></div></div>
    ${pv ? `<div class="vote-btns">${["evet", "cekimser", "hayir"].map((v) => `<button class="vbtn ${pv === v ? "on" : ""}" data-a="gbv" data-v="${v}" style="--vc:${VOTE_COL[v]}">${VOTE_TXT[v]}</button>`).join("")}</div><p class="muted" style="font-size:max(13.5px,var(--fm));margin:8px 0 0">${seatsOf("p")} milletvekilin bu tutumla oy kullanacak. Çizgine uygun oy marka kazandırır; tutarsızlık kaybettirir.</p>` : `<p class="muted" style="font-size:max(14px,var(--fm));margin:8px 0 0">Meclis'te milletvekilin olmadığı için oy kullanamıyorsun.</p>`}</div>`;
  }
  // meclis dağılımı
  const ids = allIds().filter((k) => seatsOf(k) > 0).sort((a, b) => seatsOf(b) - seatsOf(a));
  h += `<div class="card"><h3>${icon("scale")} TBMM · 600 sandalye</h3>${hemicycleSVG(S.parliament)}
  <p class="muted" style="margin:6px 0 10px;font-size:max(14px,var(--fm))">Hükümetin ${govSeats()} sandalyesi var; çoğunluk 301. Çubuklar partilerin sana bakışını gösterir.${S.parliament.x ? ` Gri koltuklar: ${S.parliament.x} bağımsız, küçük parti ve boş sandalye.` : ""}</p>
  <div class="mp-list">${ids.map((k) => { const X = party(k); return `<div class="mp-row ${k === "p" ? "me" : ""}"><span class="mp-logo">${renderLogo(X, 30)}</span><div class="mp-n"><b>${esc(X.short)} ${persTag(X)}</b><small>${roleOf(k)}</small></div>${k === "p" ? `<span></span>` : relBar(S.rel[k] || 0)}<span class="mp-s num">${seatsOf(k)}</span></div>`; }).join("")}</div>
</div>`;
  // kanun teklifleri
  const cp = canPropose();
  h += sg("kanun", "Kanunlar") + `<div class="card"><h3>${icon("pen")} Kanun teklifleri</h3>${cp.ok ? `<p class="muted" style="font-size:max(14px,var(--fm));margin:0 0 10px">Bir yasa seç: maddelerini yaz, partilerle pazarlık et, kürsüye çık. Teklif 2 eylem puanı ister.</p>` : `<div class="lockline">${icon("lock", 16)}${cp.why}</div>`}
  <div class="lcards">${LAWS.map((l) => lawCardHTML(l, cp)).join("")}</div></div>`;
  // yürürlükteki yasalar: Resmî Gazete sayfalarından bir kitaplık
  h += libraryHTML();
  h += sg("ittifak", "İttifak") + allianceCardHTML() + coalitionCardHTML() + earlyCardHTML();
  // muhalefetteyken araştırma önergesi (js/muhalefet.js)
  if (typeof mhMeclisCard === "function") h += mhMeclisCard();
  return h;
}

function allianceCardHTML() {
  let h = `<div class="card"><h3>${icon("hand")} İttifak</h3>`;
  if (S.alliance) {
    const R = party(S.alliance.with), lead = party(allianceLead());
    h += `<div class="mayor-line"><div class="ava">${renderLogo(R, 40)}</div><div><b>${esc(R.name)}</b><small>Ortak cumhurbaşkanı adayı: ${esc(lead.leader.name)}</small></div></div>
    <p style="font-size:max(14.5px,var(--fm));margin:4px 0 8px">Cumhurbaşkanlığı seçiminde ${allianceLead() === "p" ? `${esc(R.short)} aday çıkarmaz, seçmeninin çoğu sana gelir` : `sen aday çıkarmazsın, ${esc(R.short)} adayını desteklersin`}. Milletvekili seçiminde %7 barajını birlikte aşarsınız.</p>
    <div class="statrow" style="border:0;padding:4px 0"><span>İlişki</span>${relBar(S.rel[R.id] || 0)}</div>
    <button class="btn" data-a="allyBreak" style="margin-top:8px">İttifakı boz</button>`;
  } else {
    const ns = nationalShares();
    const list = S.parties.filter((p) => p.ai).sort((a, b) => allianceOffer(b.id).chance - allianceOffer(a.id).chance);
    h += `<p class="muted" style="font-size:max(14px,var(--fm));margin:0 0 10px">İttifak, küçük partileri barajdan kurtarır ve cumhurbaşkanlığında oyları birleştirir. Teklif 1 eylem puanı ister.</p><div class="ally-list">${list.map((R) => { const o = allianceOffer(R.id); return `<div class="ally-row"><span class="mp-logo">${renderLogo(R, 30)}</span><div class="mp-n"><b>${esc(R.short)} · ${fmtPct(ns[R.id])}</b><small>Aday: ${esc(party(o.lead).leader.name)} · kabul %${Math.round(o.chance * 100)}</small></div><button class="btn small ${S.ap >= 1 ? "" : "off"}" data-a="allyAsk" data-p="${R.id}">Teklif et</button></div>`; }).join("")}</div>`;
  }
  return h + `</div>`;
}

function coalitionCardHTML() {
  if (S.president === "p") {
    const parts = S.coalition ? S.coalition.partners : [];
    let h = `<div class="card"><h3>${icon("crown")} Hükümet</h3><p style="font-size:max(14.5px,var(--fm));margin:0 0 8px">${parts.length ? `Koalisyon ortakların: <b>${parts.map((k) => esc(party(k).short)).join(", ")}</b>.` : "Tek parti hükümetisin."} Hükümetin Meclis'te ${govSeats()} sandalyesi var.</p>`;
    if (govSeats() < 301) {
      const c = coalitionCandidates("p").filter((k) => !parts.includes(k)).slice(0, 4);
      h += `<div class="ally-list">${c.map((k) => `<div class="ally-row"><span class="mp-logo">${renderLogo(party(k), 30)}</span><div class="mp-n"><b>${esc(party(k).short)} · ${seatsOf(k)} sandalye</b><small>Kabul %${Math.round(coalitionAccept(k) * 100)}</small></div><button class="btn small ${S.ap >= 1 ? "" : "off"}" data-a="coalAsk" data-p="${k}">Davet et</button></div>`).join("")}</div>`;
    }
    return h + `</div>`;
  }
  if (inCoalition("p")) {
    return `<div class="card"><h3>${icon("crown")} Hükümet ortağısın</h3><p style="font-size:max(14.5px,var(--fm));margin:0 0 8px">${esc(party(S.president).name)} hükümetinde bakanlığın var. Bakanlık bütçesi <b class="num">${fmtMoney(S.minBud)}</b>; bir ile girip devlet yatırımı başlatabilirsin. Hükümetin onayı (%${Math.round(S.eco.appr * 100)}) senin oylarını da etkiler.</p><button class="btn" data-a="coalLeave">Koalisyondan çekil</button></div>`;
  }
  return "";
}

/* Kanun teklifi penceresi: ikna turu, yumuşatma ve oylama */
/* Panel tıklamaları: işlendiyse true */
function meclisClick(a, b) {
  if (a === "gazete") { const x = S.laws[+b.dataset.i]; if (x) { SFX.click(); openGazette(x); } return true; }
  if (a === "gbv") { if (S.govBill) S.govBill.pv = b.dataset.v; SFX.click(); renderPanel(); saveGame(); return true; }
  if (a === "law") {
    const cp = canPropose(), law = lawById(b.dataset.l), av = lawAvailable(law);
    if (!cp.ok) { toast(cp.why, "bad"); SFX.bad(); return true; }
    if (!av.ok) { toast(av.why === "Yürürlükte" ? "Bu yasa zaten yürürlükte." : `Bu teklif şu an sunulamaz (${av.why}).`, "bad"); SFX.bad(); return true; }
    SFX.click(); openBillModal(law.id); return true;
  }
  let r = null;
  if (a === "early") {
    const av = earlyAvailable(); if (!av.ok) { toast(av.why, "bad"); SFX.bad(); return true; }
    r = proposeEarly();
    if (r.ok) SFX.fanfare(); else SFX.bad();
    toast(r.msg, r.ok ? "ok" : "bad"); renderAll(); saveGame(); return true;
  }
  if (a === "stances") { SFX.click(); openStances(); return true; }
  if (a === "allyAsk") r = proposeAlliance(b.dataset.p);
  else if (a === "allyBreak") { breakAlliance("p"); r = { ok: true, msg: "İttifak sona erdi." }; }
  else if (a === "coalAsk") { if (S.ap < 1) r = { ok: false, msg: "Eylem puanın kalmadı." }; else { S.ap -= 1; r = inviteCoalition(b.dataset.p); } }
  else if (a === "coalLeave") { leaveCoalition(); r = { ok: true, msg: "Koalisyondan çekildin." }; }
  else return false;
  toast(r.msg, r.ok ? "ok" : "bad"); r.ok ? SFX.good() : SFX.bad();
  updateSupport();
  checkAchievements().forEach((x) => toast(`Başarım: ${x.name}`, "ok"));
  renderAll(); saveGame();
  return true;
}

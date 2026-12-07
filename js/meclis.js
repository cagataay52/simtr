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
  let h = "";
  // hükümet tasarısı
  if (S.govBill) {
    const law = lawById(S.govBill.id), G = party(S.govBill.by);
    const t = tallyLaw(law, S.govBill.by, false, {}, false, seatsOf("p") ? S.govBill.pv || "cekimser" : null);
    h += `<div class="card bill-card"><h3>${icon("scale")} Meclis gündemi</h3><div class="muted" style="font-size:14px">Hükümet tasarısı · ${esc(G.short)} · oylama ay sonunda</div><h4 style="margin-top:6px">${esc(law.name)}</h4><p style="margin:2px 0 8px">${esc(law.desc)}</p><div class="muted" style="font-size:13.5px;margin-bottom:8px">${lawEffects(law)}</div>${tallyBar(t)}
    ${seatsOf("p") ? `<div class="vote-btns">${["evet", "cekimser", "hayir"].map((v) => `<button class="vbtn ${(S.govBill.pv || "cekimser") === v ? "on" : ""}" data-a="gbv" data-v="${v}" style="--vc:${VOTE_COL[v]}">${VOTE_TXT[v]}</button>`).join("")}</div><p class="muted" style="font-size:13.5px;margin:8px 0 0">${seatsOf("p")} milletvekilin bu tutumla oy kullanacak. Çizgine uygun oy marka kazandırır; tutarsızlık kaybettirir.</p>` : `<p class="muted" style="font-size:14px;margin:8px 0 0">Meclis'te milletvekilin olmadığı için oy kullanamıyorsun.</p>`}</div>`;
  }
  // meclis dağılımı
  const ids = allIds().filter((k) => seatsOf(k) > 0).sort((a, b) => seatsOf(b) - seatsOf(a));
  h += `<div class="card"><h3>${icon("scale")} TBMM · 600 sandalye</h3>${hemicycleSVG(S.parliament)}
  <div class="mp-list">${ids.map((k) => { const X = party(k); return `<div class="mp-row ${k === "p" ? "me" : ""}"><span class="mp-logo">${renderLogo(X, 30)}</span><div class="mp-n"><b>${esc(X.short)} ${persTag(X)}</b><small>${roleOf(k)}</small></div>${k === "p" ? `<span></span>` : relBar(S.rel[k] || 0)}<span class="mp-s num">${seatsOf(k)}</span></div>`; }).join("")}</div>
  <p class="muted" style="margin:8px 0 0;font-size:14px">Hükümetin ${govSeats()} sandalyesi var; çoğunluk 301. Çubuklar partilerin sana bakışını gösterir.</p></div>`;
  // kanun teklifleri
  const cp = canPropose();
  h += `<div class="card"><h3>${icon("pen")} Kanun teklifleri</h3>${cp.ok ? `<p class="muted" style="font-size:14px;margin:0 0 10px">Teklif 2 eylem puanı ister. Oylamadan önce partileri ikna etmeye çalışabilirsin.</p>` : `<div class="lockline">${icon("lock", 16)}${cp.why}</div>`}
  <div class="laws">${LAWS.map((l) => { const av = lawAvailable(l); const pr = cp.ok && av.ok ? tallyLaw(l, "p", false) : null; return `<button class="law ${cp.ok && av.ok ? "" : "off"}" data-a="law" data-l="${l.id}"><div><b>${esc(l.name)}</b><small>${esc(ISSUES[l.issue])}${pr ? ` · tahmin: ${pr.pass ? "geçer" : "zor"}` : av.ok ? "" : " · " + av.why}</small></div>${icon("arrowR", 16)}</button>`; }).join("")}</div></div>`;
  // yürürlükteki yasalar
  if (S.laws.length) h += `<div class="card"><h3>${icon("check")} Yürürlükteki yasalar</h3>${S.laws.slice().reverse().map((x) => { const L = lawById(x.id); return `<div class="law-done"><b>${esc(L.name)}</b><small>${fmtDate(x.y, x.m)} · ${esc(party(x.by).short)}${x.soft ? " · yumuşatılmış" : ""}</small></div>`; }).join("")}</div>`;
  h += allianceCardHTML() + coalitionCardHTML();
  return h;
}

function allianceCardHTML() {
  let h = `<div class="card"><h3>${icon("hand")} İttifak</h3>`;
  if (S.alliance) {
    const R = party(S.alliance.with), lead = party(allianceLead());
    h += `<div class="mayor-line"><div class="ava">${renderLogo(R, 40)}</div><div><b>${esc(R.name)}</b><small>Ortak cumhurbaşkanı adayı: ${esc(lead.leader.name)}</small></div></div>
    <p style="font-size:14.5px;margin:4px 0 8px">Cumhurbaşkanlığı seçiminde ${allianceLead() === "p" ? `${esc(R.short)} aday çıkarmaz, seçmeninin çoğu sana gelir` : `sen aday çıkarmazsın, ${esc(R.short)} adayını desteklersin`}. Milletvekili seçiminde %7 barajını birlikte aşarsınız.</p>
    <div class="statrow" style="border:0;padding:4px 0"><span>İlişki</span>${relBar(S.rel[R.id] || 0)}</div>
    <button class="btn" data-a="allyBreak" style="margin-top:8px">İttifakı boz</button>`;
  } else {
    const ns = nationalShares();
    const list = S.parties.filter((p) => p.ai).sort((a, b) => allianceOffer(b.id).chance - allianceOffer(a.id).chance);
    h += `<p class="muted" style="font-size:14px;margin:0 0 10px">İttifak, küçük partileri barajdan kurtarır ve cumhurbaşkanlığında oyları birleştirir. Teklif 1 eylem puanı ister.</p><div class="ally-list">${list.map((R) => { const o = allianceOffer(R.id); return `<div class="ally-row"><span class="mp-logo">${renderLogo(R, 30)}</span><div class="mp-n"><b>${esc(R.short)} · ${fmtPct(ns[R.id])}</b><small>Aday: ${esc(party(o.lead).leader.name)} · kabul %${Math.round(o.chance * 100)}</small></div><button class="btn small ${S.ap >= 1 ? "" : "off"}" data-a="allyAsk" data-p="${R.id}">Teklif et</button></div>`; }).join("")}</div>`;
  }
  return h + `</div>`;
}

function coalitionCardHTML() {
  if (S.president === "p") {
    const parts = S.coalition ? S.coalition.partners : [];
    let h = `<div class="card"><h3>${icon("crown")} Hükümet</h3><p style="font-size:14.5px;margin:0 0 8px">${parts.length ? `Koalisyon ortakların: <b>${parts.map((k) => esc(party(k).short)).join(", ")}</b>.` : "Tek parti hükümetisin."} Hükümetin Meclis'te ${govSeats()} sandalyesi var.</p>`;
    if (govSeats() < 301) {
      const c = coalitionCandidates("p").filter((k) => !parts.includes(k)).slice(0, 4);
      h += `<div class="ally-list">${c.map((k) => `<div class="ally-row"><span class="mp-logo">${renderLogo(party(k), 30)}</span><div class="mp-n"><b>${esc(party(k).short)} · ${seatsOf(k)} sandalye</b><small>Kabul %${Math.round(coalitionAccept(k) * 100)}</small></div><button class="btn small ${S.ap >= 1 ? "" : "off"}" data-a="coalAsk" data-p="${k}">Davet et</button></div>`).join("")}</div>`;
    }
    return h + `</div>`;
  }
  if (inCoalition("p")) {
    return `<div class="card"><h3>${icon("crown")} Hükümet ortağısın</h3><p style="font-size:14.5px;margin:0 0 8px">${esc(party(S.president).name)} hükümetinde bakanlığın var. Bakanlık bütçesi <b class="num">${fmtMoney(S.minBud)}</b>; bir ile girip devlet yatırımı başlatabilirsin. Hükümetin onayı (%${Math.round(S.eco.appr * 100)}) senin oylarını da etkiler.</p><button class="btn" data-a="coalLeave">Koalisyondan çekil</button></div>`;
  }
  return "";
}

/* Kanun teklifi penceresi: ikna turu, yumuşatma ve oylama */
function openBillModal(lawId) {
  const law = lawById(lawId);
  const st = { soft: false, bonus: {}, tried: {} };
  const render = (msg) => {
    const t = tallyLaw(law, "p", st.soft, st.bonus);
    const rows = allIds().filter((k) => k !== "p" && seatsOf(k) > 0).sort((a, b) => seatsOf(b) - seatsOf(a)).map((k) => {
      const v = t.by[k].v, X = party(k);
      const can = v !== "evet" && !st.tried[k];
      return `<div class="mp-row"><span class="mp-logo">${renderLogo(X, 28)}</span><div class="mp-n"><b>${esc(X.short)} · ${seatsOf(k)}</b><small>${roleOf(k)}${st.tried[k] ? (st.bonus[k] ? " · ikna edildi" : " · ikna edilemedi") : ""}</small></div><span class="vchip" style="--vc:${VOTE_COL[v]}">${VOTE_TXT[v]}</span>${can ? `<button class="btn small ${S.ap >= 1 ? "" : "off"}" data-pers="${k}">İkna et · %${Math.round(persuadeChance(k) * 100)}</button>` : `<span></span>`}</div>`;
    }).join("");
    return `<div class="modal-hero"><div class="mi">${icon("pen", 34)}</div><div><small>Kanun teklifi · ${esc(PL().short)}</small><h2>${esc(law.name)}</h2></div></div>
    <div class="modal-body"><p>${esc(law.desc)}</p><div class="muted" style="font-size:13.5px;margin-bottom:10px">${lawEffects(law)}</div>
    <h4>Tahmini oylama</h4>${tallyBar(t)}<p class="muted" style="font-size:13.5px;margin:4px 0 10px">Geçmesi için evetler hayırlardan fazla ve en az ${PASS_MIN} olmalı. Sonuç oylamada biraz sapabilir.</p>
    <div class="mp-list bill">${rows}</div>
    <label class="soft-t"><input type="checkbox" data-soft ${st.soft ? "checked" : ""}> <span><b>Tasarıyı yumuşat</b><small>Daha çok parti destekler ama etkisi %40 azalır.</small></span></label>
    ${msg ? `<p class="bill-msg">${msg}</p>` : ""}</div>
    <div class="modal-foot"><button class="btn" data-close>Vazgeç</button><button class="btn primary ${S.ap >= 2 ? "" : "off"}" data-vote>Oylamaya sun · 2 eylem</button></div>`;
  };
  const bind = (root) => {
    root.querySelector("[data-close]").addEventListener("click", () => { closeModal(); renderAll(); saveGame(); });
    root.querySelector("[data-soft]").addEventListener("change", (e) => { st.soft = e.target.checked; root.innerHTML = render(); bind(root); });
    root.querySelectorAll("[data-pers]").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.pers;
      if (S.ap < 1) { toast("Eylem puanın kalmadı.", "bad"); SFX.bad(); return; }
      S.ap -= 1; st.tried[k] = true;
      let msg;
      if (rngNext(S) < persuadeChance(k)) { st.bonus[k] = 0.3; relAdd(k, 0.03); msg = `${party(k).short} grubu teklife destek vermeye yaklaştı.`; SFX.good(); }
      else { relAdd(k, -0.04); msg = `${party(k).short} ikna olmadı.`; SFX.bad(); }
      renderHUD(); root.innerHTML = render(msg); bind(root);
    }));
    root.querySelector("[data-vote]").addEventListener("click", () => {
      if (S.ap < 2) { toast("Teklif için 2 eylem puanı gerekir.", "bad"); SFX.bad(); return; }
      S.ap -= 2;
      const t = proposeLaw(law.id, st.soft, st.bonus);
      root.innerHTML = `<div class="modal-hero"><div class="mi">${icon("scale", 34)}</div><div><small>Genel Kurul oylaması</small><h2>${esc(law.name)}</h2></div></div>
      <div class="modal-body"><div id="liveTally">${tallyBar({ evet: 0, hayir: 0, cekimser: 0 })}</div><h2 class="bill-res hidden" style="color:${t.pass ? "var(--up)" : "var(--down)"}">${t.pass ? "Kabul edildi" : "Reddedildi"}</h2><p class="bill-sub hidden muted">${t.pass ? "Teklifin yasalaştı. Etkileri her ay ekonomiye ve ilgili illere yansıyacak." : "Teklif 6 ay sonra yeniden sunulabilir."}</p></div>
      <div class="modal-foot"><button class="btn primary" data-close>Tamam</button></div>`;
      root.querySelector("[data-close]").addEventListener("click", () => { closeModal(); checkAchievements().forEach((x) => toast(`Başarım: ${x.name}`, "ok")); renderAll(); saveGame(); });
      let f = 0;
      const step = () => {
        f = Math.min(1, f + 0.08);
        const live = { evet: Math.round(t.evet * f), hayir: Math.round(t.hayir * f), cekimser: Math.round(t.cekimser * f) };
        const el = root.querySelector("#liveTally"); if (!el) return;
        el.innerHTML = tallyBar(live);
        if (f < 1) setTimeout(step, 60);
        else { root.querySelector(".bill-res").classList.remove("hidden"); root.querySelector(".bill-sub").classList.remove("hidden"); t.pass ? (SFX.fanfare(), confetti([PL().color, "#ffffff"])) : SFX.bad(); }
      };
      step();
    });
  };
  openModal(render(), bind, false);
}

/* Panel tıklamaları: işlendiyse true */
function meclisClick(a, b) {
  if (a === "gbv") { if (S.govBill) S.govBill.pv = b.dataset.v; SFX.click(); renderPanel(); saveGame(); return true; }
  if (a === "law") {
    const cp = canPropose(), law = lawById(b.dataset.l), av = lawAvailable(law);
    if (!cp.ok) { toast(cp.why, "bad"); SFX.bad(); return true; }
    if (!av.ok) { toast(av.why === "Yürürlükte" ? "Bu yasa zaten yürürlükte." : `Bu teklif şu an sunulamaz (${av.why}).`, "bad"); SFX.bad(); return true; }
    SFX.click(); openBillModal(law.id); return true;
  }
  let r = null;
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

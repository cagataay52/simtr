/* SANDIK — seçim gecesi ekranı */

const EL = { map: null, timer: null };

function startElection(kind) {
  closeModal();
  showScreen("scr-election");
  if (!EL.map) EL.map = createMap($("#el-map"), { interactive: false, labels: "none" });
  EL.map.setLabelMode("none");
  EL.map.select(null);
  if (kind === "genel") runGeneralNight();
  else runLocalNight();
}

function elHead(title, sub) {
  $("#el-head").innerHTML = `<span class="el-live"><i></i>CANLI</span><h1>${esc(title)}<div class="muted" style="font-family:var(--text);font-size:15px;font-weight:500;margin-top:4px">${esc(sub)}</div></h1><div class="el-prog"><div class="pt"><span>Açılan sandık</span><b id="elPct">%0</b></div><div class="pbar"><i id="elBar"></i></div></div>`;
}
function elFoot(msg, buttons) {
  $("#el-foot").innerHTML = `<div class="msg">${msg}</div>${buttons.map((b) => `<button class="btn ${b.cls || ""}" id="${b.id}">${b.t}</button>`).join("")}`;
  buttons.forEach((b) => $("#" + b.id).addEventListener("click", b.on));
}

/* Sandıkları il il aç; her adımda onStep(revealed[]) çağrılır */
function countNight(provResults, colorOf, onStep, onDone) {
  clearInterval(EL.timer);
  const order = PLATES.slice().sort(() => Math.random() - 0.5);
  const fills = {};
  PLATES.forEach((id) => (fills[id] = "#3a4e5a"));
  EL.map.setFills(fills);
  let i = 0;
  const totalPop = TOTAL_POP;
  let shownPop = 0;
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const step = () => {
    const batch = i < 10 ? 1 : 2;
    for (let b = 0; b < batch && i < order.length; b++, i++) {
      const id = order[i];
      fills[id] = colorOf(id);
      shownPop += PROVS[id].pop;
    }
    EL.map.setFills(fills);
    const pct = shownPop / totalPop;
    $("#elPct").textContent = fmtPct(pct);
    $("#elBar").style.width = (pct * 100).toFixed(1) + "%";
    onStep(order.slice(0, i));
    if (i % 6 === 0) SFX.tick();
    if (i >= order.length) { clearInterval(EL.timer); EL.timer = null; onDone(); }
  };
  EL.skip = () => { i = order.length - 1; step(); };
  if (reduce) { i = order.length - 1; step(); return; }
  EL.timer = setInterval(step, 110);
}

function partialNat(provVotes, revealed) {
  const tot = {};
  let all = 0;
  for (const id of revealed) {
    const v = PROVS[id].pop, sh = provVotes[id];
    for (const k in sh) { tot[k] = (tot[k] || 0) + sh[k] * v; }
    all += v;
  }
  for (const k in tot) tot[k] /= all || 1;
  return tot;
}

function candCards(ids, nat, winner) {
  return ids.slice().sort((a, b) => (nat[b] || 0) - (nat[a] || 0)).map((k) => {
    const P = party(k);
    return `<div class="cand ${k === winner ? "win" : ""}"><div class="ava">${renderAvatar(P.leader.look, { bg: P.color, w: 64, h: 72 })}</div><div><div class="cn">${esc(P.leader.name)}</div><div class="cp">${esc(P.name)}</div><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="cv">${fmtPct(nat[k] || 0)}</span></div><div class="cb"><i style="width:${((nat[k] || 0) * 100).toFixed(1)}%;background:${P.color}"></i></div></div></div>`;
  }).join("");
}

function winnerOf(sh) { let b = -1, w = null; for (const k in sh) if (sh[k] > b) { b = sh[k]; w = k; } return w; }

function runGeneralNight() {
  const ids = allIds().filter((k) => k !== "p" || generalEligible());
  const gen = simulateGeneral(ids);
  const cands = presCandidates();
  const p1 = simulatePres(cands);
  const top = Object.keys(p1.nat).sort((a, b) => p1.nat[b] - p1.nat[a]);
  const runoff = p1.nat[top[0]] <= 0.5;
  let p2 = null;
  const playerIn = cands.includes("p");
  const notes = [];
  if (!playerIn) notes.push(`${esc(PL().short)} cumhurbaşkanlığı adayı çıkaramadı (100.000 üye veya imza gerekir).`);
  if (!ids.includes("p")) notes.push(`${esc(PL().short)} milletvekili seçimine giremedi (41 il şartı).`);

  const showRound = (res, round, list, done) => {
    elHead(`${S.date.y} Cumhurbaşkanlığı Seçimi`, `${fmtDate(S.date.y, S.date.m)} · ${round === 1 ? "Birinci tur" : "İkinci tur"}`);
    $("#el-res").innerHTML = `<div id="elCands"></div>`;
    elFoot(notes.join(" ") || "Sandıklar açılıyor…", [{ id: "elSkip", t: "Hızlandır", on: () => EL.skip && EL.skip() }]);
    $(".el-banner") && $(".el-banner").remove();
    countNight(res.prov, (id) => { const w = winnerOf(res.prov[id]); return mix("#ffffff", party(w).color, clamp(0.5 + (res.prov[id][w] - 0.3) * 1.6, 0.55, 1)); },
      (rev) => { $("#elCands").innerHTML = candCards(list, partialNat(res.prov, rev)); },
      () => { $("#elCands").innerHTML = candCards(list, res.nat, round === 2 || !runoff ? winnerOf(res.nat) : null); done(); });
  };

  const finishPres = () => {
    const final = p2 || p1;
    const w = winnerOf(final.nat), W = party(w);
    banner(W, w === "p" ? "Cumhurbaşkanı oldun!" : `${W.leader.name} kazandı`, `${fmtPct(final.nat[w])} oyla ${p2 ? "ikinci turda" : "ilk turda"} seçildi.`);
    if (w === "p") { confetti([PL().color, PL().c2, "#ffffff"]); SFX.fanfare(); } else SFX.bad();
    elFoot(notes.join(" ") || "Şimdi Meclis sonuçlarına bakalım.", [{ id: "elNext", t: `Meclis sonuçları ${icon("arrowR", 18)}`, cls: "primary", on: showParliament }]);
  };
  const afterR1 = () => {
    if (!runoff) { finishPres(); return; }
    const a = party(top[0]), b = party(top[1]);
    banner(null, "İkinci tura kalındı", `${a.leader.name} (${fmtPct(p1.nat[top[0]])}) ile ${b.leader.name} (${fmtPct(p1.nat[top[1]])}) iki hafta sonra yarışacak.`);
    elFoot(top.slice(0, 2).includes("p") ? "İkinci turdasın! Diğer partilerin seçmenleri ideolojik yakınlığa göre oy verecek." : notes.join(" "), [{ id: "elR2", t: `İkinci tur ${icon("arrowR", 18)}`, cls: "primary", on: () => { p2 = simulatePres(top.slice(0, 2)); showRound(p2, 2, top.slice(0, 2), finishPres); } }]);
  };
  const showParliament = () => {
    $(".el-banner") && $(".el-banner").remove();
    elHead(`${S.date.y} Milletvekili Genel Seçimi`, `600 sandalye · %7 seçim barajı`);
    $("#elPct").textContent = "%100"; $("#elBar").style.width = "100%";
    const fills = {};
    for (const id of PLATES) { const w = winnerOf(gen.prov[id]); fills[id] = mix("#ffffff", party(w).color, clamp(0.5 + (gen.prov[id][w] - 0.3) * 1.6, 0.55, 1)); }
    EL.map.setFills(fills);
    const pass = gen.pass;
    $("#el-res").innerHTML = `<div class="card"><h3>${icon("scale")} Yeni Meclis</h3>${hemicycleSVG(gen.seats)}<div class="bars" style="margin-top:10px">${Object.keys(gen.nat).sort((a, b) => gen.nat[b] - gen.nat[a]).map((k) => `<div class="bar ${k === "p" ? "me" : ""}"><span class="n">${esc(party(k).short)}</span><span class="t"><i style="width:${(gen.nat[k] * 100 * 1.8).toFixed(1)}%;background:${party(k).color};${pass.includes(k) ? "" : "opacity:.4"}"></i></span><span class="p">${fmtPct(gen.nat[k])}</span></div>`).join("")}</div></div>
    <div class="card"><h3>Sandalye dağılımı</h3><div class="bars">${Object.keys(gen.seats).filter((k) => gen.seats[k] > 0).sort((a, b) => gen.seats[b] - gen.seats[a]).map((k) => `<div class="bar ${k === "p" ? "me" : ""}"><span class="n">${esc(party(k).short)}</span><span class="t"><i style="width:${(gen.seats[k] / 6 * 1.6).toFixed(1)}%;background:${party(k).color}"></i></span><span class="p">${gen.seats[k]}</span></div>`).join("")}</div></div>`;
    const ps = gen.seats.p || 0;
    const msg = !ids.includes("p") ? "Bu seçimde Meclis'e aday gösteremedin." : ps === 0 ? `%7 barajının altında kaldın (${fmtPct(gen.nat.p)}).` : ps >= 301 ? `Meclis çoğunluğunu kazandın: ${ps} sandalye!` : `${ps} milletvekiliyle Meclis'tesin.`;
    if (ps >= 301) confetti([PL().color, "#ffffff"]);
    elFoot(msg, [{ id: "elDone", t: `Oyuna dön ${icon("arrowR", 18)}`, cls: "primary", on: () => { applyGeneral(gen, p1, p2); finishElection(); } }]);
  };
  showRound(p1, 1, cands, afterR1);
}

function runLocalNight() {
  const loc = simulateLocal(allIds());
  elHead(`${S.date.y} Yerel Seçimleri`, `${fmtDate(S.date.y, S.date.m)} · 81 il belediye başkanlığı`);
  $("#el-res").innerHTML = `<div class="card"><h3>${icon("office")} Kazanılan belediyeler</h3><div id="elCount"></div></div><div class="card"><h3>${icon("star")} Büyükşehirler</h3><div id="elMetro" class="chips"></div></div>`;
  elFoot(officeCount() ? `${esc(PL().short)} ${officeCount()} ilde aday gösterdi.` : `${esc(PL().short)} hiçbir ilde aday gösteremedi; teşkilat gerekir.`, [{ id: "elSkip", t: "Hızlandır", on: () => EL.skip && EL.skip() }]);
  const drawCount = (rev) => {
    const cnt = {};
    for (const id of rev) cnt[loc.winners[id]] = (cnt[loc.winners[id]] || 0) + 1;
    const ks = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
    $("#elCount").innerHTML = `<div class="bars">${ks.map((k) => `<div class="bar ${k === "p" ? "me" : ""}"><span class="n">${esc(party(k).short)}</span><span class="t"><i style="width:${(cnt[k] / 81 * 100 * 1.4).toFixed(1)}%;background:${party(k).color}"></i></span><span class="p">${cnt[k]}</span></div>`).join("")}</div>`;
    $("#elMetro").innerHTML = [...METROS].filter((id) => rev.includes(id)).sort((a, b) => PROVS[b].pop - PROVS[a].pop).map((id) => { const P = party(loc.winners[id]); return `<span class="chip" style="background:${P.color};color:${readableOn(P.color)};border-color:transparent;${loc.winners[id] === "p" ? "box-shadow:0 0 0 2px #fff" : ""}">${esc(PROVS[id].name)} · ${esc(P.short)}</span>`; }).join("");
  };
  countNight(loc.prov, (id) => { const w = loc.winners[id]; return mix("#ffffff", party(w).color, clamp(0.55 + (loc.prov[id][w] - 0.3) * 1.5, 0.6, 1)); }, drawCount, () => {
    drawCount(PLATES);
    const n = loc.count.p || 0;
    const big = [...METROS].filter((id) => loc.winners[id] === "p").map((id) => PROVS[id].name);
    if (n > 0) { banner(PL(), `${n} belediye kazandın!`, big.length ? `Büyükşehirler: ${big.slice(0, 6).join(", ")}${big.length > 6 ? "…" : ""}` : "Belediye bütçeleriyle artık o illerde proje yapabilirsin."); confetti([PL().color, PL().c2, "#fff"]); SFX.fanfare(); }
    else { const w = Object.keys(loc.count).sort((a, b) => loc.count[b] - loc.count[a])[0]; banner(party(w), `${party(w).short} ${loc.count[w]} ilde kazandı`, "Bu seçimde belediye kazanamadın. Teşkilatını güçlendir."); SFX.bad(); }
    elFoot("Seçim sonuçları kesinleşti.", [{ id: "elDone", t: `Oyuna dön ${icon("arrowR", 18)}`, cls: "primary", on: () => { applyLocal(loc); finishElection(); } }]);
  });
}

function banner(P, title, text) {
  $(".el-banner") && $(".el-banner").remove();
  const d = document.createElement("div");
  d.className = "el-banner";
  d.innerHTML = `${P ? `<div class="ava">${renderAvatar(P.leader.look, { bg: P.color, w: 120, h: 138 })}</div>` : ""}<h2>${esc(title)}</h2><p>${esc(text)}</p>`;
  $("#el-map").appendChild(d);
  d.addEventListener("click", () => d.remove());
}

function confetti(colors) {
  const c = document.createElement("div");
  c.className = "confetti";
  let h = "";
  for (let i = 0; i < 110; i++) h += `<i style="left:${Math.random() * 100}%;background:${colors[i % colors.length]};animation-duration:${2.4 + Math.random() * 2.6}s;animation-delay:${Math.random() * 1.2}s;transform:rotate(${Math.random() * 360}deg)"></i>`;
  c.innerHTML = h;
  document.body.appendChild(c);
  setTimeout(() => c.remove(), 6500);
}

function finishElection() {
  clearInterval(EL.timer);
  updateSupport();
  checkAchievements().forEach((x) => toast(`Başarım: ${x.name}`, "ok"));
  S.apMax = apMaxFor(); S.ap = S.apMax;
  saveGame();
  showScreen("scr-game");
  applyPartyTheme();
  renderAll();
  UI.tab = "haber"; renderPanel();
  if (S.pendingEvent) setTimeout(showEvent, 600);
}

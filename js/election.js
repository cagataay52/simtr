/* SANDIK — seçim gecesi ekranı */

const EL = { map: null, timer: null };
const STUDIO = { said: {}, look: null, name: "Ceren Ilgaz" };

function startElection(kind) {
  closeModal();
  showScreen("scr-election");
  if (!EL.map) EL.map = createMap($("#el-map"), { interactive: false, labels: "none" });
  EL.map.setLabelMode("none");
  EL.map.select(null);
  studioInit();
  if (kind === "genel") runGeneralNight();
  else runLocalNight();
}

function elHead(title, sub) {
  $("#el-head").innerHTML = `<span class="el-live"><i></i>CANLI</span><h1>${esc(title)}<div class="muted" style="font-family:var(--text);font-size:max(15px,var(--fm));font-weight:500;margin-top:4px">${esc(sub)}</div></h1><div class="el-prog"><div class="pt"><span>Sandıkların <b id="elPct">%0'ı</b> açıldı</span><small id="elProv">0 / 81 il</small></div><div class="pbar"><i id="elBar"></i></div></div>`;
}
/* "%63'ü", "%40'ı": yüzdenin okunuşuna göre iyelik eki */
function pctOpened(x) {
  const n = Math.round(clamp(x, 0, 1) * 100), u = n % 10, t = Math.floor(n / 10) % 10;
  const suf = n === 100 ? "ü" : n === 0 ? "ı" : u ? ["", "i", "si", "ü", "ü", "i", "sı", "si", "i", "u"][u] : ["", "u", "si", "u", "ı", "si", "ı", "i", "i", "ı"][t];
  return `%${n}'${suf}`;
}
function elCounter(pct, n) {
  $("#elPct").textContent = pctOpened(pct);
  $("#elProv").textContent = `${n} / 81 il`;
  $("#elBar").style.width = (pct * 100).toFixed(1) + "%";
}
function elFoot(msg, buttons) {
  $("#el-foot").innerHTML = `<div class="msg">${msg}</div>${buttons.map((b) => `<button class="btn ${b.cls || ""}" id="${b.id}">${b.t}</button>`).join("")}`;
  buttons.forEach((b) => $("#" + b.id).addEventListener("click", b.on));
}

/* Sandıkları il il aç; her adımda onStep(revealed[]) çağrılır */
function countNight(provResults, colorOf, onStep, onDone, kind) {
  clearInterval(EL.timer);
  const order = PLATES.slice().sort(() => Math.random() - 0.5);
  const fills = {};
  PLATES.forEach((id) => (fills[id] = "#3a4e5a"));
  EL.map.setFills(fills);
  let i = 0;
  const totalPop = TOTAL_POP;
  let shownPop = 0;
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let all = false;
  const step = () => {
    const batch = all ? order.length : i < 10 ? 1 : 2, i0 = i;
    for (let b = 0; b < batch && i < order.length; b++, i++) {
      const id = order[i];
      fills[id] = colorOf(id);
      shownPop += PROVS[id].pop;
    }
    if (i - i0 <= 3) order.slice(i0, i).forEach((id) => studioTick(id, provResults[id]));
    studioComment(order.slice(0, i), order.slice(i0, i), provResults, kind);
    EL.map.setFills(fills);
    elCounter(shownPop / totalPop, i);
    onStep(order.slice(0, i));
    if (i % 6 === 0) SFX.tick();
    if (i >= order.length) { clearInterval(EL.timer); EL.timer = null; onDone(); }
  };
  /* hızlandırınca kalan illerin hepsi birden açılır; sayaç %100'e ulaşır */
  EL.skip = () => { all = true; step(); };
  if (reduce) { all = true; step(); return; }
  EL.timer = setInterval(step, 110);
}

/* ---------- Seçim gecesi stüdyosu: sunucu, alt bant ve kayan yazı ---------- */
function studioInit() {
  let st = $("#el-map .studio");
  if (!st) { st = document.createElement("div"); st.className = "studio"; $("#el-map").appendChild(st); }
  if (!STUDIO.look) { const L = randomLook("k", mulberry(4242)); L.outfit = "blazer"; L.glasses = "yok"; L.age = 38; L.tie = "#C8102E"; STUDIO.look = L; }
  st.innerHTML = `<div class="anchor"><span class="an-ava">${renderAvatar(STUDIO.look, { bg: "#0d3550", w: 92, h: 104 })}</span><div class="an-box"><div class="an-lt"><b>SANDIK TV</b><span>SEÇİM ÖZEL</span></div><p class="an-say" id="anSay">İyi akşamlar. Seçim özel yayınımıza hoş geldiniz; birazdan ilk sandıklar açılıyor.</p><small class="an-name">${STUDIO.name} · Sunucu</small></div></div><div class="ticker"><span class="tk-lbl">SON DAKİKA</span><div class="tk-in" id="tkIn"></div></div>`;
  STUDIO.said = {};
}
function studioSay(txt) { const el = $("#anSay"); if (!el) return; el.classList.remove("in"); void el.offsetWidth; el.textContent = txt; el.classList.add("in"); }
function studioTick(id, sh) {
  const tk = $("#tkIn"); if (!tk || !sh) return;
  const w = winnerOf(sh), P = party(w), sp = document.createElement("span");
  sp.innerHTML = `<i style="background:${P.color}"></i><b>${esc(PROVS[id].name)}</b> ${esc(P.short)} ${fmtPct(sh[w])}`;
  tk.prepend(sp); while (tk.children.length > 12) tk.lastChild.remove();
}
function studioComment(rev, fresh, res, kind) {
  if (!kind || !$("#anSay")) return;
  const once = (k, txt) => { if (STUDIO.said[k]) return false; STUDIO.said[k] = 1; studioSay(txt); return true; };
  const n = rev.length, P = PL();
  if (n >= PLATES.length) { once("done", "Sandıkların tamamı açıldı. Sonuçlar kesinleşiyor."); return; }
  if (n <= 2 && once("first", `İlk sonuçlar ${PROVS[rev[0]].name} ilinden geliyor. Gece uzun olacak.`)) return;
  for (const id of fresh) if ([34, 6, 35].includes(id)) { const w = winnerOf(res[id]); if (once("m" + id, `Kritik haber: ${PROVS[id].name} sonuçları geldi. ${party(w).short} burada %${Math.round(res[id][w] * 100)} ile önde.`)) return; }
  const nat = partialNat(res, rev), ks = Object.keys(nat).sort((a, b) => nat[b] - nat[a]);
  const L = party(ks[0]), L2 = party(ks[1]), me = nat.p || 0;
  const pct = (x) => "%" + nfTR1.format(x * 100);
  if (n >= 18 && n < 40) once("q1", kind === "cb" ? `Cumhurbaşkanlığında ${candName(ks[0])} ${pct(nat[ks[0]])} ile önde; ${candName(ks[1])} ${pct(nat[ks[1]])} ile takipte.` : kind === "yerel" ? `${L.short} şu ana kadar açılan illerin çoğunda önde.` : `${L.short} ${pct(nat[ks[0]])} ile önde gidiyor.`);
  else if (n >= 40 && n < 62) {
    if (kind === "yerel") { const c = rev.filter((id) => winnerOf(res[id]) === "p").length; once("q2", c ? `${P.short} şu ana kadar ${c} ilde önde. ${P.leader.name} genel merkezde sonuçları izliyor.` : `${P.short} için zor bir gece: henüz önde olduğu il yok.`); }
    else if (ks[0] === "p") once("q2", kind === "cb" ? `${candName("p")} şu an ${pct(me)} ile önde. ${P.short} genel merkezinde bayram havası var.` : `${P.short} şu an ${pct(me)} ile önde. Genel merkezde bayram havası var.`);
    else once("q2", me > 0 ? `${P.leader.name} genel merkezde sonuçları izliyor. ${P.short} için şu an ${pct(me)}.` : `${L.short} ile ${L2.short} arasındaki fark açılıyor.`);
  } else if (n >= 62) once("q3", `Sandıkların büyük kısmı açıldı. ${L.short} önde, tablo netleşiyor.`);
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
    return `<div class="cand ${k === winner ? "win" : ""}"><div class="ava">${renderAvatar(candLook(k), { bg: P.color, w: 64, h: 72, mood: winner ? (k === winner ? "mutlu" : k === "p" ? "uzgun" : null) : null })}</div><div><div class="cn">${esc(candName(k))}</div><div class="cp">${esc(P.name)}${blocOf(k) && !blocOf(k).mine ? " · " + esc(blocOf(k).name) : blocOf(k) && blocOf(k).mine && blocOf(k).lead === k ? " · " + esc(blocOf(k).name) : ""}</div><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="cv">${fmtPct(nat[k] || 0)}</span></div><div class="cb"><i style="width:${((nat[k] || 0) * 100).toFixed(1)}%;background:${P.color}"></i></div></div></div>`;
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
  if (!playerIn) notes.push(allianceSupporter() === "p" ? `${esc(PL().short)}, ittifakın ortak adayı ${esc(candName(allianceLead()))}'i destekliyor.` : `${esc(PL().short)} cumhurbaşkanlığı adayı çıkaramadı (Meclis grubu, %5 oy ya da 100.000 imza gerekir).`);
  if (!ids.includes("p")) notes.push(`${esc(PL().short)} milletvekili seçimine giremedi (41 il şartı).`);

  const showRound = (res, round, list, done) => {
    elHead(`${S.date.y} Cumhurbaşkanlığı Seçimi`, `${fmtDate(S.date.y, S.date.m)} · ${round === 1 ? "Birinci tur" : "İkinci tur"}`);
    $("#el-res").innerHTML = `<div id="elCands"></div>`;
    elFoot(notes.join(" ") || "Sandıklar açılıyor…", [{ id: "elSkip", t: "Hızlandır", on: () => EL.skip && EL.skip() }]);
    $(".el-banner") && $(".el-banner").remove();
    countNight(res.prov, (id) => { const w = winnerOf(res.prov[id]); return mix("#ffffff", party(w).color, clamp(0.5 + (res.prov[id][w] - 0.3) * 1.6, 0.55, 1)); },
      (rev) => { $("#elCands").innerHTML = candCards(list, partialNat(res.prov, rev)); },
      () => { $("#elCands").innerHTML = candCards(list, res.nat, round === 2 || !runoff ? winnerOf(res.nat) : null); done(); }, "cb");
  };

  const finishPres = () => {
    const final = p2 || p1;
    const w = winnerOf(final.nat), W = party(w);
    banner(W, w === "p" ? (candOf("p") ? `${candName("p")} Cumhurbaşkanı!` : "Cumhurbaşkanı oldun!") : `${candName(w)} kazandı`, `${fmtPct(final.nat[w])} oyla ${p2 ? "ikinci turda" : "ilk turda"} seçildi.`, playerIn && w !== "p" ? { kind: "lose", P: PL(), W } : { kind: "win", P: W });
    if (w === "p") { confetti([PL().color, PL().c2, "#ffffff"]); celebrate(); buzz([40, 60, 40, 60, 120]); } else { SFX.bad(); buzz(60); }
    elFoot(notes.join(" ") || "Şimdi Meclis sonuçlarına bakalım.", [{ id: "elNext", t: `Meclis sonuçları ${icon("arrowR", 18)}`, cls: "primary", on: showParliament }]);
  };
  const afterR1 = () => {
    if (!runoff) { finishPres(); return; }
    const a = party(top[0]), b = party(top[1]);
    banner(null, "İkinci tura kalındı", `${candName(a.id)} (${fmtPct(p1.nat[top[0]])}) ile ${candName(b.id)} (${fmtPct(p1.nat[top[1]])}) iki hafta sonra yarışacak.`);
    elFoot(top.slice(0, 2).includes("p") ? "İkinci turdasın! Diğer partilerin seçmenleri ideolojik yakınlığa göre oy verecek." : notes.join(" "), [{ id: "elR2", t: `İkinci tur ${icon("arrowR", 18)}`, cls: "primary", on: () => { p2 = simulatePres(top.slice(0, 2)); showRound(p2, 2, top.slice(0, 2), finishPres); } }]);
  };
  const showParliament = () => {
    $(".el-banner") && $(".el-banner").remove();
    elHead(`${S.date.y} Milletvekili Genel Seçimi`, `600 sandalye · %7 seçim barajı`);
    elCounter(1, 81);
    const fills = {};
    for (const id of PLATES) { const w = winnerOf(gen.prov[id]); fills[id] = mix("#ffffff", party(w).color, clamp(0.5 + (gen.prov[id][w] - 0.3) * 1.6, 0.55, 1)); }
    EL.map.setFills(fills);
    const pass = gen.pass;
    $("#el-res").innerHTML = `<div class="card"><h3>${icon("scale")} Yeni Meclis</h3>${hemicycleSVG(gen.seats)}<div class="bars" style="margin-top:10px">${Object.keys(gen.nat).sort((a, b) => gen.nat[b] - gen.nat[a]).map((k) => `<div class="bar ${k === "p" ? "me" : ""}"><span class="n">${esc(party(k).short)}</span><span class="t"><i style="width:${(gen.nat[k] * 100 * 1.8).toFixed(1)}%;background:${party(k).color};${pass.includes(k) ? "" : "opacity:.4"}"></i></span><span class="p">${fmtPct(gen.nat[k])}</span></div>`).join("")}</div></div>
    <div class="card"><h3>${icon("users")} Sandalye dağılımı</h3><div class="bars">${Object.keys(gen.seats).filter((k) => gen.seats[k] > 0).sort((a, b) => gen.seats[b] - gen.seats[a]).map((k) => `<div class="bar ${k === "p" ? "me" : ""}"><span class="n">${esc(party(k).short)}</span><span class="t"><i style="width:${(gen.seats[k] / 6 * 1.6).toFixed(1)}%;background:${party(k).color}"></i></span><span class="p">${gen.seats[k]}</span></div>`).join("")}</div></div>${gen.gurbet ? gurbetResultCard(gen.gurbet) : ""}`;
    const ps = gen.seats.p || 0;
    const first = Object.keys(gen.seats).sort((a, b) => gen.seats[b] - gen.seats[a])[0];
    studioSay(`Meclis aritmetiği belli oldu: ${party(first).short} ${gen.seats[first]} sandalyeyle birinci parti${ps ? `, ${PL().short} ${ps} sandalye kazandı` : ""}.`);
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
    if (n > 0) { banner(PL(), `${n} belediye kazandın!`, big.length ? `Büyükşehirler: ${big.slice(0, 6).join(", ")}${big.length > 6 ? "…" : ""}` : "Belediye bütçeleriyle artık o illerde proje yapabilirsin.", { kind: "win", P: PL(), n }); confetti([PL().color, PL().c2, "#fff"]); celebrate(); buzz([40, 60, 40, 60, 120]); }
    else { const w = Object.keys(loc.count).sort((a, b) => loc.count[b] - loc.count[a])[0]; banner(party(w), `${party(w).short} ${loc.count[w]} ilde kazandı`, "Bu seçimde belediye kazanamadın. Teşkilatını güçlendir.", { kind: "lose", P: PL(), W: party(w) }); SFX.bad(); }
    elFoot("Seçim sonuçları kesinleşti.", [{ id: "elDone", t: `Oyuna dön ${icon("arrowR", 18)}`, cls: "primary", on: () => { applyLocal(loc); finishElection(); } }]);
  }, "yerel");
}

function banner(P, title, text, fin) {
  $(".el-banner") && $(".el-banner").remove();
  const d = document.createElement("div");
  d.className = "el-banner" + (fin ? ` finale ${fin.kind}` : "");
  if (fin) d.style.setProperty("--fc", fin.kind === "win" ? fin.P.color : "#5b6573");
  d.innerHTML = fin ? `${finaleSVG(fin)}<div class="fin-txt"><h2>${esc(title)}</h2><p>${esc(text)}</p><small>Sonuçları görmek için dokun</small></div>`
    : `${P ? `<div class="ava">${renderAvatar(leaderLook(P), { bg: P.color, w: 120, h: 138, mood: "mutlu" })}</div>` : ""}<h2>${esc(title)}</h2><p>${esc(text)}</p>`;
  $("#el-map").insertBefore(d, $("#el-map .studio")); // küçük ekranda sonuç kutusu açıkken arkasındaki sunucu kutusu gizlenir (.el-banner ~ .studio)
  d.addEventListener("click", () => d.remove());
}

/* ---------- Seçim gecesi finali ----------
   win: genel merkez balkonunda zafer konuşması (kalabalık, bayraklar, havai fişek, konfeti)
   lose: zafer gecesi için hazırlanmış ama boş kalmış salon; camda yağmur, televizyonda kazanan */
function finaleSVG(f) {
  const P = f.P, c = P.color, c2 = P.c2 && P.c2.toLowerCase() !== c.toLowerCase() ? P.c2 : "#ffffff";
  const L = Object.assign(defaultLook(P.leader.look && P.leader.look.gender), leaderLook(P));
  const skin = SKIN_TONES[L.skin] || SKIN_TONES[1], suit = SUIT_COLORS[L.suit] ?? SUIT_COLORS[0];
  const g = "fin" + ++EVN, r = mulberry(P.short.length * 31 + (f.n || 7));
  const head = (look, x, y, w, mood) => `<g transform="translate(${x} ${y})">${renderAvatar(look, { svgImg: true, w, h: w * 1.15, mood })}</g>`;
  const short = esc(P.short), fit = (t, w) => (t.length * 7 > w ? ` textLength="${w}" lengthAdjust="spacingAndGlyphs"` : "");
  let s = "";
  if (f.kind === "win") {
    const gold = "#ffd76a", fw = [[48, 34, c, 0], [270, 30, gold, 0.7], [86, 66, c2, 1.3], [236, 62, c, 1.9], [160, 16, gold, 2.4]];
    s += `<defs><linearGradient id="${g}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070d26"/><stop offset="1" stop-color="#2d2558"/></linearGradient><linearGradient id="${g}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset="1" stop-color="#f3b54a"/></linearGradient></defs>
      <rect width="320" height="180" fill="url(#${g}s)"/>`;
    for (let i = 0; i < 26; i++) s += `<circle cx="${(r() * 320).toFixed(0)}" cy="${(r() * 90).toFixed(0)}" r="${(0.4 + r() * 0.8).toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.5).toFixed(2)}"/>`;
    s += [[30, -14], [290, 14]].map(([x, a], i) => `<path class="fin-beam" style="transform-origin:${x}px 180px;animation-delay:${-i * 2}s" d="M${x} 180 L${x + a - 22} 0 H${x + a + 22}z" fill="#fff" opacity=".07"/>`).join("");
    s += fw.map(([x, y, col, d]) => `<g transform="translate(${x} ${y})"><g class="fin-fw" style="animation-delay:${d}s">${Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); return `<line x1="${(ca * 4).toFixed(1)}" y1="${(sa * 4).toFixed(1)}" x2="${(ca * 17).toFixed(1)}" y2="${(sa * 17).toFixed(1)}"/>`; }).join("")}<circle r="2.4" fill="#fff" stroke="none"/></g></g>`.replace('class="fin-fw"', `class="fin-fw" stroke="${col}" stroke-width="1.6" stroke-linecap="round"`)).join("");
    s += _E.skyline(7, 152, "#141a3c", 0.3, 64);
    /* genel merkez binası */
    s += `<rect x="96" y="38" width="128" height="122" fill="#e4dccb"/><rect x="92" y="34" width="136" height="6" fill="#cfc4ae"/><rect x="96" y="40" width="128" height="3" fill="#bfb39b"/>`;
    for (const y of [48, 72, 96, 120]) for (const x of [104, 202]) s += `<rect x="${x}" y="${y}" width="14" height="14" fill="url(#${g}w)"/><rect x="${x - 1}" y="${y + 14}" width="16" height="2" fill="#bfb39b"/>`;
    s += `<rect x="134" y="48" width="52" height="54" rx="2" fill="#f7c873"/><rect x="134" y="48" width="52" height="54" rx="2" fill="url(#${g}w)" opacity=".7"/>`;
    s += `<rect x="134" y="16" width="52" height="18" rx="2" fill="${c}"/><text x="160" y="30" text-anchor="middle" font-size="13" font-weight="800" fill="${readableOn(c)}" font-family="Barlow Condensed"${fit(P.short, 44)}>${short}</text>`;
    s += _E.pflag(104, 10, c, c2, 0.8) + _E.trflag(196, 10, 0.8);
    /* lider: kollar havada, selamlıyor */
    s += [[146, 92, 128, 60, ""], [174, 92, 192, 60, "r"]].map(([x1, y1, x2, y2, k]) => `<g class="fin-arm ${k}" style="transform-origin:${x1}px ${y1}px"><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${suit}" stroke-width="7" stroke-linecap="round"/><circle cx="${x2}" cy="${y2 - 2}" r="4" fill="${skin}"/></g>`).join("");
    s += head(leaderLook(P), 133, 44, 54, "mutlu");
    /* balkon, korkuluk, parti örtüsü */
    s += `<rect x="124" y="100" width="72" height="5" fill="#cfc4ae"/><rect x="124" y="86" width="72" height="3" fill="#cfc4ae"/>${Array.from({ length: 11 }, (_, k) => `<rect x="${127 + k * 6.6}" y="89" width="2.4" height="11" fill="#d8cfbb"/>`).join("")}
      <path d="M130 105 h60 l-4 24 l-26 6 l-26 -6z" fill="${c}"/><path d="M130 105 h60 v3 h-60z" fill="${shade(c, -0.25)}"/><text x="160" y="122" text-anchor="middle" font-size="10" font-weight="800" fill="${readableOn(c)}" font-family="Barlow Condensed" letter-spacing=".5"${fit(P.short, 46)}>${short}</text>`;
    s += `<rect x="146" y="134" width="28" height="26" rx="2" fill="#2a1f18"/><rect x="149" y="137" width="22" height="23" fill="#f3b54a" opacity=".55"/>`;
    /* kalabalık, bayraklar, pankartlar */
    s += _E.crowd(3 + P.short.length, -10, 330, 160, 3, [c, c, shade(c, -0.18), c2, "#e30a17", "#3b4a5c"]);
    s += [[10, 128, 0], [64, 132, 1], [238, 130, 0], [292, 126, 1], [40, 140, 2], [270, 140, 2]].map(([x, y, t]) => (t === 1 ? _E.trflag(x, y, 0.7) : _E.pflag(x, y, c, c2, 0.7))).join("");
    s += _E.sign(88, 150, P.short, c, readableOn(c), -6, 0, 1) + _E.sign(226, 150, "TEŞEKKÜRLER", "#fff", c, 5, 0, 2);
    s += _E.crowd(11, -14, 334, 172, 2, [c, shade(c, 0.12), c2, "#e30a17", "#2a3442"]);
    for (let i = 0; i < 30; i++) s += `<rect class="fin-conf" x="${(r() * 320).toFixed(0)}" y="${(-r() * 20).toFixed(0)}" width="3" height="5" fill="${[c, c2, gold, "#e30a17"][i % 4]}" style="animation-delay:${(-r() * 3.4).toFixed(2)}s;animation-duration:${(2.6 + r() * 1.6).toFixed(2)}s"/>`;
  } else {
    const W = f.W;
    s += `<defs><linearGradient id="${g}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22262f"/><stop offset="1" stop-color="#14161b"/></linearGradient><linearGradient id="${g}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c241f"/><stop offset="1" stop-color="#17120f"/></linearGradient><linearGradient id="${g}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1424"/><stop offset="1" stop-color="#1d2a3c"/></linearGradient><clipPath id="${g}c"><rect x="20" y="22" width="76" height="80"/></clipPath><radialGradient id="${g}t"><stop offset="0" stop-color="${W.color}" stop-opacity=".35"/><stop offset="1" stop-color="${W.color}" stop-opacity="0"/></radialGradient></defs>
      <rect width="320" height="180" fill="url(#${g}h)"/><rect y="140" width="320" height="40" fill="url(#${g}f)"/><rect y="139" width="320" height="2" fill="#0c0d10"/>`;
    /* yağmurlu pencere */
    s += `<rect x="16" y="18" width="84" height="88" fill="#3a3f48"/><rect x="20" y="22" width="76" height="80" fill="url(#${g}g)"/><g clip-path="url(#${g}c)">${_E.skyline(23, 102, "#0a1220", 0.12, 40)}${_E.rain(13, 40, "rgba(170,200,230,.5)")}</g><rect x="56.5" y="22" width="3" height="80" fill="#3a3f48"/><rect x="20" y="60" width="76" height="3" fill="#3a3f48"/><rect x="12" y="104" width="92" height="5" fill="#4a505a"/>`;
    /* televizyon: kazanan */
    s += `<ellipse cx="258" cy="56" rx="70" ry="48" fill="url(#${g}t)"/><rect x="212" y="24" width="92" height="62" rx="3" fill="#0c0c0e"/><rect x="216" y="28" width="84" height="54" fill="${shade(W.color, -0.35)}"/><rect x="216" y="28" width="84" height="54" fill="${W.color}" opacity=".45"/>
      <g transform="translate(220 34)">${renderAvatar(leaderLook(W), { svgImg: true, crop: "head", w: 34, h: 34, mood: "mutlu", bg: W.color })}</g>
      <text x="278" y="48" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="Barlow Condensed"${fit(W.short, 36)}>${esc(W.short)}</text><text x="278" y="60" text-anchor="middle" font-size="8" font-weight="700" fill="#fff" font-family="Barlow Condensed" letter-spacing=".6">KAZANDI</text>
      <rect x="216" y="70" width="84" height="12" fill="#c8102e"/><text x="220" y="79" font-size="7.5" font-weight="800" fill="#fff" font-family="Barlow Condensed" letter-spacing=".4" class="e-blink">SON DAKİKA</text><rect x="256" y="86" width="4" height="8" fill="#0c0c0e"/>`;
    /* tavan lambası ve ışık konisi */
    s += `<rect x="158.5" y="0" width="3" height="14" fill="#0c0d10"/><path d="M150 18 h20 l-4 -6 h-12z" fill="#3a3f48"/><path class="fin-lamp" d="M152 18 h16 l52 162 h-120z" fill="#ffe9b0" opacity=".07"/>`;
    /* düşmüş süs: yarısı kopmuş flama ve tek köşesinden sarkan pankart */
    s += `<path d="M104 12 Q130 40 150 66" stroke="#9aa0a8" stroke-width=".8" fill="none"/>${[0.15, 0.35, 0.55, 0.75].map((t, i) => { const x = 104 + 46 * t, y = 12 + 54 * t * (0.9 + t * 0.2); return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l6.4 4.6 l-1.2 8.2z" fill="${i % 2 ? c2 : c}" opacity=".85"/>`; }).join("")}
      <g transform="rotate(16 170 30)"><rect x="170" y="30" width="34" height="11" fill="${c}" opacity=".85"/><text x="187" y="38.5" text-anchor="middle" font-size="7" font-weight="800" fill="${readableOn(c)}" font-family="Barlow Condensed" opacity=".9">ZAFER GECESİ</text></g><rect x="168.5" y="27" width="2" height="4" fill="#9aa0a8"/>`;
    /* sahne ve kürsü, liderin yüzü düşmüş */
    s += `<rect x="104" y="128" width="112" height="12" fill="#3a2c22"/><rect x="104" y="128" width="112" height="2" fill="#5a4635"/>`;
    s += head(leaderLook(P), 133, 52, 54, "uzgun");
    s += `<path d="M142 100 h36 l-3 30 h-30z" fill="#4a3a2e"/><rect x="140" y="98" width="40" height="4" rx="1" fill="#5d4a3a"/><circle cx="160" cy="114" r="6.5" fill="${c}" opacity=".85"/>${_E.mic(167, 90, "#333", 9, 14)}`;
    /* boş sandalyeler, devrik olanlar */
    const chair = (x, y, k, rot = 0) => `<g transform="translate(${x} ${y}) scale(${k}) rotate(${rot})"><rect x="-6" y="-14" width="12" height="10" rx="1.5" fill="#3d424c"/><rect x="-7" y="-4" width="14" height="3" rx="1" fill="#4a505a"/><rect x="-6" y="-1" width="1.6" height="8" fill="#2b2f36"/><rect x="4.4" y="-1" width="1.6" height="8" fill="#2b2f36"/></g>`;
    for (let x = 22; x < 310; x += 24) if (x < 98 || x > 222) s += chair(x, 146, 0.9);
    for (let x = 14; x < 320; x += 28) s += Math.abs(x - 182) < 6 ? chair(x, 172, 1.15, 84) : chair(x, 168, 1.15);
    /* sönmüş balonlar ve yerdeki konfeti */
    s += [[58, 160, c], [118, 176, c2], [250, 158, c], [300, 174, c2], [210, 176, c]].map(([x, y, col]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="2.6" fill="${col}" opacity=".8"/><path d="M${x + 6} ${y} q4 -3 2 -6 q-2 -3 3 -5" stroke="#9aa0a8" stroke-width=".6" fill="none"/>`).join("");
    for (let i = 0; i < 24; i++) s += `<rect x="${(r() * 320).toFixed(0)}" y="${(150 + r() * 28).toFixed(0)}" width="2.2" height="1.4" fill="${[c, c2, "#d9b44a"][i % 3]}" opacity=".55"/>`;
    s += `<g class="fin-drift"><ellipse cx="196" cy="98" rx="6" ry="7.4" fill="${c}" opacity=".85"/><path d="M196 105.5 q-3 8 1 14 q3 5 -1 9" stroke="#9aa0a8" stroke-width=".6" fill="none"/></g>`;
  }
  return `<svg class="ev-scene anim fin-svg" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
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

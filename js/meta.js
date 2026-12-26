/* SANDIK — rakip lider kişilikleri, kariyer özeti, kayıt yuvaları ve dosyaya aktarma */

/* ---------- Rakip kişilikleri ---------- */
const PERSONALITIES = {
  agresif: { name: "Sert üslup", desc: "Sert söylem; senin güçlü olduğun illere yüklenir, karşı kampanya yapar.", rally: 1.25, noise: 1.3 },
  temkinli: { name: "Temkinli", desc: "Kalelerini korur, teşkilatını sessizce büyütür; anketlerde istikrarlı.", rally: 0.8, noise: 0.6 },
  populist: { name: "Kitle odaklı", desc: "Geniş kesimlere vaatlerle seslenir, gelişmekte olan illerde kampanya yapar; seçim yaklaştıkça yükselir.", rally: 1.05, noise: 1 },
};
const persOf = (P) => PERSONALITIES[P.leader.pers] || PERSONALITIES.temkinli;
function persWeight(P, pid) {
  const ps = S.prov[pid];
  if (P.leader.pers === "agresif") return 1 + 2.5 * (ps.sh.p || 0);
  if (P.leader.pers === "populist") return clamp(1.7 - ps.dev / 80, 0.6, 1.7);
  return ps.sh[P.id] > 0.15 ? 1.3 : 0.85;
}
const persTag = (P) => P.ai ? `<span class="pers p-${P.leader.pers || "temkinli"}">${persOf(P).name}</span>` : "";
function rivalsHTML() {
  const list = S.parties.filter((p) => p.ai).sort((a, b) => (S.polls[S.polls.length - 1].s[b.id] || 0) - (S.polls[S.polls.length - 1].s[a.id] || 0));
  return `<div class="card"><h3>${icon("users")} Rakip liderler</h3><div class="rivals">${list.map((P) => `<div class="rival"><span class="mava">${renderAvatar(leaderLook(P), { crop: "head", w: 44, h: 44, bg: P.color, img: true })}</span><div class="mp-n"><b>${esc(P.leader.name)} ${persTag(P)}</b><small>${esc(P.short)}${P.leader.co ? ` · Eş Genel Başkan: ${esc(P.leader.co)}` : ""} · ${P.leader.age} yaşında${S.president === P.id ? " · Cumhurbaşkanı" : ""} · ${seatsOf(P.id)} vekil</small><small class="muted">${persOf(P).desc}</small>${typeof rivalPlanTag === "function" ? rivalPlanTag(P) : ""}</div></div>`).join("")}</div></div>`;
}
const pickPers = (k) => { const l = S.parties.filter((p) => p.ai && p.leader.pers === k); return l.length ? l.sort((a, b) => b.brand - a.brand)[0] : null; };

EVENTS.push(
  {
    id: "agresif_iddia", w: 0.6, cond: () => !!pickPers("agresif") && nationalShares().p > 0.03,
    make: () => ({ pid: pickPers("agresif").id, k: rndInt(S, 0, 2) }),
    view: (d) => { const P = party(d.pid), what = ["bağış kayıtlarında usulsüzlük olduğunu", "il başkanlıklarının kirasını belediyelere ödettiğini", "yurt dışından gizli destek aldığını"][d.k];
      return { icon: "megaphone", title: `${spokes(P)} ağır iddialarla yüklendi`, text: `${leadRef(P)}, partinin ${what} öne sürdü ve suç duyurusunda bulunacağını açıkladı. Kameralar senin yanıtını bekliyor.`,
      choices: [{ t: "Tüm hesapları kamuoyuna aç", sub: "1 eylem puanı · teşkilat düzenine bağlı" }, { t: "Karşı dava aç", sub: `-${fmtTL(1)}, sonuç belirsiz` }, { t: "Sert yanıt ver", sub: "Hitabetine bağlı; ilişkiler bozulur" }] }; },
    apply: (d, i) => {
      const P = party(d.pid);
      if (i === 0) { if (!evAP()) { gainBrand(-0.012); return "Hesapları hazırlamaya vakit kalmadı; iddia gündemde kaldı."; } if (statOf("org") >= 6 || chance(0.5)) { gainBrand(0.02); P.brand = clamp(P.brand - 0.012, 0.15, 1.8); return "Şeffaflığın iddiaları boşa çıkardı."; } gainBrand(-0.006); return "Kayıtlardaki küçük eksikler tartışmayı uzattı."; }
      if (i === 1) { if (!evPay(1)) { gainBrand(-0.01); return "Hazine avukat masrafını karşılayamadı."; } if (chance(0.55)) { gainBrand(0.014); return "Mahkeme seni haklı buldu; rakibin tazminat ödeyecek."; } gainBrand(-0.006); return "Dava düştü; rakip bunu zafer gibi sundu."; }
      relAdd(d.pid, -0.25);
      if (statOf("hit") >= 6 || chance(0.35)) { gainBrand(0.016); P.brand = clamp(P.brand - 0.01, 0.15, 1.8); return "Yanıtın günün en çok paylaşılan videosu oldu."; }
      gainBrand(-0.01); return "Polemik uzadı; seyirci ikna olmadı.";
    },
  },
  {
    id: "rakip_vaat", w: 0.6, cond: () => !!pickPers("populist"),
    make: () => ({ pid: pickPers("populist").id }),
    view: (d) => { const P = party(d.pid); return { icon: "coin", title: `${ek(P.short, "dan")} büyük vaat`, text: `${P.leader.real ? P.short : P.leader.name}, iktidara gelirse emeklilere ikramiye ve ücretsiz doğal gaz sözü verdi. Anketlerde ${P.short} yükselişte.`,
      choices: [{ t: "Daha büyüğünü vaat et", sub: "Marka şimdi +, hesabı aylar sonra sorulur" }, { t: "Hesabını sor: bu para nereden?", sub: "Ekonomi bilgine bağlı" }, { t: "Sessiz kal", sub: "Rakip güçlenir" }] }; },
    apply: (d, i) => {
      const P = party(d.pid);
      if (i === 0) { gainBrand(0.018); schedule("vaat_hesap", {}, 8, 14); return "Vaadin manşetlerde. Ama bu sözler unutulmayacak."; }
      if (i === 1) { if (statOf("eko") >= 6 || chance(0.35)) { gainBrand(0.015); P.brand = clamp(P.brand - 0.015, 0.15, 1.8); return "Rakamlarla verdiğin yanıt vaadi boşa düşürdü."; } gainBrand(0.004); return "Eleştirin teknik bulundu, geniş kitlelere ulaşmadı."; }
      P.brand = clamp(P.brand + 0.02, 0.15, 1.8); return "Vaat gündemi domine etti.";
    },
  },
  {
    id: "vaat_hesap", chain: true, w: 0, cond: () => true, make: () => ({}),
    view: () => ({ follow: true, icon: "coin", title: "Vaatlerin hesabı soruluyor", text: "Aylar önce verdiğin büyük vaat yeniden gündemde. Ekonomistler maliyetini hesapladı; gazeteciler soruyor: bu para nereden çıkacak?",
      choices: [{ t: "Kaynak planını açıkla", sub: "Ekonomi bilgine bağlı" }, { t: "Vaadi geri çek", sub: "Marka -" }] }),
    apply: (d, i) => {
      if (i === 0) { if (statOf("eko") >= 6 || chance(0.4)) { gainBrand(0.006); return "Planın ikna edici bulundu."; } gainBrand(-0.015); return "Plan inandırıcı bulunmadı."; }
      gainBrand(-0.012); return "Dürüstlüğün bir kesimde takdir gördü, ama vaadi bekleyenler kırgın.";
    },
  },
  {
    id: "rakip_ortak", w: 0.4, cond: () => { const P = pickPers("temkinli"); return !!P && (S.rel[P.id] || 0) > -0.4 && (S.rel[P.id] || 0) < 0.7; },
    make: () => ({ pid: pickPers("temkinli").id }),
    view: (d) => { const P = party(d.pid); return { icon: "hand", title: "Ortak açıklama teklifi", text: `${P.leader.name} (${P.short}), deprem hazırlığı konusunda ortak bir basın açıklaması yapmayı teklif ediyor. Kamuoyu siyasette uzlaşı görmek istiyor.`,
      choices: [{ t: "Kabul et", sub: "İlişkiler +, marka +" }, { t: "Kibarca reddet", sub: "Etkisiz" }] }; },
    apply: (d, i) => { if (i === 0) { relAdd(d.pid, 0.3); gainBrand(0.006); return "Ortak açıklama olumlu karşılandı."; } return "Teklif nezaketle geri çevrildi."; },
  },
);

/* ---------- Kariyer özeti ---------- */
const turnDate = (t) => ({ y: 2027 + Math.floor(t / 12), m: t % 12 });
function trackCareer() {
  if (!S.cpolls) S.cpolls = S.polls.filter((x, i) => i % 3 === 0).map((x) => [x.t, +(x.s.p || 0).toFixed(4)]);
  if (S.turn % 3 === 0 && S.polls.length) { const last = S.cpolls[S.cpolls.length - 1]; if (!last || last[0] !== S.turn) S.cpolls.push([S.turn, +(S.polls[S.polls.length - 1].s.p || 0).toFixed(4)]); }
}
function careerChart() {
  const d = (S.cpolls || []).slice(); if (S.polls.length) d.push([S.turn, S.polls[S.polls.length - 1].s.p || 0]);
  if (d.length < 2) return `<p class="muted" style="font-size:14px">Grafik için biraz daha zaman gerekiyor.</p>`;
  const W = 520, H = 150, ml = 30, mr = 8, mt = 8, mb = 20, t0 = d[0][0], t1 = d[d.length - 1][0] || 1;
  const max = Math.max(0.1, Math.ceil(Math.max(...d.map((x) => x[1])) * 10) / 10);
  const X = (t) => ml + ((t - t0) / Math.max(1, t1 - t0)) * (W - ml - mr), Y = (v) => mt + (1 - v / max) * (H - mt - mb);
  let g = "";
  for (let v = 0; v <= max + 1e-9; v += max > 0.3 ? 0.1 : 0.05) g += `<line x1="${ml}" x2="${W - mr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="rgba(255,255,255,.08)"/><text x="${ml - 5}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${Math.round(v * 100)}</text>`;
  for (let y = turnDate(t0).y + 1; y <= turnDate(t1).y; y += Math.max(1, Math.ceil((t1 - t0) / 12 / 6))) { const t = (y - 2027) * 12; g += `<text x="${X(t).toFixed(1)}" y="${H - 5}" text-anchor="middle">${y}</text>`; }
  for (const h of S.history.filter((x) => x.type === "genel")) { const t = (h.y - 2027) * 12 + h.m; if (t >= t0 && t <= t1) g += `<line x1="${X(t).toFixed(1)}" x2="${X(t).toFixed(1)}" y1="${mt}" y2="${H - mb}" stroke="rgba(255,210,63,.45)" stroke-dasharray="3 3"/>`; }
  const pts = d.map((x) => `${X(x[0]).toFixed(1)},${Y(x[1]).toFixed(1)}`).join(" ");
  return `<svg class="career-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${g}<polygon points="${X(d[0][0]).toFixed(1)},${Y(0)} ${pts} ${X(d[d.length - 1][0]).toFixed(1)},${Y(0)}" fill="var(--party)" opacity=".18"/><polyline points="${pts}" fill="none" stroke="var(--party)" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
}
function careerTimeline() {
  const items = [];
  const why = { kurucu: "partiyi kurdu", gercek: "genel başkanlık görevindeydi", istek: "genel başkanlığı devraldı", saglik: "önceki genel başkanın vedasıyla görevi devraldı", kurultay: "kurultayda genel başkan seçildi" };
  for (const L of S.leaders || []) items.push({ y: L.y, m: L.m, ic: "crown", t: `${L.name} ${why[L.why] || "genel başkan oldu"}.` });
  for (const h of S.history) {
    if (h.real) continue;
    if (h.type === "genel") items.push({ y: h.y, m: h.m, ic: "ballot", t: `Genel seçim: ${fmtPct(h.nat.p || 0)}, ${h.seats.p || 0} milletvekili${h.win === "p" ? ". Cumhurbaşkanlığını kazandın!" : "."}`, hi: h.win === "p" });
    else items.push({ y: h.y, m: h.m, ic: "office", t: `Yerel seçim: ${h.count.p || 0} belediye.`, hi: (h.count.p || 0) >= 10 });
  }
  for (const k of S.kurLog || []) items.push({ y: k.y, m: k.m, ic: "users", t: k.rival ? `Kurultay: ${k.win ? `%${Math.round(k.share * 100)} ile kazandın (rakip ${k.rival})` : `${k.rival} karşısında kaybettin`}.` : "Olağan kurultay: tek aday olarak yeniden seçildin." });
  for (const a of ACHIEVEMENTS) if (S.ach[a.id] !== undefined) { const d = turnDate(S.ach[a.id]); items.push({ y: d.y, m: d.m, ic: "trophy", t: `Başarım: ${a.name}.` }); }
  items.sort((a, b) => a.y * 12 + a.m - (b.y * 12 + b.m));
  return items;
}
function careerText() {
  const P = PL(), c = careerStats();
  return [`SANDIK · ${P.name} (${P.short})`, `Genel başkan: ${P.leader.name}`, `${durTxt(c)} · ${fmtDate(S.date.y, S.date.m)}`,
    `Zirve anket ${fmtPct(c.peakPoll)} · En çok vekil ${c.peakSeats} · En çok belediye ${c.peakMayors}`,
    `Cumhurbaşkanlığı: ${c.wins ? c.wins + " dönem" : "yok"} · Yasa: ${c.laws} · Proje: ${c.projects} · Başarım ${c.ach}/${ACHIEVEMENTS.length}`].join("\n");
}
const durTxt = (c, dir = false) => {
  const y = c.years ? `${c.years} yıl` : "", m = c.months ? `${c.months} ay` : "";
  if (!y && !m) return "bir aydan kısa";
  return [y, m].filter(Boolean).join(" ") + (dir ? "dır" : "");
};
function careerHTML(final, reason = "") {
  const P = PL(), c = careerStats();
  const row = (k, v) => `<div><div class="k">${k}</div><div class="v">${v}</div></div>`;
  const tl = careerTimeline();
  return `<div class="modal-hero"><div class="mi">${icon(final ? "flag" : "trophy", 34)}</div><div><small>${fmtDate(S.date.y, S.date.m)} · ${final ? "Kariyerin sonu" : "Kariyer özeti"}</small><h2>${final ? `${esc(P.leader.name)} siyaseti bıraktı` : esc(P.name)}</h2></div></div>
  <div class="modal-body"><div class="career-top"><span class="mava big">${renderAvatar(leaderLook(P), { crop: "head", w: 84, h: 84, bg: P.color })}</span><div><b>${esc(P.leader.name)}</b> · ${esc(P.short)}<p class="muted" style="margin:2px 0 0">${final ? esc(reason) + " " : ""}${final ? `${c.years || c.months ? durTxt(c) : "Bir aydan kısa"} süren siyasi yolculuğun burada bitiyor.` : (c.years || c.months ? `${durTxt(c, true)} siyasetin içindesin.` : "Siyasete bu ay adım attın.")}${c.leaders > 1 ? ` Parti ${c.leaders} genel başkan gördü.` : ""}</p></div></div>
  <div class="kv career-kv">${row("Zirve anket", fmtPct(c.peakPoll))}${row("En çok vekil", c.peakSeats)}${row("En çok belediye", c.peakMayors)}${row("Cumhurbaşkanlığı", c.wins ? c.wins + " dönem" : "—")}${row("Yasalaşan teklif", c.laws)}${row("Başlatılan proje", c.projects)}${row("Miting", c.rallies)}${row("Başarım", c.ach + "/" + ACHIEVEMENTS.length)}${row("Zirve üye", fmtInt(c.peakMembers))}</div>
  <h4>Anketteki yolculuğun</h4>${careerChart()}
  <h4>Önemli anlar</h4><div class="timeline">${tl.length ? tl.slice(-40).map((x) => `<div class="tl ${x.hi ? "hi" : ""}"><span class="ti">${icon(x.ic, 16)}</span><div><small>${fmtDate(x.y, x.m)}</small>${esc(x.t)}</div></div>`).join("") : `<div class="empty">Henüz kayda değer bir an yok.</div>`}</div></div>
  <div class="modal-foot career-foot"><button class="btn" data-album>${icon("star", 16)} Anı albümü</button><button class="btn" data-card>${icon("arrowR", 16)} Paylaşım kartı</button><button class="btn" data-copy>${icon("news", 16)} Özeti kopyala</button>${final ? `<button class="btn primary" data-end>Ana menüye dön</button>` : `<button class="btn primary" data-close>Kapat</button>`}</div>`;
}
function openCareer(final = false, reason = "") {
  ensureParty(); trackCareer();
  openModal(careerHTML(final, reason), (root) => {
    root.querySelector("[data-copy]").addEventListener("click", async () => {
      const txt = careerText();
      try { await navigator.clipboard.writeText(txt); toast("Özet panoya kopyalandı.", "ok"); }
      catch (e) { toast("Pano kullanılamıyor; özet aşağıda.", "bad"); const p = document.createElement("pre"); p.className = "career-txt"; p.textContent = txt; root.querySelector(".modal-body").appendChild(p); }
    });
    const cl = root.querySelector("[data-close]"); if (cl) cl.addEventListener("click", closeModal);
    const back = () => openCareer(final, reason); back.final = final;
    root.querySelector("[data-album]").addEventListener("click", () => openAlbum(back));
    root.querySelector("[data-card]").addEventListener("click", () => openShareCard("kariyer"));
    const en = root.querySelector("[data-end]"); if (en) en.addEventListener("click", () => { deleteSave(); S = null; showTitle(); });
  }, !final);
}

/* ---------- Kayıt yuvaları ---------- */
function sanitizeSave(d) {
  const HEX = /^#[0-9a-fA-F]{3,8}$/;
  const walk = (o) => {
    if (Array.isArray(o)) { for (let i = 0; i < o.length; i++) o[i] = walk(o[i]); return o; }
    if (o && typeof o === "object") { for (const k of Object.keys(o)) { if (k === "__proto__" || k === "constructor" || k === "prototype") { delete o[k]; continue; } o[k] = walk(o[k]); } return o; }
    if (typeof o === "string") return o[0] === "#" ? (HEX.test(o) ? o : "#888888") : o.replace(/[<>"`]/g, "");
    return o;
  };
  return walk(d);
}
function validSave(d) {
  const HEX = /^#[0-9a-fA-F]{3,8}$/;
  if (d && Array.isArray(d.parties)) for (const P of d.parties) if (P && typeof P === "object") for (const k of ["color", "c2", "c3"]) if (typeof P[k] !== "string" || !HEX.test(P[k])) P[k] = "#888888";
  return !!(d && (d.v === 1 || d.v === 2) && Array.isArray(d.parties) && d.parties.some((p) => p && p.id === "p" && p.leader) && d.prov && PLATES.every((id) => d.prov[id] && d.prov[id].sh) && d.date && Number.isFinite(d.date.y) && Array.isArray(d.polls) && d.polls.length);
}
function exportSave(d) {
  try {
    const blob = new Blob([JSON.stringify(d)], { type: "application/json" });
    const a = document.createElement("a");
    const TR = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
    const nm = (d.parties[0].short || "parti").toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, (c) => TR[c]).replace(/[^a-z0-9]+/g, "") || "parti";
    a.href = URL.createObjectURL(blob); a.download = `sandik-${nm}-${d.date.y}-${String(d.date.m + 1).padStart(2, "0")}.json`;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast("Kayıt dosyası indirildi.", "ok");
  } catch (e) { toast("Bu tarayıcı dosya indirmeye izin vermiyor.", "bad"); }
}
function importInto(slot, after) {
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = ".json,application/json";
  inp.addEventListener("change", () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    if (f.size > 8 * 1024 * 1024) { toast("Dosya çok büyük.", "bad"); return; }
    const r = new FileReader();
    r.onload = () => {
      let d = null;
      try { d = sanitizeSave(JSON.parse(String(r.result))); } catch (e) { d = null; }
      if (!validSave(d)) { toast("Bu dosya geçerli bir Sandık kaydı değil.", "bad"); SFX.bad(); return; }
      d.savedAt = Date.now();
      try { localStorage.setItem(SLOT_KEYS[slot], JSON.stringify(d)); } catch (e) { toast("Kayıt yazılamadı: tarayıcı belleği dolu olabilir.", "bad"); return; }
      toast(`${d.parties[0].short} kaydı ${slot + 1}. yuvaya alındı.`, "ok"); SFX.good();
      after && after();
    };
    r.readAsText(f);
  });
  inp.click();
}
function ago(ts) {
  if (!ts) return "";
  const m = Math.round((Date.now() - ts) / 60000);
  return m < 1 ? "az önce" : m < 60 ? `${m} dk önce` : m < 1440 ? `${Math.round(m / 60)} saat önce` : `${Math.round(m / 1440)} gün önce`;
}
/* kayıt kartı: bayrak üstünde lider portresi, parti, tarih, anket eğrisi ve kısa karne */
function slotCardInfo(d) {
  const P = d.parties[0];
  const pts = (d.polls || []).slice(-16).map((q) => (q.s && q.s.p) || 0);
  let spark = "";
  if (pts.length > 1) {
    const lo = Math.min(...pts), hi = Math.max(...pts), sp = Math.max(hi - lo, 0.004);
    const line = pts.map((v, k) => `${k ? "L" : "M"}${((k / (pts.length - 1)) * 80).toFixed(1)},${(22 - ((v - lo) / sp) * 18).toFixed(1)}`).join(" ");
    spark = `<svg class="sl-spark" viewBox="0 0 80 24" preserveAspectRatio="none"><path d="${line}" fill="none" stroke="${pts[pts.length - 1] >= pts[0] ? "#3ddc97" : "#ff6b6b"}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
  }
  const muns = d.prov ? Object.values(d.prov).filter((x) => x.mayor === "p").length : 0;
  const seats = (d.parliament && d.parliament.p) || 0;
  const role = d.president === "p" ? "Cumhurbaşkanı" : seats ? `${seats} vekil` : "Muhalefet";
  return `<span class="sl-card" style="--pc:${P.color}"><span class="sl-flagbg">${renderFlag(P.flag, [P.color, P.c2, P.c3], { round: 0 })}</span><span class="sl-ava">${renderAvatar(leaderLook(P), { crop: "head", w: 46, h: 46, bg: P.color })}</span></span>
  <div class="mp-n"><b>${esc(P.short)} · ${esc(P.leader.name)}</b><small>${fmtDate(d.date.y, d.date.m)}${d.savedAt ? " · " + ago(d.savedAt) : ""}</small>
  <div class="sl-stats"><span>Anket <b>${fmtPct(pts[pts.length - 1] || 0)}</b></span>${spark}<span><b>${muns}</b> belediye</span><span>${role}</span></div></div>`;
}
/* mode: "load" (ana menü), "new" (yeni oyun için yuva seç), "game" (oyun içi) */
function openSaves(mode = "load", onPick) {
  const slots = SLOT_KEYS.map((_, i) => readSlot(i));
  const cur = mode === "game" ? SAVE.slot : -1;
  const slotRow = (d, i) => {
    const info = d ? slotCardInfo(d) : `<span class="sl-flag empty">${i + 1}</span><div class="mp-n"><b>Boş yuva</b><small>${i + 1}. kayıt yuvası</small></div>`;
    let btns = "";
    if (mode === "load") btns = d ? `<button class="btn small primary" data-load="${i}">Yükle</button><button class="btn small ghost" data-exp="${i}" title="Dosyaya aktar">Dışa aktar</button><button class="btn small ghost" data-del="${i}">Sil</button>` : `<button class="btn small ghost" data-imp="${i}">Dosyadan al</button>`;
    else if (mode === "new") btns = (d ? `<button class="btn small ghost" data-exp="${i}">Dışa aktar</button>` : "") + `<button class="btn small ${d ? "ghost" : "primary"}" data-use="${i}">${d ? "Üzerine yaz" : "Bu yuvayı kullan"}</button>`;
    else btns = i === cur ? `<span class="tag-cur">Şu anki oyun</span><button class="btn small ghost" data-exp="${i}">Dışa aktar</button>` : `<button class="btn small ghost" data-to="${i}">${d ? "Üzerine kaydet" : "Buraya kaydet"}</button>`;
    return `<div class="slot ${i === cur ? "cur" : ""}">${info}<div class="sl-act">${btns}</div></div>`;
  };
  openModal(`<div class="modal-hero"><div class="mi">${icon("ballot", 34)}</div><div><small>3 kayıt yuvası</small><h2>${mode === "new" ? "Yeni oyun için yuva seç" : "Kayıtlar"}</h2></div></div>
  <div class="modal-body"><div class="slots">${slots.map(slotRow).join("")}</div>
  <p class="muted" style="font-size:14px;margin:10px 0 0">${mode === "new" ? "Tüm yuvalar dolu. Üzerine yazılan kayıt silinir; önce dışa aktarabilirsin." : "Kayıtlar bu tarayıcıda saklanır. Dışa aktardığın dosyayı başka bir cihazda içe alarak oyuna devam edebilirsin."}</p></div>
  <div class="modal-foot"><button class="btn" data-close>Kapat</button></div>`, (root) => {
    root.querySelector("[data-close]").addEventListener("click", closeModal);
    const re = () => openSaves(mode, onPick);
    const armed = (b, fn) => { if (b.dataset.armed) { fn(); return; } b.dataset.armed = "1"; b.textContent = "Emin misin?"; b.classList.add("danger"); };
    root.querySelectorAll("[data-load]").forEach((b) => b.addEventListener("click", () => { let d = null; try { d = loadGame(+b.dataset.load); } catch (e) { console.error("Kayıt okunamadı:", e); } if (!d) { toast("Kayıt açılamadı.", "bad"); return; } S = d; closeModal(); SFX.click(); startGameUI(); }));
    root.querySelectorAll("[data-exp]").forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.exp; if (mode === "game" && i === SAVE.slot) saveGame(); const d = readSlot(i); if (d) exportSave(d); }));
    root.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => armed(b, () => { deleteSave(+b.dataset.del); toast("Kayıt silindi.", "ok"); if (mode === "load") showTitle(); re(); })));
    root.querySelectorAll("[data-imp]").forEach((b) => b.addEventListener("click", () => importInto(+b.dataset.imp, () => { showTitle(); re(); })));
    root.querySelectorAll("[data-use]").forEach((b) => b.addEventListener("click", () => { const go = () => { SAVE.slot = +b.dataset.use; closeModal(); onPick && onPick(); }; if (slots[+b.dataset.use]) armed(b, go); else go(); }));
    root.querySelectorAll("[data-to]").forEach((b) => b.addEventListener("click", () => { const go = () => { SAVE.slot = +b.dataset.to; saveGame(); toast(`Oyun ${SAVE.slot + 1}. yuvaya kaydedildi.`, "ok"); re(); }; if (slots[+b.dataset.to]) armed(b, go); else go(); }));
  });
}
/* Yeni oyun: boş yuva varsa onu kullan, yoksa sor */
function newGameFlow() {
  const f = freeSlot();
  if (f >= 0) { SAVE.slot = f; openCreator(); return; }
  openSaves("new", openCreator);
}

/* ---------- Başarımlar vitrini: cam dolapta madalya, kupa, anahtar ----------
   kazanılanlar renkli ve parlar; kazanılmayanlar rafta gölge olarak durur */
const VT_KIND = {
  ilk_il: ["medal", "b"], on_il: ["medal", "s"], kirkbir: ["medal", "g"], seksenbir: ["medal", "g", "81"], yuzbin: ["rosette", "g"],
  bes: ["cup", "b", 0.8], baraj: ["cup", "s", 0.9], yirmi: ["cup", "g", 1], birinci: ["cup", "g", 1.12, "1"],
  belediye: ["key", "s"], buyuksehir: ["key", "g"], uc_buyuk: ["keys", "g"],
  grup: ["gavel", "s"], cogunluk: ["column", "g"], yasa: ["scroll", "g"], cb: ["star", "g"],
  ittifak: ["rings", "s"], koalisyon: ["rings", "g"], yatirimci: ["helmet", "g"],
};
const VT_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[["g", "#fff1b8", "#f2c14e", "#a87412"], ["s", "#ffffff", "#c9d1d8", "#7d8891"], ["b", "#ffd3a8", "#d88a4e", "#7f4420"]].map(([k, a, b, c]) => `<linearGradient id="vt${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join("")}</defs></svg>`;
function trophySVG(id, got) {
  const [kind, met, a3, a4] = VT_KIND[id] || ["cup", "g", 1];
  const P = PL(), F = got ? `url(#vt${met})` : "#16242c", D = got ? { g: "#9a6a10", s: "#6f7a83", b: "#7a3f1c" }[met] : "#16242c";
  const rc = got ? P.color : "#16242c", rc2 = got ? shade(P.color, -0.25) : "#16242c", ink = got ? "#5b3d06" : "#16242c";
  const plinth = `<rect x="10" y="39" width="20" height="5" rx="1" fill="${got ? "#3b2616" : "#16242c"}"/>`;
  let s = "";
  switch (kind) {
    case "medal": s = `<path d="M12 1h7l4 18h-7z" fill="${rc}"/><path d="M28 1h-7l-4 18h7z" fill="${rc2}"/><circle cx="20" cy="28" r="${a3 ? 12 : 10.5}" fill="${F}"/><circle cx="20" cy="28" r="${a3 ? 8.6 : 7.4}" fill="none" stroke="${D}" stroke-width="1"/>${a3 ? `<text x="20" y="32" text-anchor="middle" font-size="11" font-weight="800" fill="${ink}" font-family="Barlow Condensed">${a3}</text>` : `<path d="M20 22.5l1.7 3.5 3.8.5-2.8 2.6.7 3.8-3.4-1.8-3.4 1.8.7-3.8-2.8-2.6 3.8-.5z" fill="${D}"/>`}`; break;
    case "rosette": s = `<path d="M14 26l-4 16 6-4 2 6 3-16z" fill="${rc}"/><path d="M26 26l4 16-6-4-2 6-3-16z" fill="${rc2}"/>${Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * Math.PI * 2; return `<circle cx="${(20 + Math.cos(t) * 10).toFixed(1)}" cy="${(18 + Math.sin(t) * 10).toFixed(1)}" r="4" fill="${got ? (i % 2 ? P.color : "#fff") : "#16242c"}"/>`; }).join("")}<circle cx="20" cy="18" r="8" fill="${F}"/><text x="20" y="21" text-anchor="middle" font-size="7.5" font-weight="800" fill="${ink}" font-family="Barlow Condensed">100B</text>`; break;
    case "cup": { const k = a3; s = `<g transform="translate(20 39) scale(${k}) translate(-20 -39)"><path d="M11 6h18v7a9 9 0 0 1-18 0z" fill="${F}"/><path d="M11 8H7a4 4 0 0 0 4 8M29 8h4a4 4 0 0 1-4 8" fill="none" stroke="${F}" stroke-width="2.2"/><rect x="18.4" y="21" width="3.2" height="9" fill="${F}"/><path d="M13.5 30h13l1.5 5h-16z" fill="${F}"/>${a4 ? `<text x="20" y="17" text-anchor="middle" font-size="9" font-weight="800" fill="${ink}" font-family="Barlow Condensed">${a4}</text>` : got ? `<path d="M14 9v5" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>` : ""}</g>${plinth}`; break; }
    case "key": s = `<g transform="rotate(-35 20 22)"><circle cx="20" cy="10" r="6.5" fill="none" stroke="${F}" stroke-width="3.2"/><rect x="18.4" y="15" width="3.2" height="20" fill="${F}"/><path d="M21.6 28h4v2.6h-4zM21.6 32h5.5v2.6h-5.5z" fill="${F}"/></g>${plinth}`; break;
    case "keys": s = [-28, 0, 28].map((r, i) => `<g transform="rotate(${r} 20 36)"><circle cx="20" cy="9" r="5" fill="none" stroke="${F}" stroke-width="2.6"/><rect x="18.7" y="13" width="2.6" height="22" fill="${F}"/><path d="M21.3 27h3.2v2.2h-3.2zM21.3 30.6h4.2v2.2h-4.2z" fill="${F}"/></g>`).join("") + plinth; break;
    case "gavel": s = `<g transform="rotate(-28 20 24)"><rect x="9" y="10" width="20" height="9" rx="2.5" fill="${got ? "#7a4a26" : "#16242c"}"/><rect x="12" y="10" width="2.6" height="9" fill="${F}"/><rect x="23.4" y="10" width="2.6" height="9" fill="${F}"/><rect x="18" y="18" width="2.6" height="17" rx="1" fill="${got ? "#8a5a32" : "#16242c"}"/></g><rect x="8" y="36" width="24" height="4" rx="1.5" fill="${got ? "#5b3a20" : "#16242c"}"/>${plinth}`; break;
    case "column": s = `<path d="M9 9l11-6 11 6z" fill="${F}"/><rect x="10" y="9" width="20" height="3" fill="${F}"/>${[12.5, 17.5, 22.5, 27.5].map((x) => `<rect x="${x - 1.5}" y="13" width="3" height="20" fill="${F}"/>`).join("")}<rect x="9" y="33" width="22" height="3" fill="${F}"/>${plinth}`; break;
    case "scroll": s = `<rect x="9" y="8" width="22" height="26" rx="1" fill="${got ? "#f4e7c6" : "#16242c"}"/><rect x="7" y="5" width="26" height="5" rx="2.5" fill="${got ? "#d8c08a" : "#16242c"}"/><rect x="7" y="32" width="26" height="5" rx="2.5" fill="${got ? "#d8c08a" : "#16242c"}"/>${got ? [14, 18, 22].map((y) => `<rect x="12" y="${y}" width="16" height="1.4" fill="#b9a476"/>`).join("") + `<circle cx="25" cy="28" r="3.6" fill="#c8102e"/>` : ""}${plinth}`; break;
    case "star": s = `<path d="M20 2l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1L20 20.6l-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.2z" fill="${F}"/><rect x="18.3" y="24" width="3.4" height="9" fill="${F}"/><path d="M13 33h14l1.5 6h-17z" fill="${F}"/>${plinth}`; break;
    case "rings": s = `<circle cx="15" cy="20" r="8" fill="none" stroke="${F}" stroke-width="3.2"/><circle cx="25" cy="20" r="8" fill="none" stroke="${F}" stroke-width="3.2"/><rect x="18.4" y="28" width="3.2" height="6" fill="${F}"/><path d="M13 34h14l1.5 5h-17z" fill="${F}"/>${plinth}`; break;
    case "helmet": s = `<path d="M8 30a12 12 0 0 1 24 0z" fill="${F}"/><rect x="5" y="29" width="30" height="4" rx="2" fill="${F}"/><rect x="18.5" y="18" width="3" height="11" fill="${D}" opacity=".5"/><rect x="10" y="33" width="20" height="2" fill="${got ? "#3b2616" : "#16242c"}"/>${plinth}`; break;
  }
  return `<svg viewBox="0 0 40 46" aria-hidden="true">${s}</svg>`;
}
function achPlate(id) {
  const a = ACHIEVEMENTS.find((x) => x.id === id) || ACHIEVEMENTS[0], t = S.ach[a.id];
  return `<b>${esc(a.name)}</b><small>${esc(a.desc)}</small><em>${t !== undefined ? (() => { const d = turnDate(t); return `${fmtDate(d.y, d.m)} tarihinde kazanıldı`; })() : "Henüz kazanılmadı"}</em>${t !== undefined ? `<button class="btn small" data-a="shareAch" data-id="${a.id}">${icon("arrowR", 14)} Paylaş</button>` : ""}`;
}
function achShowcaseHTML() {
  const got = ACHIEVEMENTS.filter((a) => S.ach[a.id] !== undefined);
  if (!UI.achSel || !ACHIEVEMENTS.some((a) => a.id === UI.achSel)) UI.achSel = (got.sort((a, b) => S.ach[b.id] - S.ach[a.id])[0] || ACHIEVEMENTS[0]).id;
  const rows = [];
  for (let i = 0; i < ACHIEVEMENTS.length; i += 5) rows.push(ACHIEVEMENTS.slice(i, i + 5));
  const item = (a, i) => { const g = S.ach[a.id] !== undefined; return `<button class="vt-it ${g ? "got" : ""} ${UI.achSel === a.id ? "on" : ""}" data-a="achSel" data-id="${a.id}" style="--gd:${(i * 0.83) % 7}s" aria-label="${esc(a.name)}${g ? " (kazanıldı)" : ""}">${trophySVG(a.id, g)}<small>${esc(a.name).replace("Cumhurbaşkanı", "Cumhur&shy;başkanı")}</small></button>`; };
  return `<div class="card vt-card"><h3>${icon("trophy")} Başarımlar vitrini <span class="vt-n">${got.length}/${ACHIEVEMENTS.length}</span></h3>${VT_DEFS}
    <div class="vt"><div class="vt-glass">${rows.map((r, j) => `<div class="vt-shelf">${r.map((a, k) => item(a, j * 5 + k)).join("")}</div>`).join("")}</div></div>
    <div class="vt-plate">${achPlate(UI.achSel)}</div></div>`;
}

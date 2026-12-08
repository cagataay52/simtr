/* SANDIK — rakip lider kişilikleri, kariyer özeti, kayıt yuvaları ve dosyaya aktarma */

/* ---------- Rakip kişilikleri ---------- */
const PERSONALITIES = {
  agresif: { name: "Agresif", desc: "Sert söylem; senin güçlü olduğun illere yüklenir, karşı kampanya yapar.", rally: 1.25, noise: 1.3 },
  temkinli: { name: "Temkinli", desc: "Kalelerini korur, teşkilatını sessizce büyütür; anketlerde istikrarlı.", rally: 0.8, noise: 0.6 },
  populist: { name: "Popülist", desc: "Bol vaat verir, yoksul illerde kampanya yapar; seçim yaklaştıkça yükselir.", rally: 1.05, noise: 1 },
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
  return `<div class="card"><h3>${icon("users")} Rakip liderler</h3><div class="rivals">${list.map((P) => `<div class="rival"><span class="mava">${renderAvatar(P.leader.look, { crop: "head", w: 44, h: 44, bg: P.color, img: true })}</span><div class="mp-n"><b>${esc(P.leader.name)} ${persTag(P)}</b><small>${esc(P.short)} · ${P.leader.age} yaşında${S.president === P.id ? " · Cumhurbaşkanı" : ""}</small><small class="muted">${persOf(P).desc}</small></div></div>`).join("")}</div></div>`;
}
const pickPers = (k) => { const l = S.parties.filter((p) => p.ai && p.leader.pers === k); return l.length ? l.sort((a, b) => b.brand - a.brand)[0] : null; };

EVENTS.push(
  {
    id: "agresif_iddia", w: 0.6, cond: () => !!pickPers("agresif") && nationalShares().p > 0.03,
    make: () => ({ pid: pickPers("agresif").id, k: rndInt(S, 0, 2) }),
    view: (d) => { const P = party(d.pid), what = ["bağış kayıtlarında usulsüzlük olduğunu", "il başkanlıklarının kirasını belediyelere ödettiğini", "yurt dışından gizli destek aldığını"][d.k];
      return { icon: "megaphone", title: `${P.leader.name} ağır iddialarla yüklendi`, text: `${P.short} lideri ${P.leader.name}, partinin ${what} öne sürdü ve suç duyurusunda bulunacağını açıkladı. Kameralar senin yanıtını bekliyor.`,
      choices: [{ t: "Tüm hesapları kamuoyuna aç", sub: "1 eylem puanı · teşkilat düzenine bağlı" }, { t: "Karşı dava aç", sub: `-${fmtMoney(1)}, sonuç belirsiz` }, { t: "Sert yanıt ver", sub: "Hitabetine bağlı; ilişkiler bozulur" }] }; },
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
    view: (d) => { const P = party(d.pid); return { icon: "coin", title: `${ek(P.short, "dan")} büyük vaat`, text: `${P.leader.name}, iktidara gelirse emeklilere ikramiye ve ücretsiz doğal gaz sözü verdi. Anketlerde ${P.short} yükselişte.`,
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
  const why = { kurucu: "partiyi kurdu", istek: "genel başkanlığı devraldı", saglik: "sağlık nedeniyle görevi devraldı", kurultay: "kurultayda genel başkan seçildi" };
  for (const L of S.leaders || []) items.push({ y: L.y, m: L.m, ic: "crown", t: `${L.name} ${why[L.why] || "genel başkan oldu"}.` });
  for (const h of S.history) {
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
  <div class="modal-body"><div class="career-top"><span class="mava big">${renderAvatar(P.leader.look, { crop: "head", w: 84, h: 84, bg: P.color })}</span><div><b>${esc(P.leader.name)}</b> · ${esc(P.short)}<p class="muted" style="margin:2px 0 0">${final ? esc(reason) + " " : ""}${final ? `${c.years || c.months ? durTxt(c) : "Bir aydan kısa"} süren siyasi yolculuğun burada bitiyor.` : (c.years || c.months ? `${durTxt(c, true)} siyasetin içindesin.` : "Siyasete bu ay adım attın.")}${c.leaders > 1 ? ` Parti ${c.leaders} genel başkan gördü.` : ""}</p></div></div>
  <div class="kv career-kv">${row("Zirve anket", fmtPct(c.peakPoll))}${row("En çok vekil", c.peakSeats)}${row("En çok belediye", c.peakMayors)}${row("Cumhurbaşkanlığı", c.wins ? c.wins + " dönem" : "—")}${row("Yasalaşan teklif", c.laws)}${row("Başlatılan proje", c.projects)}${row("Miting", c.rallies)}${row("Başarım", c.ach + "/" + ACHIEVEMENTS.length)}${row("Zirve üye", fmtInt(c.peakMembers))}</div>
  <h4>Anketteki yolculuğun</h4>${careerChart()}
  <h4>Önemli anlar</h4><div class="timeline">${tl.length ? tl.slice(-40).map((x) => `<div class="tl ${x.hi ? "hi" : ""}"><span class="ti">${icon(x.ic, 16)}</span><div><small>${fmtDate(x.y, x.m)}</small>${esc(x.t)}</div></div>`).join("") : `<div class="empty">Henüz kayda değer bir an yok.</div>`}</div></div>
  <div class="modal-foot"><button class="btn" data-copy>${icon("news", 16)} Özeti kopyala</button>${final ? `<button class="btn primary" data-end>Ana menüye dön</button>` : `<button class="btn primary" data-close>Kapat</button>`}</div>`;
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
  return !!(d && d.v === 1 && Array.isArray(d.parties) && d.parties.some((p) => p && p.id === "p" && p.leader) && d.prov && PLATES.every((id) => d.prov[id] && d.prov[id].sh) && d.date && Number.isFinite(d.date.y) && Array.isArray(d.polls) && d.polls.length);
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
  return `<span class="sl-card" style="--pc:${P.color}"><span class="sl-flagbg">${renderFlag(P.flag, [P.color, P.c2, P.c3], { round: 0 })}</span><span class="sl-ava">${renderAvatar(P.leader.look, { crop: "head", w: 46, h: 46, bg: P.color })}</span></span>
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
    root.querySelectorAll("[data-load]").forEach((b) => b.addEventListener("click", () => { const d = loadGame(+b.dataset.load); if (!d) { toast("Kayıt açılamadı.", "bad"); return; } S = d; closeModal(); SFX.click(); startGameUI(); }));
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

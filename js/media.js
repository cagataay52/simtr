/* SANDIK — tanıtım ekibi: bütçeye bağlı otomatik reklam, kanallar, hedefleme, kampanya filmi, aylık rapor */

const AD_PCTS = [0, 10, 20, 30, 40];
const AD_CHANNELS = [
  { id: "tv", name: "Televizyon", color: "#4f8cff", desc: "Ulusal marka; kırsalda ve yaşlı seçmende güçlü" },
  { id: "sosyal", name: "Sosyal medya", color: "#ff5fa2", desc: "Ucuz; büyükşehirlerde ve gençlerde güçlü" },
  { id: "acik", name: "Açık hava", color: "#ffc857", desc: "Seçilen illerde billboard ve otobüs giydirme" },
  { id: "radyo", name: "Yerel radyo ve gazete", color: "#3ddc97", desc: "Ucuz; köy ve kasabalarda etkili" },
];
const AD_STRATS = [
  { id: "dengeli", name: "Dengeli", desc: "Bütçe kanallara ve büyük illere dengeli dağılır.", mix: { tv: 35, sosyal: 25, acik: 25, radyo: 15 } },
  { id: "koru", name: "Kalelerimizi koru", desc: "Önde olduğumuz ve belediyesini aldığımız iller.", mix: { tv: 25, sosyal: 20, acik: 40, radyo: 15 } },
  { id: "kilpayi", name: "Kıl payı iller", desc: "Yarışın başa baş gittiği iller; seçim öncesi en verimlisi.", mix: { tv: 20, sosyal: 20, acik: 50, radyo: 10 } },
  { id: "yeni", name: "Yeni bölgeler", desc: "Teşkilatımızın olduğu ama zayıf kaldığımız iller.", mix: { tv: 40, sosyal: 30, acik: 15, radyo: 15 } },
];
const AD_THEMES = [
  { id: "umut", name: "Umut", slogan: "Yarın bizim", desc: "Her zaman işe yarar; küçük partilerde daha güçlü." },
  { id: "degisim", name: "Değişim", slogan: "Artık yeter, değişim şart", desc: "Muhalefetteyken ve hükümete onay düşükken güçlü." },
  { id: "istikrar", name: "İstikrar", slogan: "Güven ve istikrar", desc: "İktidardayken ve hükümete onay yüksekken güçlü." },
  { id: "ekonomi", name: "Ekonomi", slogan: "Mutfaktaki yangını söndüreceğiz", desc: "Enflasyon yüksekken güçlü." },
  { id: "genclik", name: "Gençlik", slogan: "Gençlerle geleceğe", desc: "Sosyal medyada ve büyükşehirlerde güçlü." },
];
const FILM_COST_BASE = 2;
const filmCost = () => TL(FILM_COST_BASE);
const adStrat = (id) => AD_STRATS.find((x) => x.id === id) || AD_STRATS[0];
const adTheme = (id) => AD_THEMES.find((x) => x.id === id) || AD_THEMES[0];
const adChan = (id) => AD_CHANNELS.find((x) => x.id === id);

/* eski kayıtlar ve yeni oyun için alanları kur (idempotent) */
function ensureMedia() {
  if (!S) return;
  if (!S.ad) {
    S.ad = { pct: S.turn === 0 ? 10 : 0, strat: "dengeli", secim: true, film: { theme: "umut", t0: S.turn }, since: S.turn };
    if (S.turn > 0) addNews("Partide tanıtım ekibi kuruldu. Ülke sekmesinden aylık reklam bütçesini belirleyebilirsin.", "parti");
  }
  if (S.cadres && !S.cadres.medya && typeof makeCadre === "function") S.cadres.medya = makeCadre("medya");
}
/* aylık brüt gelir (aidat + bağış + hazine yardımı) */
const grossIncome = () => (S.fin ? S.fin.aidat + S.fin.bagis + S.fin.hazine : 8);
const nextElectionIn = () => { const l = [S.nextLocal, S.nextPres].map(monthsTo).filter((m) => m >= 0); return l.length ? Math.min(...l) : 99; };
const adElectionBoost = () => S.ad.secim && nextElectionIn() <= 4;
/* bu ay harcanacak tutar (hazinede 2 milyon yedek kalır) */
function adBudget(gross = grossIncome(), money = S.money) {
  if (!S.ad || !S.ad.pct) return 0;
  const want = (gross * S.ad.pct) / 100 * (adElectionBoost() ? 2 : 1);
  return Math.max(0, Math.min(want, money - TL(2)));
}
/* film eskidikçe etkisi azalır */
function adFatigue() { const m = S.turn - S.ad.film.t0; return m <= 3 ? 1 : Math.max(0.55, 1 - (m - 3) * 0.05); }
/* temanın gündeme uyumu */
function themeFit(id) {
  const e = S.eco, gov = S.president === "p" || inCoalition("p") || !!(S.coalition && S.coalition.gov === "p");
  const ns = S.polls && S.polls.length ? S.polls[S.polls.length - 1].s.p || 0 : 0.05;
  switch (id) {
    case "umut": return ns < 0.12 ? 1.12 : 1.02;
    case "degisim": return gov ? 0.85 : clamp(1 + (0.5 - e.appr) * 0.8, 0.92, 1.25);
    case "istikrar": return gov ? clamp(1 + (e.appr - 0.4) * 0.8, 0.9, 1.25) : 0.85;
    case "ekonomi": return clamp(0.95 + (e.inf - 15) / 100, 0.9, 1.25);
    case "genclik": return PL().issues.includes("genclik") ? 1.12 : 1.04;
  }
  return 1;
}
const fitLabel = (f) => (f >= 1.12 ? "Yüksek" : f >= 0.98 ? "Orta" : "Düşük");
const fitCls = (f) => (f >= 1.12 ? "up" : f >= 0.98 ? "" : "down");
/* ekip verimi: koordinatörün yeteneği × film tazeliği × tema uyumu */
const adEff = () => 0.8 * cadreMult("medya", 0.05) * adFatigue() * themeFit(S.ad.film.theme);

/* kanal payları (yüzde) */
function adMix() {
  const m = { ...adStrat(S.ad.strat).mix };
  if (S.ad.film.theme === "genclik") { m.sosyal += 10; m.tv -= 10; }
  if (PL().issues.includes("tarim")) { m.radyo += 5; m.tv -= 5; }
  return m;
}
/* açık hava hedefleri: stratejiye göre ağırlık */
function adWeight(id) {
  const ps = S.prov[id], st = PROVS[id], p = ps.sh.p || 0, sz = Math.sqrt(st.pop);
  let top = 0; for (const k in ps.sh) if (k !== "p" && ps.sh[k] > top) top = ps.sh[k];
  switch (S.ad.strat) {
    case "koru": return sz * (ps.mayor === "p" || p >= top ? 1 : 0.04) * (0.5 + p);
    case "kilpayi": return p < 0.06 ? 0 : sz * Math.exp(-Math.abs(p - top) / 0.04);
    case "yeni": return sz * (ps.off > 0 ? 1 : 0.3) * Math.max(0.03, 0.25 - p);
    default: return sz * (0.5 + p);
  }
}
/* bir ilde bir aylık pano paketi */
const boardCost = (id) => 0.08 + (PROVS[id].pop / 1000) * 0.04;
function adTargets(n = 8) { return PLATES.map((id) => ({ id, w: adWeight(id) })).filter((x) => x.w > 0).sort((a, b) => b.w - a.w).slice(0, n).map((x) => x.id); }

/* her ay (endTurn içinden): bütçeyi kanallara dağıt, etkileri uygula, raporu yaz */
function adTurn() {
  ensureMedia();
  const spend = adBudget();
  if (S.fin) { S.fin.reklam = spend; S.fin.net -= spend; }
  if (spend < TL(0.05)) { S.adRep = S.ad.pct ? { t: S.turn, y: S.date.y, m: S.date.m, spend: 0, ch: {}, targets: [], reach: 0, brandD: 0, eff: adEff(), noMoney: true } : null; return; }
  S.money -= spend;
  const P = PL(), b0 = P.brand, k = adEff(), mix = adMix(), ch = {};
  for (const c of AD_CHANNELS) ch[c.id] = (spend * mix[c.id]) / 100;
  // etkiler Ocak 2027 fiyatıyla çeyrek milyonluk birimlerle ölçülür; enflasyon reklamın gücünü artırmaz
  const u = TL(1), cu = (c) => ch[c] / u;
  // televizyon: ulusal marka ve her ilde biraz görünürlük (24 milyon TL'nin üstü yarı verimli)
  const tv = cu("tv") <= 6 ? cu("tv") : 6 + (cu("tv") - 6) * 0.5;
  gainBrand(0.0055 * tv * k * cadreMult("sozcu", 0.02));
  for (const id of PLATES) S.prov[id].gw.p += 0.004 * tv * k * (PROVS[id].metro ? 0.8 : 1.2);
  // sosyal medya: büyükşehir ve üniversite illeri (2 milyonun üstü doyar)
  const so = cu("sosyal") <= 2 ? cu("sosyal") : 2 * Math.sqrt(cu("sosyal") / 2);
  gainBrand(0.008 * so * k);
  const young = S.ad.film.theme === "genclik" ? 1.25 : 1;
  for (const id of PLATES) { const st = PROVS[id]; if (st.metro || st.tags.includes("U") || st.tags.includes("E")) S.prov[id].gw.p += 0.03 * so * k * young * cadreMult("genclik", 0.03); }
  // açık hava: pano paketleri, önce bütçeye sığan en öncelikli iller
  let left = cu("acik"); const targets = [], cand = adTargets(14);
  for (const id of cand) {
    if (targets.length >= 8 || left < 0.08) break;
    const c = boardCost(id); if (c > left) continue;
    S.prov[id].gw.p += 0.04 * k; left -= c; targets.push(id);
  }
  if (!targets.length && cand.length && left >= 0.05) { const id = cand[0], c = boardCost(id); S.prov[id].gw.p += 0.04 * (left / c) * k; targets.push(id); left = 0; }
  if (left > 0.05) { // artan pano bütçesi kırsal gazetelere kayar
    for (const id of PLATES) { const st = PROVS[id]; if (!st.metro && !st.tags.includes("U")) S.prov[id].gw.p += 0.006 * left * k; }
    ch.radyo += left * u; ch.acik -= left * u;
  }
  // yerel radyo ve gazete: kırsal iller
  for (const id of PLATES) { const st = PROVS[id]; if (!st.metro && !st.tags.includes("U")) S.prov[id].gw.p += 0.006 * cu("radyo") * k; }
  const reach = Math.min(70, cu("tv") * 5.5 + Math.min(30, cu("sosyal") * 4) + targets.reduce((t, id) => t + PROVS[id].pop / 1000, 0) * 0.6 + cu("radyo") * 3);
  S.adRep = { t: S.turn, y: S.date.y, m: S.date.m, spend, ch, targets, reach, brandD: P.brand - b0, eff: k, boost: adElectionBoost() };
  S.stats.adSpend = (S.stats.adSpend || 0) + spend;
}

/* ekibin önerileri */
function adSuggest() {
  const out = [], f = themeFit(S.ad.film.theme);
  if (!S.ad.pct) { out.push("Bütçe ayırırsan ekip her ay reklamları kendisi verir."); return out; }
  if (adFatigue() < 0.8) out.push(`Reklam filmi ${S.turn - S.ad.film.t0} aydır dönüyor; seyirci sıkıldı. Yeni film çekelim.`);
  const best = AD_THEMES.map((t) => ({ t, f: themeFit(t.id) })).sort((a, b) => b.f - a.f)[0];
  if (best.t.id !== S.ad.film.theme && best.f - f >= 0.08) out.push(`Gündem "${best.t.name}" temasına daha uygun.`);
  const ne = nextElectionIn();
  if (!S.ad.secim && ne <= 6) out.push(`Seçime ${ne} ay var; seçim modunu açalım.`);
  if (ne <= 6 && S.ad.strat !== "kilpayi") out.push("Seçim yaklaşırken kıl payı illere yüklenmek en verimlisi.");
  if (S.adRep && S.adRep.noMoney) out.push("Hazinede para kalmadığı için geçen ay reklam verilemedi.");
  else if (S.money < adBudget() * 3) out.push("Hazine azalıyor; bütçeyi düşürmeyi düşün.");
  return out;
}

/* ---------- Arayüz ---------- */
function adMixBar(ch, total) {
  if (!total) return "";
  return `<div class="ad-bar">${AD_CHANNELS.map((c) => (ch[c.id] > 0 ? `<i style="width:${(ch[c.id] / total) * 100}%;background:${c.color}" title="${c.name}"></i>` : "")).join("")}</div>
  <div class="ad-leg">${AD_CHANNELS.map((c) => (ch[c.id] > 0 ? `<span><i style="background:${c.color}"></i>${c.name} ${fmtMoney(ch[c.id])}</span>` : "")).join("")}</div>`;
}
function mediaCardHTML() {
  ensureMedia();
  const A = S.ad, R = S.adRep, head = S.cadres && S.cadres.medya, T = adTheme(A.film.theme), f = themeFit(T.id);
  const bud = adBudget(), fat = adFatigue();
  let h = `<div class="card ad-card"><h3>${icon("megaphone")} Tanıtım ekibi</h3>`;
  if (head) h += `<div class="ad-head"><span class="mava">${renderAvatar(head.look, { img: true, crop: "head", w: 44, h: 44, bg: PL().color })}</span><div class="mp-n"><b>${esc(head.name)}</b><small>Medya Koordinatörü · yetenek ${head.skill} · ekip verimi %${Math.round(adEff() * 100)}</small></div></div>`;
  h += `<h4>Aylık reklam bütçesi</h4><div class="chips ad-pct">${AD_PCTS.map((p) => `<button class="chip ${A.pct === p ? "on" : ""}" data-a="adPct" data-v="${p}">${p ? "%" + p : "Kapalı"}</button>`).join("")}</div>
  <p class="muted ad-note">${A.pct ? `Gelirin %${A.pct}'i: bu ay yaklaşık <b>${fmtMoney(bud)}</b>${adElectionBoost() ? " (seçim modu: iki katı)" : ""}. Eylem puanı harcanmaz; para ay sonunda çekilir.` : "Ekip şu an reklam vermiyor."}</p>
  <div class="ad-row"><span><b>Seçim modu</b><small>Seçime 4 ay kala bütçe iki katına çıkar</small></span><div class="seg sm"><button class="${A.secim ? "on" : ""}" data-a="adSecim" data-v="1">Açık</button><button class="${A.secim ? "" : "on"}" data-a="adSecim" data-v="0">Kapalı</button></div></div>
  <h4>Hedef</h4><div class="chips ad-strat">${AD_STRATS.map((s) => `<button class="chip ${A.strat === s.id ? "on" : ""}" data-a="adStrat" data-v="${s.id}">${s.name}</button>`).join("")}</div>
  <p class="muted ad-note">${adStrat(A.strat).desc}</p>
  <h4>Kampanya filmi</h4><div class="ad-film"><button class="film-poster" style="--pc:${PL().color}" data-a="adWatch" aria-label="Filmi izle"><span>${esc(T.name)}</span><small>“${esc(adSlogan(T))}”</small><i class="fp-play">${icon("play", 16)}</i></button><div><b>${T.name} temalı film</b><small>${S.turn - A.film.t0} aydır yayında · etkisi %${Math.round(fat * 100)} · gündeme uyum <b class="${fitCls(f)}">${fitLabel(f)}</b></small><button class="btn small ghost" data-a="adFilm">Yeni film çek</button></div></div>`;
  if (R) {
    h += `<h4>${MONTHS[R.m]} ayında</h4>`;
    if (R.spend > 0) h += `<div class="kv k3"><div><div class="k">Harcama</div><div class="v">${fmtMoney(R.spend)}</div></div><div><div class="k">Erişim</div><div class="v">${Math.round(R.reach)} Mn</div></div><div><div class="k">Marka</div><div class="v ${R.brandD >= 0 ? "up" : "down"}">${R.brandD >= 0 ? "+" : "−"}${nfTR1.format(Math.abs(R.brandD * 100))}</div></div></div>${adMixBar(R.ch, R.spend)}`;
    else h += `<p class="muted ad-note">Hazinede yeterli para olmadığı için reklam verilemedi.</p>`;
  }
  const sg = adSuggest();
  if (sg.length) h += `<div class="ad-sugg">${sg.slice(0, 2).map((x) => `<div>${icon("info", 16)}<span>${esc(x)}</span></div>`).join("")}</div>`;
  if (R && R.spend > 0) h += `<div class="row-btns"><button class="btn small ghost" data-a="adRep">${icon("news", 16)} Reklam raporu</button></div>`;
  return h + `</div>`;
}
const adSlogan = (T) => (T.id === "umut" && PL().slogan ? PL().slogan : T.slogan);

function openAdReport() {
  const R = S.adRep;
  if (!R || !R.spend) return;
  openModal(`<div class="modal-hero"><div class="mi">${icon("megaphone", 34)}</div><div><small>${fmtDate(R.y, R.m)} · ${adStrat(S.ad.strat).name}</small><h2>Reklam raporu</h2></div></div>
  <div class="modal-body">
  <div class="kv k3"><div><div class="k">Harcama</div><div class="v">${fmtMoney(R.spend)}</div></div><div><div class="k">Tahmini erişim</div><div class="v">${Math.round(R.reach)} milyon</div></div><div><div class="k">Ekip verimi</div><div class="v">%${Math.round(R.eff * 100)}</div></div></div>
  <h4>Kanallar</h4>${adMixBar(R.ch, R.spend)}
  <div class="ad-chans">${AD_CHANNELS.map((c) => `<div><i style="background:${c.color}"></i><b>${c.name}</b><small>${c.desc}</small><span>${fmtMoney(R.ch[c.id] || 0)}</span></div>`).join("")}</div>
  ${R.targets.length ? `<h4>Açık hava reklamı yapılan iller</h4><div class="chips">${R.targets.map((id) => `<button class="chip" data-sel="${id}">${esc(PROVS[id].name)}</button>`).join("")}</div>` : ""}
  <h4>Ekibin önerileri</h4>${adSuggest().length ? `<div class="ad-sugg">${adSuggest().map((x) => `<div>${icon("info", 16)}<span>${esc(x)}</span></div>`).join("")}</div>` : `<p class="muted">Her şey yolunda; kampanya planlandığı gibi gidiyor.</p>`}
  </div><div class="modal-foot"><button class="btn primary" data-close>Tamam</button></div>`, (root) => {
    root.querySelector("[data-close]").addEventListener("click", closeModal);
    root.querySelectorAll("[data-sel]").forEach((b) => b.addEventListener("click", () => { closeModal(); selectProvince(+b.dataset.sel, true); }));
  });
}
function openFilmModal() {
  openModal(`<div class="modal-hero"><div class="mi">${icon("tv", 34)}</div><div><small>Yeni reklam filmi · ${fmtMoney(filmCost())}</small><h2>Kampanya teması</h2></div></div>
  <div class="modal-body"><p class="muted">Yeni film seyircinin ilgisini tazeler. Gündeme uyan tema daha etkili olur.</p>
  <div class="choices">${AD_THEMES.map((t) => { const f = themeFit(t.id); return `<button class="choice film-pick" data-t="${t.id}"><span class="film-poster sm" style="--pc:${PL().color}"><span>${t.name}</span></span><span><b>${t.name} · “${esc(adSlogan(t))}”</b><small>${t.desc} Uyum: <b class="${fitCls(f)}">${fitLabel(f)}</b></small></span></button>`; }).join("")}</div></div>
  <div class="modal-foot"><button class="btn" data-close>Vazgeç</button></div>`, (root) => {
    root.querySelector("[data-close]").addEventListener("click", closeModal);
    root.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => {
      if (S.money < filmCost()) { toast("Hazinede yeterli para yok.", "bad"); SFX.bad(); return; }
      S.money -= filmCost(); S.ad.film = { theme: b.dataset.t, t0: S.turn };
      const T = adTheme(b.dataset.t);
      addNews(`${PL().short} yeni reklam filmini yayınladı: “${adSlogan(T)}”`, "parti");
      toast(`${T.name} temalı film çekildi.`, "ok"); renderAll(); saveGame();
      playAdFilm();
    }));
  });
}
function mediaClick(a, b) {
  if (a === "adPct") { S.ad.pct = +b.dataset.v; toast(S.ad.pct ? `Reklam bütçesi: gelirin %${S.ad.pct}'i.` : "Tanıtım ekibi reklamı durdurdu.", "ok"); SFX.click(); renderPanel(); saveGame(); return true; }
  if (a === "adSecim") { S.ad.secim = b.dataset.v === "1"; SFX.click(); renderPanel(); saveGame(); return true; }
  if (a === "adStrat") { S.ad.strat = b.dataset.v; toast(`Hedef: ${adStrat(S.ad.strat).name}.`, "ok"); SFX.click(); renderPanel(); saveGame(); return true; }
  if (a === "adFilm") { openFilmModal(); return true; }
  if (a === "adWatch") { playAdFilm(); return true; }
  if (a === "adRep") { openAdReport(); return true; }
  return false;
}

/* ---------- Reklam olayları ---------- */
const adOn = () => !!(S.ad && S.ad.pct && S.adRep && S.adRep.spend > 0);
EVENTS.push(
  {
    id: "viral_video", w: 0.5, cond: () => adOn() && (S.adRep.ch.sosyal || 0) > TL(0.3), make: () => (adOn() ? {} : null),
    view: () => ({ icon: "phone", title: "Reklam videon viral oldu", text: `${ek(PL().short, "in")} kampanya videosu bir gecede milyonlarca kez izlendi. Gençler videodaki sahneleri taklit ediyor, etiket gündemin ilk sırasında.`,
      choices: [{ t: "Devam videosunu çek", sub: `-${fmtTL(1.5)}, büyükşehirlerde destek ++` }, { t: "Teşekkür mesajı yayınla", sub: "Marka +" }, { t: "Lider yeni videoda oynasın", sub: "Hitabetine bağlı" }] }),
    apply: (d, i) => {
      if (i === 0) { if (!evPay(1.5)) return "Hazine yetmedi."; for (const id of PLATES) { const st = PROVS[id]; if (st.metro || st.tags.includes("U")) S.prov[id].gw.p += 0.07; } gainBrand(0.015); return "Devam videosu da tuttu."; }
      if (i === 1) { gainBrand(0.012); return "Mesajın binlerce kez paylaşıldı."; }
      const h = PL().leader.stats.hit; if (h >= 6 || chance(0.4)) { gainBrand(0.025); return "Liderin videoda çok samimi görünüyordu."; } gainBrand(-0.01); return "Video zorlama bulundu; alay konusu oldu.";
    },
  },
  {
    id: "yayin_cezasi", w: 0.35, cond: () => adOn() && (S.adRep.ch.tv || 0) > TL(0.5), make: () => (adOn() ? { c: Math.round((TL(1.5) + grossIncome() * 0.05) * 10) / 10 } : null),
    view: (d) => ({ icon: "tv", title: "Yayın Denetim Kurulu'ndan ceza", text: `Yayın Denetim Kurulu, ${ek(PL().short, "in")} televizyon reklamında "rakip partileri küçümseyen ifadeler" bulunduğunu söyleyerek yayını durdurdu ve ${fmtMoney(d.c)} ceza kesti.`,
      choices: [{ t: "Cezayı öde, filmi düzenle", sub: `-${fmtMoney(d.c)}` }, { t: "Mahkemeye itiraz et", sub: "Kazanırsan marka +" }, { t: "Sansür diye kamuoyuna duyur", sub: "Tabanda destek, ortada tepki" }] }),
    apply: (d, i) => {
      if (i === 0) { if (!evPay(d.c)) { S.ad.film.t0 = Math.min(S.ad.film.t0, S.turn - 10); return "Ceza ödenemedi; film yayından kalktı."; } return "Film düzenlenip yeniden yayına girdi."; }
      if (i === 1) { if (chance(0.5)) { gainBrand(0.012); return "Mahkeme cezayı kaldırdı."; } S.money = Math.max(0, S.money - d.c * 1.3); return "İtiraz reddedildi; masraflarla ceza büyüdü."; }
      gainBrand(0.006); for (const id of PLATES) if (S.prov[id].sh.p >= 0.2) S.prov[id].gw.p += 0.03; S.ad.film.t0 = Math.min(S.ad.film.t0, S.turn - 10); return "Tabanın sana sahip çıktı; film yayından kalktı, yenisi gerekiyor.";
    },
  },
  {
    id: "karsi_kampanya", w: 0.4, cond: () => adOn() && S.parties.some((x) => x.ai), make: () => { if (!adOn()) return null; const r = S.parties.filter((x) => x.ai).sort((a, b) => b.brand - a.brand)[0]; return { r: r.id }; },
    view: (d) => ({ icon: "billboard", title: `${ek(party(d.r).short, "dan")} karşı kampanya`, text: `${party(d.r).short}, ${ek(PL().short, "in")} sloganıyla dalga geçen bir reklam filmi yayınladı: "Yarın mı? Önce bugünü kurtarın." Film sosyal medyada hızla yayılıyor.`,
      choices: [{ t: "Sert bir karşılık filmi çek", sub: `-${fmtTL(2)}, sonuç belirsiz` }, { t: "Mizahla yanıt ver", sub: "Sosyal medyada risksiz ama küçük etki" }, { t: "Görmezden gel", sub: "Marka biraz düşer" }] }),
    apply: (d, i) => {
      const R = party(d.r);
      if (i === 0) { if (!evPay(2)) return "Hazine yetmedi."; if (chance(0.55)) { gainBrand(0.02); gainBrand(-0.02, R); return "Karşılık filmin daha çok konuşuldu."; } gainBrand(-0.01); return "Polemik büyüdü, iki parti de yıprandı."; }
      if (i === 1) { gainBrand(0.006); for (const id of PLATES) if (PROVS[id].metro) S.prov[id].gw.p += 0.03; return "Esprili yanıtın beğenildi."; }
      gainBrand(-0.012); return "Karşı kampanya bir süre gündemde kaldı.";
    },
  },
  {
    id: "slogan_tartisma", w: 0.3, cond: () => adOn() && S.turn - S.ad.film.t0 <= 3, make: () => (adOn() ? {} : null),
    view: () => { const T = adTheme(S.ad.film.theme); return { icon: "megaphone", title: "Slogan tartışması", text: `Yeni filmdeki “${adSlogan(T)}” sloganı yanlış anlaşıldı. Bazı yorumcular sloganın bir kesimi dışladığını söylüyor; tartışma televizyonlara taşındı.`,
      choices: [{ t: "Özür dile, sloganı değiştir", sub: `-${fmtTL(1)}, film yenilenir` }, { t: "Sloganın arkasında dur", sub: "Tabanda +, ortada -" }, { t: "Tartışmayı fırsata çevir", sub: "Sözcünün becerisine bağlı" }] }; },
    apply: (d, i) => {
      if (i === 0) { if (!evPay(1)) return "Hazine yetmedi."; S.ad.film.t0 = S.turn; gainBrand(0.004); return "Slogan yenilendi; tartışma kapandı."; }
      if (i === 1) { for (const id of PLATES) S.prov[id].gw.p += S.prov[id].sh.p >= 0.2 ? 0.03 : -0.015; return "Seçmenin bölündü."; }
      const s = S.cadres && S.cadres.sozcu ? S.cadres.sozcu.skill : 5; if (chance(0.25 + s * 0.06)) { gainBrand(0.02); return "Sözcün tartışmayı lehine çevirdi; slogan herkesin dilinde."; } gainBrand(-0.012); return "Açıklamalar tartışmayı büyüttü.";
    },
  },
  {
    id: "ajans_zam", w: 0.3, cond: () => adOn() && S.ad.pct >= 20 && S.turn - (S.ad.since || 0) >= 8, make: () => (adOn() ? {} : null),
    view: () => ({ icon: "coin", title: "Reklam ajansı zam istiyor", text: "Kampanyayı yürüten reklam ajansı maliyetlerin arttığını söyleyerek sözleşmeye zam istedi. Ajans değişirse ekip birkaç ay yeni düzene alışmak zorunda kalacak.",
      choices: [{ t: "Zammı kabul et", sub: `-${fmtTL(3)}, ekip aynen sürer` }, { t: "Ajansı değiştir", sub: "Film yenilenir ama verim geçici düşer" }, { t: "Pazarlığı koordinatöre bırak", sub: "Medya koordinatörünün becerisine bağlı" }] }),
    apply: (d, i) => {
      S.ad.since = S.turn;
      if (i === 0) { if (!evPay(3)) return "Hazine yetmedi; ajans işi yavaşlattı."; return "Ajansla anlaşıldı."; }
      if (i === 1) { S.ad.film.t0 = S.turn - 7; return "Yeni ajans işe başladı; ilk aylar alışma dönemi."; }
      const s = S.cadres && S.cadres.medya ? S.cadres.medya.skill : 5; if (chance(0.2 + s * 0.07)) return "Koordinatörün zammı yarıya indirdi; ajans ikna oldu."; S.money = Math.max(0, S.money - TL(4)); return "Pazarlık kötü gitti; ajans daha yüksek fatura kesti.";
    },
  },
);

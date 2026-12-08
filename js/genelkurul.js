/* SANDIK — Genel Kurul oylaması, Resmî Gazete, halkın sesi ve yasanın haritadaki etki dalgası */

/* ---------- Genel Kurul ---------- */
const GAVEL_SVG = `<svg class="gk-gavel" viewBox="0 0 120 90" aria-hidden="true"><rect x="22" y="72" width="76" height="12" rx="3" fill="#5a3b24"/><rect x="30" y="66" width="60" height="8" rx="2" fill="#7a5233"/>
  <g class="gv-arm"><rect x="56" y="10" width="6" height="52" rx="3" fill="#8a5d39" transform="rotate(-38 59 62)"/><g transform="rotate(-38 59 62)"><rect x="40" y="2" width="38" height="16" rx="5" fill="#6b4529"/><rect x="40" y="6" width="38" height="3" fill="#c9a26a"/><rect x="40" y="12" width="38" height="3" fill="#c9a26a"/></g></g></svg>`;
const pad3 = (n) => String(Math.max(0, n)).padStart(3, "0");

function genelKurul(law, draft, bonus) {
  const t = proposeLaw(law.id, draft, bonus), P = PL(), anim = sceneAnimOn();
  const entry = t.pass ? S.laws[S.laws.length - 1] : null;
  const html = `<div class="gk" style="--ic:${ISSUE_COL[law.issue]}">
    <div class="gk-top"><small>TBMM Genel Kurulu · ${fmtDate(S.date.y, S.date.m)} · ${esc(P.short)} teklifi</small><h2>${esc(law.name)}</h2></div>
    <div class="gk-board"><div class="gk-c ev"><small>KABUL</small><b id="gkE">000</b></div><div class="gk-c ce"><small>ÇEKİMSER</small><b id="gkC">000</b></div><div class="gk-c ha"><small>RET</small><b id="gkH">000</b></div></div>
    <div class="gk-hall">${hemiVoteSVG(null, { cls: "gk-hemi" })}${GAVEL_SVG}<div class="gk-stamp ${t.pass ? "ok" : "no"}"><b>${t.pass ? "KABUL EDİLMİŞTİR" : "REDDEDİLMİŞTİR"}</b><small>${t.evet} kabul · ${t.hayir} ret · ${t.cekimser} çekimser</small></div><div class="gk-ban"></div></div>
    <div class="gk-now" id="gkNow">Elektronik oylama başladı…</div>
    <div class="gk-vox hidden" id="gkVox"></div>
  </div>
  <div class="modal-foot"><button class="btn primary" data-next disabled>${t.pass ? `${icon("news", 18)} Resmî Gazete'yi gör` : "Tamam"}</button></div>`;
  openModal(html, (root) => {
    root.classList.add("wide", "gk-modal");
    const nx = root.querySelector("[data-next]");
    nx.addEventListener("click", () => {
      SFX.click();
      if (t.pass) openGazette(entry, { fresh: true, t });
      else { closeModal(); afterLaw(law, false); }
    });
    runVote(root, t, anim, () => {
      nx.disabled = false; nx.focus({ preventScroll: true });
      if (!t.pass) { const v = root.querySelector("#gkVox"); v.innerHTML = voxHTML(law, false); v.classList.remove("hidden"); }
    });
  }, false);
}
function runVote(root, t, anim, done) {
  const svg = root.querySelector(".gk-hemi"), blocks = hemiBlocks().slice().sort((a, b) => seatsOf(b.pid) - seatsOf(a.pid));
  const cnt = { evet: 0, hayir: 0, cekimser: 0 }, el = { evet: root.querySelector("#gkE"), hayir: root.querySelector("#gkH"), cekimser: root.querySelector("#gkC") };
  const now = root.querySelector("#gkNow"), dots = svg.querySelectorAll(".hv-dots circle");
  const paint = (B) => {
    const r = t.by[B.pid]; if (!r) return;
    for (let i = B.a; i <= B.b; i++) dots[i].setAttribute("fill", i - B.a < r.n ? VOTE_COL[r.v] : "rgba(255,255,255,.1)");
    const from = cnt[r.v]; cnt[r.v] += r.n;
    if (anim) countUp(el[r.v], from, cnt[r.v], (v) => pad3(Math.round(v)), 520); else el[r.v].textContent = pad3(cnt[r.v]);
    const X = party(B.pid);
    now.innerHTML = `<i style="background:${X.color}"></i><b>${esc(X.short)}</b> sıraları: ${r.n} milletvekili <em style="color:${VOTE_COL[r.v]}">${VOTE_TXT[r.v].toLocaleUpperCase("tr")}</em>`;
  };
  const finish = () => {
    const g = root.querySelector(".gk-gavel"), stp = root.querySelector(".gk-stamp");
    now.innerHTML = t.pass ? "Oylama sonuçlandı." : "Oylama sonuçlandı.";
    g.classList.add("hit");
    setTimeout(() => {
      SFX.tone(120, 0.1, "square", 0.09); setTimeout(() => SFX.tone(110, 0.12, "square", 0.08), 180); buzz([40, 70, 40]);
      stp.classList.add("in"); svg.querySelector(".hv-n").textContent = t.evet; svg.querySelector(".hv-l").textContent = "evet";
      if (t.pass) { celebrate(); confetti([PL().color, "#ffffff", ISSUE_COL[lawById(S.laws[S.laws.length - 1].id).issue]]); }
      else { SFX.bad(); root.querySelector(".gk-ban").innerHTML = ["Hakkımızı istiyoruz!", "Bu iş bitmedi!", "Sesimizi duyun!"].map((x, i) => `<span style="--i:${i}">${x}</span>`).join(""); }
      done();
    }, anim ? 420 : 0);
  };
  if (!anim) { blocks.forEach(paint); finish(); return; }
  blocks.forEach((B, i) => setTimeout(() => { paint(B); SFX.tick(); }, 500 + i * 760));
  setTimeout(finish, 500 + blocks.length * 760 + 500);
}
/* teklif sonrası: başarımlar, panel, haritada etki dalgası */
function afterLaw(law, pass) {
  checkAchievements().forEach((x) => toast(`Başarım: ${x.name}`, "ok"));
  renderAll(); saveGame();
  if (pass) lawWave(law);
}

/* ---------- Resmî Gazete ---------- */
const WEEKDAYS = ["PAZAR", "PAZARTESİ", "SALI", "ÇARŞAMBA", "PERŞEMBE", "CUMA", "CUMARTESİ"];
const FIN_TXT = { butce: "genel bütçeden karşılanır", vergi: "yüksek gelirlilere getirilen ek vergiyle karşılanır", borc: "iç borçlanma yoluyla karşılanır" };
function lawNo(x) { return 7480 + S.laws.indexOf(x) + 1; }
function lawDay(x) { return ((lawNo(x) * 7) % 26) + 1; }
function gazetteHTML(x) {
  const L = lawById(x.id), d = draftOf(x.k !== undefined ? x : x.soft), day = lawDay(x), wd = WEEKDAYS[new Date(x.y, x.m, day).getDay()];
  const pres = S.president ? party(S.president).leader.name : "";
  const kt = (KAPSAM_TXT[L.id] || [])[d.k];
  return `<div class="rg-paper">
    <div class="rg-mast"><span>${day} ${MONTHS[x.m]} ${x.y}<br>${wd}</span><div><small>T.C.</small><b>Resmî Gazete</b></div><span>Sayı: ${33100 + lawNo(x) * 3}</span></div>
    <div class="rg-sec">YASAMA BÖLÜMÜ</div><div class="rg-kind">KANUN</div>
    <h3 class="rg-title">${esc(L.name.toLocaleUpperCase("tr"))} KANUNU</h3>
    <div class="rg-meta">Kanun No. ${lawNo(x)}&nbsp;&nbsp;&nbsp;Kabul Tarihi: ${String(Math.max(1, day - 4)).padStart(2, "0")}.${String(x.m + 1).padStart(2, "0")}.${x.y}</div>
    <p><b>MADDE 1 –</b> ${esc(L.desc)}${kt ? ` Kapsam: ${esc(kt.toLocaleLowerCase("tr"))}.` : ""}</p>
    <p><b>MADDE 2 –</b> Bu Kanunun gerektirdiği giderler ${FIN_TXT[d.f]}.</p>
    <p><b>MADDE 3 –</b> Bu Kanun yayımı tarihinde yürürlüğe girer.</p>
    <p><b>MADDE 4 –</b> Bu Kanun hükümlerini Cumhurbaşkanı yürütür.</p>
    <div class="rg-sign">${esc(pres)}<small>CUMHURBAŞKANI</small></div>
    <div class="rg-by" style="--pc:${party(x.by).color}"><i></i>Teklif: ${esc(party(x.by).short)}${x.ev ? ` · ${x.ev} kabul, ${x.ha} ret` : ""}</div>
  </div>`;
}
function openGazette(x, opts = {}) {
  const L = lawById(x.id);
  document.querySelectorAll(".confetti").forEach((c) => c.classList.add("fade"));
  openModal(`<div class="rg-wrap ${opts.fresh && sceneAnimOn() ? "fresh" : ""}">${gazetteHTML(x)}</div>
    ${opts.fresh ? `<div class="modal-body rg-after"><h4>${icon("users", 18)} Halkın sesi</h4>${voxHTML(L, true)}</div>` : ""}
    <div class="modal-foot"><button class="btn primary" data-close>${opts.fresh ? "Yasa yürürlükte" : "Kapat"}</button></div>`, (root) => {
    root.classList.add("rg-modal");
    root.querySelector("[data-close]").addEventListener("click", () => { closeModal(); if (opts.fresh) afterLaw(L, true); });
  }, !opts.fresh);
}
function libraryHTML() {
  if (!S.laws.length) return "";
  return `<div class="card"><h3>${icon("check")} Yürürlükteki yasalar</h3><div class="rg-lib">${S.laws.map((x, i) => ({ x, i })).reverse().map(({ x, i }) => { const L = lawById(x.id); if (!L) return ""; const d = draftOf(x.k !== undefined ? x : x.soft);
    return `<button class="rg-thumb" data-a="gazete" data-i="${i}" style="--pc:${party(x.by).color};--ic:${ISSUE_COL[L.issue]}"><span class="rg-tm">RESMÎ GAZETE</span><b>${esc(L.name)}</b><small>${fmtDate(x.y, x.m)} · ${esc(party(x.by).short)} · ${KAPSAM[d.k].name.toLocaleLowerCase("tr")} kapsam</small><span class="rg-ti">${icon(ISSUE_IC[L.issue], 14)}</span></button>`; }).join("")}</div></div>`;
}

/* ---------- Halkın sesi ---------- */
const VOX_Q = {
  asgari_vergi: [["Maaşım az da olsa elime tam geçecek.", "Ay sonunu getirmek biraz kolaylaşır."], ["Vergi geliri düşerse açığı kim kapatacak?", "Bunun faturası enflasyon olarak döner."]],
  kira_tavan: [["Ev sahibim her yıl iki katı istiyordu, nefes aldık.", "Kiracılar için nihayet bir güvence."], ["Ev sahibi olarak zarar ediyorum, evi satacağım.", "Kiralık ev bulmak daha da zorlaşacak."]],
  sosyal_konut: [["Çocuklarım kendi evimizde büyüyecek.", "Yıllardır kira ödüyorum, sonunda umut var."], ["Şehrin dört bir yanı şantiye olacak.", "Bu kadar harcamaya bütçe nasıl dayanacak?"]],
  kurumlar_vergi: [["Atölyeye yeni tezgâh almayı düşünüyoruz.", "İşe alım için elimiz rahatladı."], ["Şirketlere indirim, bize zam.", "Büyük patronlar sevinsin bakalım."]],
  ozellestirme: [["Zarar eden kurumlar yükten kurtulsun.", "Satış geliri yatırıma dönerse iyi olur."], ["Kamunun malı yok pahasına gitti.", "İşimizi kaybetmekten korkuyoruz."]],
  ciftci: [["Mazot desteğiyle tarlayı yeniden ekeceğim.", "Gübre fiyatı belimizi bükmüştü, rahatladık."], ["Şehirdeki dar gelirliyi kimse düşünmüyor.", "Destek gerçek üreticiye gitmezse ne anlamı var?"]],
  iklim: [["Torunlarıma temiz bir dünya bırakmak istiyorum.", "Yenilenebilir enerjide iş fırsatı çok."], ["Fabrikaya yeni maliyet geldi, işçi çıkarılır.", "Önce ekmek, sonra iklim."]],
  yargi: [["Adalete güvenim biraz geri geldi.", "Davam yıllardır sürüyordu, umutlandım."], ["Suçlular elini kolunu sallayarak gezecek.", "Kâğıt üstünde güzel, uygulamaya bakacağız."]],
  yerel_yetki: [["Belediyemiz artık her işi Ankara'ya sormayacak.", "Sorunu en iyi yerel yönetim bilir."], ["Her belediye başına buyruk olacak.", "Ülke bütünlüğü zayıflar."]],
  guvenlik: [["Akşam sokağa çıkmaktan korkmayacağım.", "Mahallemizde asayiş düzelir."], ["Bu yetkiler kötüye kullanılır.", "Güvenlik derken özgürlüğümüzü kaybetmeyelim."]],
  aile: [["İkinci çocuğu düşünebiliriz artık.", "Doğum izni uzadı, bebeğimle daha çok kalacağım."], ["Bekârlar ve çocuksuzlar ne olacak?", "Bütçe zaten zorda, bu yük ağır."]],
  okul_yemek: [["Çocuğum aç karnına ders dinlemeyecek.", "Beslenme çantası derdi bitti."], ["Yemeğin kalitesini kim denetleyecek?", "Bu parayla öğretmen maaşı artardı."]],
  saglik_prim: [["Prim borcum yüzünden hastaneye gidemiyordum.", "İlacımı artık rahatça alırım."], ["Hastaneler zaten dolu, daha da kalabalıklaşır.", "Bedava diye bir şey yok, bunu biz ödeyeceğiz."]],
  girisim: [["Uygulamamızı büyütmek için fon arıyorduk!", "Gençler yurt dışına gitmek zorunda kalmasın."], ["Esnafa destek yok, yeni şirketlere var.", "Bu fonlar tanıdığa dağıtılır."]],
  intibak: [["Kırk yıl çalıştım, hakkım nihayet verildi.", "Komşumla aynı maaşı alacağım artık."], ["Emekliye iyi ama gençlere ne var?", "Enflasyon bu artışı da yer."]],
  toplu_tasima: [["Okula giderken cebimde para kalacak.", "Hafta sonu şehri gezmek bedava!"], ["Otobüsler zaten tıklım tıklım.", "Belediyeler bu yükü nasıl kaldıracak?"]],
};
const VOX_SAD = ["Yine reddedildi; biz beklemeye devam.", "Umutlanmıştık, olmadı.", "Meclis yine bizi duymadı."];
const VOX_GLAD = ["İyi ki geçmedi, bu yük taşınmazdı.", "Bu sefer akıl galip geldi."];
function voxPeople(law, pass) {
  const r = mulberry(_h(law.id + S.turn + (pass ? "+" : "-")));
  const pick = (a) => a[Math.floor(r() * a.length)];
  const fans = PLATES.filter((id) => PROVS[id].issues.includes(law.issue));
  const foes = PLATES.slice().sort((a, b) => { const d = (id) => PROVS[id].lean.reduce((t, v, i) => t + (v - law.ideo[i]) ** 2, 0); return d(b) - d(a); }).slice(0, 14);
  const [pos, neg] = VOX_Q[law.id] || [["Hayırlı olsun."], ["Göreceğiz."]];
  const mk = (pool, quote, mood) => {
    const g = r() < 0.5 ? "e" : "k", look = randomLook(g, r), id = pick(pool.length ? pool : PLATES);
    return { look, mood, quote, name: `${pick(g === "e" ? NAMES_M : NAMES_F)} ${pick(SURNAMES).charAt(0)}.`, age: 19 + Math.floor(r() * 56), prov: PROVS[id].name };
  };
  if (pass) return [mk(fans, pos[0], "mutlu"), mk(foes, neg[Math.floor(r() * neg.length)], "kizgin"), mk(fans, pos[1], "mutlu")];
  const sad = VOX_SAD.slice().sort(() => r() - 0.5);
  return [mk(fans, sad[0], "uzgun"), mk(foes, pick(VOX_GLAD), "mutlu"), mk(fans, sad[1], "uzgun")];
}
function voxHTML(law, pass) {
  const tints = ["#2f5d7c", "#6b4a7a", "#3d6b4f", "#7a5a3a", "#5a5f7a"];
  return `<div class="vox">${voxPeople(law, pass).map((v, i) => `<div class="vx" style="--d:${i * 0.18}s"><span class="vx-ava">${renderAvatar(v.look, { crop: "head", w: 52, h: 52, bg: tints[i % tints.length], mood: v.mood })}</span><div class="vx-b"><p>${esc(v.quote)}</p><small>${esc(v.name)}, ${v.age} · ${esc(v.prov)}</small></div></div>`).join("")}</div>`;
}

/* ---------- Etki dalgası: Ankara'dan yasanın dokunduğu illere ---------- */
function lawWave(law) {
  if (!UI.map) return;
  const A = PROVS[6], col = ISSUE_COL[law.issue] || PL().color;
  const ids = PLATES.filter((id) => PROVS[id].issues.includes(law.issue)).map((id) => ({ id, d: Math.hypot(PROVS[id].x - A.x, PROVS[id].y - A.y) })).sort((a, b) => a.d - b.d);
  UI.map.pulse(6, PL().color);
  if (sceneAnimOn()) ids.forEach((x) => setTimeout(() => UI.map.pulse(x.id, col), 300 + x.d * 3.2));
  toast(`${law.name}: ${ids.length} ilde doğrudan hissedilecek.`, "ok");
}

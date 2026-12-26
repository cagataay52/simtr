/* SANDIK — ilk aylar için öğretici (S.tut = { s: adım }) */

const TUT_STEPS = [
  { t: "Bir il seç", x: () => PL().real ? "Haritada bir ile dokun. Partinin güçlü olduğu illeri korumak kadar kıl payı kaybettiğin illere gitmek de önemli; il arama kutusunu da kullanabilirsin." : `Haritada bir ile dokun. Genel merkezin ${PROVS[PL().hq].name} iyi bir başlangıç; il arama kutusunu da kullanabilirsin.`, hl: () => "#wmap", on: "select" },
  { t: "Miting yap", x: () => "Miting o ilde ve komşu illerde desteğini hızla artırır. Her eylem 1 eylem puanı harcar; ayda " + S.apMax + " puanın var.", hl: () => (UI.sel ? (UI.dtab === "kampanya" ? '[data-a="rally"]' : '[data-k="kampanya"]') : "#wmap"), on: "rally" },
  { t: "Teşkilatını büyüt", x: () => PL().real ? "Partinin 81 ilde teşkilatı var; zayıf olduğu illerde büyütmek oyları kalıcı biçimde artırır. Bir il seç ve teşkilatı büyüt." : "Teşkilat oyları kalıcı biçimde artırır. Genel seçime girmek için 41 ilde teşkilat gerekir. Bir il seç ve teşkilat aç ya da büyüt.", hl: () => (UI.sel ? (UI.dtab === "kampanya" ? '[data-a="office"]' : '[data-k="kampanya"]') : "#wmap"), on: "office" },
  { t: "Haritayı oku", x: () => "Harita modları farklı bilgiler gösterir. Desteğim modunda partinin nerede güçlü olduğunu görürsün.", hl: () => '[data-mode="destek"]', on: "mode:destek" },
  { t: "Ülke geneli", x: () => "Ülke sekmesinde TV münazarası, reklam filmi ve bağış gecesi gibi ulusal eylemler var.", hl: () => '[data-tab="ulke"]', on: "tab:ulke" },
  { t: "Zamanı başlat", x: () => "Oyun durmuş başlar. Oynat düğmesiyle takvim gün gün ilerler; 1×, 2×, 3× ve 5× hızı seçer. Ay bitince rakipler kampanya yapar, ekonomi değişir, gündem olayları çıkar. Boşluk tuşu zamanı durdurur.", hl: () => tutClock(), on: "play" },
  { t: "Yatırım yap", x: () => "Parti projeleri kalıcı itibar kazandırır. Bir il seç, Yatırım sekmesine geç ve bir parti projesi başlat. Halkın önceliklerine uyan projeler daha etkilidir.", hl: () => (UI.sel && UI.tab === "il" ? UI.dtab !== "yatirim" ? '[data-k="yatirim"]' : '.tier-parti:not(.off)' : UI.tab === "il" ? "#wmap" : '[data-tab="il"]'), on: "proj" },
  { t: "Anketleri izle", x: () => "Anket sekmesinde ulusal oy oranlarını, seçmen gruplarını ve rakiplerin hamlelerini izlersin. Tutumlarını da buradan belirlersin.", hl: () => '[data-tab="anket"]', on: "tab:anket" },
  { t: "Bir ay daha", x: () => "Gelirin her ay üye aidatı ve bağışlardan, her ocak da Hazine yardımından gelir. Parti sekmesinde hesabın ayrıntısı var. Zaman akarken ayın bitmesini bekle.", hl: () => tutClock(), on: "end" },
  { t: "Artık hazırsın", x: () => "İl sekmesindeki seçim takviminden adaylık şartlarını izle. Genel seçim Mayıs 2028'de; Meclis erken seçim kararı alırsa öne çekilir. Bol şans, Genel Başkan!", done: true },
];

/* Ordu öğreticisi: başkomutanlık geldikten sonra Ordu paneli ilk açılınca üç adım (S.dvTut = { s: adım }) */
const DV_TUT = [
  { t: "Birliğini seç", x: () => "Haritada parlayan rozet senin birliğin; üstündeki sayı bin asker. Rozete dokun: birlik seçilir, Ordu panelinde ayrıntısı açılır.", on: "dvsel" },
  { t: "Hedefe yürüt", x: () => "Birlik seçiliyken bir bölgeye dokun: birlik en kısa yoldan yürür, yolu haritada sarı çizgiyle görünür. Yabancı topraklara girmek için önce savaş ilanı ve Meclis tezkeresi gerekir.", on: "dvmove" },
  { t: "Savaş, Filolar, Sanayi", x: () => "Savaş bölümünde komşular, savaş ilanı ve barış masası var; Filolar'da deniz ve hava kuvvetleri, Sanayi'de Ar-Ge. Ordunun parası devlet bütçesinin savunma payından gelir.", hl: () => "#panel .dv-sub", done: true },
];
/* sıradaki öğretici: önce oyunun kendi öğreticisi, sonra Ordu öğreticisi */
function tutCur() {
  if (!S) return null;
  if (S.tut && S.tut.s < TUT_STEPS.length) return { L: TUT_STEPS, T: S.tut, k: "tut" };
  if (S.dvTut && S.dvTut.s < DV_TUT.length) return { L: DV_TUT, T: S.dvTut, k: "dvTut" };
  return null;
}

const tutClock = () => "#tclock";
function tutActive() { return S && S.tut && S.tut.s < TUT_STEPS.length; }

function tutEvent(key) {
  const c = tutCur(); if (!c) return;
  // Ordu öğreticisinde sonraki bir adımı önce yapmak aradaki adımları da geçer (yürütmek seçmeyi de içerir)
  const j = c.k === "dvTut" ? c.L.findIndex((s, i) => i >= c.T.s && s.on === key) : c.L[c.T.s].on === key ? c.T.s : -1;
  if (j >= 0) { c.T.s = j + 1; c.T.scrolled = false; renderTut(); if (c.k === "dvTut" && typeof dvDrawUnits === "function") dvDrawUnits(); }
}

function tutSkip() { const c = tutCur(); if (c) S[c.k] = null; renderTut(); saveGame(); if (typeof dvDrawUnits === "function" && UI.wmap && typeof dvLive === "function" && dvLive()) dvDrawUnits(); }

function renderTut() {
  const box = document.getElementById("tut");
  document.querySelectorAll(".tut-hl").forEach((el) => el.classList.remove("tut-hl"));
  if (!box) return;
  const c = tutCur();
  /* düzen bu sınıfa bakar: #scr-game üstünde :has() kullanmak haritadaki her değişiklikte bütün stili yeniden hesaplatır */
  document.getElementById("scr-game").classList.toggle("tut-on", !!c);
  if (!c) { box.classList.add("hidden"); box.innerHTML = ""; return; }
  const L = c.L, T = c.T, i = T.s, st = L[i];
  box.classList.remove("hidden");
  // dikey telefonda dosya tam boyken öğretici kutusu arkada kalır: yeni adımda dosya yarıya iner
  if (T.sh !== i) { T.sh = i; if (typeof sheetMode === "function" && sheetMode() && UI.sheet === "full") setSheet("half"); }
  box.innerHTML = `<div class="tut-top"><span class="tut-n">${c.k === "dvTut" ? "Ordu · " : ""}${i + 1}/${L.length}</span><button class="tut-skip" data-tut="skip">Öğreticiyi kapat</button></div>
    <b>${st.t}</b><p>${st.x()}</p>
    <div class="tut-bar"><i style="width:${((i / (L.length - 1)) * 100).toFixed(0)}%"></i></div>
    ${st.done ? `<button class="btn primary" data-tut="done">${c.k === "dvTut" ? "Anladım" : "Oyuna başla"}</button>` : ""}`;
  if (st.hl) {
    const sel = st.hl();
    let el = sel && document.querySelector(sel);
    // telefonda: kapalı harita modu menüsü ya da kapalı alt sayfa
    if (el && el.closest("#mapmodes") && !document.getElementById("mapmodes").classList.contains("open") && getComputedStyle(el.parentNode).display === "none") el = document.querySelector("#mapmodes .mm-cur");
    if (el && el.closest("#panel") && typeof openSheet === "function") openSheet();
    // dikey telefonda harita kipi düğmesi dosya açıkken gizlidir: bu adımda dosya iner
    if (el && el.closest("#mapmodes") && typeof sheetMode === "function" && sheetMode() && UI.sheet !== "min" && T.bk !== i) setSheet("min");
    // yatay telefonda yeni adım haritayı gösteriyorsa açık kitap kapanır
    if (el && el.closest(".stage") && typeof bookMode === "function" && bookMode() && UI.book && T.bk !== i) setBook(false);
    T.bk = i;
    if (el) {
      el.classList.add("tut-hl");
      if (!T.scrolled && el.closest("#panel")) { T.scrolled = true; setTimeout(() => el.isConnected && el.scrollIntoView({ block: "center", behavior: "smooth" }), 80); }
    }
  }
}

function bindTut() {
  const box = document.getElementById("tut");
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tut]"); if (!b) return;
    if (b.dataset.tut === "skip") { tutSkip(); toast("Öğretici kapatıldı. Menüden Nasıl oynanır? ekranına ulaşabilirsin.", "ok"); }
    if (b.dataset.tut === "done") { const c = tutCur(); if (c) S[c.k] = null; renderTut(); saveGame(); SFX.good(); }
  });
}

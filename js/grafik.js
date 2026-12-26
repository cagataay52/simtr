/* SANDIK — grafik kalitesi.
   Dört seviye ve Otomatik. Otomatik, cihazın işlemci ve bellek bilgisine göre başlar; haritayı kaydırırken
   kareler belirgin biçimde gecikirse bir seviye düşer. Seviye, pahalı efektleri açar ya da kapatır:
   cam bulanıklığı, eskitme katmanı, trenler, gece-gündüz döngüsü, hava parçacıkları, kabartma, panel çizimlerindeki
   hareket, gölgeler ve arayüz geçişleri. Tarayıcıda saklanır, kayıtlı oyundan bağımsızdır. */

const GFX_LEVELS = [["oto", "Otomatik"], ["cokdusuk", "Çok düşük"], ["dusuk", "Düşük"], ["orta", "Orta"], ["yuksek", "Yüksek"]];
const GFX_ORDER = ["cokdusuk", "dusuk", "orta", "yuksek"];
/* her efektin açık olduğu en düşük seviye */
const GFX_MIN = {
  blur: "yuksek", // panellerin arkasındaki cam bulanıklığı
  aged: "orta", // ekranın üstündeki kâğıt dokusu ve haritalardaki lekeler
  trains: "orta", // hızlı tren hatlarında giden vagonlar
  cycle: "orta", // gece-gündüz döngüsü ve şehir ışıkları
  weather: "orta", // kar, yağmur ve bulut parçacıkları
  rings: "orta", // dünya haritasında kıyı dalgaları
  relief: "dusuk", // il haritasında gölgeli kabartma
  scene: "dusuk", // il sahnesi, kanun kartları gibi çizimlerdeki sürekli hareket
  anim: "dusuk", // açılış, kayma ve sayma animasyonları
  crowd: "orta", // haritadaki miting kalabalığı (bayraklar, konfeti) ve rakiplerin ay sonu mitingleri
  march: "orta", // Ordu: yürüyen birlikler günden güne kayar (orta ayarda saniyede ~8 kare)
  march2: "yuksek", // Ordu: kayma daha akıcı (saniyede ~25 kare)
};
const GFX_INFO = {
  cokdusuk: "Bütün süsler ve geçişler kapalı. Eski ve yavaş telefonlar için.",
  dusuk: "Bulanıklık, doku, trenler, gece ve hava efektleri kapalı; miting kalabalıkları sade, geçişler kısa.",
  orta: "Çoğu efekt açık, yalnız cam bulanıklığı kapalı. Çoğu telefon için.",
  yuksek: "Bütün efektler açık. Bilgisayar ve güçlü telefonlar için.",
};

const gfxPref = () => { const v = prefGet("gfx", "oto"); return GFX_LEVELS.some((l) => l[0] === v) ? v : "oto"; };
/* cihaz bilgisinden ilk tahmin */
function gfxDetect() {
  const n = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
  const touch = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);
  if (mem <= 2 || n <= 2) return "cokdusuk";
  if (mem <= 3 || n <= 4) return touch ? "dusuk" : "orta";
  if (touch) return mem >= 6 && n >= 8 ? "yuksek" : "orta";
  return "yuksek";
}
function gfxLevel() {
  const p = gfxPref();
  if (p !== "oto") return p;
  const a = prefGet("gfx_auto", "");
  return GFX_ORDER.includes(a) ? a : gfxDetect();
}
const gfxName = (lv = gfxPref()) => (GFX_LEVELS.find((l) => l[0] === lv) || GFX_LEVELS[0])[1];
const gfxIdx = (lv) => GFX_ORDER.indexOf(lv);
const gfxOn = (f) => gfxIdx(gfxLevel()) >= gfxIdx(GFX_MIN[f] || "cokdusuk");

function applyGfx() {
  const r = document.documentElement, lv = gfxLevel();
  r.dataset.gfx = lv;
  for (const f in GFX_MIN) r.classList.toggle("g-no" + f, !gfxOn(f));
}
/* seviye değişince efektler yeniden kurulur */
function setGfx(lv) {
  prefSet("gfx", lv);
  if (lv !== "oto") prefSet("gfx_auto", "");
  applyGfx();
  gfxRefresh();
}
function gfxRefresh() {
  if (typeof applyAged === "function") applyAged();
  if (typeof applyAmbient === "function") { try { if (typeof FX !== "undefined") FX.key = ""; applyAmbient(true); } catch (e) {} }
  if (typeof UI !== "undefined" && UI.map && typeof S !== "undefined" && S) {
    try { UI.map.pauseAnim(typeof IDLE !== "undefined" && IDLE.on); } catch (e) {}
    try { if (typeof renderMap === "function") renderMap(); } catch (e) {}
  }
  if (typeof UI !== "undefined" && UI.wmap && UI.wmap.redraw) { try { UI.wmap.redraw(); } catch (e) {} }
}
applyGfx();

/* Otomatikte kare hızı bekçisi: harita ya da panel sürüklenirken kareler ölçülür.
   Karelerin dörtte biri 28 ms'yi (yaklaşık 35 FPS) aşıyorsa bir seviye düşülür; en fazla "Düşük"e kadar. */
const GFX_WD = { on: false, fr: [], raf: 0, last: 0, done: false };
function gfxWatchFrame(t) {
  if (!GFX_WD.on) { GFX_WD.raf = 0; return; }
  if (GFX_WD.last) GFX_WD.fr.push(t - GFX_WD.last);
  GFX_WD.last = t;
  GFX_WD.raf = requestAnimationFrame(gfxWatchFrame);
}
function gfxWatchStart() {
  if (GFX_WD.done || gfxPref() !== "oto" || document.hidden) return;
  GFX_WD.on = true; GFX_WD.last = 0;
  if (!GFX_WD.raf) GFX_WD.raf = requestAnimationFrame(gfxWatchFrame);
}
function gfxWatchStop() {
  if (!GFX_WD.on) return;
  GFX_WD.on = false;
  if (GFX_WD.fr.length < 90) return;
  const fr = GFX_WD.fr.splice(0).sort((a, b) => a - b), p75 = fr[Math.floor(fr.length * 0.75)];
  const cur = gfxLevel(), i = gfxIdx(cur);
  if (p75 > 28 && i > gfxIdx("dusuk")) {
    const nx = GFX_ORDER[i - 1];
    prefSet("gfx_auto", nx); applyGfx(); gfxRefresh();
    if (typeof toast === "function") toast(`Grafik kalitesi cihazına göre ayarlandı: ${gfxName(nx)}. Menü > Ayarlar'dan değiştirebilirsin.`, "ok");
  } else if (p75 <= 20) GFX_WD.done = true;
}
addEventListener("pointerdown", gfxWatchStart, { passive: true, capture: true });
addEventListener("pointerup", gfxWatchStop, { passive: true, capture: true });
addEventListener("pointercancel", gfxWatchStop, { passive: true, capture: true });

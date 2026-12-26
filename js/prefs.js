/* SANDIK — görünüm tercihleri: renk körü desenleri, yazı boyutu, açık/koyu tema.
   Tarayıcıda saklanır, kayıtlı oyundan bağımsızdır. */

const prefGet = (k, d) => { try { const v = localStorage.getItem("sandik_" + k); return v == null ? d : v; } catch (e) { return d; } };
const prefSet = (k, v) => { try { localStorage.setItem("sandik_" + k, v); } catch (e) {} };

const patOn = () => prefGet("pat", "0") === "1";
const FONT_STEPS = [["1", "Normal"], ["1.12", "Büyük"], ["1.25", "Çok büyük"]];
const fontScale = () => { const v = prefGet("fs", "1"); return FONT_STEPS.some((f) => f[0] === v) ? v : "1"; };
const fontName = () => FONT_STEPS.find((f) => f[0] === fontScale())[1];
const THEMES = [["acik", "Açık"], ["koyu", "Koyu"], ["sistem", "Sisteme uy"]];
/* yeni arayüz açık temayla başlar (eski sürümün "theme" kaydı kullanılmaz); koyu tema ayarlardan seçilir */
const themePref = () => { const v = prefGet("tema", "acik"); return THEMES.some((t) => t[0] === v) ? v : "acik"; };
const themeName = () => THEMES.find((t) => t[0] === themePref())[1];
function themeNow() {
  const t = themePref();
  if (t !== "sistem") return t;
  return window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches ? "acik" : "koyu";
}
function applyPrefs() {
  const r = document.documentElement;
  r.style.setProperty("--fs", fontScale());
  r.dataset.theme = themeNow();
  const mc = document.querySelector('meta[name="theme-color"]');
  if (mc) mc.setAttribute("content", r.dataset.theme === "acik" ? "#eef2f5" : "#08202f");
}
function cyclePref(k) {
  if (k === "fs") { const i = FONT_STEPS.findIndex((f) => f[0] === fontScale()); prefSet("fs", FONT_STEPS[(i + 1) % FONT_STEPS.length][0]); }
  if (k === "theme") { const i = THEMES.findIndex((t) => t[0] === themePref()); prefSet("tema", THEMES[(i + 1) % THEMES.length][0]); }
  if (k === "pat") prefSet("pat", patOn() ? "0" : "1");
  applyPrefs();
}
if (window.matchMedia) { try { matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => themePref() === "sistem" && applyPrefs()); } catch (e) {} }

/* parti → desen numarası (oyuncu partisi desensiz) */
function partyPat(k) { const i = S.parties.findIndex((p) => p.id === k); return i < 0 ? 0 : i % MAP_PATTERNS.length; }
/* lejant kutucuğu: renk + aynı desen */
function patSwatch(k, color) {
  const i = patOn() ? partyPat(k) : 0, pt = MAP_PATTERNS[i];
  if (!i) return `<i style="background:${color}"></i>`;
  return `<i class="sw"><svg width="12" height="12" viewBox="0 0 12 12"><defs><pattern id="lgp${i}" width="${pt.w}" height="${pt.w}" patternUnits="userSpaceOnUse"${pt.r ? ` patternTransform="rotate(${pt.r})"` : ""}>${pt.d}</pattern></defs><rect width="12" height="12" fill="${color}"/><rect width="12" height="12" fill="url(#lgp${i})"/></svg></i>`;
}
/* haritadaki desenler: siyasi modda öndeki parti, belediye modunda belediye */
function mapPatterns() {
  if (!patOn() || (UI.mode !== "siyasi" && UI.mode !== "belediye")) return null;
  const m = {};
  for (const id of PLATES) { const k = UI.mode === "siyasi" ? leaderOf(id).id : S.prov[id].mayor; m[id] = k ? partyPat(k) : 0; }
  return m;
}
applyPrefs();

/* SANDIK — hafif eskimiş görünüm: kâğıt dokusu, köşelerde kararma ve sıcak ton.
   Haritanın üstünde tıklamayı geçiren tek bir katman; doku bir kez tuvalde üretilip döşenir.
   Haritalarda biraz daha belirgin: katlanmış kâğıt izleri ve yer yer lekeler. Menüden kapatılabilir. */

const agedOn = () => prefGet("aged", "1") === "1";
function setAged(on) { prefSet("aged", on ? "1" : "0"); applyAged(); }

// tekrarlanabilir sözde rastgele sayı (doku her açılışta aynı görünsün)
function agedRng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/* 256 × 256 kâğıt dokusu: ince tane, seyrek toz noktaları ve kısa lifler */
function agedGrainURL() {
  if (agedGrainURL.url) return agedGrainURL.url;
  const N = 256, c = document.createElement("canvas"); c.width = c.height = N;
  const g = c.getContext("2d"); if (!g) return "";
  const r = agedRng(1923), img = g.createImageData(N, N), d = img.data;
  for (let i = 0; i < N * N; i++) {
    const v = r(), j = i * 4;
    // açık ve koyu taneler; çoğu piksel saydam kalır
    if (v < 0.5) { d[j] = d[j + 1] = d[j + 2] = 30; d[j + 3] = Math.round((0.5 - v) * 46); }
    else { d[j] = 255; d[j + 1] = 246; d[j + 2] = 226; d[j + 3] = Math.round((v - 0.5) * 30); }
  }
  g.putImageData(img, 0, 0);
  // toz
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(40,28,14,${(0.12 + r() * 0.22).toFixed(2)})`; g.beginPath(); g.arc(r() * N, r() * N, 0.4 + r() * 0.9, 0, Math.PI * 2); g.fill(); }
  // lifler
  g.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const x = r() * N, y = r() * N, a = r() * Math.PI * 2, L = 6 + r() * 16;
    g.strokeStyle = r() < 0.6 ? `rgba(60,42,20,${(0.05 + r() * 0.05).toFixed(2)})` : `rgba(255,248,230,${(0.03 + r() * 0.04).toFixed(2)})`;
    g.lineWidth = 0.5 + r() * 0.5;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.6) * L * 0.5, y + Math.sin(a + 0.6) * L * 0.5, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
  }
  try { agedGrainURL.url = c.toDataURL("image/png"); } catch (e) { agedGrainURL.url = ""; }
  return agedGrainURL.url;
}
/* haritalar için: birkaç yumuşak leke (tilki lekesi) */
function agedStainURL() {
  if (agedStainURL.url) return agedStainURL.url;
  const W = 900, H = 600, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d"); if (!g) return "";
  const r = agedRng(77);
  for (let i = 0; i < 9; i++) {
    // lekeler tuvalin içinde kalır: kenarda kesik çizgi oluşmaz
    const R = 30 + r() * 110, x = R + r() * (W - 2 * R), y = R + r() * (H - 2 * R), a = 0.05 + r() * 0.07;
    const gr = g.createRadialGradient(x, y, R * 0.15, x, y, R);
    gr.addColorStop(0, `rgba(120,78,30,${a.toFixed(3)})`); gr.addColorStop(0.75, `rgba(120,78,30,${(a * 0.45).toFixed(3)})`); gr.addColorStop(0.92, `rgba(100,62,22,${(a * 0.9).toFixed(3)})`); gr.addColorStop(1, "rgba(100,62,22,0)");
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, R, R * (0.7 + r() * 0.5), r() * Math.PI, 0, Math.PI * 2); g.fill();
  }
  try { agedStainURL.url = c.toDataURL("image/png"); } catch (e) { agedStainURL.url = ""; }
  return agedStainURL.url;
}
/* haritalardaki leke katmanına dokuyu yerleştirir (yalnız efekt açıkken üretilir) */
function agedFill(root) {
  if (!agedOn() || !root) return;
  const u = agedStainURL(); if (!u) return;
  root.querySelectorAll(".w-aged image, .m-aged image").forEach((im) => { if (!im.getAttribute("href")) im.setAttribute("href", u); });
}
function applyAged() {
  const on = agedOn() && (typeof gfxOn !== "function" || gfxOn("aged")), root = document.documentElement;
  root.classList.toggle("aged", on);
  if (!on) return;
  if (!root.style.getPropertyValue("--aged-grain")) { const gu = agedGrainURL(); if (gu) root.style.setProperty("--aged-grain", `url("${gu}")`); }
  agedFill(document);
  if (!document.getElementById("aged")) {
    const el = document.createElement("div");
    el.id = "aged"; el.setAttribute("aria-hidden", "true");
    const m = document.getElementById("wmap"); if (m) m.after(el); // yalnız haritanın üstünde: dosyalar ve pencereler temiz kalır
  }
}
applyAged();

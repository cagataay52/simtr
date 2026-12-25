/* Sürüm numarası: node tools/surum.js [numara]
   Numara verilirse index.html'deki bütün betik ve stil adreslerine ?v=N yazar, sw.js'deki VERSION'ı eşitler.
   Verilmezse ikisinin aynı olduğunu denetler. Her yayında bir artırılır: tarayıcı eski ve yeni dosyaları karıştıramaz. */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, "..");
const html = path.join(R, "index.html"), sw = path.join(R, "sw.js");
let h = fs.readFileSync(html, "utf8"), w = fs.readFileSync(sw, "utf8");
const RE = /((?:src|href)="(?:js|css)\/[^"?]+)(?:\?v=(\d+))?"/g;
const n = process.argv[2];
if (n) {
  if (!/^\d+$/.test(n)) { console.error("Sürüm bir sayı olmalı."); process.exit(1); }
  h = h.replace(RE, (_, a) => `${a}?v=${n}"`);
  w = w.replace(/const VERSION = "sandik-v\d+"/, `const VERSION = "sandik-v${n}"`);
  fs.writeFileSync(html, h); fs.writeFileSync(sw, w);
}
const vs = new Set([...h.matchAll(RE)].map((m) => m[2] || "yok")), v = (w.match(/sandik-v(\d+)/) || [])[1];
const shell = new Set([...w.matchAll(/"(js\/[^"]+|css\/[^"]+)"/g)].map((m) => m[1]));
const eksik = [...h.matchAll(RE)].map((m) => m[1].replace(/^(src|href)="/, "")).filter((f) => !shell.has(f));
if (vs.size !== 1 || !vs.has(v) || eksik.length) { console.error("Uyuşmuyor. index.html:", [...vs].join(", "), "sw.js:", v, "sw.js'de eksik:", eksik.join(", ") || "yok"); process.exit(1); }
console.log("Sürüm", v, "tutarlı.");

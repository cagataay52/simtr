/* Kaynak simgelerinin haritadaki noktaları: js/kaynak.js'teki üretim bölgelerini js/bolge/ verisinde bulur,
   bölgenin etiket noktasını js/kaynak-nokta.js'e yazar. Böylece "Kaynaklar" görünümü bölge dosyalarını indirmez.
   Kullanım: node tools/build_respt.js   (kaynak.js ya da bölge verisi değişince yeniden çalıştırın) */
const fs = require("fs"), path = require("path");
const JS = path.join(__dirname, "..", "js");
const ctx = { BOLGE: {} };
global.BOLGE_YUKLE = (cid, d) => { ctx.BOLGE[cid] = d; };
global.UI = {};
const ksrc = fs.readFileSync(path.join(JS, "kaynak.js"), "utf8");
const pre = ksrc.slice(0, ksrc.indexOf("const resOf"));
const K = new Function(pre + "; return { RES, KAYNAK };")();
const out = {}; let miss = 0, n = 0;
for (const c in K.KAYNAK) {
  if (c === "TUR") continue;
  const f = path.join(JS, "bolge", c + ".js");
  if (!fs.existsSync(f)) continue;
  new Function(fs.readFileSync(f, "utf8"))();
  const d = ctx.BOLGE[c];
  for (const k in K.KAYNAK[c]) for (const nm of K.KAYNAK[c][k][1] || []) {
    if (typeof nm !== "string") continue;
    const key = c + ":" + nm; if (out[key]) continue;
    const r = d.r.find((r) => r[6] === nm || r[0] === nm);
    if (!r) { miss++; console.warn("bulunamadı", key); continue; }
    out[key] = [r[2], r[3]]; n++;
  }
}
fs.writeFileSync(path.join(JS, "kaynak-nokta.js"), `/* Üretildi: tools/build_respt.js. Kaynak üretim bölgelerinin dünya haritasındaki noktaları ("ÜLKE:bölge": [x, y]). */\nconst RES_PT = ${JSON.stringify(out)};\n`);
console.log("nokta", n, "eksik", miss, "boyut", fs.statSync(path.join(JS, "kaynak-nokta.js")).size);

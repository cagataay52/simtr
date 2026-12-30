// Süper Lig transferlerini Vikipedi'deki "<sezon> Süper Lig transferleri" maddesinden okur, aynı klasördeki transfer.json'a yazar.
// İçerik CC BY-SA 4.0: sitede kaynak ve lisans bağlantısı gösterilir. Yalnız oyuncu, kulüp ve bedel alınır; yazı ve resim alınmaz.
// GitHub Actions ile günde birkaç kez çalışır (.github/workflows/transfer-veri.yml). Elle: node skor-agi/veri/transfer-cek.mjs
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const DOSYA = new URL("./transfer.json", import.meta.url), TFF = new URL("./tff.json", import.meta.url);
const UA = "SkorAgi/1.0 (https://skoragi.web.app)"; // Vikipedi otomatik okuyanların kendini tanıtmasını ister
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

const BEKLET = 3 * 36e5; // herkes düzenleyebildiği için en az 3 saat durmuş sürüm alınır; bozuk düzenlemeler o sürede geri alınmış olur

async function sor(p) {
  const u = "https://tr.wikipedia.org/w/api.php?" + new URLSearchParams({ action: "query", prop: "revisions", rvprop: "content|ids|timestamp", rvslots: "main", redirects: "1", format: "json", formatversion: "2", maxlag: "5", ...p });
  for (let i = 0; ; i++) {
    const r = await fetch(u, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(30000) }), j = r.ok ? await r.json() : null;
    if (j?.query) return j.query.pages.map((x) => ({ baslik: x.title, surum: x.revisions?.[0]?.revid, zaman: Date.parse(x.revisions?.[0]?.timestamp), metin: x.revisions?.[0]?.slots?.main?.content || "" }));
    if (r.ok ? j?.error?.code !== "maxlag" : r.status !== 429 && r.status < 500) throw new Error("Vikipedi: " + (j?.error?.info || "HTTP " + r.status));
    // Yoğunluk uyarısında Vikipedi'nin söylediği süre kadar beklenir, en çok dört kez yeniden sorulur
    if (i >= 4) throw Object.assign(new Error("Vikipedi şu an meşgul (HTTP " + r.status + "); eski dosya kaldı, sonraki çalışmada yeniden denenir"), { mesgul: true });
    await bekle((Math.min(180, Math.max(20, +r.headers.get("retry-after") || 0)) + 8 * (i + 1)) * 1000);
  }
}

/* ---------- vikimetin -> düz veri ---------- */
const temizle = (s) => s.replace(/<!--[\s\S]*?-->/g, "").replace(/<ref\b[^>]*\/>/gi, "").replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/gi, "");
const duz = (s) => { // tek hücrenin yazısı
  let t = s, e; do { e = t; t = t.replace(/\{\{[^{}]*\}\}/g, ""); } while (t !== e); // bayrak ve benzeri şablonlar
  return t.replace(/\[\[(?:Dosya|File|Resim):[^\]]*\]\]/gi, "").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/\[https?:\S+\s*([^\]]*)\]/g, "$1")
    .replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/'{2,}/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
};
const hucreler = (satir) => { // "|a||b" ya da alt alta "|a" satırları; bağlantı ve şablon içindeki | bölmez
  const H = []; for (const l of satir.split("\n")) { if (l.startsWith("|") && !l.startsWith("|}") && !l.startsWith("|-")) H.push(...l.slice(1).split("||")); else if (H.length && !/^[!{|]/.test(l)) H[H.length - 1] += " " + l; }
  return H.map((h) => { const m = h.match(/^\s*(?:(?:align|style|rowspan|colspan|class|width|valign|bgcolor|data-[\w-]+)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s|]+)\s*)+\|(?!\|)/i); return duz(m ? h.slice(m[0].length) : h); });
};
const para = (s) => { // "€25.000.000" -> "€25 mn"
  const m = s.match(/€\s*(\d[\d.,]*)|(\d[\d.,]*)\s*€/); if (!m) return null; const h = (m[1] || m[2]).replace(/[.,]+$/, ""); let n;
  const kat = /^\s*(milyon|mn|m)\b/i.test(s.slice(m.index + m[0].length)) ? 1e6 : /^\s*(bin|k)\b/i.test(s.slice(m.index + m[0].length)) ? 1e3 : 1;
  n = kat > 1 ? parseFloat(h.replace(",", ".")) * kat : +h.replace(/[.,]/g, ""); if (!n) return null;
  const y = (x) => String(Math.round(x * 10) / 10).replace(".", ","); return n >= 1e6 ? `€${y(n / 1e6)} mn` : n >= 1e3 ? `€${Math.round(n / 1e3)} bin` : `€${n}`;
};
export function bedel(s) { // [kısa bedel, tür, sıra]
  const k = s.toLocaleLowerCase("tr-TR"), p = para(s);
  if (/geri dön|kiralıktı|kiradan dön|kiralık dönüş/.test(k)) return ["Kiradan döndü", "donus", 3];
  if (/kirala|kiralık/.test(k)) return [p ? `Kiralık, ${p}` : "Kiralık", "kira", p ? 0 : 1];
  if (p) return [p, "bonservis", 0];
  if (/bedelsiz|serbest|bonservissiz/.test(k)) return ["Bedelsiz", "bedelsiz", 1];
  if (/altyapı|akademi|a takım/.test(k)) return ["Altyapıdan", "altyapi", 2];
  if (/sözleşme|fesih|feshed|karşılıklı/.test(k)) return [/bit|sona|dol/.test(k) ? "Sözleşmesi bitti" : "Sözleşme feshi", "ayrilik", 2];
  if (/emekli|futbolu bırak|jübile/.test(k)) return ["Futbolu bıraktı", "emekli", 2];
  return [s.length > 28 ? "" : s, "", 1];
}
// Bazı takımların sezon sayfası kendi listesini {{transfer tablosu-oyuncu|...}} şablonuyla tutar
export function okuSablon(w) {
  let t = temizle(w), e; do { e = t; t = t.replace(/\{\{#tag:ref\|(?:[^{}]|\{\{[^{}]*\}\})*\}\}/gi, ""); } while (t !== e);
  const o = { gelen: [], giden: [] }; let yon = "", donem = "yaz";
  for (const m of t.matchAll(/\{\{\s*transfer tablosu-(başlık|oyuncu|[^|}]*)((?:[^{}]|\{\{[^{}]*\}\})*)\}\}/gi)) {
    const tur = m[1].trim().toLocaleLowerCase("tr-TR"); if (tur === "başlık") { yon = /giden/i.test(m[2]) ? "giden" : /gelen/i.test(m[2]) ? "gelen" : ""; donem = "yaz"; continue; }
    if (tur !== "oyuncu") { if (/ortas|arası|ara/i.test(m[0])) donem = "ara"; continue; }
    const d = {}; for (const x of m[2].replace(/\[\[[^\]]*\]\]/g, (l) => l.replace(/\|/g, "\u0001")).split("|")) { const i = x.indexOf("="); if (i > 0) d[x.slice(0, i).trim()] = duz(x.slice(i + 1).replace(/\u0001/g, "|")); }
    if (yon && d.oyuncu) o[yon].push({ ad: d.oyuncu, kulup: d.takım || "", ham: d.bonservis || "", donem });
  }
  return o;
}
export function oku(w) {
  const T = {};
  for (const b of temizle(w).split(/^==(?!=)/m).slice(1)) {
    const son = b.indexOf("=="), ad = duz(b.slice(0, son)); if (!ad || /kaynak|not/i.test(ad)) continue;
    const o = { gelen: [], giden: [] };
    for (const t of b.slice(son).split("{|").slice(1)) {
      const g = t.slice(0, t.indexOf("|}") < 0 ? undefined : t.indexOf("|}")), yon = /Gelenler/i.test(g) ? "gelen" : /Gidenler/i.test(g) ? "giden" : ""; if (!yon) continue;
      let donem = "yaz";
      for (const satir of g.split(/\n\|-[^\n]*/)) {
        if (/Sezon\s+(ortası|arası)/i.test(satir) && /^\s*!/.test(satir)) { donem = "ara"; continue; }
        if (/Sezon\s+öncesi/i.test(satir)) { donem = "yaz"; continue; }
        const [oy, bd, ku] = hucreler(satir.replace(/^\n+/, "")); if (!oy || /^\W*$/.test(oy)) continue;
        o[yon].push({ ad: oy, kulup: ku || "", ham: bd || "", donem });
      }
    }
    o.sayfa = [...new Set([ad, (b.slice(0, son).match(/\[\[([^\]|]+)/) || [])[1] || ad])]; T[ad] = o;
  }
  return T;
}

/* ---------- dosyaya yazılacak biçim ---------- */
export function hazirla(T) {
  const S = {};
  for (const [ad, o] of Object.entries(T)) {
    const cevir = (X) => X.map((x, i) => {
      let [b, tur, sira] = bedel(x.ham); if (/^(\?|bilinmiyor|belirsiz|açıklanmadı|-|–)$/i.test(b)) b = "";
      return { ad: x.ad, kulup: x.kulup, bedel: b, not: "", tur, donem: x.donem, s: (x.donem === "ara" && tur !== "donus" ? -10 : 0) + sira, m: +(x.ham.match(/€|EUR/i) ? x.ham.replace(/[^\d]/g, "") : 0) || 0, i };
    }).sort((a, b) => a.s - b.s || (a.s % 10 === 0 ? b.m - a.m : 0) || a.i - b.i).map(({ s, m, i, tur, ...x }) => { if (x.donem === "ara") x.not = "ara transfer"; delete x.donem; for (const k of Object.keys(x)) if (!x[k]) delete x[k]; return x; });
    if (o.gelen.length || o.giden.length) S[ad] = { gelen: cevir(o.gelen), giden: cevir(o.giden) };
  }
  return S;
}

async function calis() {
  const sezon = JSON.parse(await readFile(TFF, "utf8")).ligler.superlig.sezon.replace(/^(\d{4})-\d\d(\d\d)$/, "$1-$2"), baslik = `${sezon} Süper Lig transferleri`, sinir = Date.now() - BEKLET;
  const [ana] = await sor({ titles: baslik, rvlimit: "1", rvdir: "older", rvstart: new Date(sinir).toISOString() });
  if (!ana?.metin) throw new Error(`"${baslik}" maddesi bulunamadı`);
  const T = oku(ana.metin), bos = Object.entries(T).filter(([, o]) => !o.gelen.length && !o.giden.length);
  if (bos.length) { // listesi boş takımlar için sezon sayfaları tek istekte sorulur
    const ek = await sor({ titles: bos.flatMap(([, o]) => o.sayfa.map((s) => `${s} ${sezon} sezonu`)).slice(0, 50).join("|") });
    for (const [ad, o] of bos) for (const s of ek) if (s.metin && s.zaman < sinir && o.sayfa.some((x) => s.baslik === `${x} ${sezon} sezonu`)) { const e = okuSablon(s.metin); if (e.gelen.length + e.giden.length > o.gelen.length + o.giden.length) Object.assign(o, e); }
  }
  const takimlar = hazirla(T), say = (t) => Object.values(t || {}).reduce((n, o) => n + o.gelen.length + o.giden.length, 0), yeni = say(takimlar);
  const eski = JSON.parse(await readFile(DOSYA, "utf8").catch(() => "null")), es = eski?.ligler?.superlig;
  if (!yeni) throw new Error("Sayfada transfer bulunamadı; biçimi değişmiş olabilir");
  if (es?.sezon === sezon && yeni < say(es.takimlar) * 0.7) throw new Error(`Kayıt sayısı ${say(es.takimlar)} iken ${yeni} oldu; bozuk düzenleme olabilir, eski dosya korundu`);
  const eksik = Object.keys(T).filter((a) => !takimlar[a]);
  if (es && JSON.stringify([es.sezon, es.takimlar, es.eksik]) === JSON.stringify([sezon, takimlar, eksik])) return console.log(`Değişiklik yok (${yeni} transfer).`);
  await writeFile(DOSYA, JSON.stringify({ guncel: new Date().toISOString(), ligler: { superlig: { sezon, kaynak: "https://tr.wikipedia.org/wiki/" + encodeURIComponent(baslik.replace(/ /g, "_")), surum: ana.surum, eksik, takimlar } } }, null, 1) + "\n");
  console.log(`${Object.keys(takimlar).length} takım, ${yeni} transfer yazıldı. Listesi boş: ${eksik.join(", ") || "yok"}`);
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) calis().catch((e) => { console.log(`::${e.mesgul ? "warning" : "error"}::${e.message}`); process.exitCode = e.mesgul ? 0 : 1; });

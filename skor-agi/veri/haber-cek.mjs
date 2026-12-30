// Sitedeki haberleri yazar: depo sahibinin "Haber yaz" formuyla açtığı kayıtlar -> skor-agi/veri/haber.json
// Kayıt kapatılınca ya da silinince haber siteden kalkar. Başkalarının açtığı kayıtlar okunmaz.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const YER = new URL("./haber.json", import.meta.url), ENCOK = 60;
const duz = (s) => String(s ?? "").replace(/\r/g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, "$2").replace(/^#{1,6}\s+/gm, "").replace(/[ \t]+$/gm, "").trim();

export function oku(kayit) {
  const P = String(kayit.body ?? "").replace(/\r/g, "").split(/^### (Takım|Haber türü|Haber metni|Kaynak)[ \t]*$/m), A = {};
  for (let i = 1; i < P.length; i += 2) A[P[i]] ??= P[i + 1].trim() === "_No response_" ? "" : duz(P[i + 1]);
  const baslik = duz(kayit.title); if (!baslik || !A["Haber metni"]) return null;
  return { no: kayit.number, baslik, tur: A["Haber türü"] || "Haber", takim: !A["Takım"] || A["Takım"] === "Genel haber" ? "" : A["Takım"], metin: A["Haber metni"], kaynak: A["Kaynak"] || "", tarih: kayit.created_at };
}
export const sec = (kayitlar, sahip) => kayitlar.filter((k) => !k.pull_request && k.state === "open" && k.user?.login === sahip).map(oku).filter(Boolean).sort((a, b) => b.tarih.localeCompare(a.tarih)).slice(0, ENCOK);

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const depo = process.env.GITHUB_REPOSITORY, sahip = process.env.GITHUB_REPOSITORY_OWNER;
  const r = await fetch(`https://api.github.com/repos/${depo}/issues?state=open&creator=${sahip}&per_page=100`, { headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: "application/vnd.github+json" } });
  if (!r.ok) throw new Error("GitHub yanıtı " + r.status);
  const haberler = sec(await r.json(), sahip), eski = JSON.parse(readFileSync(YER, "utf8"));
  if (JSON.stringify(eski.haberler) === JSON.stringify(haberler)) console.log("Değişiklik yok.");
  else { writeFileSync(YER, JSON.stringify({ guncel: new Date().toISOString(), haberler }, null, 1) + "\n"); console.log(`${haberler.length} haber yazıldı.`); }
}

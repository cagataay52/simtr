// Premier Lig, La Liga, Serie A ve Bundesliga: football-data.org (ücretsiz üyelik) -> skor-agi/veri/avrupa.json. Web sitesi ve editör okur
// Anahtar yalnız GitHub'daki FOOTBALL_DATA_KEY gizli kaydından okunur, hiçbir dosyaya ya da çıktıya yazılmaz.
// Ücretsiz üyelikte dakikada 10 istek hakkı var; istekler arasında 7 saniye beklenir.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

const YER = new URL("./avrupa.json", import.meta.url), KOK = "https://api.football-data.org/v4/competitions/";
export const LIGLER = { premier: ["PL", "Premier Lig"], laliga: ["PD", "La Liga"], seriea: ["SA", "Serie A"], bundesliga: ["BL1", "Bundesliga"] };
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

// UTC -> Türkiye saatiyle "GG.AA.YYYY" ve "SS:DD" (tff.json ile aynı biçim)
const TR = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" });
export const zaman = (u) => { const [g, s] = TR.format(new Date(u)).split(" "); return [g.split("-").reverse().join("."), s]; };

// Gelen tablo süren maçın o anki skorunu da sayar; maçı süren takımların satırı biten maçlardan yeniden hesaplanır
function tabloYap(T, M, canli) {
  const S = T.map((t, i) => {
    if (!canli.has(t.team.id)) return { t: i, o: t.playedGames, g: t.won, b: t.draw, m: t.lost, a: t.goalsFor, y: t.goalsAgainst, av: t.goalDifference, p: t.points };
    const o = { t: i, o: 0, g: 0, b: 0, m: 0, a: 0, y: 0, av: 0, p: 0 };
    for (const m of M) if (m.length > 6 && (m[2] === i || m[3] === i)) { const [a, y] = m[2] === i ? [m[6], m[7]] : [m[7], m[6]]; o.o++; o[a > y ? "g" : a === y ? "b" : "m"]++; o.a += a; o.y += y; }
    o.av = o.a - o.y; o.p = o.g * 3 + o.b; return o;
  });
  return canli.size ? S.sort((x, y) => y.p - x.p || y.av - x.av || y.a - x.a || x.t - y.t) : S;
}

export function cevir(ad, mac, puan, gol) { // üç yanıtı sitenin okuduğu kısa biçime çevirir
  const T = puan.standings.find((s) => s.type === "TOTAL").table, takim = T.map((t) => t.team.name), no = new Map(T.map((t, i) => [t.team.id, i]));
  const canli = new Set(mac.matches.filter((m) => ["IN_PLAY", "PAUSED"].includes(m.status)).flatMap((m) => [m.homeTeam.id, m.awayTeam.id]));
  const M = mac.matches.filter((m) => m.matchday && no.has(m.homeTeam.id) && no.has(m.awayTeam.id) && m.status !== "CANCELLED").map((m) => {
    const bitti = ["FINISHED", "AWARDED"].includes(m.status) && m.score?.fullTime?.home != null, [g, s] = zaman(m.utcDate), iy = m.score?.halfTime;
    // SCHEDULED: gün ve saat henüz kesin değil; POSTPONED: ertelendi. İkisinde de tarih yazılmaz
    const t = bitti || !["SCHEDULED", "POSTPONED", "SUSPENDED"].includes(m.status) ? [g, s] : ["", ""];
    return [m.id, m.matchday, no.get(m.homeTeam.id), no.get(m.awayTeam.id), ...t, ...(bitti ? [m.score.fullTime.home, m.score.fullTime.away, ...(iy?.home != null && iy?.away != null ? [iy.home, iy.away] : [])] : [])]; // son iki sayı ilk yarı skoru
  }).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const H = Math.max(...M.map((m) => m[1])), oran = (n) => { const X = M.filter((m) => m[1] === n); return X.filter((m) => m.length > 6).length / (X.length || 1); };
  let son = 0; for (let n = 1; n <= H; n++) if (oran(n) >= 0.5) son = n; // öne alınmış tek maç haftayı oynanmış saydırmaz
  const surer = mac.matches.some((m) => m.matchday === son && ["TIMED", "IN_PLAY", "PAUSED"].includes(m.status) && Math.abs(new Date(m.utcDate) - Date.now()) < 3 * 864e5);
  return {
    ad, sezon: `${puan.season.startDate.slice(0, 4)}-${puan.season.endDate.slice(0, 4)}`, hafta: H, sonOynanan: son || 1, buHafta: surer ? son : Math.min(H, son + 1), takim,
    tablo: tabloYap(T, M, canli),
    mac: M, gol: (gol?.scorers || []).filter((g) => no.has(g.team.id)).map((g) => ({ ad: g.player.name, t: no.get(g.team.id), gol: g.goals })),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const K = process.env.FOOTBALL_DATA_KEY; if (!K) { console.error("::error::FOOTBALL_DATA_KEY gizli kaydı bulunamadı."); process.exit(1); }
  let ilk = true;
  const al = async (yol) => {
    for (let i = 0; i < 3; i++) {
      if (!ilk) await bekle(7000); ilk = false;
      const r = await fetch(KOK + yol, { headers: { "X-Auth-Token": K } }).catch(() => null);
      if (r?.ok) return r.json();
      console.log(`${yol}: ${r ? r.status : "bağlantı kurulamadı"}`);
      if (r && [400, 401, 403, 404].includes(r.status)) { console.log("  " + (await r.text()).slice(0, 200)); return null; }
      await bekle(Math.min(60, +r?.headers.get("x-requestcounter-reset") || 20) * 1000);
    }
    return null;
  };
  const eski = existsSync(YER) ? JSON.parse(readFileSync(YER, "utf8")) : { ligler: {} }, ligler = { ...eski.ligler }; let hata = 0;
  for (const [k, [kod, ad]] of Object.entries(LIGLER)) {
    const mac = await al(`${kod}/matches`), puan = await al(`${kod}/standings`), gol = await al(`${kod}/scorers?limit=25`);
    if (!mac?.matches?.length || !puan?.standings?.length) { hata++; console.log(`::warning::${ad} okunamadı, eldeki veri korunuyor.`); continue; }
    const say = {}; for (const m of mac.matches) say[m.status] = (say[m.status] || 0) + 1;
    ligler[k] = cevir(ad, mac, puan, gol); if (!gol && eski.ligler[k]?.gol) ligler[k].gol = eski.ligler[k].gol;
    console.log(`${ad}: ${ligler[k].takim.length} takım, ${ligler[k].mac.length} maç ${JSON.stringify(say)}, son hafta ${ligler[k].sonOynanan}, bu hafta ${ligler[k].buHafta}, golcü ${ligler[k].gol.length}`);
  }
  if (JSON.stringify(eski.ligler) === JSON.stringify(ligler)) console.log("Değişiklik yok.");
  else writeFileSync(YER, `{"guncel":${JSON.stringify(new Date().toISOString())},"kaynak":"Football data provided by the Football-Data.org API","ligler":{\n${Object.entries(ligler).map(([k, l]) => `${JSON.stringify(k)}:${JSON.stringify(l)}`).join(",\n")}\n}}\n`);
  if (hata === 4) process.exit(1);
}

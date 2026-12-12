#!/usr/bin/env node
/* Builds the first-level administrative regions (states, provinces, oblasts…) of every country
   except Turkey, in the same Winkel Tripel projection as js/dunya-geo.js.

   Outputs:
     js/bolge-index.js     small index loaded with the game: count, main type and bounding box per country
     js/bolge/<ID>.js      one file per country, loaded on demand when the map zooms in

   Inputs (downloaded once, not committed), public domain Natural Earth data
   (github.com/nvkelso/natural-earth-vector, 10m_cultural/):
     ne_10m_admin_0_countries_tur.*      the same file tools/build_world.js uses (Turkey's point of view)
     ne_10m_admin_1_states_provinces.*

   Regions are assigned to the country whose polygon (Turkey's point of view) holds their label point,
   so Crimea and Sevastopol belong to Ukraine and Western Sahara follows the world map.
   Countries whose Natural Earth units are very small (counties, municipalities) are merged into their
   official regions (Italy, France, Spain, the UK, Azerbaijan …).

   Tools: npm i mapshaper d3-geo d3-geo-projection topojson-client
   usage: node tools/build_regions.js <natural-earth-dir> <out-dir (the repo's js/)>
*/
const fs = require("fs");
const path = require("path");
const ms = require("mapshaper");
const d3 = require("d3-geo");
const { geoWinkel3 } = require("d3-geo-projection");
const topo = require("topojson-client");

const W = 1000, LON0 = 10;
const SKIP = new Set(["TUR", "CYP", "CYN", "ATA"]); // Türkiye kendi il haritasında; Kıbrıs bölünmez
// Birimleri çok küçük ülkeler resmî bölgelerine birleşir: anahtar alanı
const MERGE = {
  GBR: (r) => (r.geonunit === "England" ? r.region : r.geonunit),
  ITA: (r) => r.region, FRA: (r) => r.region, ESP: (r) => r.region, AZE: (r) => r.region,
  PHL: (r) => r.region, UGA: (r) => r.region, SVN: (r) => r.region, LVA: (r) => r.region,
  BFA: (r) => r.region, GIN: (r) => r.region, MKD: (r) => r.region || "Skopje",
};
const MERGE_TYPE = { GBR: "Bölge", ITA: "Bölge", FRA: "Bölge", ESP: "Özerk topluluk", AZE: "Ekonomik bölge", PHL: "Bölge", UGA: "Bölge", SVN: "İstatistik bölgesi", LVA: "Bölge", BFA: "Bölge", GIN: "Bölge", MKD: "Bölge" };
const MERGE_TR = {
  // Birleşik Krallık
  "North East": "Kuzeydoğu İngiltere", "North West": "Kuzeybatı İngiltere", "Yorkshire and the Humber": "Yorkshire ve Humber",
  "East Midlands": "Doğu Midlands", "West Midlands": "Batı Midlands", East: "Doğu İngiltere", "Greater London": "Büyük Londra",
  "South East": "Güneydoğu İngiltere", "South West": "Güneybatı İngiltere", Scotland: "İskoçya", Wales: "Galler", "Northern Ireland": "Kuzey İrlanda",
  // İtalya
  "Valle d'Aosta": "Aosta Vadisi", Piemonte: "Piyemonte", Lombardia: "Lombardiya", "Trentino-Alto Adige": "Trentino-Güney Tirol",
  Liguria: "Liguria", "Emilia-Romagna": "Emilia-Romagna", Marche: "Marche", Veneto: "Veneto", "Friuli-Venezia Giulia": "Friuli-Venezia Giulia",
  Abruzzo: "Abruzzo", Molise: "Molise", Apulia: "Puglia", Basilicata: "Basilicata", Calabria: "Calabria", Campania: "Campania",
  Lazio: "Lazio", Toscana: "Toskana", Sicily: "Sicilya", Sardegna: "Sardinya", Umbria: "Umbria",
  // Fransa
  "Guyane française": "Fransız Guyanası", "Hauts-de-France": "Hauts-de-France", "Grand Est": "Grand Est",
  "Provence-Alpes-Côte-d'Azur": "Provence-Alpes-Côte d'Azur", "Auvergne-Rhône-Alpes": "Auvergne-Rhône-Alpes",
  "Nouvelle-Aquitaine": "Nouvelle-Aquitaine", Occitanie: "Occitanie", "Bourgogne-Franche-Comté": "Bourgogne-Franche-Comté",
  "Pays de la Loire": "Pays de la Loire", Bretagne: "Brötanya", Normandie: "Normandiya", Martinique: "Martinik", Guadeloupe: "Guadeloupe",
  "Réunion": "Réunion", Mayotte: "Mayotte", Corse: "Korsika", "Centre-Val de Loire": "Centre-Val de Loire", "Île-de-France": "Île-de-France",
  // İspanya
  Ceuta: "Septe", Melilla: "Melilla", "Foral de Navarra": "Navarra", "País Vasco": "Bask Ülkesi", "Aragón": "Aragon", "Cataluña": "Katalonya",
  Extremadura: "Extremadura", "Andalucía": "Endülüs", Galicia: "Galiçya", "Castilla y León": "Kastilya ve León", Valenciana: "Valensiya",
  Murcia: "Murcia", Asturias: "Asturias", Cantabria: "Cantabria", "Canary Is.": "Kanarya Adaları", "Islas Baleares": "Balear Adaları",
  "La Rioja": "La Rioja", "Castilla-La Mancha": "Kastilya-La Mancha", Madrid: "Madrid",
  // Azerbaycan
  "Ganja-Gazakh Economic Region": "Gence-Kazak", "Kalbajar-Lachin Economic Region": "Kelbecer-Laçin", "Naxçıvan Autonomous Republic": "Nahçıvan",
  "Shaki-Zaqatala Economic Region": "Şeki-Zakatala", "Guba-Khachmaz Economic Region": "Kuba-Haçmaz", "Aran Economic Region": "Aran",
  "Lankaran Economic Region": "Lenkeran", "Yukhari Garabakh Economic Region": "Karabağ", "Absheron Economic Region": "Abşeron",
  "Daghlig Shirvan Economic Region": "Dağlık Şirvan",
  // Filipinler
  "Autonomous Region in Muslim Mindanao (ARMM)": "Bangsamoro", "Dinagat Islands (Region XIII)": "Caraga", "National Capital Region": "Metro Manila",
  "Zamboanga Peninsula (Region IX)": "Zamboanga", "Cordillera Administrative Region (CAR)": "Cordillera",
  // Uganda
  Western: "Batı", Central: "Orta", Eastern: "Doğu", Northern: "Kuzey",
};
// Natural Earth type_en → Türkçe
const TYPE_TR = {
  Province: "Eyalet", State: "Eyalet", "Administrative State": "Eyalet", Region: "Bölge", Department: "Departman", Departamento: "Departman",
  "Metropolitan department": "Departman", "Overseas department": "Deniz aşırı departman", District: "Bölge", "District|Regencies": "Bölge",
  County: "İl", "Administrative County": "İl", "Urban county": "İl", Prefecture: "Prefektörlük", "Urban Prefecture": "Prefektörlük",
  Préfecture: "Prefektörlük", "Economic Prefecture": "Prefektörlük", Governorate: "Vilayet", "Municipality|Governarate": "Vilayet",
  Republic: "Cumhuriyet", "Autonomous Republic": "Özerk cumhuriyet", "Autonomous Region": "Özerk bölge", "Autonomous region": "Özerk bölge",
  "Automonous Region": "Özerk bölge", "Autonomous Province": "Özerk eyalet", "Autonomous Community": "Özerk topluluk", "Autonomous City": "Özerk şehir",
  Municipality: "Belediye", "Commune|Municipality": "Belediye", Canton: "Kanton", Emirate: "Emirlik", Territory: "Bölge", "Union Territory": "Birlik toprağı",
  "Federal Territory": "Federal bölge", "Federal District": "Federal bölge", "Capital District": "Başkent bölgesi", "Captial District": "Başkent bölgesi",
  "Capital Territory": "Başkent bölgesi", "National Capital Area": "Başkent bölgesi", "Capital Region": "Başkent bölgesi", "National District": "Başkent bölgesi",
  "Federal City": "Federal şehir", City: "Şehir", "Capital City": "Başkent", Capital: "Başkent", "Metropolitan City": "Büyükşehir",
  "Special Municipality": "Özel belediye", "Voivodeship|Province": "Voyvodalık", Division: "Bölge", Parish: "Bölge", Atoll: "Mercan adası",
  "Statistical Region": "İstatistik bölgesi", "Regional Council": "Bölge", Dependency: "Bağımlı bölge", "Federal Dependency": "Federal bağımlı bölge",
  "Centrally Administered Area": "Merkezî bölge", Intendancy: "Bölge", Commissiary: "Bölge", "Indigenous Territory": "Yerli bölgesi",
  "Special region": "Özel bölge", "Special district": "Özel bölge", "Provincial City": "Şehir", "Republican City": "Şehir", "Highly Urbanized City": "Şehir",
  "Independent Component City": "Şehir", "Independent City": "Şehir", "Neutral City": "Şehir", "Autonomous Territory": "Özerk bölge",
};
const TYPE_BY_COUNTRY = {
  RUS: { Region: "Oblast", Territory: "Kray", "Autonomous Province": "Özerk oblast", "Autonomous District": "Özerk okrug", "": "Özerk okrug" },
  UKR: { Region: "Oblast", "": "Oblast" }, BLR: { Region: "Oblast" }, KAZ: { Region: "Bölge" },
  AFG: { Province: "Vilayet" }, IRQ: { Governorate: "Vilayet", Province: "Vilayet" }, SYR: { Province: "Muhafaza", Governorate: "Muhafaza" },
  CHN: { Province: "Eyalet", Municipality: "Merkezî şehir" }, JPN: { Prefecture: "İl", "Urban Prefecture": "İl", Metropolis: "Metropol", Circuit: "İl" },
  KOR: { Province: "İl" }, GRC: { Region: "Bölge" }, POL: { "Voivodeship|Province": "Voyvodalık" },
};
// Natural Earth'ün NAME_TR'sindeki tür ekleri (tür ayrıca yazılır)
const SUFFIX = / (Eyaleti|eyaleti|Bölgesi|bölgesi|ili|İli|Rayonu|rayonu|Oblastı|oblastı|Krayı|krayı|Özerk Okrugu|Cumhuriyeti|Vilayeti|vilayeti|Valiliği|Kontluğu|Departmanı|Prefektörlüğü|Kantonu|Voyvodalığı|İdari Bölgesi|Muhafazası)$/;
const NAME_FIX = { "Leningrad eyaleti": "Leningrad", Nursultan: "Astana", "Kuzeybatı Sınır": "Hayber Pahtunhva", "Yamaguchi Prefecture": "Yamaguchi" };
// Natural Earth'te adı ya da türü yanlış olanlar (ISO 3166-2 koduna göre)
const ISO_FIX = {
  "RU-MOW": ["Moskova", "Federal şehir"], "RU-MOS": ["Moskova", "Oblast"], "RU-ALT": ["Altay", "Kray"], "RU-SPE": ["Sankt Peterburg", "Federal şehir"],
  "UA-30": ["Kiev (şehir)", "Özel statülü şehir"], "UA-40": ["Sivastopol", "Özel statülü şehir"], "UA-43": ["Kırım", "Özerk cumhuriyet"],
};
// Bölge katmanına alınmayanlar: Kıbrıs'taki İngiliz üsleri, Guantanamo, Batı Sahra'nın üst üste binen bütünü,
// Keşmir'in tartışmalı parçaları, BM ara bölgesi ve uzak adalar
const DROP_A0 = new Set(["ESB", "WSB", "USG", "SAH", "KAS"]);
const DROP_NAME = /UNDOF|Bouvet/;

function rewind(gj) {
  const fixPoly = (rings) => (d3.geoArea({ type: "Polygon", coordinates: rings }) > 2 * Math.PI ? rings.map((r) => r.slice().reverse()) : rings);
  const fixGeom = (g) => {
    if (!g) return g;
    if (g.type === "Polygon") g.coordinates = fixPoly(g.coordinates);
    else if (g.type === "MultiPolygon") g.coordinates = g.coordinates.map(fixPoly);
    return g;
  };
  if (gj.type === "FeatureCollection") gj.features.forEach((f) => fixGeom(f.geometry)); else fixGeom(gj.geometry || gj);
  return gj;
}
// tools/build_world.js ile aynı göreli yol biçimi (0,1 birim)
function compact(d) {
  if (!d) return "";
  let out = "", px = 0, py = 0, prevTok = "";
  const num = (v) => (v / 10).toString().replace(/^(-?)0\./, "$1.");
  const push = (tok) => { if (prevTok && tok[0] !== "-" && !(tok[0] === "." && prevTok.includes("."))) out += " "; out += tok; prevTok = tok; };
  const re = /([MLZ])([^MLZ]*)/g;
  let m, inL = false;
  while ((m = re.exec(d))) {
    const c = m[1];
    if (c === "Z") { out += "z"; inL = false; prevTok = ""; continue; }
    const nums = m[2].split(/[ ,]+/).filter(Boolean).map(Number);
    for (let i = 0; i + 1 < nums.length; i += 2) {
      const x = Math.round(nums[i] * 10), y = Math.round(nums[i + 1] * 10);
      if (c === "M" && i === 0) { out += "M"; prevTok = ""; push(num(x)); push(num(y)); px = x; py = y; inL = false; continue; }
      const dx = x - px, dy = y - py;
      if (!dx && !dy) continue;
      if (!inL) { out += "l"; prevTok = ""; inL = true; }
      push(num(dx)); push(num(dy)); px = x; py = y;
    }
  }
  return out.replace(/M[^Mlz]*z/g, "").replace(/M[^Ml]*(?=M|$)/g, "");
}

async function main(neDir, outDir) {
  /* ---------- ülkeler: tools/build_world.js ile aynı izdüşüm ve dikey kırpma ---------- */
  let o = await ms.applyCommands(`-i ${neDir}/ne_10m_admin_0_countries_tur.shp encoding=utf8 -rename-layers countries -filter "ADM0_A3 != 'ATA'" -filter-fields ADM0_A3 -simplify weighted interval=5200 keep-shapes -filter-islands min-area=25km2 -o format=topojson quantization=400000 out.json`);
  const cTopo = JSON.parse(o["out.json"]);
  const cFeat = rewind(topo.feature(cTopo, cTopo.objects.countries)).features;
  const proj = geoWinkel3().rotate([-LON0, 0]).precision(0.45);
  proj.fitWidth(W, { type: "Sphere" });
  let yMin = Infinity;
  const scan = (c) => { if (typeof c[0] === "number") { const p = proj(c); if (p) yMin = Math.min(yMin, p[1]); } else c.forEach(scan); };
  cFeat.forEach((f) => f.geometry && scan(f.geometry.coordinates));
  const t = proj.translate();
  proj.translate([t[0], t[1] - (yMin - 10)]);
  const geo = fs.readFileSync(path.join(outDir, "dunya-geo.js"), "utf8");
  const WG = JSON.parse(geo.slice(geo.indexOf("=") + 1).replace(/;\s*$/, ""));
  proj.clipExtent([[0, 0], [W, WG.h]]);
  // doğrulama: Ankara aynı yere düşmeli
  const ak = proj([32.86, 39.93]);
  if (Math.abs(ak[0] - WG.tr.ankara[0]) > 0.06 || Math.abs(ak[1] - WG.tr.ankara[1]) > 0.06) throw new Error("izdüşüm uyuşmuyor " + ak + " / " + WG.tr.ankara);
  const pathGen = d3.geoPath(proj).digits(2);
  const P = (lon, lat) => { const p = proj([lon, lat]); return p ? [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10] : null; };
  const worldIds = new Set(WG.countries.map((c) => c.id));
  // ham (sadeleşmemiş) ülke çokgenleri: bölgenin hangi ülkeye ait olduğunu bulmak için
  o = await ms.applyCommands(`-i ${neDir}/ne_10m_admin_0_countries_tur.shp encoding=utf8 -filter-fields ADM0_A3 -simplify interval=800 keep-shapes -o format=geojson out.json`);
  const cRaw = rewind(JSON.parse(o["out.json"])).features.filter((f) => f.geometry);
  const owner = (lon, lat) => { for (const f of cRaw) if (d3.geoContains(f, [lon, lat])) return f.properties.ADM0_A3; return null; };

  /* ---------- bölgeler: dünya çapında topoloji korunarak sadeleşir ---------- */
  const fields = "adm1_code,adm0_a3,name,name_en,name_tr,type_en,region,geonunit,iso_3166_2,area_sqkm,latitude,longitude,labelrank";
  o = await ms.applyCommands(`-i ${neDir}/ne_10m_admin_1_states_provinces.shp encoding=utf8 -rename-layers r -filter-fields ${fields} -simplify weighted interval=2600 keep-shapes -filter-islands min-area=30km2 -o format=topojson quantization=1000000 out.json`);
  const rTopo = JSON.parse(o["out.json"]);
  const geoms = rTopo.objects.r.geometries;
  const JOINED = { ESB: "GBR", WSB: "GBR", USG: "USA", KAB: "KAZ", SOL: "SOM" };
  const byC = new Map();
  let moved = [];
  for (const g of geoms) {
    const r = g.properties; if (!g.type || g.type === null) continue;
    r.area_sqkm = d3.geoArea(rewind(topo.feature(rTopo, g))) * 6371 * 6371; // Natural Earth'te alan alanı boş
    let c = r.adm0_a3;
    if (DROP_A0.has(c) || DROP_NAME.test(r.name || "")) continue;
    const own = owner(r.longitude, r.latitude);
    if (own && own !== c) { moved.push(`${r.name}:${c}→${own}`); if (c === "IND" && own === "PAK") continue; c = own; }
    c = JOINED[c] || c;
    if (!worldIds.has(c) || SKIP.has(c)) continue;
    if (!byC.has(c)) byC.set(c, []);
    byC.get(c).push(g);
  }
  console.log("taşınan bölgeler:", moved.slice(0, 40).join(", "), moved.length > 40 ? `(+${moved.length - 40})` : "");

  const index = {};
  fs.mkdirSync(path.join(outDir, "bolge"), { recursive: true });
  for (const old of fs.readdirSync(path.join(outDir, "bolge"))) fs.unlinkSync(path.join(outDir, "bolge", old));
  let total = 0;
  const country = Object.fromEntries(WG.countries.map((c) => [c.id, c]));
  for (const [c, list] of [...byC].sort()) {
    const area = list.reduce((s, g) => s + (g.properties.area_sqkm || 0), 0);
    if (list.length < 2 || area < 4000 || country[c].dot) continue;
    const key = MERGE[c] ? (g) => MERGE[c](g.properties) || g.properties.name : (g) => g.properties.adm1_code;
    const groups = new Map();
    for (const g of list) { const k = key(g); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(g); }
    if (groups.size < 2) continue;
    const types = [], tIdx = (s) => { let i = types.indexOf(s); if (i < 0) { types.push(s); i = types.length - 1; } return i; };
    const regs = [];
    for (const [k, gs] of groups) {
      const merged = rewind({ type: "Feature", geometry: gs.length > 1 ? topo.merge(rTopo, gs) : topo.feature(rTopo, gs[0]).geometry });
      const d = compact(pathGen(merged));
      if (!d) continue;
      const big = gs.reduce((a, b) => ((b.properties.area_sqkm || 0) > (a.properties.area_sqkm || 0) ? b : a));
      const pr = big.properties;
      let n, ty;
      if (MERGE[c]) {
        n = MERGE_TR[k] || String(k).replace(/ \((Region|Region [IVX-]+[AB]?)\)$/, "").replace(/ \(Region [IVX-]+[AB]?\)$/, "");
        ty = MERGE_TYPE[c];
        if (c === "GBR" && /Scotland|Wales|Northern Ireland/.test(k)) ty = "Ülke";
        if (c === "AZE" && /Naxçıvan/.test(k)) ty = "Özerk cumhuriyet";
        if (c === "FRA" && /Guyane|Martinique|Guadeloupe|Réunion|Mayotte/.test(k)) ty = "Deniz aşırı bölge";
      } else {
        const raw = NAME_FIX[pr.name_tr] || pr.name_tr || pr.name_en || pr.name;
        n = raw.replace(SUFFIX, "").trim() || raw; n = NAME_FIX[n] || n;
        ty = (TYPE_BY_COUNTRY[c] && TYPE_BY_COUNTRY[c][pr.type_en]) || TYPE_TR[pr.type_en] || "Bölge";
        if (c === "RUS" && /Okrug/.test(raw)) ty = "Özerk okrug";
        if (c === "RUS" && /Cumhuriyeti/.test(raw)) ty = "Cumhuriyet";
        if (c === "RUS" && /Krayı/.test(raw)) ty = "Kray";
        if (c === "RUS" && /Oblastı/.test(raw) && !/Özerk/.test(raw)) ty = "Oblast";
        if (/^Özerk/.test(ty)) n = n.replace(/ Özerk$/, "");
        const fx = ISO_FIX[pr.iso_3166_2]; if (fx) [n, ty] = fx;
      }
      // etiket noktası: birleşik bölgede ağırlık merkezi (içindeyse), değilse en büyük birimin noktası
      let lp = [pr.longitude, pr.latitude];
      if (gs.length > 1) { const ct = d3.geoCentroid(merged); if (d3.geoContains(merged, ct)) lp = ct; }
      const xy = P(lp[0], lp[1]); if (!xy) continue;
      const a = Math.round(gs.reduce((s, g) => s + (g.properties.area_sqkm || 0), 0));
      const code = MERGE[c] ? c + ":" + n : (pr.iso_3166_2 || "").replace(/[~\t]/g, "") || c + ":" + n;
      regs.push([n, tIdx(ty), xy[0], xy[1], d, a, code]);
    }
    regs.sort((p, q) => q[5] - p[5]);
    const geomOf = new Map(); for (const [k, gs] of groups) for (const g of gs) geomOf.set(g, k);
    const mesh = topo.mesh(rTopo, { type: "GeometryCollection", geometries: list }, (a, b) => a !== b && geomOf.get(a) !== geomOf.get(b));
    const m = compact(pathGen(mesh));
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const r of regs) { const re = /M(-?[\d.]+)[ ,]?(-?[\d.]+)/g; let mm; while ((mm = re.exec(r[4]))) { const x = +mm[1], y = +mm[2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } x0 = Math.min(x0, r[2]); x1 = Math.max(x1, r[2]); y0 = Math.min(y0, r[3]); y1 = Math.max(y1, r[3]); }
    const tc = {}; regs.forEach((r) => (tc[r[1]] = (tc[r[1]] || 0) + 1));
    const main = types[+Object.keys(tc).sort((p, q) => tc[q] - tc[p])[0]];
    const data = { t: types, r: regs, m };
    const js = `/* generated by tools/build_regions.js — Natural Earth (public domain) */\nBOLGE_YUKLE(${JSON.stringify(c)},${JSON.stringify(data)});\n`;
    fs.writeFileSync(path.join(outDir, "bolge", c + ".js"), js);
    total += js.length;
    index[c] = [regs.length, main, Math.floor(x0), Math.floor(y0), Math.ceil(x1), Math.ceil(y1), Math.round(js.length / 1024)];
  }
  const idx = `/* generated by tools/build_regions.js — ülke: [bölge sayısı, ana tür, x0, y0, x1, y1, KB] */\nwindow.BOLGE_INDEX=${JSON.stringify(index)};\n`;
  fs.writeFileSync(path.join(outDir, "bolge-index.js"), idx);
  const big = Object.entries(index).sort((a, b) => b[1][6] - a[1][6]).slice(0, 12).map(([k, v]) => `${k} ${v[0]} ${v[6]}K`).join(", ");
  console.log(`ülke ${Object.keys(index).length}, bölge ${Object.values(index).reduce((s, v) => s + v[0], 0)}, toplam ${(total / 1024).toFixed(0)}K, dizin ${(idx.length / 1024).toFixed(1)}K | en büyükler: ${big}`);
}

main(...process.argv.slice(2, 4)).catch((e) => { console.error(e); process.exit(1); });

#!/usr/bin/env node
/* Builds js/dunya-geo.js: an atlas-style political world map in projected SVG paths
   (Winkel Tripel, centred near Turkey, Antarctica left out).

   Inputs (downloaded once, not committed), all public domain Natural Earth data
   (github.com/nvkelso/natural-earth-vector) plus Turkey's provinces:
     ne_10m_admin_0_countries_tur.*      10m_cultural (Turkey's point of view: KKTC, Crimea in Ukraine)
     ne_50m_lakes.geojson                geojson/
     ne_50m_rivers_lake_centerlines.geojson
     ne_50m_populated_places_simple.geojson
     ne_110m_admin_0_countries.geojson   (low-detail land for the coastal water lines)
     tr-cities.json                      github.com/cihadturhan/tr-geojson (geo/tr-cities-utf8.json)

   Tools: npm i mapshaper d3-geo d3-geo-projection topojson-client
   usage: node tools/build_world.js <natural-earth-dir> <tr-cities.json> js/dunya-geo.js
*/
const fs = require("fs");
const ms = require("mapshaper");
const d3 = require("d3-geo");
const { geoWinkel3 } = require("d3-geo-projection");
const topo = require("topojson-client");

const W = 1000;
const LON0 = 10; // orta boylam: Türkiye ortaya yakın; kesim 170°B'de, Çukotka bölünmez

// Oyunda alışılmış kısa adlar (Natural Earth'ün NAME_TR'si uzun ya da resmî kaldığında)
const SHORT = {
  USA: "ABD", GBR: "Birleşik Krallık", CHN: "Çin", TWN: "Tayvan", CZE: "Çekya", ZAF: "Güney Afrika",
  COD: "Kongo DC", COG: "Kongo", CAF: "Orta Afrika C.", ARE: "BAE", DOM: "Dominik C.", CYN: "KKTC",
  CYP: "Güney Kıbrıs", PNG: "Papua Yeni Gine", BIH: "Bosna-Hersek", SAH: "Batı Sahra", FLK: "Falkland Adaları",
  SDS: "Güney Sudan", GNQ: "Ekvator Ginesi", TTO: "Trinidad ve Tobago", SLB: "Solomon Adaları", BLR: "Belarus",
  PSX: "Filistin", KOS: "Kosova", MKD: "Kuzey Makedonya", ATF: "Fransız Güney Toprakları", SGS: "Güney Georgia",
  HMD: "Heard Adası", IOT: "Chagos Adaları", IOA: "Avustralya Hint Okyanusu Toprakları", VGB: "Britanya Virjin Adaları",
  VIR: "ABD Virjin Adaları", UMI: "ABD Küçük Adaları", WLF: "Wallis ve Futuna", STP: "São Tomé", VCT: "Saint Vincent",
  KNA: "Saint Kitts", SWZ: "Esvatini", TLS: "Doğu Timor", FSM: "Mikronezya", BHS: "Bahamalar",
};
// Haritada anlamı olmayan minik ada ve resif kümeleri (çoğu nokta olarak bile görünmez)
const DROP = new Set(["ATA", "PGA", "SCR", "CLP", "CSI", "ATC", "UMI", "BLM", "IOA", "HMD"]);
// Adı yazılmayan küçük ya da sahipsiz parçalar
const NOLABEL = new Set(["BRI", "BRT", "ALD"]);
// Minik devletler ve adalar: adları ancak çok yakınlaşınca yazılır
const MICRO = new Set(["VAT", "SMR", "MCO", "AND", "LIE", "JEY", "GGY", "IMN", "GIB", "MLT", "FRO", "LUX", "SGP", "BHR", "HKG", "MAC", "AIA", "ABW", "CUW", "SXM", "MAF", "KNA", "ATG", "DMA", "LCA", "VCT", "GRD", "BRB", "VGB", "VIR", "TCA", "CYM", "MSR", "SPM", "NFK", "PCN", "SHN", "COM", "STP", "SYC", "MUS", "MDV", "PLW", "FSM", "MHL", "NRU", "TUV", "KIR", "WSM", "TON", "NIU", "COK", "WLF", "ASM", "GUM", "MNP"]);
// Küçük egemenlik alanları ana ülkeye katılır (Kıbrıs'taki İngiliz üsleri, Guantanamo)
const JOIN = { ESB: "GBR", WSB: "GBR", USG: "USA" };
// Başkentlerin Türkçe adları (yalnız farklı olanlar)
const CAP_TR = {
  Vienna: "Viyana", Brussels: "Brüksel", Sofia: "Sofya", Beijing: "Pekin", "København": "Kopenhag", Prague: "Prag",
  Algiers: "Cezayir", Cairo: "Kahire", Athens: "Atina", Tehran: "Tahran", Baghdad: "Bağdat", Rome: "Roma",
  "Nur-Sultan": "Astana", "Kuwait City": "Kuveyt", Beirut: "Beyrut", Tripoli: "Trablus", Luxembourg: "Lüksemburg",
  "Chișinău": "Kişinev", "Mexico City": "Meksiko", Skopje: "Üsküp", Ulaanbaatar: "Ulanbatur", Warsaw: "Varşova",
  Lisbon: "Lizbon", Bucharest: "Bükreş", Moscow: "Moskova", Riyadh: "Riyad", Belgrade: "Belgrad", Damascus: "Şam",
  Ashgabat: "Aşkabat", Tunis: "Tunus", Kyiv: "Kiev", "Washington,  D.C.": "Washington", "Washington, D.C.": "Washington",
  Tashkent: "Taşkent", Sanaa: "Sana", Muscat: "Maskat", "Abu Dhabi": "Abu Dabi", Yerevan: "Erivan", Baku: "Bakü",
  Tbilisi: "Tiflis", Bishkek: "Bişkek", Dushanbe: "Duşanbe", Kabul: "Kabil", Islamabad: "İslamabad",
  "New Delhi": "Yeni Delhi", Dhaka: "Dakka", Kathmandu: "Katmandu", Seoul: "Seul", Naypyidaw: "Neypyido",
  Jakarta: "Cakarta", Singapore: "Singapur", Canberra: "Kanberra", Ottawa: "Ottava", Caracas: "Karakas",
  "Brasília": "Brasilia", "N'Djamena": "Ncamena", Khartoum: "Hartum", Djibouti: "Cibuti", Mogadishu: "Mogadişu",
  Kinshasa: "Kinşasa", Brazzaville: "Brazavil", Accra: "Akra", "Yaoundé": "Yaunde", London: "Londra",
  "Reykjavík": "Reykjavik", Stockholm: "Stokholm", Budapest: "Budapeşte", Sarajevo: "Saraybosna", Pristina: "Priştine",
  Tirana: "Tiran", Nicosia: "Lefkoşa", Havana: "Havana", Bogota: "Bogota", "Guatemala City": "Guatemala",
  "Panama City": "Panama", "Asunción": "Asunción", Pyongyang: "Pyongyang", Taipei: "Taipei", Kigali: "Kigali",
};
// Başkent seçimi: birden çok başkentli ülkeler ve Natural Earth'te eksik/eski olanlar
const CAP_PICK = { BOL: "La Paz", CIV: "Yamoussoukro", ZAF: "Pretoria", NLD: "Amsterdam" };
const CAP_FIX = { TZA: [35.74, -6.17, "Dodoma"], BEN: [2.605, 6.497, "Porto-Novo"], CYN: [33.37, 35.18, "Lefkoşa"] };
const CAP_SKIP = new Set(["ISR", "PSX", "SOL", "VAT", "MCO", "SMR", "AND", "LIE", "BMU"]);
// Deniz ve okyanus adları: [boylam, enlem, ad, sınıf (1 okyanus · 2 deniz · 3 küçük), ikinci nokta (yön için)]
const SEAS = [
  [-138, 4, "BÜYÜK OKYANUS", 1], [-40, 31, "ATLAS OKYANUSU", 1], [-15, -37.5, "ATLAS OKYANUSU", 1],
  [80, -21, "HİNT OKYANUSU", 1], [110, -51, "GÜNEY OKYANUSU", 1],
  [17, 34.2, "Akdeniz", 2], [34.5, 43.2, "Karadeniz", 2], [50.6, 42.2, "Hazar Denizi", 3, 51.6, 38.6],
  [35.6, 25.3, "Kızıldeniz", 3, 39.6, 18.6], [50.9, 27.6, "Basra Körfezi", 3], [64, 15, "Umman Denizi", 2],
  [89, 15, "Bengal Körfezi", 2], [114, 13, "Güney Çin Denizi", 2], [126.5, 28.5, "Doğu Çin Denizi", 3],
  [135, 40.5, "Japon Denizi", 3], [149, 54, "Okhotsk Denizi", 2], [3.5, 56.3, "Kuzey Denizi", 3],
  [19.6, 57.6, "Baltık Denizi", 3, 20.6, 60.5], [2, 68, "Norveç Denizi", 2], [40, 73.5, "Barents Denizi", 2],
  [-90, 25.3, "Meksika Körfezi", 2], [-75, 15, "Karayip Denizi", 2], [-85.5, 59.5, "Hudson Körfezi", 3],
  [-54, 58.5, "Labrador Denizi", 3], [3, 1.5, "Gine Körfezi", 2], [155, -16, "Mercan Denizi", 2],
  [160, -38, "Tasman Denizi", 2], [134, -10, "Arafura Denizi", 3], [24.9, 38.8, "Ege Denizi", 3, 25.4, 36.8],
  [16.2, 42.9, "Adriyatik", 3, 18.3, 41.3], [18.4, 37.2, "İyon Denizi", 3], [28.1, 40.75, "Marmara", 3],
  [48.5, 12.6, "Aden Körfezi", 3], [41.5, -18.5, "Mozambik Kanalı", 3, 42.2, -21.5], [-60, -45, "Arjantin Havzası", 3],
];
const PLATES = ["Adana","Adıyaman","Afyonkarahisar","Ağrı","Amasya","Ankara","Antalya","Artvin","Aydın","Balıkesir",
"Bilecik","Bingöl","Bitlis","Bolu","Burdur","Bursa","Çanakkale","Çankırı","Çorum","Denizli","Diyarbakır","Edirne",
"Elazığ","Erzincan","Erzurum","Eskişehir","Gaziantep","Giresun","Gümüşhane","Hakkari","Hatay","Isparta","Mersin",
"İstanbul","İzmir","Kars","Kastamonu","Kayseri","Kırklareli","Kırşehir","Kocaeli","Konya","Kütahya","Malatya",
"Manisa","Kahramanmaraş","Mardin","Muğla","Muş","Nevşehir","Niğde","Ordu","Rize","Sakarya","Samsun","Siirt","Sinop",
"Sivas","Tekirdağ","Tokat","Trabzon","Tunceli","Şanlıurfa","Uşak","Van","Yozgat","Zonguldak","Aksaray","Bayburt",
"Karaman","Kırıkkale","Batman","Şırnak","Bartın","Ardahan","Iğdır","Yalova","Karabük","Kilis","Osmaniye","Düzce"];
const ALIAS = { Afyon: "Afyonkarahisar" };

/* d3 küresel çokgenlerde dış halkayı saat yönünde ister; ters dönmüş (alanı yarım küreden büyük) çokgenleri çevirir */
function rewind(gj) {
  const fixPoly = (rings) => (d3.geoArea({ type: "Polygon", coordinates: rings }) > 2 * Math.PI ? rings.map((r) => r.slice().reverse()) : rings);
  const fixGeom = (g) => {
    if (!g) return g;
    if (g.type === "Polygon") g.coordinates = fixPoly(g.coordinates);
    else if (g.type === "MultiPolygon") g.coordinates = g.coordinates.map(fixPoly);
    return g;
  };
  for (const f of gj.features || []) fixGeom(f.geometry);
  return gj;
}

async function run(cmd, files) { return ms.applyCommands(cmd, files || {}); }
const readJSON = (s) => JSON.parse(s);

/* d3'ün mutlak yolunu kısa göreli yola çevirir (0,1 birim çözünürlük) */
function compact(d) {
  if (!d) return "";
  let out = "", px = 0, py = 0, prevTok = "";
  const num = (v) => { const s = (v / 10).toString(); return s.replace(/^(-?)0\./, "$1."); };
  // prevTok "" = hemen önce bir komut harfi yazıldı, ayırıcı gerekmez
  const push = (tok) => {
    if (prevTok && tok[0] !== "-" && !(tok[0] === "." && prevTok.includes("."))) out += " ";
    out += tok; prevTok = tok;
  };
  const re = /([MLZ])([^MLZ]*)/g;
  let m, inL = false;
  while ((m = re.exec(d))) {
    const c = m[1];
    if (c === "Z") { out += "z"; inL = false; prevTok = ""; continue; }
    const nums = m[2].split(/[ ,]+/).filter(Boolean).map(Number);
    for (let i = 0; i + 1 < nums.length; i += 2) {
      const x = Math.round(nums[i] * 10), y = Math.round(nums[i + 1] * 10);
      if (c === "M" && i === 0) { out += "M"; prevTok = ""; push(String(x / 10).replace(/^(-?)0\./, "$1.")); push(String(y / 10).replace(/^(-?)0\./, "$1.")); px = x; py = y; inL = false; continue; }
      const dx = x - px, dy = y - py;
      if (!dx && !dy) continue;
      if (!inL) { out += "l"; prevTok = ""; inL = true; }
      push(num(dx)); push(num(dy)); px = x; py = y;
    }
  }
  // tek noktalık parçaları at
  return out.replace(/M[^Mlz]*z/g, "").replace(/M[^Ml]*(?=M|$)/g, "");
}

/* Büyük çizgi katmanlarını bölgelere ayırır: tarayıcı her ekran karesinde yalnız o bölgenin
   çizgilerini işler, kaydırma ve yakınlaştırma hızlanır. Çizgiler en çok `cut` noktalık parçalara
   bölünür (cut = 0: parçalar bölünmez), parçalar orta noktalarının düştüğü hücrede toplanır. */
function tiles(d, cut, cw = 125, ch = 100) {
  if (!d) return [];
  const cells = new Map();
  const add = (pts, closed) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const key = Math.floor((x0 + x1) / 2 / cw) + ":" + Math.floor((y0 + y1) / 2 / ch);
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push("M" + pts.map((p) => p.join(",")).join("L") + (closed ? "Z" : ""));
  };
  const re = /M([^M]*)/g;
  let m;
  while ((m = re.exec(d))) {
    const body = m[1], closed = /Z\s*$/.test(body);
    const pts = body.replace(/Z/g, "").split("L").map((t) => t.split(",").map(Number)).filter((p) => p.length === 2 && !isNaN(p[0]));
    if (pts.length < 2) continue;
    if (!cut) { add(pts, closed); continue; }
    if (closed) pts.push(pts[0]);
    for (let i = 0; i < pts.length - 1; i += cut) add(pts.slice(i, i + cut + 1), false);
  }
  return [...cells.keys()].sort().map((k) => compact(cells.get(k).join(""))).filter(Boolean);
}

async function main(neDir, trFile, outFile) {
  /* ---------- ülkeler (topoloji korunarak sadeleşir) ---------- */
  const fields = "ADM0_A3,NAME_TR,NAME,MAPCOLOR7,LABELRANK,LABEL_X,LABEL_Y,POP_EST,CONTINENT,TYPE,SOV_A3";
  let o = await run(`-i ${neDir}/ne_10m_admin_0_countries_tur.shp encoding=utf8 -rename-layers countries -filter "ADM0_A3 != 'ATA'" -filter-fields ${fields} -simplify weighted interval=5200 keep-shapes -filter-islands min-area=25km2 -o format=topojson quantization=400000 out.json`);
  const cTopo = readJSON(o["out.json"]);
  const cFeat = rewind(topo.feature(cTopo, cTopo.objects.countries)).features;
  const borders = topo.mesh(cTopo, cTopo.objects.countries, (a, b) => a !== b && JOIN[a.properties.ADM0_A3] !== b.properties.ADM0_A3 && JOIN[b.properties.ADM0_A3] !== a.properties.ADM0_A3);
  const coast = topo.mesh(cTopo, cTopo.objects.countries, (a, b) => a === b);

  // ham veriden (adalar silinmeden) küçük ülkelerin noktası
  o = await run(`-i ${neDir}/ne_10m_admin_0_countries_tur.shp encoding=utf8 -filter-fields ADM0_A3,LABEL_X,LABEL_Y -o format=json out.json`);
  const rawPts = {}; for (const r of readJSON(o["out.json"])) rawPts[r.ADM0_A3] = [r.LABEL_X, r.LABEL_Y];

  /* ---------- izdüşüm ---------- */
  const proj = geoWinkel3().rotate([-LON0, 0]).precision(0.45);
  proj.fitWidth(W, { type: "Sphere" });
  // dikey kırpma: kara parçalarının en üst ve en alt noktası (biraz pay ile)
  let yMin = Infinity, yMax = -Infinity;
  const scan = (c) => { if (typeof c[0] === "number") { const p = proj(c); if (p) { yMin = Math.min(yMin, p[1]); yMax = Math.max(yMax, p[1]); } } else c.forEach(scan); };
  cFeat.forEach((f) => f.geometry && scan(f.geometry.coordinates));
  const padT = 10, padB = 12;
  const t = proj.translate();
  proj.translate([t[0], t[1] - (yMin - padT)]);
  const H = Math.round((yMax - yMin + padT + padB) * 10) / 10;
  proj.clipExtent([[0, 0], [W, H]]);
  const path = d3.geoPath(proj).digits(2);
  const P = (lon, lat) => { const p = proj([lon, lat]); return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]; };

  /* ---------- başkentler ---------- */
  o = await run(`-i ${neDir}/ne_50m_populated_places_simple.geojson -filter "adm0cap == 1" -filter-fields name,adm0_a3,featurecla,pop_max,latitude,longitude -o format=json out.json`);
  const capsRaw = {};
  for (const r of readJSON(o["out.json"])) {
    if (r.featurecla !== "Admin-0 capital") continue;
    const a3 = r.adm0_a3; if (CAP_SKIP.has(a3)) continue;
    if (CAP_PICK[a3] && CAP_PICK[a3] !== r.name) continue;
    if (!capsRaw[a3] || r.pop_max > capsRaw[a3].pop_max) capsRaw[a3] = r;
  }
  const caps = {};
  for (const a3 in capsRaw) { const r = capsRaw[a3]; caps[a3] = [...P(r.longitude, r.latitude), CAP_TR[r.name] || r.name]; }
  for (const a3 in CAP_FIX) { const [lon, lat, n] = CAP_FIX[a3]; caps[a3] = [...P(lon, lat), n]; }

  /* ---------- ülke listesi ---------- */
  const byId = new Map();
  for (const f of cFeat) {
    const pr = f.properties, a3 = JOIN[pr.ADM0_A3] || pr.ADM0_A3;
    if (!byId.has(a3)) byId.set(a3, { pr: null, geoms: [] });
    const e = byId.get(a3);
    if (!JOIN[pr.ADM0_A3]) e.pr = pr;
    if (f.geometry) e.geoms.push(f.geometry);
  }
  const countries = [];
  for (const [a3, e] of byId) {
    const pr = e.pr; if (!pr || DROP.has(a3)) continue;
    const polys = [];
    for (const g of e.geoms) { if (g.type === "Polygon") polys.push(g.coordinates); else if (g.type === "MultiPolygon") polys.push(...g.coordinates); }
    const d = polys.length ? compact(path({ type: "MultiPolygon", coordinates: polys })) : "";
    const lp = rawPts[a3] || [pr.LABEL_X, pr.LABEL_Y];
    const [x, y] = P(lp[0], lp[1]);
    const c = { id: a3, n: SHORT[a3] || pr.NAME_TR || pr.NAME, d, x, y, c: pr.CONTINENT || "", pop: Math.round(pr.POP_EST || 0), r: NOLABEL.has(a3) ? 10 : MICRO.has(a3) ? Math.max(8, pr.LABELRANK || 9) : pr.LABELRANK || 9, m: pr.MAPCOLOR7 || 1 };
    if (!d) c.dot = 1; // haritada çizilemeyecek kadar küçük: nokta olarak gösterilir
    if (caps[a3]) c.cap = caps[a3];
    if (y < 0 || y > H) continue;
    countries.push(c);
  }
  countries.sort((a, b) => (a.id < b.id ? -1 : 1));

  /* ---------- düşük ayrıntılı kara (kıyı su çizgileri için) ---------- */
  o = await run(`-i ${neDir}/ne_110m_admin_0_countries.geojson -filter "ADM0_A3 != 'ATA'" -dissolve -simplify 22% -filter-islands min-area=2500km2 -o format=geojson out.json`);
  const landLo = rewind(readJSON(o["out.json"]));

  /* ---------- göller ---------- */
  o = await run(`-i ${neDir}/ne_50m_lakes.geojson -each "A=this.area" -filter "A > 5.5e9 || name == 'Lake Van' || name == 'Lake Tuz' || name == 'Lake Urmia' || name == 'Lake Sevan'" -simplify interval=3500 keep-shapes -o format=geojson out.json`);
  const lakes = rewind(readJSON(o["out.json"]));
  const lakeLbl = [];
  for (const f of lakes.features) {
    const pr = f.properties, big = pr.A > 2.4e10 || /Van|Tuz/.test(pr.name || "");
    if (!big || !pr.name_tr) continue;
    let n = pr.name_tr.replace(/ Gölü$/, "");
    if (/Aral/.test(n)) continue;
    n = /Göl|Deniz|Rezervuar/.test(n) ? n : n + " Gölü";
    const ctr = d3.geoCentroid(f);
    lakeLbl.push([...P(ctr[0], ctr[1]), n, pr.A > 6e10 ? 1 : 2]);
  }
  o = await run(`-i ${neDir}/ne_50m_lakes.geojson -filter "/Aral/.test(name || '')" -simplify interval=3500 -o format=geojson out.json`);
  const aral = rewind(readJSON(o["out.json"]));
  for (const f of aral.features) { const ctr = d3.geoCentroid(f); if (/North/.test(f.properties.name)) lakeLbl.push([...P(ctr[0] + 0.6, ctr[1] - 1.4), "Aral Gölü", 2]); }
  lakes.features.push(...aral.features);

  /* ---------- nehirler ---------- */
  o = await run(`-i ${neDir}/ne_50m_rivers_lake_centerlines.geojson -filter "featurecla == 'River' && scalerank <= 4" -simplify interval=4500 -o format=geojson out.json`);
  const rivers = readJSON(o["out.json"]);
  const rv = [[], []];
  for (const f of rivers.features) {
    const g = f.geometry; if (!g) continue;
    const lines = g.type === "LineString" ? [g.coordinates] : g.coordinates;
    rv[f.properties.scalerank <= 2 ? 0 : 1].push(...lines);
  }

  /* ---------- Türkiye'nin illeri ---------- */
  const trRaw = fs.readFileSync(trFile, "utf8");
  o = await run(`-i tr.json -rename-layers iller -simplify weighted interval=1400 keep-shapes -o format=topojson quantization=200000 out.json`, { "tr.json": trRaw });
  const tTopo = readJSON(o["out.json"]);
  const tFeat = rewind(topo.feature(tTopo, tTopo.objects.iller)).features;
  const provs = tFeat.map((f) => {
    const nm = ALIAS[f.properties.name] || f.properties.name, id = PLATES.indexOf(nm) + 1;
    if (!id) throw new Error("il bulunamadı: " + nm);
    return { id, d: compact(path(f)) };
  }).sort((a, b) => a.id - b.id);
  if (provs.length !== 81) throw new Error("il sayısı " + provs.length);
  const provBorders = compact(path(topo.mesh(tTopo, tTopo.objects.iller, (a, b) => a !== b)));

  /* ---------- deniz adları, ağ, kenar ---------- */
  const seas = SEAS.map(([lon, lat, n, cls, lon2, lat2]) => {
    if (lon2 == null) return [...P(lon, lat), n, cls];
    const a = proj([lon, lat]), b = proj([lon2, lat2]);
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    return [Math.round((a[0] + b[0]) * 5) / 10, Math.round((a[1] + b[1]) * 5) / 10, n, cls, Math.round(ang)];
  });
  const grat = path(d3.geoGraticule().stepMinor([15, 15]).extentMinor([[-180, -80], [180, 80.001]])());
  const edge = compact(path({ type: "Sphere" }));

  const out = {
    w: W, h: H, lon0: LON0, proj: "winkel3",
    countries,
    borders: tiles(path(borders), 48), coast: tiles(path(coast), 48), coastLo: tiles(path(landLo), 48),
    lakes: [compact(path(lakes))], lakeLbl, // göller tek parça: adacıkların delikleri ayrı hücreye düşmesin
    rivers: rv.map((ls) => tiles(path({ type: "MultiLineString", coordinates: ls }), 48)),
    seas, grat: tiles(grat, 24, 250, 250), edge,
    tr: { provs, borders: provBorders, ankara: P(32.86, 39.93) },
    focus: { eu: [...P(24, 45), 2.4], tr: [...P(35, 39), 6] },
    orn: { rose: P(-146, 37), cart: P(-123, -43) }, // pusula gülü ve başlık kartuşu (Büyük Okyanus'un boş kısmı)
  };
  const js = "/* generated by tools/build_world.js — do not edit by hand. Natural Earth (public domain), il sınırları: cihadturhan/tr-geojson */\nwindow.WORLD_GEO=" + JSON.stringify(out) + ";\n";
  fs.writeFileSync(outFile, js);
  const sz = (s) => (s.length / 1024).toFixed(0) + "K";
  console.log("wrote", outFile, sz(js), "H=", H, "countries", countries.length, "dots", countries.filter((c) => c.dot).length,
    "| fills", sz(countries.map((c) => c.d).join("")), "borders", sz(out.borders.join("")), "coast", sz(out.coast.join("")), "coastLo", sz(out.coastLo.join("")),
    "lakes", sz(out.lakes.join("")), "rivers", sz(out.rivers.flat().join("")), "provs", sz(provs.map((p) => p.d).join("") + provBorders), "grat", sz(out.grat.join("")),
    "| parça", out.borders.length, out.coast.length, out.coastLo.length, out.lakes.length, out.rivers.map((r) => r.length).join("+"), out.grat.length);
}

main(...process.argv.slice(2, 5)).catch((e) => { console.error(e); process.exit(1); });

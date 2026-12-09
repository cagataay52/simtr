/* SANDIK — statik oyun verileri.
   Nüfuslar yaklaşık (bin kişi). Eğilim eksenleri -1..+1:
   e = ekonomi (devletçi − / serbest piyasa +)
   s = toplum (özgürlükçü − / muhafazakâr +)
   g = yönetim (yerelci − / merkeziyetçi +)
   Parti ve lider tanımları (AI_PARTIES) kendi partisini kuran oyuncu için kurgusal yedek olarak ve
   eski kayıtlar için durur; yeni oyunlar gerçek partilerle (js/gercek.js, REAL_PARTIES) başlar. */

const REGIONS = ["Marmara", "Ege", "Akdeniz", "İç Anadolu", "Karadeniz", "Doğu Anadolu", "Güneydoğu Anadolu"];

// [plaka, nüfus(bin), bölge, e, s, g, kalkınma, etiketler]
// etiketler: S sahil, T tarım, I sanayi, U turizm, E üniversite
const PROVINCE_ROWS = [
  [1, 2270, 2, 0.0, 0.0, -0.1, 66, "TIS"], [2, 635, 6, 0.0, 0.5, -0.2, 46, "T"],
  [3, 745, 1, 0.1, 0.6, 0.5, 58, "TI"], [4, 510, 5, -0.1, 0.2, -0.7, 32, "T"],
  [5, 338, 4, 0.0, 0.4, 0.4, 58, "T"], [6, 5800, 3, 0.1, 0.0, 0.4, 92, "IE"],
  [7, 2700, 2, 0.2, -0.2, 0.2, 78, "SUT"], [8, 170, 4, -0.1, 0.0, 0.3, 60, "S"],
  [9, 1160, 1, 0.0, -0.5, 0.1, 68, "STU"], [10, 1260, 0, 0.1, 0.0, 0.3, 68, "STU"],
  [11, 230, 0, 0.1, 0.2, 0.3, 70, "I"], [12, 285, 5, 0.0, 0.6, -0.3, 40, "T"],
  [13, 355, 5, 0.0, 0.4, -0.5, 36, "T"], [14, 320, 4, 0.1, 0.4, 0.5, 70, "UE"],
  [15, 275, 2, 0.1, 0.4, 0.4, 62, "T"], [16, 3220, 0, 0.4, 0.2, 0.3, 82, "IS"],
  [17, 560, 0, 0.0, -0.4, 0.2, 70, "SUE"], [18, 200, 3, 0.1, 0.7, 0.6, 54, "T"],
  [19, 525, 4, 0.1, 0.6, 0.5, 56, "TI"], [20, 1060, 1, 0.4, 0.1, 0.3, 72, "IU"],
  [21, 1820, 6, -0.3, 0.3, -0.8, 46, "T"], [22, 415, 0, 0.0, -0.5, 0.3, 70, "TE"],
  [23, 590, 5, 0.1, 0.6, 0.4, 58, "E"], [24, 240, 5, 0.0, 0.4, 0.4, 58, "T"],
  [25, 750, 5, 0.1, 0.7, 0.5, 54, "E"], [26, 920, 3, 0.1, -0.4, 0.2, 80, "IE"],
  [27, 2160, 6, 0.5, 0.5, 0.2, 64, "I"], [28, 450, 4, 0.0, 0.4, 0.4, 54, "ST"],
  [29, 145, 4, 0.1, 0.6, 0.5, 50, "T"], [30, 280, 5, -0.3, 0.2, -0.9, 34, ""],
  [31, 1540, 2, 0.0, 0.0, 0.0, 58, "STI"], [32, 445, 2, 0.1, 0.5, 0.5, 66, "TE"],
  [33, 1920, 2, 0.1, -0.2, -0.2, 66, "STI"], [34, 15650, 0, 0.3, 0.0, 0.1, 95, "ISUE"],
  [35, 4480, 1, 0.0, -0.6, 0.0, 88, "ISUE"], [36, 275, 5, -0.1, 0.2, 0.0, 44, "T"],
  [37, 380, 4, 0.1, 0.5, 0.5, 56, "ST"], [38, 1450, 3, 0.5, 0.6, 0.5, 70, "I"],
  [39, 370, 0, 0.0, -0.5, 0.2, 70, "TI"], [40, 245, 3, -0.1, 0.1, 0.3, 56, "T"],
  [41, 2100, 0, 0.2, 0.3, 0.3, 85, "IS"], [42, 2320, 3, 0.3, 0.7, 0.4, 68, "TI"],
  [43, 580, 1, 0.1, 0.6, 0.5, 62, "I"], [44, 740, 5, 0.1, 0.5, 0.3, 58, "T"],
  [45, 1470, 1, 0.1, 0.1, 0.3, 68, "TI"], [46, 1120, 2, 0.2, 0.6, 0.5, 54, "I"],
  [47, 870, 6, -0.2, 0.3, -0.6, 42, "T"], [48, 1050, 1, 0.1, -0.5, 0.1, 74, "SU"],
  [49, 400, 5, -0.2, 0.3, -0.7, 32, "T"], [50, 310, 3, 0.2, 0.4, 0.4, 58, "UT"],
  [51, 365, 3, 0.1, 0.4, 0.4, 54, "T"], [52, 765, 4, 0.0, 0.4, 0.4, 54, "ST"],
  [53, 345, 4, 0.2, 0.7, 0.5, 62, "ST"], [54, 1100, 0, 0.2, 0.5, 0.4, 70, "I"],
  [55, 1370, 4, 0.1, 0.4, 0.4, 64, "SIT"], [56, 330, 6, -0.1, 0.4, -0.6, 38, "T"],
  [57, 220, 4, 0.0, 0.1, 0.3, 54, "ST"], [58, 640, 3, 0.0, 0.5, 0.6, 56, "T"],
  [59, 1170, 0, 0.1, -0.3, 0.2, 76, "IS"], [60, 600, 4, 0.0, 0.4, 0.4, 52, "T"],
  [61, 820, 4, 0.2, 0.4, 0.5, 66, "SE"], [62, 85, 5, -0.7, -0.7, -0.5, 56, ""],
  [63, 2170, 6, 0.0, 0.6, -0.2, 40, "T"], [64, 375, 1, 0.2, 0.2, 0.3, 64, "I"],
  [65, 1130, 5, -0.2, 0.3, -0.7, 38, "T"], [66, 420, 3, 0.0, 0.6, 0.6, 48, "T"],
  [67, 590, 4, -0.4, 0.0, 0.3, 62, "IS"], [68, 435, 3, 0.1, 0.6, 0.5, 54, "T"],
  [69, 85, 4, 0.0, 0.7, 0.6, 48, "T"], [70, 260, 3, 0.2, 0.5, 0.4, 60, "TI"],
  [71, 280, 3, -0.1, 0.5, 0.6, 58, "I"], [72, 630, 6, -0.2, 0.4, -0.7, 42, "I"],
  [73, 560, 6, -0.3, 0.2, -0.8, 34, ""], [74, 205, 4, 0.0, 0.2, 0.3, 58, "S"],
  [75, 92, 5, -0.2, 0.0, -0.1, 44, "T"], [76, 205, 5, 0.0, 0.3, 0.0, 44, "T"],
  [77, 300, 0, 0.1, -0.1, 0.2, 74, "S"], [78, 250, 4, -0.1, 0.4, 0.4, 62, "I"],
  [79, 155, 6, 0.1, 0.5, 0.3, 46, "T"], [80, 560, 2, 0.0, 0.5, 0.6, 54, "I"],
  [81, 410, 4, 0.1, 0.6, 0.5, 62, "I"],
];

const METROS = new Set([1, 6, 7, 9, 10, 16, 20, 21, 25, 26, 27, 31, 33, 34, 35, 38, 41, 42, 44, 45, 46, 47, 48, 52, 54, 55, 59, 61, 63, 65]);

const ISSUES = {
  ekonomi: "Ekonomi ve hayat pahalılığı",
  issizlik: "İşsizlik",
  egitim: "Eğitim",
  saglik: "Sağlık",
  ulasim: "Ulaşım ve trafik",
  konut: "Konut ve kira",
  tarim: "Tarım ve köylü",
  cevre: "Çevre ve iklim",
  adalet: "Adalet ve hukuk",
  genclik: "Gençlik ve teknoloji",
};

/* İl nesneleri: geo + statik veri + türetilmiş sorunlar */
const PROVS = {};
(function buildProvs() {
  const geoById = {};
  for (const p of TR_GEO.provinces) geoById[p.id] = p;
  for (const [id, pop, reg, e, s, g, dev, tags] of PROVINCE_ROWS) {
    const geo = geoById[id];
    const metro = METROS.has(id);
    const iw = {
      ekonomi: 1.0,
      issizlik: 0.55 + (70 - dev) / 60 + (tags.includes("I") ? 0.15 : 0),
      egitim: 0.55 + (tags.includes("E") ? 0.35 : 0) + (60 - dev) / 120,
      saglik: 0.6 + (55 - dev) / 100,
      ulasim: 0.3 + (metro ? 0.55 : 0) + Math.min(0.5, pop / 6000),
      konut: 0.25 + Math.min(0.85, pop / 3500) + (tags.includes("U") ? 0.15 : 0),
      tarim: tags.includes("T") ? 0.95 : 0.2,
      cevre: (tags.includes("S") ? 0.45 : 0.2) + (tags.includes("U") ? 0.35 : 0) + (tags.includes("I") ? 0.15 : 0),
      adalet: 0.45 + (g < -0.3 ? 0.45 : 0) + (s < -0.3 ? 0.25 : 0),
      genclik: 0.35 + (tags.includes("E") ? 0.4 : 0) + (metro ? 0.15 : 0),
    };
    const top = Object.keys(iw).sort((a, b) => iw[b] - iw[a]).slice(0, 3);
    PROVS[id] = {
      id, name: geo.name, pop, reg, lean: [e, s, g], dev0: dev, tags, metro,
      issues: top, x: geo.x, y: geo.y, nb: geo.n, area: geo.a,
      // yönetim ekseni doğu ve güneydoğuda daha belirleyici
      w: [0.55, 1.0, reg >= 5 ? 1.35 : 0.75],
    };
  }
})();
const PLATES = Object.keys(PROVS).map(Number).sort((a, b) => a - b);
const TOTAL_POP = PLATES.reduce((t, id) => t + PROVS[id].pop, 0);

/* Rakip partiler (kurgusal) */
const AI_PARTIES = [
  {
    id: "yp", name: "Yükseliş Partisi", short: "YP", color: "#F08C21", c2: "#ffffff", c3: "#1c2c5b",
    flag: { pattern: "yatay2", emblem: "ok", emPos: "merkez", emSize: 1 },
    ideo: [0.4, 0.6, 0.45], brand: 1.12, org: 0.82, issues: ["ekonomi", "ulasim", "saglik"],
    leader: { pers: "populist", name: "Selim Karaaslan", gender: "e", age: 61, stats: { kar: 8, hit: 7, eko: 5, org: 9 },
      look: { skin: 2, face: "kare", hair: "geri", hairC: 6, brow: 2, eyes: "dar", eyeC: 0, nose: 1, mouth: "ciddi", fhair: "biyik", glasses: "yok", outfit: "takim", suit: 0, shirt: 0, tie: "#1c2c5b" } },
  },
  {
    id: "ocp", name: "Özgürlük ve Cumhuriyet Partisi", short: "ÖCP", color: "#D7263D", c2: "#ffffff", c3: "#ffffff",
    flag: { pattern: "kanton", emblem: "yildiz", emPos: "kanton", emSize: 0.9 },
    ideo: [-0.3, -0.5, 0.25], brand: 1.0, org: 0.78, issues: ["ekonomi", "adalet", "egitim"],
    leader: { pers: "temkinli", name: "Nesrin Ateşoğlu", gender: "k", age: 54, stats: { kar: 7, hit: 8, eko: 6, org: 6 },
      look: { skin: 1, face: "oval", hair: "bob", hairC: 2, brow: 1, eyes: "normal", eyeC: 1, nose: 0, mouth: "gulumseme", fhair: "yok", glasses: "ince", outfit: "blazer", suit: 3, shirt: 0, tie: "#D7263D" } },
  },
  {
    id: "mip", name: "Milli İrade Partisi", short: "MİP", color: "#2B59C3", c2: "#ffffff", c3: "#ffffff",
    flag: { pattern: "cerceve", emblem: "kalkan", emPos: "merkez", emSize: 1 },
    ideo: [0.2, 0.55, 0.95], brand: 0.82, org: 0.6, issues: ["ekonomi", "adalet", "issizlik"],
    leader: { pers: "agresif", name: "Oğuz Tanrıverdi", gender: "e", age: 66, stats: { kar: 6, hit: 7, eko: 4, org: 8 },
      look: { skin: 2, face: "uzun", hair: "kelyan", hairC: 7, brow: 2, eyes: "dar", eyeC: 0, nose: 1, mouth: "ciddi", fhair: "biyik", glasses: "dikdortgen", outfit: "takim", suit: 1, shirt: 0, tie: "#2B59C3" } },
  },
  {
    id: "ydp", name: "Yerel Demokrasi Partisi", short: "YDP", color: "#8E44AD", c2: "#F4D03F", c3: "#ffffff",
    flag: { pattern: "dikey3", emblem: "gunes", emPos: "merkez", emSize: 1 },
    ideo: [-0.5, -0.1, -0.95], brand: 0.86, org: 0.5, issues: ["adalet", "issizlik", "egitim"],
    leader: { pers: "temkinli", name: "Rojda Ekinci", gender: "k", age: 47, stats: { kar: 8, hit: 7, eko: 5, org: 7 },
      look: { skin: 3, face: "oval", hair: "uzun", hairC: 0, brow: 1, eyes: "normal", eyeC: 0, nose: 0, mouth: "gulumseme", fhair: "yok", glasses: "yok", outfit: "blazer", suit: 4, shirt: 1, tie: "#8E44AD" } },
  },
  {
    id: "ygp", name: "Yeşil Gelecek Partisi", short: "YGP", color: "#27AE60", c2: "#ffffff", c3: "#ffffff",
    flag: { pattern: "dalga", emblem: "yaprak", emPos: "merkez", emSize: 1 },
    ideo: [-0.25, -0.85, -0.2], brand: 0.62, org: 0.24, issues: ["cevre", "genclik", "konut"],
    leader: { pers: "populist", name: "Deniz Yalçınkaya", gender: "e", age: 41, stats: { kar: 7, hit: 6, eko: 6, org: 5 },
      look: { skin: 1, face: "oval", hair: "dalgali", hairC: 3, brow: 0, eyes: "normal", eyeC: 2, nose: 0, mouth: "gulumseme", fhair: "kirli", glasses: "yuvarlak", outfit: "gomlek", suit: 5, shirt: 1, tie: "#27AE60" } },
  },
  {
    id: "brp", name: "Bereket Partisi", short: "BRP", color: "#11998E", c2: "#ffffff", c3: "#ffffff",
    flag: { pattern: "duz", emblem: "basak", emPos: "merkez", emSize: 1.1 },
    ideo: [-0.15, 0.95, 0.3], brand: 0.6, org: 0.3, issues: ["ekonomi", "tarim", "saglik"],
    leader: { pers: "agresif", name: "Ömer Faruk Sezgin", gender: "e", age: 58, stats: { kar: 5, hit: 6, eko: 5, org: 6 },
      look: { skin: 2, face: "yuvarlak", hair: "kisa", hairC: 6, brow: 2, eyes: "normal", eyeC: 0, nose: 2, mouth: "gulumseme", fhair: "sakal", glasses: "yok", outfit: "takim", suit: 2, shirt: 0, tie: "#11998E" } },
  },
];

const RIVAL_COLOR_POOL = ["#F08C21", "#D7263D", "#2B59C3", "#8E44AD", "#27AE60", "#11998E", "#E84393", "#6C5CE7", "#C0392B", "#0984E3", "#B7950B", "#7F8C8D"];

/* Lider geçmişleri */
const BACKGROUNDS = [
  { id: "avukat", name: "Avukat", stat: "hit", perk: "Skandallardan %40 daha az zarar görürsün.", money: 1 },
  { id: "ekonomist", name: "Ekonomist", stat: "eko", perk: "Bağışlar %20 daha yüksek.", money: 1.1 },
  { id: "isinsani", name: "İş insanı", stat: "eko", perk: "Başlangıç hazinesi %60 fazla.", money: 1.6 },
  { id: "gazeteci", name: "Gazeteci", stat: "hit", perk: "Medya ve reklam eylemleri %25 ucuz.", money: 1 },
  { id: "doktor", name: "Doktor", stat: "kar", perk: "Sağlık projeleri %30 daha etkili.", money: 1.1 },
  { id: "sendikaci", name: "Sendikacı", stat: "org", perk: "Üye kazanımı %30 daha hızlı.", money: 0.9 },
  { id: "akademisyen", name: "Akademisyen", stat: "hit", perk: "Eğitim projeleri %30 daha etkili.", money: 1 },
  { id: "muhtar", name: "Eski muhtar", stat: "kar", perk: "Kapı kapı çalışma iki kat etkili.", money: 0.9 },
];

const STATS = [
  { id: "kar", name: "Karizma", desc: "Mitinglerin etkisi" },
  { id: "hit", name: "Hitabet", desc: "TV ve münazara başarısı" },
  { id: "eko", name: "Ekonomi", desc: "Bağış toplama, ekonomi yönetimi" },
  { id: "org", name: "Örgütlenme", desc: "Teşkilat gücü, eylem puanı" },
];

/* Yatırımlar
   tier: parti (parti kasası), bel (belediye bütçesi, belediye bizdeyse), dev (devlet bütçesi, cumhurbaşkanıysak)
   cost = base + per * nüfus(milyon), ay = yapım süresi */
const PROJECTS = [
  // parti projeleri
  { id: "burs", tier: "parti", name: "Burs fonu", icon: "cap", base: 0.8, per: 0.5, months: 1, lg: 0.10, hap: 1, issue: "egitim", repeat: true, desc: "Üniversite öğrencilerine burs" },
  { id: "asevi", tier: "parti", name: "Gıda bankası", icon: "bowl", base: 0.7, per: 0.45, months: 1, lg: 0.09, hap: 1, issue: "ekonomi", repeat: true, desc: "İhtiyaç sahiplerine gıda kolisi" },
  { id: "saglikt", tier: "parti", name: "Sağlık taraması", icon: "cross", base: 0.6, per: 0.35, months: 1, lg: 0.08, hap: 1, issue: "saglik", repeat: true, desc: "Mahallelerde ücretsiz check-up" },
  { id: "festival", tier: "parti", name: "Kültür festivali", icon: "music", base: 1.0, per: 0.6, months: 1, lg: 0.05, gw: 0.22, hap: 2, issue: "genclik", repeat: true, desc: "Konserler, gençlik buluşması" },
  { id: "esnaf", tier: "parti", name: "Esnaf destek fonu", icon: "shop", base: 1.2, per: 0.6, months: 2, lg: 0.13, hap: 1, issue: "issizlik", repeat: true, desc: "Küçük esnafa faizsiz kredi" },
  { id: "genclikm", tier: "parti", name: "Gençlik merkezi", icon: "spark", base: 2.0, per: 0.9, months: 3, lg: 0.2, hap: 3, issue: "genclik", desc: "Kalıcı parti gençlik merkezi" },
  { id: "kooperatif", tier: "parti", name: "Tarım kooperatifi", icon: "wheat", base: 1.6, per: 0.4, months: 3, lg: 0.2, hap: 3, issue: "tarim", desc: "Üreticiye tohum ve pazar desteği" },
  // belediye projeleri
  { id: "park", tier: "bel", name: "Millet bahçesi", icon: "tree", base: 0.8, per: 1.6, months: 3, lg: 0.12, hap: 6, dev: 1, issue: "cevre", desc: "Büyük park ve yeşil alan" },
  { id: "kres", tier: "bel", name: "Kreş ağı", icon: "baby", base: 0.6, per: 1.2, months: 2, lg: 0.12, hap: 5, issue: "egitim", desc: "Ücretsiz belediye kreşleri" },
  { id: "altyapi", tier: "bel", name: "Su ve altyapı", icon: "drop", base: 1.0, per: 2.0, months: 4, lg: 0.1, hap: 6, dev: 2, issue: "saglik", desc: "Kanalizasyon, içme suyu" },
  { id: "konut", tier: "bel", name: "Sosyal konut", icon: "home", base: 1.4, per: 3.0, months: 6, lg: 0.18, hap: 8, dev: 2, issue: "konut", desc: "Uygun fiyatlı kiralık konut" },
  { id: "ulasim", tier: "bel", name: "Raylı sistem", icon: "train", base: 2.0, per: 4.5, months: 8, lg: 0.2, hap: 10, dev: 3, issue: "ulasim", desc: "Tramvay / metro hattı" },
  { id: "kultur", tier: "bel", name: "Kültür merkezi", icon: "theater", base: 0.8, per: 1.2, months: 3, lg: 0.1, hap: 5, dev: 1, issue: "genclik", desc: "Tiyatro, kütüphane, sergi" },
  { id: "spor", tier: "bel", name: "Spor kompleksi", icon: "ball", base: 0.9, per: 1.4, months: 4, lg: 0.1, hap: 5, dev: 1, issue: "genclik", desc: "Havuz, saha, salon" },
  { id: "akilli", tier: "bel", name: "Akıllı şehir", icon: "chip", base: 1.2, per: 2.0, months: 5, lg: 0.12, hap: 6, dev: 3, issue: "genclik", desc: "Dijital belediye, akıllı trafik" },
  // devlet yatırımları
  { id: "hastane", tier: "dev", name: "Şehir hastanesi", icon: "cross", base: 18, per: 6, months: 8, lg: 0.22, hap: 7, dev: 4, issue: "saglik", desc: "Bölgesel sağlık merkezi" },
  { id: "universite", tier: "dev", name: "Üniversite kampüsü", icon: "cap", base: 14, per: 4, months: 8, lg: 0.18, hap: 6, dev: 5, issue: "egitim", desc: "Yeni fakülteler, öğrenci yurdu" },
  { id: "osb", tier: "dev", name: "Organize sanayi", icon: "factory", base: 22, per: 5, months: 10, lg: 0.24, hap: 6, dev: 8, issue: "issizlik", desc: "Binlerce yeni iş" },
  { id: "otoyol", tier: "dev", name: "Otoyol bağlantısı", icon: "road", base: 26, per: 4, months: 10, lg: 0.18, hap: 5, dev: 6, issue: "ulasim", desc: "Bölgeye hızlı erişim" },
  { id: "sulama", tier: "dev", name: "Sulama barajı", icon: "dam", base: 16, per: 2, months: 9, lg: 0.2, hap: 6, dev: 5, issue: "tarim", desc: "Tarım arazilerine su" },
  { id: "enerji", tier: "dev", name: "Güneş ve rüzgâr", icon: "sun", base: 20, per: 3, months: 9, lg: 0.16, hap: 4, dev: 6, issue: "cevre", desc: "Temiz enerji santrali" },
  { id: "havalimani", tier: "dev", name: "Havalimanı", icon: "plane", base: 40, per: 6, months: 14, lg: 0.26, hap: 7, dev: 9, issue: "ulasim", once: true, desc: "Bölgesel havalimanı" },
];

/* Ulusal eylemler */
const NATIONAL_ACTIONS = [
  { id: "tv", name: "Canlı yayın münazarası", icon: "tv", ap: 1, cost: 0, desc: "Hitabetin konuşur. Başarı markanı büyütür, kötü bir gece zarar verir." },
  { id: "reklam", name: "Ulusal reklam kampanyası", icon: "billboard", ap: 1, cost: 7, desc: "Tüm illerde görünürlük ve marka." },
  { id: "sosyal", name: "Sosyal medya hamlesi", icon: "phone", ap: 1, cost: 1.5, desc: "Büyükşehirlerde ve gençlerde etkili." },
  { id: "kongre", name: "Büyük kongre", icon: "flag", ap: 2, cost: 5, cooldown: 6, desc: "Teşkilatı coşturur, markayı büyütür. 6 ayda bir." },
  { id: "bagis", name: "Bağış gecesi", icon: "coin", ap: 1, cost: 0, desc: "İş dünyasından kampanya bağışı topla." },
  { id: "imza", name: "Adaylık imza kampanyası", icon: "pen", ap: 2, cost: 3, desc: "Cumhurbaşkanlığı adaylığı için 100.000 imza gerekir." },
  { id: "beyanname", name: "Seçim beyannamesi", icon: "news", ap: 1, cost: 4, season: true, desc: "Programını broşürle 81 ile dağıt; gündemi seninle örtüşen illerde daha etkili. Seçime 6 ay kala, seçim başına bir kez." },
];

/* Ekonomi politikaları (cumhurbaşkanıyken) */
const ECO_POLICIES = [
  { id: "sikilastirma", name: "Sıkı para", desc: "Enflasyon düşer, büyüme yavaşlar.", dg: -0.12, di: -0.9, du: 0.06 },
  { id: "denge", name: "Dengeli", desc: "Ölçülü büyüme, yavaş dezenflasyon.", dg: 0.02, di: -0.25, du: -0.01 },
  { id: "genisleme", name: "Genişleme", desc: "Büyüme ve istihdam artar, fiyatlar yükselir.", dg: 0.16, di: 0.6, du: -0.08 },
];

const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

/* Görünüm seçenekleri */
const SKIN_TONES = ["#F6D7C3", "#EBC0A0", "#D9A07A", "#B97C55", "#8D5A3B", "#5E3B26"];
const HAIR_COLORS = ["#16110E", "#2D1E15", "#4A3020", "#7A5232", "#B98A52", "#8E3B1F", "#9A9690", "#E4E1DA"];
const HAIR_COLOR_NAMES = ["Siyah", "Koyu kahve", "Kahve", "Açık kahve", "Sarı", "Kızıl", "Kır", "Beyaz"];
const EYE_COLORS = ["#3B2418", "#6B4A2B", "#4E7A4F", "#3E6E9E", "#1A1A1A"];
const EYE_COLOR_NAMES = ["Kahverengi", "Ela", "Yeşil", "Mavi", "Siyah"];
const SUIT_COLORS = ["#1B2536", "#121315", "#4A4F57", "#2F3B4C", "#6E5A48", "#3C4A3A", "#6B1E2C", "#E8E4DA"];
const SUIT_NAMES = ["Lacivert", "Siyah", "Gri", "Antrasit", "Kahve", "Haki", "Bordo", "Krem"];
const SHIRT_COLORS = ["#F7F7F5", "#CFE0F1", "#F1D6DA", "#2A2A2A"];
const SHIRT_NAMES = ["Beyaz", "Açık mavi", "Pudra", "Siyah"];

const HAIR_STYLES = [
  ["kisa", "Kısa klasik"], ["yan", "Yandan ayrık"], ["geri", "Geriye taralı"], ["dalgali", "Dalgalı"],
  ["kivircik", "Kıvırcık"], ["kelyan", "Seyrek"], ["kel", "Kel"], ["bob", "Kare kesim"],
  ["uzun", "Uzun"], ["topuz", "Topuz"], ["pixie", "Kısa kadın"], ["basortusu", "Başörtüsü"],
];
const FACE_SHAPES = [["oval", "Oval"], ["yuvarlak", "Yuvarlak"], ["kare", "Köşeli"], ["uzun", "Uzun"]];
const EYE_SHAPES = [["normal", "Normal"], ["dar", "Çekik"], ["iri", "İri"]];
const MOUTHS = [["gulumseme", "Gülümseme"], ["ciddi", "Ciddi"], ["kendinden", "Kendinden emin"], ["genis", "Geniş gülüş"]];
const FACIAL_HAIR = [["yok", "Yok"], ["biyik", "Bıyık"], ["sakal", "Sakal"], ["keci", "Keçi sakalı"], ["kirli", "Kirli sakal"], ["kisasakal", "Kısa sakal"]];
const GLASSES = [["yok", "Yok"], ["ince", "İnce metal"], ["dikdortgen", "Kalın çerçeve"], ["yuvarlak", "Yuvarlak"], ["yarim", "Yarım çerçeve"]];
const OUTFITS = [["takim", "Takım ve kravat"], ["acikyaka", "Takım, kravatsız"], ["blazer", "Blazer ve bluz"], ["balikci", "Ceket ve balıkçı yaka"], ["gomlek", "Ceketsiz gömlek"]];

/* Bayrak seçenekleri */
const FLAG_PATTERNS = [
  ["duz", "Düz"], ["yatay2", "İki bant"], ["yatay3", "Üç bant"], ["dikey3", "Dikey üçlü"],
  ["kanton", "Kanton"], ["capraz", "Çapraz"], ["ucgen", "Üçgen"], ["cerceve", "Çerçeve"],
  ["gunes", "Işınlar"], ["dalga", "Dalga"], ["serit", "Şerit"], ["daire", "Daire"],
];
const EMBLEMS = [
  ["yildiz", "Yıldız"], ["gunes", "Güneş"], ["lale", "Lale"], ["zeytin", "Zeytin dalı"], ["basak", "Başak"],
  ["mesale", "Meşale"], ["agac", "Ağaç"], ["kus", "Kuş"], ["kalp", "Kalp"], ["disli", "Dişli"],
  ["kalkan", "Kalkan"], ["dag", "Dağ"], ["kitap", "Kitap"], ["yaprak", "Yaprak"], ["defne", "Defne"],
  ["ok", "Yükselen ok"], ["el", "El ele"], ["yok", "Amblemsiz"],
];
const PARTY_PALETTES = [
  ["#C8102E", "#FFFFFF", "#FFFFFF"], ["#0B4F9C", "#FFFFFF", "#F2C230"], ["#0E7C66", "#F4F1E8", "#F4F1E8"],
  ["#5B2A86", "#F2C230", "#FFFFFF"], ["#E85D04", "#1D1D1D", "#FFFFFF"], ["#1D3557", "#E63946", "#F1FAEE"],
  ["#00A6A6", "#FFFFFF", "#0D2B45"], ["#7A0019", "#F3D9A4", "#F3D9A4"], ["#2D6A4F", "#FFD166", "#FFFFFF"],
  ["#111827", "#F59E0B", "#FFFFFF"], ["#DB2777", "#FFFFFF", "#FFFFFF"], ["#0EA5E9", "#0F172A", "#FFFFFF"],
];

/* Rastgele olaylar. Her biri: cond(S) -> bool, make(S, rng) -> {title, text, icon, choices:[{t, sub, fx}]} */
const EVENT_DEFS = []; // sim.js içinde doldurulur

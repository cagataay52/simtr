/* Sandık — gerçek başlangıç verileri (Aralık 2026 itibarıyla, kamuya açık kaynaklar).
   Oyun bir simülasyondur: kişilerin oyundaki sözleri, kararları ve sonuçları kurgudur; gerçek kişilerin
   görüşlerini ya da gelecekteki davranışlarını yansıtmaz.
   R23: 2023 milletvekili genel seçiminde il il oy oranları (%): AKP, CHP, MHP, İYİ, YSP (DEM), YRP, Zafer
        ve ilin milletvekili sayısı. Kaynak: YSK kesin sonuçları (Vikipedi il sayfaları).
   MAY: il / büyükşehir belediye başkanının bugünkü partisi (2024 yerel seçimi ve sonraki parti değişiklikleri).
        "kay": kayyum ya da vekil yönetimi, "bag": bağımsız. */
const R23_KEYS = ["akp","chp","mhp","iyi","dem","yrp","zafer"];
const R23 = {
  1: [30.9, 28.7, 11, 10.8, 9.7, 1.8, 2.1, 15],
  2: [54.8, 19.6, 4.5, 0, 12.6, 5, 0.7, 5],
  3: [44.2, 18.8, 16.1, 12.4, 0.6, 2.9, 2.2, 6],
  4: [25.4, 11.2, 2.6, 1.7, 54.6, 2, 0, 4],
  5: [39.7, 29.7, 16.8, 7.1, 0.7, 1.8, 1.5, 3],
  6: [32.6, 30.6, 10.3, 12.8, 3.2, 2.7, 3.3, 36],
  7: [29.2, 32.4, 10.1, 11.4, 4.9, 1.3, 2.8, 17],
  8: [37.4, 30.1, 9.7, 13.1, 1.2, 2.4, 1.2, 2],
  9: [28.8, 35.8, 8.7, 13, 7.4, 0.8, 2.2, 8],
  10: [34.8, 31.6, 8.2, 14.7, 2.3, 2.1, 2.1, 9],
  11: [37.6, 27, 10.4, 12.3, 2.9, 3.3, 2.2, 2],
  12: [40.5, 6, 14, 2.1, 24.7, 10.3, 0, 3],
  13: [37.8, 0, 3.9, 13, 40.2, 2.1, 0, 3],
  14: [37.2, 22, 23.3, 7.5, 1.1, 3.2, 1.9, 3],
  15: [36.8, 31.2, 14.1, 11.4, 0.9, 1.2, 1.4, 3],
  16: [39.2, 24.4, 8.6, 11.9, 4.5, 3.6, 3.6, 20],
  17: [32.2, 35.4, 6.6, 16.4, 2.2, 1, 2, 4],
  18: [42.8, 0, 31.2, 17.8, 0.6, 3, 1.5, 2],
  19: [40.5, 30.9, 20.2, 0, 0.7, 3.3, 1.5, 4],
  20: [34, 31.9, 8.5, 14.1, 2.6, 1.4, 2.6, 7],
  21: [23.3, 8.3, 1.5, 2.3, 61, 1.6, 0, 12],
  22: [23.9, 39.5, 7.8, 20.5, 2.1, 0.7, 1.5, 4],
  23: [46, 23.6, 13.1, 2.7, 8.1, 4.1, 0.6, 5],
  24: [38.8, 36.1, 19.7, 0, 1.3, 1.5, 1, 2],
  25: [44.8, 7.3, 17.2, 9.8, 10.2, 5.1, 2.4, 6],
  26: [33.2, 34.1, 7.3, 13.8, 2.2, 1.4, 3, 6],
  27: [45.2, 20.5, 9.8, 5.4, 9.2, 4.1, 3.3, 14],
  28: [43.4, 20.8, 15.7, 12.8, 0.6, 2.5, 1.5, 4],
  29: [47.9, 0, 26.5, 18.4, 0.6, 2.7, 1.1, 2],
  30: [20.7, 7.3, 3, 0, 62.6, 2, 0, 3],
  31: [34, 28.4, 12.2, 8, 3.3, 1.8, 1.3, 11],
  32: [33, 22.4, 20.6, 16.5, 1, 1.8, 1.9, 4],
  33: [25, 31, 12, 11.9, 13.3, 0.9, 1.8, 13],
  34: [36.1, 28.4, 6.3, 8.1, 8.2, 3.3, 2.8, 98],
  35: [25.3, 41, 5.4, 11.4, 7.6, 0.9, 2.3, 28],
  36: [25.9, 16.6, 9.8, 14.9, 28, 2, 0, 3],
  37: [45.8, 21.9, 15.1, 7.7, 0.5, 4.1, 1.8, 3],
  38: [41.3, 17.5, 19.3, 10.1, 1.2, 3.5, 3.2, 10],
  39: [25.4, 45.6, 4.9, 15.3, 2, 0.7, 1.6, 3],
  40: [39, 29.3, 14.9, 7.2, 2.7, 1.6, 1.9, 2],
  41: [39.8, 24, 8.5, 9.5, 5.8, 5.8, 3.1, 14],
  42: [48.2, 13.8, 14.4, 8.7, 2.8, 5.1, 3, 15],
  43: [46.8, 16.9, 13.1, 10.5, 0.6, 7.1, 1.7, 5],
  44: [45.3, 21.6, 12.9, 3.9, 3.2, 9.2, 1.1, 6],
  45: [32, 29.6, 14.2, 11.1, 5.8, 1.6, 2.2, 10],
  46: [48.1, 16.4, 16.3, 7.1, 1.5, 5.5, 1.7, 8],
  47: [26.5, 7.5, 3.7, 1.3, 57.5, 1.2, 0.5, 6],
  48: [24.6, 37.7, 6.3, 17.1, 3.6, 0.6, 1.7, 7],
  49: [21.6, 0, 16.6, 5.6, 50.7, 2.9, 0, 3],
  50: [39.6, 17.6, 20.3, 15.8, 0.8, 2, 1.3, 3],
  51: [34, 24.2, 22.4, 12.2, 0.8, 2.6, 1.5, 3],
  52: [45.4, 24.4, 12.8, 9.8, 0.5, 2.3, 1.4, 6],
  53: [53.6, 21.5, 13, 0, 0.6, 5.1, 1.7, 3],
  54: [47.5, 16.4, 12.1, 11, 1.7, 5, 2.6, 8],
  55: [42.6, 19.8, 14.3, 12.1, 0.6, 4, 2.2, 9],
  56: [36.3, 7.8, 3.9, 1.5, 47.1, 1.2, 0, 3],
  57: [43.1, 25.9, 9.2, 9.5, 0.4, 2.3, 1.5, 2],
  58: [40.7, 16.4, 18.1, 7.3, 0.7, 3.4, 1.8, 5],
  59: [31, 36.5, 6.5, 11.2, 6.2, 1.6, 2.3, 8],
  60: [37.7, 20.1, 22.2, 11.1, 0.6, 2.3, 1.4, 5],
  61: [48.3, 18.2, 11, 12.2, 0.6, 4.5, 1.9, 6],
  62: [13.2, 32, 5.6, 2.3, 42.8, 1, 0, 1],
  63: [45.4, 8.5, 10, 4.8, 26.2, 3.1, 0, 14],
  64: [36.2, 29.2, 9.4, 17.5, 1.6, 1.4, 1.6, 3],
  65: [26.3, 8.8, 5.1, 0, 53.2, 3.2, 0.8, 8],
  66: [43.9, 0, 23.2, 22.9, 0.7, 4.4, 1.3, 4],
  67: [40.3, 32.2, 8.5, 10, 0.7, 2.5, 1.8, 5],
  68: [44.7, 0, 21.3, 25, 0.9, 2.6, 1.4, 4],
  69: [60, 0, 16.6, 16, 0.7, 2.9, 1.4, 1],
  70: [41, 19.3, 18.1, 10.8, 0.8, 2.3, 1.9, 3],
  71: [35.8, 26.7, 21.3, 10.1, 0.6, 1.8, 1.5, 3],
  72: [29.3, 8.5, 1.5, 0, 57.9, 1.1, 0, 5],
  73: [21.5, 8.7, 2.5, 1.2, 62.7, 0.6, 1.1, 4],
  74: [37.1, 31.6, 23.6, 0, 0.6, 1.8, 1.5, 2],
  75: [35.2, 30, 3.3, 4.9, 21.6, 1, 1.1, 2],
  76: [35.5, 6.6, 4.8, 6.6, 43.8, 0.5, 0, 2],
  77: [34.3, 28.8, 11.4, 9.5, 5.8, 2.1, 2.3, 3],
  78: [37.8, 22.1, 16, 9.7, 0.7, 8.2, 2.1, 3],
  79: [39.8, 20.2, 26.8, 5.8, 1.2, 2.3, 1.9, 2],
  80: [33.2, 17.3, 28.5, 12.6, 2.3, 2, 1.7, 4],
  81: [49.8, 22.7, 16.2, 0, 1.3, 3.8, 2.1, 3],
};
const MAY_NOW = {1:"chp",2:"chp",3:"akp",4:"dem",5:"yeni",6:"bag",7:"akp",8:"chp",9:"akp",10:"chp",11:"yeni",12:"akp",13:"akp",14:"chp",15:"chp",16:"akp",17:"yeni",18:"mhp",19:"akp",20:"chp",21:"dem",22:"yeni",23:"akp",24:"mhp",25:"akp",26:"yeni",27:"akp",28:"chp",29:"mhp",30:"kay",31:"akp",32:"akp",33:"chp",34:"chp",35:"akp",36:"mhp",37:"yeni",38:"akp",39:"mhp",40:"chp",41:"akp",42:"akp",43:"chp",44:"akp",45:"yeni",46:"akp",47:"kay",48:"chp",49:"dem",50:"akp",51:"akp",52:"akp",53:"akp",54:"akp",55:"akp",56:"kay",57:"chp",58:"bbp",59:"akp",60:"mhp",61:"akp",62:"kay",63:"bag",64:"chp",65:"kay",66:"yrp",67:"chp",68:"akp",69:"akp",70:"mhp",71:"chp",72:"kay",73:"akp",74:"chp",75:"chp",76:"dem",77:"chp",78:"akp",79:"bag",80:"mhp",81:"akp"};

/* ---------- Partiler ve genel başkanlar ----------
   Sandalyeler: TBMM, 2 Aralık 2026 (AK Parti 281, YENİ Parti 90, DEM 56, MHP 46, CHP 43, İYİ 26, YRP 3).
   Kalan 55 sandalye: Yeni Yol grubu 20, HÜDA PAR 4, TİP 3, DBP 2, EMEP 2, DP 1, DSP 1, Saadet 1, bağımsız 13, boş 8.
   Anket: Kasım 2026'da yayımlanan 12 araştırmanın ortalaması (YRP için birkaç anketin ortalaması).
   Üye sayıları: Yargıtay, Temmuz 2026 (DEM, Zafer ve YENİ Parti için yaklaşık).
   Görünüşler karikatür benzetmedir; birebir portre değildir. */
const REAL_AS_OF = "Aralık 2026";
const REAL_OTHER_SEATS = 55;
const REAL_2023 = { akp: 0.3562, chp: 0.2535, mhp: 0.1007, iyi: 0.0969, dem: 0.0882, yrp: 0.0281, zafer: 0.0223, yeni: 0 };
const REAL_PARTIES = [
  {
    id: "akp", name: "Adalet ve Kalkınma Partisi", short: "AK Parti", color: "#F5A524", c2: "#FFFFFF", c3: "#1F4B99",
    flag: { pattern: "duz", emblem: "gunes", emPos: "merkez", emSize: 1.1 }, ideo: [0.35, 0.65, 0.55], brand: 1.1, org: 0.92,
    issues: ["ekonomi", "ulasim", "konut"], seats: 281, poll: 0.312, members: 11709913, mayKey: "akp", r23: "akp", reserve: 650,
    blurb: "2002'den beri iktidarda. Cumhur İttifakı'nın büyük ortağı; Cumhurbaşkanı Erdoğan'ın partisi.",
    leader: { pers: "populist", name: "Recep Tayyip Erdoğan", gender: "e", age: 73, birth: 53, bg: "ekonomist", title: "Genel Başkan",
      stats: { kar: 9, hit: 9, eko: 6, org: 9 },
      look: { skin: 1, face: "uzun", hair: "geri", hairC: 6, brow: 2, eyes: "normal", eyeC: 0, nose: 1, mouth: "ciddi", fhair: "biyik", glasses: "yok", outfit: "takim", suit: 0, shirt: 0 } },
  },
  {
    id: "yeni", name: "YENİ Parti", short: "YENİ", color: "#F2545B", c2: "#FFFFFF", c3: "#FFFFFF",
    flag: { pattern: "yatay2", emblem: "ok", emPos: "merkez", emSize: 1 }, ideo: [-0.35, -0.5, 0.05], brand: 1.05, org: 0.62,
    issues: ["ekonomi", "adalet", "genclik"], seats: 90, poll: 0.247, members: 350000, mayKey: "yeni", r23: "chp", split: 0.815, reserve: 320,
    blurb: "Temmuz 2026'da CHP'den ayrılan 91 milletvekiliyle kuruldu. Meclis'teki ana muhalefet partisi.",
    leader: { pers: "agresif", name: "Özgür Özel", gender: "e", age: 52, birth: 45, bg: "doktor", title: "Genel Başkan",
      stats: { kar: 8, hit: 9, eko: 6, org: 7 },
      look: { skin: 1, face: "yuvarlak", hair: "kisa", hairC: 1, brow: 2, eyes: "normal", eyeC: 0, nose: 1, mouth: "kendinden", fhair: "yok", glasses: "yok", outfit: "takim", suit: 3, shirt: 0 } },
  },
  {
    id: "dem", name: "Halkların Eşitlik ve Demokrasi Partisi", short: "DEM Parti", color: "#8E44AD", c2: "#F4D03F", c3: "#2ECC71",
    flag: { pattern: "dikey3", emblem: "el", emPos: "merkez", emSize: 1 }, ideo: [-0.55, -0.2, -0.95], brand: 0.86, org: 0.62,
    issues: ["adalet", "issizlik", "egitim"], seats: 56, poll: 0.092, members: 90000, mayKey: "dem", r23: "dem", reserve: 140,
    blurb: "Eş genel başkanlı yapı. Doğu ve Güneydoğu'da güçlü; büyükşehirlerde de anlamlı bir seçmeni var.",
    leader: { pers: "temkinli", name: "Tuncer Bakırhan", co: "Tülay Hatimoğulları", gender: "e", age: 58, birth: 56, bg: "sendikaci", title: "Eş Genel Başkan",
      stats: { kar: 7, hit: 7, eko: 5, org: 8 },
      look: { skin: 2, face: "oval", hair: "kisa", hairC: 6, brow: 2, eyes: "normal", eyeC: 0, nose: 1, mouth: "gulumseme", fhair: "biyik", glasses: "yok", outfit: "takim", suit: 2, shirt: 0 } },
  },
  {
    id: "mhp", name: "Milliyetçi Hareket Partisi", short: "MHP", color: "#3F51B5", c2: "#FFFFFF", c3: "#E53935",
    flag: { pattern: "duz", emblem: "yildiz", emPos: "merkez", emSize: 1.1 }, ideo: [0.15, 0.6, 0.95], brand: 0.82, org: 0.66,
    issues: ["adalet", "issizlik", "tarim"], seats: 46, poll: 0.078, members: 501122, mayKey: "mhp", r23: "mhp", reserve: 160,
    blurb: "Cumhur İttifakı'nın ortağı; hükümete Meclis'te destek veriyor. Orta Anadolu ve Akdeniz'de güçlü.",
    leader: { pers: "temkinli", name: "Devlet Bahçeli", gender: "e", age: 79, birth: 80, bg: "akademisyen", title: "Genel Başkan",
      stats: { kar: 6, hit: 7, eko: 5, org: 9 },
      look: { skin: 1, face: "uzun", hair: "kelyan", hairC: 6, brow: 2, eyes: "dar", eyeC: 0, nose: 1, mouth: "ciddi", fhair: "yok", glasses: "ince", outfit: "takim", suit: 1, shirt: 0 } },
  },
  {
    id: "chp", name: "Cumhuriyet Halk Partisi", short: "CHP", color: "#B3121D", c2: "#FFFFFF", c3: "#FFFFFF",
    flag: { pattern: "kanton", emblem: "ok", emPos: "kanton", emSize: 0.9 }, ideo: [-0.3, -0.45, 0.35], brand: 0.72, org: 0.56,
    issues: ["adalet", "egitim", "ekonomi"], seats: 43, poll: 0.056, members: 1600000, mayKey: "chp", r23: "chp", split: 0.185, reserve: 420,
    blurb: "Cumhuriyetin kurucu partisi. 2026'daki mahkeme kararının ardından genel başkanlığa Kemal Kılıçdaroğlu döndü.",
    leader: { pers: "temkinli", name: "Kemal Kılıçdaroğlu", gender: "e", age: 78, birth: 62, bg: "ekonomist", title: "Genel Başkan",
      stats: { kar: 6, hit: 7, eko: 7, org: 6 },
      look: { skin: 1, face: "oval", hair: "kelyan", hairC: 7, brow: 1, eyes: "normal", eyeC: 0, nose: 1, mouth: "gulumseme", fhair: "yok", glasses: "ince", outfit: "takim", suit: 2, shirt: 0 } },
  },
  {
    id: "iyi", name: "İYİ Parti", short: "İYİ", color: "#1FA2DE", c2: "#FFFFFF", c3: "#FFD54F",
    flag: { pattern: "gunes", emblem: "gunes", emPos: "merkez", emSize: 1 }, ideo: [0.25, 0.1, 0.8], brand: 0.76, org: 0.5,
    issues: ["ekonomi", "adalet", "egitim"], seats: 26, poll: 0.076, members: 385025, mayKey: "iyi", r23: "iyi", reserve: 130,
    blurb: "Merkez sağ ve milliyetçi çizgide. Batı ve Orta Anadolu'da şehirli seçmende güçlü.",
    leader: { pers: "agresif", name: "Müsavat Dervişoğlu", gender: "e", age: 57, birth: null, bg: "avukat", title: "Genel Başkan",
      stats: { kar: 6, hit: 7, eko: 6, org: 6 },
      look: { skin: 1, face: "kare", hair: "yan", hairC: 6, brow: 2, eyes: "normal", eyeC: 0, nose: 1, mouth: "ciddi", fhair: "yok", glasses: "yok", outfit: "takim", suit: 0, shirt: 1 } },
  },
  {
    id: "zafer", name: "Zafer Partisi", short: "Zafer", color: "#34495E", c2: "#FFFFFF", c3: "#E74C3C",
    flag: { pattern: "cerceve", emblem: "kalkan", emPos: "merkez", emSize: 1 }, ideo: [0.2, -0.05, 0.95], brand: 0.62, org: 0.3,
    issues: ["issizlik", "ekonomi", "adalet"], seats: 0, poll: 0.033, members: 90000, mayKey: "zafer", r23: "zafer", reserve: 60,
    blurb: "Göç ve mülteci politikasını öne çıkaran milliyetçi parti. Mecliste milletvekili yok.",
    leader: { pers: "agresif", name: "Ümit Özdağ", gender: "e", age: 66, birth: null, bg: "akademisyen", title: "Genel Başkan",
      stats: { kar: 7, hit: 8, eko: 5, org: 6 },
      look: { skin: 1, face: "yuvarlak", hair: "kelyan", hairC: 6, brow: 2, eyes: "normal", eyeC: 0, nose: 1, mouth: "ciddi", fhair: "biyik", glasses: "ince", outfit: "takim", suit: 0, shirt: 0 } },
  },
  {
    id: "yrp", name: "Yeniden Refah Partisi", short: "YRP", color: "#1E8449", c2: "#FFFFFF", c3: "#FFFFFF",
    flag: { pattern: "daire", emblem: "basak", emPos: "merkez", emSize: 1 }, ideo: [-0.1, 0.95, 0.4], brand: 0.6, org: 0.38,
    issues: ["ekonomi", "saglik", "tarim"], seats: 3, poll: 0.025, members: 703085, mayKey: "yrp", r23: "yrp", reserve: 90,
    blurb: "Millî Görüş geleneğinden gelen muhafazakâr parti. 2024'te iki il belediyesi kazandı.",
    leader: { pers: "populist", name: "Fatih Erbakan", gender: "e", age: 48, birth: 6, bg: "isinsani", title: "Genel Başkan",
      stats: { kar: 7, hit: 7, eko: 5, org: 7 },
      look: { skin: 1, face: "oval", hair: "kisa", hairC: 1, brow: 2, eyes: "normal", eyeC: 0, nose: 1, mouth: "gulumseme", fhair: "kisasakal", glasses: "yok", outfit: "takim", suit: 3, shirt: 0 } },
  },
];
const realDef = (k) => REAL_PARTIES.find((r) => r.id === k);
/* oyun içi kimlik: oyuncunun yönettiği gerçek parti "p" olur */
const gameId = (k) => (S && PL() && PL().real === k ? "p" : k);
/* gerçek kişilere uydurma söz, iddia ya da gaf atfedilmez: bu tür olaylarda parti sözcüsü konuşur */
const spokes = (P, role = "Sözcüsü") => (P.leader.real ? `${P.short} ${role}` : P.leader.name);
const leadRef = (P) => (P.leader.real ? `${P.short} Sözcüsü` : `${P.short} lideri ${P.leader.name}`);
const MAY_LABEL = { bag: "Bağımsız", kay: "Kayyum", bbp: "BBP" };

/* 2023 il sonuçlarından ve güncel anketten il il hedef oy oranı (oyuncunun yeni partisi hariç) */
function realTargets() {
  const col = (key) => R23_KEYS.indexOf(key);
  const nat23 = {};
  for (const r of REAL_PARTIES) {
    let t = 0;
    for (const id of PLATES) t += (R23[id][col(r.r23)] / 100) * (r.split || 1) * PROVS[id].pop;
    nat23[r.id] = t / TOTAL_POP;
  }
  // anket toplamı %100 olacak biçimde ölçeklenir; il il normalleştirme ülke ortalamasını kaydırmasın diye birkaç tur düzeltilir
  const pt = REAL_PARTIES.reduce((t, r) => t + r.poll, 0), f = {};
  for (const r of REAL_PARTIES) f[r.id] = r.poll / nat23[r.id];
  let out = {};
  for (let it = 0; it < 8; it++) {
    out = {};
    const agg = {};
    for (const id of PLATES) {
      const o = {};
      let sum = 0;
      for (const r of REAL_PARTIES) {
        // sıfır görünen iller (ittifak listesi vb.) için küçük bir taban bırak
        const v = Math.max(0.004, (R23[id][col(r.r23)] / 100) * (r.split || 1)) * f[r.id];
        o[r.id] = v; sum += v;
      }
      for (const k in o) { o[k] /= sum; agg[k] = (agg[k] || 0) + (o[k] * PROVS[id].pop) / TOTAL_POP; }
      out[id] = o;
    }
    for (const r of REAL_PARTIES) f[r.id] *= r.poll / pt / agg[r.id];
  }
  return out;
}
/* il başına sapma katsayısı: modelin oy oranları hedefle örtüşene kadar */
function calibrateSupport(targets, fixedP) {
  const ids = allIds();
  for (const id of PLATES) { const c0 = S.prov[id].cal || {}; S.prov[id].cal = fixedP && c0.p ? { p: c0.p } : {}; }
  for (let it = 0; it < 14; it++) {
    for (const id of PLATES) {
      const ps = S.prov[id], sh = sharesIn(id, ids), tg = targets[id];
      const room = fixedP ? 1 - (sh.p || 0) : 1; // oyuncunun yeni partisi kalibre edilmez; kalan pay gerçek partilere
      for (const k of ids) {
        if (fixedP && k === "p") continue;
        const key = k === "p" && PL().real ? PL().real : k, want = (tg[key] || 0.004) * room;
        const f = Math.pow(want / Math.max(1e-6, sh[k]), 1 / 1.3);
        ps.cal[k] = clamp((ps.cal[k] || 1) * f, 0.02, 60);
      }
    }
  }
}
/* gerçek durumdan başlangıç: Meclis, belediyeler, cumhurbaşkanı, ittifak */
function setupRealWorld(realKey) {
  const map = (k) => (k === realKey ? "p" : k);
  S.parliament = { x: REAL_OTHER_SEATS };
  for (const r of REAL_PARTIES) S.parliament[map(r.id)] = r.seats;
  S.lastGeneral = {};
  for (const r of REAL_PARTIES) S.lastGeneral[map(r.id)] = REAL_2023[r.id];
  if (!realKey) S.lastGeneral.p = 0;
  S.lastLocal = {};
  for (const id of PLATES) {
    const k = MAY_NOW[id], ps = S.prov[id];
    if (MAY_LABEL[k]) { ps.mayor = null; ps.mayX = k; continue; }
    ps.mayor = map(k);
    S.lastLocal[ps.mayor] = (S.lastLocal[ps.mayor] || 0) + 1;
    if (ps.mayor === "p") { ps.bud = munIncome(id) * 3; ps.pol = "dengeli"; }
  }
  S.president = map("akp");
  S.presName = party(S.president).leader.name;
  S.presSince = { y: 2023, m: 5 };
  S.presTerms = 2; // 2018 ve 2023 seçimleri
  S.presLeader = party(S.president).leader.name;
  S.earlyParl = false;
  // Cumhur İttifakı
  if (realKey === "akp") S.alliance = { with: "mhp", lead: "p", since: 0, name: "Cumhur İttifakı" };
  else if (realKey === "mhp") S.alliance = { with: "akp", lead: "akp", since: 0, name: "Cumhur İttifakı" };
  else S.blocs = [{ name: "Cumhur İttifakı", lead: "akp", mem: ["akp", "mhp"] }];
  S.history.push({ type: "genel", y: 2023, m: 4, real: true, nat: Object.fromEntries(Object.entries(REAL_2023).filter(([k, v]) => v > 0).map(([k, v]) => [map(k), v])),
    seats: { [map("akp")]: 268, [map("chp")]: 169, [map("mhp")]: 50, [map("dem")]: 61, [map("iyi")]: 43, [map("yrp")]: 5 },
    pres1: { [map("akp")]: 0.4952, [map("chp")]: 0.4488, [map("zafer")]: 0.0517 }, pres2: { [map("akp")]: 0.5218, [map("chp")]: 0.4782 }, win: map("akp"), note: "Kılıçdaroğlu Millet İttifakı'nın, Sinan Oğan ATA İttifakı'nın adayıydı." });
}
/* Hazine yardımı (2820 sayılı Kanun): bütçe gelirlerinin 5000'de 2'si, barajı geçen partilere oyları oranında;
   %3'ü aşan partilere aynı oranla. Genel seçim yılında 3 kat, yerel seçim yılında 2 kat. Her yıl ocakta ödenir. */
const HAZINE_POOL_2027 = 9260; // milyon TL, 2027 bütçe tasarısı
function hazinePool() { return (S.hz && S.hz.pool) || HAZINE_POOL_2027; }
function hazineRate(lg = S.lastGeneral) {
  let pass = 0;
  for (const k in lg) if (lg[k] >= 0.07) pass += lg[k];
  return pass > 0 ? hazinePool() / (pass * 100) : 0; // oy puanı başına milyon TL
}
function hazineMult(y) { return (S.nextPres.y === y ? 3 : 1) * (S.nextLocal.y === y && S.nextPres.y !== y ? 2 : 1); }
function hazineYearly(pid = "p", y = S.date.y) {
  const v = S.lastGeneral[pid] || 0;
  return v >= 0.03 ? v * 100 * hazineRate() * hazineMult(y) : 0;
}

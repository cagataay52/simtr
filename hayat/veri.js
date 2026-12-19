/* ÖMÜR — sabit veriler: adlar, şehirler, okullar, bölümler, meslekler, hastalıklar.
   Para tutarları 2026 Türk lirasıdır; oyunda her yıl enflasyon endeksiyle (S.fiyat) çarpılır. */

const ADLAR_E = ["Mehmet", "Mustafa", "Ahmet", "Ali", "Hüseyin", "Hasan", "İbrahim", "Murat", "Emre", "Burak", "Can", "Cem", "Kerem", "Yusuf", "Eymen", "Ömer", "Mert", "Arda", "Efe", "Kaan", "Barış", "Serkan", "Onur", "Tolga", "Oğuz", "Selim", "Berk", "Umut", "Volkan", "Alp", "Doruk", "Miraç", "Aras", "Çağan", "Koray", "Furkan", "Enes", "Baran", "Rüzgar", "Yiğit", "Emir", "Talha", "Batuhan", "Halil", "Serdar", "Tuna", "Ozan", "Sinan"];
const ADLAR_K = ["Fatma", "Ayşe", "Emine", "Hatice", "Zeynep", "Elif", "Meryem", "Zehra", "Esra", "Merve", "Büşra", "Ecrin", "Defne", "Asel", "Nehir", "Ela", "Ceren", "Gizem", "Selin", "Derya", "İrem", "Damla", "Sude", "Buse", "Melis", "Yağmur", "Aslı", "Ezgi", "Pınar", "Ebru", "Sevgi", "Gül", "Nur", "Leyla", "Azra", "Duru", "Eylül", "Beren", "Lina", "Ada", "Hira", "Öykü", "Nisa", "Kübra", "Tuğba", "Seda", "Hande", "Dilek"];
const SOYADLAR = ["Yılmaz", "Kaya", "Demir", "Şahin", "Çelik", "Yıldız", "Yıldırım", "Öztürk", "Aydın", "Özdemir", "Arslan", "Doğan", "Kılıç", "Aslan", "Çetin", "Kara", "Koç", "Kurt", "Özkan", "Şimşek", "Polat", "Korkmaz", "Erdem", "Güneş", "Aksoy", "Tekin", "Bulut", "Ateş", "Karaca", "Avcı", "Uçar", "Taş", "Bozkurt", "Acar", "Ekinci", "Turan", "Güler", "Akın", "Duman", "Sarı", "Keskin", "Kaplan", "Tunç", "Eren", "Altun", "Ocak", "Gündoğdu", "Bayram"];

/* w: doğum olasılığı ağırlığı · k: kira çarpanı · e: konut fiyatı çarpanı */
const SEHIRLER = [
  { ad: "İstanbul", w: 18, k: 1.7, e: 1.8 }, { ad: "Ankara", w: 7, k: 1.1, e: 1.0 }, { ad: "İzmir", w: 6, k: 1.3, e: 1.3 },
  { ad: "Bursa", w: 4, k: 0.95, e: 0.9 }, { ad: "Antalya", w: 4, k: 1.3, e: 1.35 }, { ad: "Konya", w: 3, k: 0.7, e: 0.65 },
  { ad: "Adana", w: 3, k: 0.7, e: 0.6 }, { ad: "Gaziantep", w: 3, k: 0.7, e: 0.6 }, { ad: "Şanlıurfa", w: 2.5, k: 0.55, e: 0.45 },
  { ad: "Kocaeli", w: 2.5, k: 1.0, e: 0.95 }, { ad: "Mersin", w: 2, k: 0.8, e: 0.75 }, { ad: "Diyarbakır", w: 2, k: 0.6, e: 0.5 },
  { ad: "Hatay", w: 2, k: 0.6, e: 0.55 }, { ad: "Kayseri", w: 2, k: 0.7, e: 0.6 }, { ad: "Samsun", w: 1.7, k: 0.7, e: 0.65 },
  { ad: "Eskişehir", w: 1.2, k: 0.85, e: 0.8 }, { ad: "Trabzon", w: 1.2, k: 0.75, e: 0.75 }, { ad: "Erzurum", w: 1, k: 0.55, e: 0.5 },
  { ad: "Van", w: 1.4, k: 0.5, e: 0.45 }, { ad: "Malatya", w: 1, k: 0.55, e: 0.5 }, { ad: "Denizli", w: 1.2, k: 0.75, e: 0.7 },
  { ad: "Sakarya", w: 1.3, k: 0.85, e: 0.8 }, { ad: "Muğla", w: 1.1, k: 1.4, e: 1.6 }, { ad: "Tekirdağ", w: 1.3, k: 0.9, e: 0.85 },
  { ad: "Manisa", w: 1.5, k: 0.65, e: 0.6 }, { ad: "Balıkesir", w: 1.4, k: 0.75, e: 0.75 }, { ad: "Kahramanmaraş", w: 1.3, k: 0.55, e: 0.5 },
  { ad: "Aydın", w: 1.3, k: 0.85, e: 0.85 }, { ad: "Rize", w: 0.4, k: 0.6, e: 0.6 }, { ad: "Edirne", w: 0.5, k: 0.7, e: 0.65 },
  { ad: "Çanakkale", w: 0.6, k: 0.9, e: 0.9 }, { ad: "Sivas", w: 0.7, k: 0.5, e: 0.45 }, { ad: "Mardin", w: 0.9, k: 0.5, e: 0.45 },
];

const ASKER_SEHIR = ["Tokat", "Burdur", "Isparta", "Kars", "Hakkâri", "Şırnak", "Erzincan", "Çankırı", "Kastamonu", "Tunceli", "Ağrı", "Bitlis"];

/* Aile varlığı: başlangıç birikimi (2026 TL), çocuğa yıllık destek çarpanı */
const AILE_SINIF = [
  { id: "dar", ad: "dar gelirli", w: 35, birikim: [0, 60000], destek: 0.3 },
  { id: "orta", ad: "orta gelirli", w: 50, birikim: [150000, 900000], destek: 1 },
  { id: "varlikli", ad: "varlıklı", w: 15, birikim: [3000000, 25000000], destek: 3.5 },
];

const EBEVEYN_MESLEK = ["öğretmen", "esnaf", "memur", "işçi", "şoför", "hemşire", "mühendis", "çiftçi", "emekli", "ev hanımı", "muhasebeci", "polis", "aşçı", "terzi", "doktor", "avukat", "kuaför", "inşaat ustası", "bakkal", "serbest çalışan"];

/* Üniversiteler: t (ön) puan barajına eklenir; prestij iş başvurusunu kolaylaştırır */
const UNILER = [
  { ad: "Boğaziçi Üniversitesi", t: 45, p: 3 }, { ad: "Orta Doğu Teknik Üniversitesi", t: 45, p: 3 }, { ad: "İstanbul Teknik Üniversitesi", t: 40, p: 3 },
  { ad: "Koç Üniversitesi (burslu)", t: 45, p: 3 }, { ad: "Bilkent Üniversitesi (burslu)", t: 42, p: 3 }, { ad: "Hacettepe Üniversitesi", t: 35, p: 2 },
  { ad: "Ankara Üniversitesi", t: 25, p: 2 }, { ad: "İstanbul Üniversitesi", t: 28, p: 2 }, { ad: "Ege Üniversitesi", t: 22, p: 2 },
  { ad: "Dokuz Eylül Üniversitesi", t: 20, p: 2 }, { ad: "Marmara Üniversitesi", t: 22, p: 2 }, { ad: "Yıldız Teknik Üniversitesi", t: 24, p: 2 },
  { ad: "Gazi Üniversitesi", t: 18, p: 2 }, { ad: "Karadeniz Teknik Üniversitesi", t: 10, p: 1 }, { ad: "Çukurova Üniversitesi", t: 8, p: 1 },
  { ad: "Atatürk Üniversitesi", t: 4, p: 1 }, { ad: "Selçuk Üniversitesi", t: 5, p: 1 }, { ad: "Akdeniz Üniversitesi", t: 10, p: 1 },
  { ad: "Erciyes Üniversitesi", t: 6, p: 1 }, { ad: "Anadolu Üniversitesi", t: 8, p: 1 }, { ad: "Bursa Uludağ Üniversitesi", t: 8, p: 1 },
  { ad: "Ondokuz Mayıs Üniversitesi", t: 4, p: 1 }, { ad: "Van Yüzüncü Yıl Üniversitesi", t: 0, p: 0 }, { ad: "Kastamonu Üniversitesi", t: 0, p: 0 },
  { ad: "Bitlis Eren Üniversitesi", t: 0, p: 0 }, { ad: "Kırşehir Ahi Evran Üniversitesi", t: 0, p: 0 },
];

/* Bölümler: taban YKS puanı (en zayıf üniversitede), süre (yıl), ön lisans mı */
const BOLUMLER = [
  { id: "tip", ad: "Tıp", taban: 505, sure: 6 },
  { id: "dis", ad: "Diş Hekimliği", taban: 490, sure: 5 },
  { id: "eczacilik", ad: "Eczacılık", taban: 465, sure: 5 },
  { id: "bilgisayar", ad: "Bilgisayar Mühendisliği", taban: 460, sure: 4 },
  { id: "hukuk", ad: "Hukuk", taban: 450, sure: 4 },
  { id: "elektrik", ad: "Elektrik-Elektronik Mühendisliği", taban: 440, sure: 4 },
  { id: "mimarlik", ad: "Mimarlık", taban: 420, sure: 4 },
  { id: "psikoloji", ad: "Psikoloji", taban: 415, sure: 4 },
  { id: "insaat", ad: "İnşaat Mühendisliği", taban: 390, sure: 4 },
  { id: "ogretmen", ad: "Sınıf Öğretmenliği", taban: 370, sure: 4 },
  { id: "hemsirelik", ad: "Hemşirelik", taban: 365, sure: 4 },
  { id: "iktisat", ad: "İktisat", taban: 355, sure: 4 },
  { id: "isletme", ad: "İşletme", taban: 340, sure: 4 },
  { id: "gazetecilik", ad: "Gazetecilik", taban: 320, sure: 4 },
  { id: "ilahiyat", ad: "İlahiyat", taban: 310, sure: 4 },
  { id: "beden", ad: "Beden Eğitimi ve Spor", taban: 290, sure: 4 },
  { id: "turizm", ad: "Turizm İşletmeciliği", taban: 270, sure: 4 },
  { id: "adalet", ad: "Adalet (ön lisans)", taban: 240, sure: 2, onlisans: true },
  { id: "programci", ad: "Bilgisayar Programcılığı (ön lisans)", taban: 215, sure: 2, onlisans: true },
  { id: "anestezi", ad: "Anestezi (ön lisans)", taban: 255, sure: 2, onlisans: true },
  { id: "asci", ad: "Aşçılık (ön lisans)", taban: 190, sure: 2, onlisans: true },
];

/* Lise türleri: LGS tabanı, YKS'ye katkı */
const LISELER = [
  { id: "fen", ad: "Fen Lisesi", taban: 470, yks: 30 },
  { id: "anadolu", ad: "Anadolu Lisesi", taban: 370, yks: 12 },
  { id: "aihl", ad: "Anadolu İmam Hatip Lisesi", taban: 0, yks: 4 },
  { id: "meslek", ad: "Mesleki ve Teknik Anadolu Lisesi", taban: 0, yks: -6 },
  { id: "mahalle", ad: "Mahalle Anadolu Lisesi", taban: 0, yks: 0 },
];

const EGITIM_AD = ["Okula gitmedi", "İlkokul", "Ortaokul", "Lise", "Ön lisans", "Lisans", "Yüksek lisans", "Doktora"];

/* Meslekler.
   eg: en az eğitim düzeyi (EGITIM_AD sırası) · bolum: istenen diploma · maas: aylık net 2026 TL (ilk unvan)
   un: unvan basamakları · zeka/gorunus/saglik: alt sınırlar · kpss: sınavla alım · yasMax: en çok başvuru yaşı */
const MESLEKLER = [
  { id: "garson", ad: "Garson", eg: 0, maas: 28500, un: ["Komi", "Garson", "Şef garson", "Restoran müdürü"], kurum: ["Lezzet Durağı", "Köşebaşı Lokantası", "Deniz Kızı Balık", "Sofra Kebap"] },
  { id: "kurye", ad: "Kurye", eg: 0, maas: 36000, un: ["Kurye", "Kıdemli kurye", "Bölge sorumlusu"], kurum: ["Hızlı Paket", "Kapında Lojistik", "Yolda Kargo"], ehliyet: true },
  { id: "kasiyer", ad: "Kasiyer", eg: 0, maas: 28500, un: ["Kasiyer", "Reyon sorumlusu", "Müdür yardımcısı", "Mağaza müdürü"], kurum: ["Ucuzcu Market", "Bereket Süpermarket", "Mahalle Gross"] },
  { id: "insaat", ad: "İnşaat işçisi", eg: 0, maas: 34000, un: ["Düz işçi", "Usta yardımcısı", "Usta", "Şantiye şefi"], kurum: ["Temel Yapı", "Kule İnşaat", "Sağlam Konut"], saglik: 45 },
  { id: "fabrika", ad: "Fabrika işçisi", eg: 1, maas: 31000, un: ["Operatör", "Usta", "Vardiya amiri", "Üretim şefi"], kurum: ["Anadolu Tekstil", "Çelik Döküm", "Organize Sanayi Gıda"] },
  { id: "kuafor", ad: "Kuaför", eg: 0, maas: 30000, un: ["Çırak", "Kalfa", "Usta", "Salon sahibi"], kurum: ["Makas Kuaför", "Işıltı Güzellik", "Usta Berber"], gorunus: 35 },
  { id: "taksi", ad: "Taksi şoförü", eg: 1, maas: 40000, un: ["Taksi şoförü", "Plaka sahibi", "Durak başkanı"], kurum: ["Merkez Taksi", "Sahil Taksi Durağı"], ehliyet: true },
  { id: "guvenlik", ad: "Güvenlik görevlisi", eg: 3, maas: 31000, un: ["Güvenlik görevlisi", "Vardiya amiri", "Güvenlik şefi"], kurum: ["Kalkan Güvenlik", "Nöbet Koruma"] },
  { id: "cagri", ad: "Müşteri temsilcisi", eg: 3, maas: 30000, un: ["Müşteri temsilcisi", "Takım lideri", "Operasyon müdürü"], kurum: ["İletişim Çağrı Merkezi", "Hat Teknoloji"] },
  { id: "otel", ad: "Resepsiyonist", eg: 3, maas: 33000, un: ["Resepsiyonist", "Ön büro şefi", "Otel müdürü"], kurum: ["Mavi Koy Otel", "Kervansaray Resort", "Şehir Palas"], gorunus: 40 },
  { id: "asci", ad: "Aşçı", eg: 0, maas: 35000, un: ["Aşçı yardımcısı", "Aşçı", "Sous chef", "Şef"], kurum: ["Ocakbaşı", "Hünkar Mutfağı", "Zeytin Bistro"] },
  { id: "polis", ad: "Polis", eg: 4, maas: 62000, un: ["Polis memuru", "Komiser yardımcısı", "Komiser", "Başkomiser", "Emniyet müdürü"], kurum: ["Emniyet Genel Müdürlüğü"], saglik: 60, askerlik: true, sabikasiz: true, kpss: true },
  { id: "memur", ad: "Memur", eg: 5, maas: 50000, un: ["Memur", "Şef", "Şube müdürü", "Daire başkanı", "Genel müdür"], kurum: ["Valilik", "Tapu Müdürlüğü", "Vergi Dairesi", "Belediye", "Sosyal Güvenlik Kurumu"], askerlik: true, sabikasiz: true, kpss: true },
  { id: "ogretmen", ad: "Öğretmen", eg: 5, bolum: ["ogretmen"], maas: 55000, un: ["Öğretmen", "Uzman öğretmen", "Başöğretmen", "Okul müdürü"], kurum: ["Atatürk İlkokulu", "Cumhuriyet Ortaokulu", "Fatih İlkokulu"], kpss: true, sabikasiz: true },
  { id: "hemsire", ad: "Hemşire", eg: 5, bolum: ["hemsirelik"], maas: 58000, un: ["Hemşire", "Sorumlu hemşire", "Başhemşire"], kurum: ["Devlet Hastanesi", "Şehir Hastanesi", "Özel Şifa Hastanesi"] },
  { id: "anestezi", ad: "Anestezi teknikeri", eg: 4, bolum: ["anestezi"], maas: 52000, un: ["Tekniker", "Kıdemli tekniker", "Sorumlu tekniker"], kurum: ["Devlet Hastanesi", "Özel Şifa Hastanesi"] },
  { id: "zabit", ad: "Zabıt kâtibi", eg: 4, bolum: ["adalet", "hukuk"], maas: 45000, un: ["Zabıt kâtibi", "Yazı işleri müdürü"], kurum: ["Adliye"], kpss: true, sabikasiz: true },
  { id: "doktor", ad: "Doktor", eg: 5, bolum: ["tip"], maas: 95000, un: ["Asistan hekim", "Uzman doktor", "Doçent", "Profesör", "Başhekim"], kurum: ["Şehir Hastanesi", "Üniversite Hastanesi", "Özel Şifa Hastanesi"] },
  { id: "dishekimi", ad: "Diş hekimi", eg: 5, bolum: ["dis"], maas: 85000, un: ["Diş hekimi", "Uzman diş hekimi", "Klinik sahibi"], kurum: ["Ağız ve Diş Sağlığı Merkezi", "Gülüş Diş Kliniği"] },
  { id: "eczaci", ad: "Eczacı", eg: 5, bolum: ["eczacilik"], maas: 70000, un: ["Eczacı", "Mesul müdür", "Eczane sahibi"], kurum: ["Şifa Eczanesi", "Hayat Eczanesi"] },
  { id: "avukat", ad: "Avukat", eg: 5, bolum: ["hukuk"], maas: 50000, un: ["Stajyer avukat", "Avukat", "Kıdemli avukat", "Ortak avukat"], kurum: ["Adalet Hukuk Bürosu", "Terazi Avukatlık", "Kendi büron"] },
  { id: "hakim", ad: "Hâkim", eg: 5, bolum: ["hukuk"], maas: 120000, un: ["Hâkim adayı", "Hâkim", "Ağır ceza başkanı", "Yargıtay üyesi"], kurum: ["Adliye"], zeka: 70, sabikasiz: true, askerlik: true },
  { id: "yazilimci", ad: "Yazılımcı", eg: 4, bolum: ["bilgisayar", "programci", "elektrik"], maas: 70000, un: ["Junior yazılımcı", "Yazılımcı", "Kıdemli yazılımcı", "Takım lideri", "Teknoloji direktörü"], kurum: ["Kod Atölyesi", "Bulut Teknoloji", "Piksel Yazılım", "Uygulama Fabrikası"], zeka: 50 },
  { id: "muhendis", ad: "Mühendis", eg: 5, bolum: ["elektrik", "insaat", "bilgisayar"], maas: 68000, un: ["Mühendis", "Kıdemli mühendis", "Proje müdürü", "Genel müdür"], kurum: ["Anadolu Enerji", "Köprü Proje", "Teknik Yapı", "Savunma Sistemleri"] },
  { id: "mimar", ad: "Mimar", eg: 5, bolum: ["mimarlik"], maas: 55000, un: ["Mimar", "Kıdemli mimar", "Proje mimarı", "Ofis ortağı"], kurum: ["Çizgi Mimarlık", "Kemer Tasarım"] },
  { id: "muhasebe", ad: "Muhasebeci", eg: 5, bolum: ["isletme", "iktisat"], maas: 45000, un: ["Muhasebe uzmanı", "Mali müşavir", "Finans müdürü", "Finans direktörü"], kurum: ["Hesap Müşavirlik", "Denge Finans"] },
  { id: "bankaci", ad: "Bankacı", eg: 5, maas: 56000, un: ["Müşteri temsilcisi", "Portföy yöneticisi", "Şube müdürü", "Bölge müdürü", "Genel müdür yardımcısı"], kurum: ["Kumbara Bankası", "Lira Katılım", "Anadolu Yatırım Bankası"], zeka: 45 },
  { id: "psikolog", ad: "Psikolog", eg: 5, bolum: ["psikoloji"], maas: 48000, un: ["Psikolog", "Klinik psikolog", "Muayenehane sahibi"], kurum: ["Denge Danışmanlık", "Devlet Hastanesi"] },
  { id: "gazeteci", ad: "Gazeteci", eg: 5, maas: 38000, un: ["Muhabir", "Editör", "Yazı işleri müdürü", "Genel yayın yönetmeni"], kurum: ["Sabah Postası", "Gündem Haber", "Anadolu Ekspres"] },
  { id: "imam", ad: "İmam hatip", eg: 5, bolum: ["ilahiyat"], maas: 42000, un: ["İmam hatip", "Vaiz", "İlçe müftüsü", "İl müftüsü"], kurum: ["Diyanet İşleri Başkanlığı"], kpss: true, sabikasiz: true },
  { id: "antrenor", ad: "Antrenör", eg: 5, bolum: ["beden"], maas: 42000, un: ["Yardımcı antrenör", "Antrenör", "Teknik direktör"], kurum: ["Belediye Spor Kulübü", "Gençlik Spor"], saglik: 55 },
  { id: "akademisyen", ad: "Akademisyen", eg: 6, maas: 65000, un: ["Araştırma görevlisi", "Dr. öğretim üyesi", "Doçent", "Profesör", "Rektör"], kurum: ["Devlet üniversitesi"], zeka: 65 },
  { id: "futbolcu", ad: "Futbolcu", eg: 0, maas: 40000, un: ["Altyapı oyuncusu", "Profesyonel futbolcu", "Süper Lig oyuncusu", "Milli oyuncu", "Yıldız futbolcu"], kurum: ["Anadolu Gençlik", "Sahil Spor", "Büyükşehir Belediyespor"], saglik: 75, yasMax: 21, carpan: 2.2 },
  { id: "oyuncu", ad: "Oyuncu", eg: 0, maas: 26000, un: ["Figüran", "Dizi oyuncusu", "Başrol oyuncusu", "Yıldız"], kurum: ["Yıldız Yapım", "Perde Film", "Sahne Prodüksiyon"], gorunus: 65, carpan: 2.4 },
  { id: "icerik", ad: "İçerik üreticisi", eg: 0, maas: 9000, un: ["Yeni içerik üreticisi", "Mikro fenomen", "Popüler fenomen", "Ünlü fenomen"], kurum: ["Kendi kanalın"], carpan: 3, yasMin: 14 },
];

/* Yarı zamanlı işler (öğrenciler, 15+) */
const YARIM_ISLER = [
  { id: "y-kafe", ad: "Kafede garsonluk", maas: 14000 },
  { id: "y-ders", ad: "Özel ders", maas: 12000, zeka: 60 },
  { id: "y-market", ad: "Markette yarı zamanlı", maas: 13000 },
  { id: "y-kurye", ad: "Hafta sonu kuryeliği", maas: 15000 },
];

/* Hastalıklar: d: yıllık sağlık kaybı, m: yıllık mutluluk kaybı, zor: tedavi güçlüğü (0-1), yas: en erken yaş */
const HASTALIKLAR = [
  { id: "grip", ad: "Grip", d: 4, m: 2, zor: 0.05, yas: 0 },
  { id: "bronsit", ad: "Bronşit", d: 6, m: 3, zor: 0.15, yas: 0 },
  { id: "migren", ad: "Migren", d: 1, m: 5, zor: 0.45, yas: 12 },
  { id: "depresyon", ad: "Depresyon", d: 2, m: 11, zor: 0.5, yas: 13, psiko: true },
  { id: "belfitigi", ad: "Bel fıtığı", d: 2, m: 5, zor: 0.4, yas: 25 },
  { id: "tansiyon", ad: "Yüksek tansiyon", d: 3, m: 1, zor: 0.6, yas: 35 },
  { id: "diyabet", ad: "Diyabet", d: 4, m: 2, zor: 0.75, yas: 30 },
  { id: "kalp", ad: "Kalp hastalığı", d: 8, m: 4, zor: 0.6, yas: 45, olum: "kalp krizi" },
  { id: "kanser", ad: "Kanser", d: 14, m: 8, zor: 0.55, yas: 35, olum: "kanser" },
];

/* Varlıklar: konut fiyatı il çarpanıyla, araba sabit (2026 TL) */
const KONUTLAR = [
  { id: "1+1", ad: "1+1 daire", fiyat: 2300000 },
  { id: "2+1", ad: "2+1 daire", fiyat: 3600000 },
  { id: "3+1", ad: "3+1 daire", fiyat: 5200000 },
  { id: "mustakil", ad: "Bahçeli müstakil ev", fiyat: 8500000 },
  { id: "villa", ad: "Deniz manzaralı villa", fiyat: 24000000 },
];
const ARABALAR = [
  { id: "eski", ad: "15 yıllık sedan", fiyat: 520000, keyif: 2 },
  { id: "hatch", ad: "İkinci el hatchback", fiyat: 900000, keyif: 3 },
  { id: "yeni", ad: "Sıfır kilometre sedan", fiyat: 1750000, keyif: 5 },
  { id: "elektrik", ad: "Yerli elektrikli SUV", fiyat: 2300000, keyif: 7 },
  { id: "suv", ad: "Lüks SUV", fiyat: 6500000, keyif: 9 },
  { id: "spor", ad: "İthal spor araba", fiyat: 18000000, keyif: 12 },
];
const ISLETMELER = [
  { id: "bufe", ad: "Büfe", fiyat: 400000, risk: 0.12 },
  { id: "kafe", ad: "Kafe", fiyat: 1500000, risk: 0.2 },
  { id: "market", ad: "Mahalle marketi", fiyat: 2500000, risk: 0.14 },
  { id: "eticaret", ad: "E-ticaret mağazası", fiyat: 900000, risk: 0.3 },
  { id: "galeri", ad: "Oto galeri", fiyat: 8000000, risk: 0.22 },
];

/* Temel giderler (aylık, 2026 TL) */
const GIDER = { yasam: 10500, kira: 11000, cocuk: 6000, araba: 2500, kyk: 3500, emekli: 18000, bedelli: 280000 };

const OLUM_SOZ = [
  "Hayat, ertelediklerimizin toplamıydı.",
  "Gülerek yaşadı, özlenerek gitti.",
  "Bir çay daha demlenecekti.",
  "Yolu açık, toprağı hafif olsun.",
  "Kimine göre deli, kimine göre veli.",
  "Elinden geleni yaptı; geri kalanını da denedi.",
  "Komşuları onu hep selamıyla hatırlayacak.",
  "Az yaşadı ama tam yaşadı.",
];

/* Rozetler: hayatlar boyunca birikir */
const ROZETLER = [
  { id: "yuz", ad: "Asırlık", acik: "100 yaşını gör" },
  { id: "milyoner", ad: "Milyoner", acik: "Bugünün parasıyla 10 milyon TL servet yap" },
  { id: "fen", ad: "Fen lisesi", acik: "LGS ile fen lisesine yerleş" },
  { id: "derece", ad: "Türkiye derecesi", acik: "YKS'den 540 üstü puan al" },
  { id: "hekim", ad: "Profesör doktor", acik: "Doktorlukta profesörlüğe yüksel" },
  { id: "yargic", ad: "Yüksek yargıç", acik: "Yargıtay üyesi ol" },
  { id: "patron", ad: "Patron", acik: "Kendi işini kur ve kâra geçir" },
  { id: "kalabalik", ad: "Kalabalık sofra", acik: "Dört ya da daha fazla çocuk sahibi ol" },
  { id: "firari", ad: "Firari", acik: "Cezaevinden kaç" },
  { id: "piyango", ad: "Büyük ikramiye", acik: "Milli Piyango'dan büyük ikramiye kazan" },
  { id: "milli", ad: "Milli forma", acik: "Milli futbolcu ol" },
  { id: "yildiz", ad: "Ekranların yıldızı", acik: "Oyunculukta ya da fenomenlikte zirveye çık" },
  { id: "nesil", ad: "Soy ağacı", acik: "Çocuğunla hayata devam et" },
];

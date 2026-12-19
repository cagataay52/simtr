/* ÖMÜR — yıllık rastgele olaylar.
   k: koşul · w: ağırlık · b: başlık · m: metin · s: seçenekler [{ a: düğme, f: sonuç (kayda düşen metni döndürür) }]
   s yoksa olay kendiliğinden olur: f metni döndürür ve günlüğe düşer.
   Yardımcılar oyun.js'tedir: st, para, fx, tl, kayit, aile, canli, yakin, hastalikEkle, hapse, adSec, rnd, sec, sans. */

const OLAYLAR = [
  /* ---------- Bebeklik ve çocukluk ---------- */
  { id: "ilk-adim", w: 3, k: (s) => s.yas === 1, f: () => { st("mutluluk", 4); return "İlk adımlarını attın. Annenle baban videoya çekip bütün aileye gönderdi."; } },
  { id: "ilk-soz", w: 3, k: (s) => s.yas === 2, f: () => { st("zeka", 2); return sec(["İlk kelimen \"mama\" oldu.", "İlk kelimen \"baba\" oldu.", "İlk kelimen \"hayır\" oldu. Ailen bunun bir işaret olduğundan korkuyor.", "İlk kelimen \"çay\" oldu."]); } },
  { id: "suçiçeği", w: 2, k: (s) => s.yas >= 2 && s.yas <= 7 && !s.bayrak.sucicegi, f: () => { S.bayrak.sucicegi = 1; st("saglik", -4); st("mutluluk", -3); return "Suçiçeği çıkardın. Bir hafta kaşınmamak için eldivenle uyudun."; } },
  { id: "parkta", w: 2, k: (s) => s.yas >= 3 && s.yas <= 6, s: [
    { a: "Kaydıraktan baş aşağı kay", f: () => sans(0.3) ? (st("saglik", -5), "Başını çarptın, alnında bir yumurta çıktı.") : (st("mutluluk", 5), "Parktaki bütün çocuklar seni alkışladı.") },
    { a: "Kum havuzunda kale yap", f: () => (st("mutluluk", 3), st("zeka", 1), "Kocaman bir kale yaptın. Bir kedi gelip üstüne yattı.") },
  ], b: "Parkta bir gün", m: () => "Annen seni parka getirdi. Ne yapacaksın?" },
  { id: "bayram-harcligi", w: 3, k: (s) => s.yas >= 4 && s.yas <= 15, f: () => { const n = fx(rnd(3, 25) * 100); para(n); st("mutluluk", 3); return `Bayramda el öptün, ${tl(n)} harçlık topladın.`; } },
  { id: "dis-perisi", w: 1, k: (s) => s.yas >= 5 && s.yas <= 7, f: () => { const n = fx(100); para(n); return `İlk sütdişin düştü. Yastığının altından ${tl(n)} çıktı.`; } },
  { id: "kedi-yavrusu", w: 2, k: (s) => s.yas >= 6 && s.yas <= 13 && !canli("pet").length, b: "Kapının önünde bir kedi yavrusu", m: () => "Apartman kapısının önünde titreyen bir kedi yavrusu buldun.", s: [
    { a: "Eve götür", f: () => { if (sans(0.6)) { kisiEkle({ tip: "pet", tur: "kedi", ad: sec(["Pamuk", "Tekir", "Duman", "Boncuk", "Mırmır", "Zeytin"]), yas: 0, yakinlik: 70 }); st("mutluluk", 8); return "Ailen önce söylendi ama sonra kediyi sevdi. Artık evin bir kedisi var."; } st("mutluluk", -4); return "Annen kediyi kabul etmedi; komşu teyzeye verdiniz."; } },
    { a: "Süt ver ve bırak", f: () => (st("mutluluk", 2), "Yavruya bir kap süt bıraktın. Ertesi gün yine kapıdaydı.") },
  ] },
  { id: "zorba", w: 3, k: (s) => s.yas >= 7 && s.yas <= 15 && s.okul, b: "Okulda zorbalık", m: () => `Sınıftan ${adSec(sec(["E", "K"]))} her teneffüste seninle uğraşıyor.`, s: [
    { a: "Öğretmene söyle", f: () => sans(0.7) ? (st("mutluluk", 3), "Öğretmen velisini çağırdı. Seninle bir daha uğraşmadı.") : (st("mutluluk", -5), "Öğretmen \"Siz anlaşın\" dedi. İşe yaramadı.") },
    { a: "Karşılık ver", f: () => sans(0.5) ? (st("mutluluk", 6), "Kendini savundun. Bütün sınıf sana saygı duymaya başladı.") : (st("saglik", -6), st("mutluluk", -4), "Kavga ettiniz, ikiniz de müdürlüğe gittiniz. Dudağın patladı.") },
    { a: "Görmezden gel", f: () => (st("mutluluk", -3), "Görmezden geldin. Bir süre sonra sıkılıp başkasına sardı.") },
  ] },
  { id: "kopya", w: 2, k: (s) => s.yas >= 10 && s.yas <= 17 && s.okul, b: "Sınavda kopya", m: () => "Yan sıradaki arkadaşın matematik sınavında kopya vermeni istiyor.", s: [
    { a: "Kopya ver", f: () => sans(0.25) ? (S.okul.notu = kis(S.okul.notu - 10), st("mutluluk", -5), "Öğretmen yakaladı. İkinizin de kâğıdı yırtıldı.") : (arkadasEkle(), "Kopya verdin, yakalanmadın. Arkadaşın sana minnettar.") },
    { a: "Reddet", f: () => (st("zeka", 1), "Reddettin. Teneffüste sana küstü ama geçer.") },
  ] },
  { id: "mahalle-maci", w: 2, k: (s) => s.yas >= 8 && s.yas <= 16, b: "Mahalle maçı", m: () => "Sokaktaki çocuklar maç yapıyor, bir kişi eksikler.", s: [
    { a: "Kaleye geç", f: () => (st("saglik", 2), st("mutluluk", 3), sans(0.3) ? "Bir penaltı kurtardın, mahallenin kahramanı oldun." : "Yedi gol yedin ama eğlendin.") },
    { a: "Forvet oyna", f: () => { st("saglik", 3); if (sans(0.15)) { S.bayrak.yetenek = 1; return "Üç gol attın. Oradan geçen bir altyapı hocası adını sordu."; } return "Bir gol attın, top da komşunun camına gitti."; } },
    { a: "Evde kal", f: () => (st("zeka", 1), "Evde kalıp çizgi film izledin.") },
  ] },
  { id: "yaz-kampi", w: 1, k: (s) => s.yas >= 9 && s.yas <= 14, f: () => { st("mutluluk", 5); st("saglik", 2); arkadasEkle(); return "Yazın belediyenin spor kampına gittin, yeni bir arkadaş edindin."; } },
  { id: "deprem-tatbikat", w: 1, k: (s) => s.yas >= 7 && s.yas <= 17, f: () => { st("zeka", 1); return "Okulda deprem tatbikatı yapıldı. Çök, kapan, tutun'u öğrendin."; } },
  { id: "kardes-dogumu", w: 2, k: (s) => s.yas >= 1 && s.yas <= 10 && canli("anne").length && canli("baba").length && aile("anne")[0].yas < 42 && canli("kardes").length < 3, f: () => { const k = kisiEkle({ tip: "kardes", yas: 0, yakinlik: 60 }); st("mutluluk", 2); return `Bir kardeşin oldu: ${k.ad}. Artık ilgi paylaşılıyor.`; } },

  /* ---------- Ergenlik ---------- */
  { id: "ilk-ask", w: 2, k: (s) => s.yas >= 13 && s.yas <= 16 && !s.bayrak.ilkask, b: "İlk aşk", m: () => { S.bayrak.ilkask = adSec(sec(["E", "K"])); return `Sınıftan ${S.bayrak.ilkask} ile göz göze geldiniz. Kalbin pır pır ediyor.`; }, s: [
    { a: "Mektup yaz", f: () => sans(0.45) ? (st("mutluluk", 9), `${S.bayrak.ilkask} mektubuna cevap verdi. Teneffüslerde birlikte simit yiyorsunuz.`) : (st("mutluluk", -7), "Mektubunu bütün sınıf okudu. Bir hafta kimsenin yüzüne bakamadın.") },
    { a: "Kimseye söyleme", f: () => (st("mutluluk", -1), "Sırrını kimseye söylemedin. Yıllar sonra bile aklına geldiğinde gülümseyeceksin.") },
  ] },
  { id: "sigara", w: 2, k: (s) => s.yas >= 14 && s.yas <= 20 && !s.bayrak.sigara, b: "Sigara teklifi", m: () => "Arkadaşların okulun arkasında sigara içiyor, sana da uzattılar.", s: [
    { a: "Bir tane yak", f: () => { if (sans(0.5)) { S.bayrak.sigara = 1; st("saglik", -4); return "Öksürdün ama bıraktırmadılar. Artık sigara içiyorsun."; } st("saglik", -1); return "Bir nefes çektin, midenin bulandığını hissettin. Bir daha denemedin."; } },
    { a: "Hayır de", f: () => (st("saglik", 1), "Reddettin. \"Sen bilirsin\" dediler.") },
  ] },
  { id: "konser", w: 1, k: (s) => s.yas >= 15 && s.yas <= 30, b: "Açık hava konseri", m: () => "Sevdiğin grup şehre konser vermeye geliyor.", s: [
    { a: `Bilet al`, f: () => { const n = fx(1500); para(-n); st("mutluluk", 7); return `${tl(n)} verip konsere gittin. Sesin kısılana kadar şarkı söyledin.`; } },
    { a: "Gitme", f: () => (st("mutluluk", -2), "Evde kalıp konserin videolarını izledin.") },
  ] },
  { id: "ehliyetsiz", w: 1, k: (s) => s.yas >= 15 && s.yas <= 17, b: "Babanın arabası", m: () => "Evde kimse yok, arabanın anahtarı masada duruyor.", s: [
    { a: "Bir tur at", f: () => sans(0.25) ? (st("saglik", -8), para(-fx(20000)), "Park ederken direğe çarptın. Ailen tamir parasını harçlığından kesti.") : (st("mutluluk", 6), "Mahallede bir tur attın. Kimse fark etmedi.") },
    { a: "Dokunma", f: () => "Anahtarı yerinde bıraktın." },
  ] },

  /* ---------- Gençlik ve yetişkinlik ---------- */
  { id: "para-bul", w: 2, k: (s) => s.yas >= 8, b: "Yerde bir cüzdan", m: () => `Kaldırımda içinde ${tl(fx(3000))} olan bir cüzdan buldun. Kimlik de içinde.`, s: [
    { a: "Sahibine ulaştır", f: () => { st("mutluluk", 4); if (sans(0.4)) { const n = fx(1000); para(n); return `Sahibi sana teşekkür etti ve ${tl(n)} hediye verdi.`; } return "Sahibine ulaştırdın. Bir teşekkür mesajı gönderdi."; } },
    { a: "Parayı al", f: () => { para(fx(3000)); S.karma -= 2; return sans(0.15) ? (st("mutluluk", -6), "Parayı aldın ama vicdanın rahat etmedi.") : "Parayı aldın, cüzdanı posta kutusuna attın."; } },
  ] },
  { id: "dugun", w: 2, k: (s) => s.yas >= 6, b: "Akraba düğünü", m: () => "Kuzeninin düğünü var. Davul zurna çalıyor.", s: [
    { a: "Halaya kalk", f: () => (st("mutluluk", 5), st("saglik", 1), sans(0.3) ? "Halayın başını çektin, mendil sende kaldı." : "Halay çektin, ayakların şişti.") },
    { a: "Masada otur", f: () => (st("mutluluk", 1), "Masada oturup pilav yedin.") },
  ] },
  { id: "komsu", w: 2, k: (s) => s.yas >= 12, b: "Komşu kapıda", m: () => "Alt kattaki yaşlı komşun pazar çantalarını taşıyamıyor.", s: [
    { a: "Yardım et", f: () => { st("mutluluk", 3); S.karma += 2; return sans(0.3) ? "Yardım ettin. Ertesi gün kapına bir tepsi börek geldi." : "Çantaları yukarı taşıdın, dua aldın."; } },
    { a: "Görmezden gel", f: () => (S.karma -= 1, "Kulaklığını takıp geçtin.") },
  ] },
  { id: "kripto", w: 2, k: (s) => s.yas >= 18 && s.para > fx(20000), b: "Kripto para fırsatı", m: () => "Bir arkadaşın yeni çıkan bir kripto paranın \"kesin uçacağını\" söylüyor.", s: [
    { a: "Birikiminin yarısını yatır", f: () => { const n = Math.round(S.para / 2); para(-n); const r = Math.random(); if (r < 0.15) { para(n * 6); st("mutluluk", 12); return `Coin gerçekten uçtu! ${tl(n)} yatırdın, ${tl(n * 6)} çektin.`; } if (r < 0.45) { para(Math.round(n * 1.3)); st("mutluluk", 3); return "Biraz kazandın, zamanında çıktın."; } st("mutluluk", -12); return `Coin sıfırlandı. ${tl(n)} buhar oldu.`; } },
    { a: "Biraz yatır", f: () => { const n = fx(5000); para(-n); if (sans(0.3)) { para(n * 3); return `${tl(n * 3)} kazandın, bir akşam yemeği ısmarladın.`; } return `${tl(n)} kaybettin ama ders aldın.`; } },
    { a: "Uzak dur", f: () => "Uzak durdun. Arkadaşın bir daha bu konuyu açmadı." },
  ] },
  { id: "trafik", w: 1.4, k: (s) => s.yas >= 16, f: () => { const ag = sans(0.2); st("saglik", ag ? -rnd(15, 30) : -rnd(3, 8)); st("mutluluk", -4); return ag ? "Ağır bir trafik kazası geçirdin. Haftalarca hastanede kaldın." : "Hafif bir trafik kazası atlattın, boynun bir süre ağrıdı."; } },
  { id: "deprem", w: 0.5, k: (s) => s.yas >= 3, f: () => { if (sans(0.15)) { st("saglik", -rnd(10, 25)); st("mutluluk", -10); return "Şiddetli bir deprem oldu. Enkaz altından kurtarıldın; hayatta kalmak bir mucizeydi."; } st("mutluluk", -5); return "Bir deprem oldu. Gece sokakta, battaniyelere sarılı bekledin."; } },
  { id: "patron-mesai", w: 3, k: (s) => s.is && !s.is.yarim, b: "Fazla mesai", m: () => "Patronun hafta sonu ofise gelmeni istiyor. Ücreti \"sonra konuşulacak\".", s: [
    { a: "Git", f: () => (S.is.perf = kis(S.is.perf + 8), st("mutluluk", -4), "Hafta sonunu ofiste geçirdin. Patronun bunu not etti.") },
    { a: "Kibarca reddet", f: () => sans(0.3) ? (S.is.perf = kis(S.is.perf - 8), "Patronun yüzünü astı.") : (st("mutluluk", 2), "Ailenle vakit geçirdin. Patronun anlayış gösterdi.") },
  ] },
  { id: "is-arkadasi", w: 2, k: (s) => s.is, f: () => { arkadasEkle(); return "İş yerinde yeni bir arkadaş edindin; öğle yemeklerini birlikte yiyorsunuz."; } },
  { id: "isten-ikramiye", w: 1.5, k: (s) => s.is && s.is.perf > 70, f: () => { const n = Math.round(S.is.maas * fx(1) * rnd(1, 3)); para(n); st("mutluluk", 5); return `Yıl sonu performans ikramiyesi aldın: ${tl(n)}.`; } },
  { id: "kumar-teklif", w: 1, k: (s) => s.yas >= 18, b: "Okey masası", m: () => "Kahvede okey oynuyorlar. Masada para dönüyor.", s: [
    { a: "Otur, oyna", f: () => { const n = fx(rnd(5, 40) * 100); if (sans(0.45)) { para(n); return `Üst üste iki el bitirdin, ${tl(n)} kazandın.`; } para(-n); return `Bu akşam şans senden yana değildi: ${tl(n)} kaybettin.`; } },
    { a: "Sadece çay iç", f: () => (st("mutluluk", 1), "Kenarda oturup çay içtin, el kibiriyle laf attın.") },
  ] },
  { id: "akraba-borc", w: 1.5, k: (s) => s.yas >= 22 && s.para > fx(50000), b: "Akraba borç istiyor", m: () => `Uzaktan bir kuzenin ${tl(fx(30000))} borç istiyor. "Ay sonu öderim" diyor.`, s: [
    { a: "Ver", f: () => { para(-fx(30000)); if (sans(0.5)) { para(fx(30000)); st("mutluluk", 2); return "Kuzenin borcunu tam zamanında ödedi."; } st("mutluluk", -5); return "Aylar geçti, kuzenin telefonlarını açmıyor."; } },
    { a: "Bahane bul", f: () => (st("mutluluk", -1), "\"Şu an sıkışığım\" dedin. Bayramda biraz soğuk davrandı.") },
  ] },
  { id: "hediye-piyango", w: 0.6, k: (s) => s.yas >= 18, f: () => { const n = fx(rnd(2, 8) * 1000); para(n); return `Bir markette çekilişe katıldın ve ${tl(n)} değerinde alışveriş çeki kazandın.`; } },
  { id: "spor-sakat", w: 1, k: (s) => s.yas >= 14 && s.yas <= 50 && s.bu.spor, f: () => { st("saglik", -6); return "Spor yaparken bileğini burktun. Bir ay alçıda kaldı."; } },
  { id: "gurbet", w: 1, k: (s) => s.yas >= 20 && s.yas <= 40, b: "Yurt dışı teklifi", m: () => "Almanya'daki bir akraban, yanında iş olduğunu ve gelirsen kalacak yer verebileceğini söylüyor.", s: [
    { a: "Git, birkaç yıl çalış", f: () => { const n = fx(rnd(400, 900) * 1000); para(n); st("mutluluk", -6); if (S.is) { kayit(`${S.is.unvan} işinden ayrıldın.`); isBirak(); } return `İki yıl gurbette çalışıp ${tl(n)} biriktirdin ve memlekete döndün. Sılayı çok özledin.`; } },
    { a: "Memleketimde kalırım", f: () => (st("mutluluk", 2), "Teşekkür edip kalmaya karar verdin.") },
  ] },
  { id: "iftar", w: 1.5, k: (s) => s.yas >= 6, f: () => { st("mutluluk", 3); return sec(["Ramazan'da komşular iftara çağırdı; pide kuyruğunda yarım saat bekledin.", "Kurban Bayramı'nda bütün aile büyükannenin evinde toplandı.", "Yılbaşında ailecek tombala oynadınız; çinko sende çıktı."]); } },
  { id: "ayrilik-teklif", w: 1.5, k: (s) => canli("sevgili").length && canli("sevgili")[0].yakinlik < 35, b: "Kriz", m: () => `${canli("sevgili")[0].ad} artık eskisi gibi olmadığınızı söylüyor.`, s: [
    { a: "Bir şans daha iste", f: () => { const p = canli("sevgili")[0]; if (sans(0.5)) { yakin(p, 25); return `${p.ad} bir şans daha vermeyi kabul etti.`; } ayril(p); st("mutluluk", -10); return `${p.ad} kararlıydı. Ayrıldınız.`; } },
    { a: "Ayrılalım", f: () => { const p = canli("sevgili")[0]; ayril(p); st("mutluluk", -5); return `${p.ad} ile yollarınızı ayırdınız.`; } },
  ] },
  { id: "aldatma", w: 0.8, k: (s) => canli("es").length && canli("es")[0].yakinlik < 45, b: "Şüphe", m: () => `${canli("es")[0].ad} geceleri telefonunu ters çevirip bırakıyor.`, s: [
    { a: "Yüzleş", f: () => { const p = canli("es")[0]; if (sans(0.4)) { yakin(p, -25); st("mutluluk", -15); return `${p.ad} seni aldattığını itiraf etti. Eviniz buz gibi.`; } yakin(p, -8); return `${p.ad} kırıldı: \"Bana güvenmiyor musun?\"`; } },
    { a: "Daha çok ilgi göster", f: () => { const p = canli("es")[0]; yakin(p, 15); return `${p.ad} ile hafta sonu bir kaçamak yaptınız. Aranız düzeldi.`; } },
  ] },
  { id: "cocuk-basari", w: 1.5, k: (s) => canli("cocuk").some((c) => c.yas >= 7 && c.yas <= 18), f: () => { const c = sec(canli("cocuk").filter((c) => c.yas >= 7 && c.yas <= 18)); yakin(c, 5); st("mutluluk", 5); return `${c.ad} ${sec(["karnesini takdirle getirdi", "okulun satranç turnuvasını kazandı", "okul korosunda solo söyledi", "bilim fuarında birinci oldu"])}. Gururlandın.`; } },
  { id: "cocuk-para", w: 1.5, k: (s) => canli("cocuk").some((c) => c.yas >= 18 && c.yas <= 30), b: "Çocuğun para istiyor", m: () => { const c = sec(canli("cocuk").filter((c) => c.yas >= 18 && c.yas <= 30)); S._c = c.id; return `${c.ad} ${sec(["araba almak", "düğün masrafları", "yüksek lisans", "iş kurmak"])} için ${tl(fx(150000))} istiyor.`; }, s: [
    { a: "Ver", f: () => { const c = kisi(S._c); para(-fx(150000)); yakin(c, 15); return `${c.ad} çok sevindi, sana sarıldı.`; } },
    { a: "Kendi ayakların üstünde dur", f: () => { const c = kisi(S._c); yakin(c, -10); return `${c.ad} biraz bozuldu ama anladı.`; } },
  ] },
  { id: "torun", w: 2, k: (s) => canli("cocuk").some((c) => c.yas >= 25 && c.yas <= 40), f: () => { const c = sec(canli("cocuk").filter((c) => c.yas >= 25 && c.yas <= 40)); S.torun = (S.torun || 0) + 1; st("mutluluk", 8); return `${c.ad} bir bebek sahibi oldu. Artık ${S.torun > 1 ? S.torun + " torunun" : "bir torunun"} var.`; } },
  { id: "emekli-kahve", w: 2, k: (s) => s.yas >= 62, f: () => { st("mutluluk", 2); return sec(["Parkta yaşıtlarınla tavla oynadın; mars yapmadan eve dönmedin.", "Torunlara örgü ördün, kazakların kolları uzun geldi.", "Cami avlusunda arkadaşlarla gençlik hatıralarını anlattınız.", "Muhtarla mahallenin sorunlarını konuştun; çözüm bulunmadı."]); } },
  { id: "yasli-dusme", w: 1.5, k: (s) => s.yas >= 70, f: () => { st("saglik", -rnd(5, 12)); return "Banyoda kayıp düştün. Kalçan ağrıyor, artık bastonla yürüyorsun."; } },
  { id: "doktor-kontrol", w: 1, k: (s) => s.yas >= 50, b: "Kontrol zamanı", m: () => "Aile hekimin genel bir check-up yaptırmanı öneriyor.", s: [
    { a: "Yaptır", f: () => { const h = S.hastalik.find((h) => !h.bilinen); if (h) { h.bilinen = 1; return `Tahliller bir şey gösterdi: ${hastalikAd(h.id)}. Erken yakalandı.`; } st("saglik", 2); return "Her şey yolunda çıktı. Doktor \"tuzu azaltın\" dedi."; } },
    { a: "Gerek yok", f: () => "Kendini iyi hissettiğini söyleyip gitmedin." },
  ] },
  { id: "miras-uzak", w: 0.3, k: (s) => s.yas >= 25, f: () => { const n = fx(rnd(100, 1500) * 1000); para(n); return `Hiç tanımadığın uzak bir akraban vefat etti ve sana ${tl(n)} miras bıraktı.`; } },
  { id: "hirsiz", w: 1, k: (s) => s.yas >= 18 && s.para > fx(10000), f: () => { const n = Math.min(S.para, fx(rnd(2, 20) * 1000)); para(-n); st("mutluluk", -5); return `Evine hırsız girdi; ${tl(n)} değerinde eşya ve nakit gitti.`; } },
  { id: "gonullu", w: 1, k: (s) => s.yas >= 16, b: "Gönüllülük", m: () => "Bir dernek, fidan dikme etkinliği için gönüllü arıyor.", s: [
    { a: "Katıl", f: () => (st("mutluluk", 4), st("saglik", 1), S.karma += 3, "Hafta sonu 40 fidan diktin. Ellerin toprak oldu, için ferahladı.") },
    { a: "Bu sefer değil", f: () => "Katılmadın." },
  ] },
];

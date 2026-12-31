# Skor Ağı içerik editörü

Spor sayfası için Instagram ve TikTok gönderileri hazırlayan editör. Asıl dosya `index.html`'dir ve kurulum gerektirmeden tarayıcıda çalışır; yanındaki `manifest.json`, `sw.js` ve `ikon/` ana ekrana ekleme içindir.

## Giriş
Sayfa açılınca kullanıcı adı ve şifre ister. Kullanıcı adları ve şifre dosyada açık yazmaz; yalnızca SHA-256 özetleri durur (`GIRIS_OZET`). "Bu cihazda beni hatırla" işaretliyse giriş o tarayıcıda kalır, değilse sekme kapanınca biter. Üst çubuktaki **Çıkış** düğmesi oturumu kapatır; taslaklar ve ayarlar silinmez. Beş yanlış denemeden sonra 30 saniye beklenir.

Bu kapı yalnızca sayfaya rastgele girenleri durdurur. GitHub Pages herkese açık bir sunucudur: dosya indirilip tarayıcı araçlarıyla kapı aşılabilir. Gerçek koruma için sayfa, sunucu tarafında giriş isteyen bir yerde barındırılmalıdır (örneğin gizli depo ve Cloudflare Pages ile Cloudflare Access).

Kullanıcı ya da şifre değiştirmek için tarayıcı konsolunda özeti hesaplayıp `GIRIS_OZET` listesine yazın:
```js
crypto.subtle.digest("SHA-256", new TextEncoder().encode("skoragi|kullanici|sifre"))
  .then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("")))
```
Kullanıcı adı küçük harfle ve Türkçe karakterler sadeleştirilerek yazılır (ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u).

## Ana ekrana ekleme (Android ve iPhone)
- Telefonda giriş yapınca altta "Skor Ağı'nı ana ekrana ekle" şeridi çıkar. Kapatılırsa 30 gün gösterilmez; üst çubuktaki telefon simgeli düğme her zaman durur.
- **Android** (Chrome, Edge, Samsung İnternet): **Ekle**'ye basınca tarayıcının kendi yükleme penceresi açılır. Açılmazsa menüden nasıl ekleneceği gösterilir.
- **iPhone ve iPad:** Apple sitelerin kendiliğinden eklemesine izin vermez; **Paylaş → Ana Ekrana Ekle** adımları resimli gösterilir. Ana ekrandaki uygulama Safari'den ayrı saklar: orada bir kez giriş gerekir, Safari'deki taslaklar taşınmaz.
- **Instagram ve TikTok'un içindeki tarayıcı** ana ekrana ekleyemez; önce sayfayı tarayıcıda açma adımı gösterilir.
- **Bilgisayar:** Chrome ve Edge'de üst çubukta **Uygulamayı yükle** düğmesi çıkar.
- Ana ekrandan açılınca adres çubuğu olmadan, tam ekran açılır. İnternet yoksa son açılan sürüm açılır (canlı veri, logolar ve yazı tipleri için internet gerekir).
- Dosyalar: `manifest.json` (ad, renkler, simgeler), `ikon/` (simgeler), `sw.js` (her açılışta önce yeni sürümü alır, yalnızca bu klasördeki dosyaları saklar).

## Şablonlar (35)
- **Maç:** maç günü · kadroda olmayacaklar (sakat, cezalı, şüpheli oyuncular) · ilk 11 (kadro, forma numaraları, yedekler) · anlık kart (gol, penaltı, kırmızı kart, ilk yarı, maç başladı, sakatlık, VAR, değişiklik) · maç sonucu (maçın oyuncusu isteğe bağlı) · maç istatistikleri · rakiple geçmiş (genel tablo, son 5 maç, iki takımın formu) · skor tahmini (boş tahmin, anket sonucu ya da kazanma ihtimali)
- **Lig:** haftanın sonuçları · maç takvimi · puan tablosu (genel, iç saha, deplasman, son 5 maç) · puan hesabı ("kazanırsa ne olur?") · haftanın ve sezonun enleri · devre arası özeti (kaydırmalı gönderi) · takım karnesi (sıra, puan, hafta hafta sonuçlar, iç saha ve deplasman, en uzun seriler, en farklı skorlar) · zirve yarışı (puan farkı, form, sıradaki maçlar) · gol krallığı · haftanın 11'i
- **Kupa · Avrupa:** kupa ağacı (Türkiye Kupası, Şampiyonlar Ligi eleme turları; penaltı ve rövanş skorları) · UEFA ülke puanı (sıralama ve haftalık katkı)
- **Gündem:** son dakika · transfer (gerçekleşme ihtimali ölçeğiyle) · transfer özeti · söz · biliyor muydunuz / rekor · oyuncu karşılaştırma · oyuncu sezon kartı (büyük rakamlar ve çubuklar) · harcama limitleri (TFF listesi hazır) · yeni yıl
- **Etkileşim:** bil bakalım (soru ve cevap kartı) · o mu, bu mu? (iki oyuncu ya da iki takım) · haftanın golü anketi (oylama ya da sonuç)
- **Basketbol:** maç sonucu, çeyrek skorları ve öne çıkan oyuncular

## Özellikler
- **Bugün ne paylaşsam?** Editör açılınca üstte o günün önerileri çıkar: günün maçları, maç günü kartları, dünün sonuçları, haftanın enleri, devre arası özeti gibi. Dokununca kart dolu gelir, hazırlananlar işaretlenir. Üstteki düğmelerle tek bir lige bakılır (Tümü, Süper Lig, 1. Lig, Premier Lig, La Liga, Serie A, Bundesliga); "Tümü"nde Süper Lig'e yer ayrılır, Avrupa'dan öne çıkanlar ve "Avrupa'da bugün" kartı aralarına girer. Veri yoksa yalnızca her gün paylaşılabilecek kartlar önerilir. Başlığa dokununca liste kapanır.
- **Puan hesabı:** sıradaki haftanın maçlarına skor yaz, tablo o anda yeniden dizilir; takım seçilince başlık ve cümle ("5. sıradan 3. sıraya yükseliyor") kendiliğinden yazılır. Eşit puanda averaja, sonra atılan gole bakılır; ikili averaj hesaba katılmaz.
- **Devre arası özeti:** lider, gol kralı, en iyi hücum, en iyi savunma, son 5 maçın en formdası, sezonun enleri ve soru sayfası tek ZIP olarak iner. Sayfalar metin alanındaki `# Başlık` satırlarıyla ayrılır; silinebilir, eklenebilir.
- **Bil bakalım:** kariyer yolu ya da siluet. Arka planı silinmiş (saydam) fotoğraf gerçek siluete döner, normal fotoğraf buzlanır. "Soru ve cevap birlikte (ZIP)" düğmesi soru kartını, cevap kartını, cevabın hikâye boyunu ve açıklama metinlerini indirir.
- **Bu arma kimin?** Dört armanın yakın çekimi; takipçi yorumda tahmin eder. "Rastgele 4 arma seç" beş ülkeden 113 kulüp arasından seçer, "Takımlar nereden?" ile tek ülkeye iner, 1-4 düğmeleri tek armayı değiştirir. Son paylaşılan 60 arma, elde yenisi varken tekrar gelmez. Her armanın yakın çekim yeri adı okutmayacak şekilde elle seçildi (`ARMA_ULKE`: takım, x, y, görünen genişlik; hepsi armanın yüzdesi). Listede olmayan bir takım yazılırsa armanın ortası gösterilir. "Soru ve cevap birlikte (ZIP)" soru kartını, cevap kartını, cevabın hikâye boyunu ve açıklamaları indirir. Cevap kartının videosu soruyla başlar, süre dolunca armalar sırayla açılır; bu videoyu paylaşırken açıklamayı Soru kartından kopyala ki cevap baştan görünmesin.
- **Puan yarışı:** takımlar 1. haftadan bugüne puan topladıkça yer değiştirir. Canlı veri bölümünde ligi seçip "Videosunu hazırla"ya, sonra "Video indir"e bas. Süre hafta sayısına göre gelir (20 haftaya kadar 11, 30'a kadar 15, sonrası 20 saniye), listeden değiştirilebilir. PNG son haftanın sıralamasını verir. Haftalık puanlar bütün maçlardan hesaplanır; eşit puanda averaja, sonra atılan gole bakılır, son hafta resmî tablonun kendisidir. Ertelenen maç oynandığında asıl haftasına yazılır.
- **Harcama limitleri:** TFF'nin 31 Aralık 2026'da açıkladığı takım harcama limitleri Süper Lig ve 1. Lig için hazır gelir ("Hazır liste"). Üç kart var: ilk 5 takım para yığınlarıyla, bütün takımların listesi ve limiti en çok artanlar. "Üç kart birlikte (ZIP)" hepsini açıklama metinleriyle indirir. Yüzdeler 22 Haziran 2026 listesine göredir. TFF bir limiti artırırsa rakamı listede elle düzelt; satır biçimi `Takım | Limit | Önceki limit`. Limit, sezonluk maaş, prim, bonservis ve menajer ödemelerinin toplam tavanıdır; ocak transfer bütçesi değildir.
- **Yeni yıl:** dördüncü hakemin oyuncu değişikliği tabelasında eski yıl çıkar, yeni yıl girer. Videosunda tabela kalkar, 3-2-1 sayılır, havai fişekler başlar. Yıl tarihe göre kendiliğinden gelir. 26 Aralık-3 Ocak arasında önerilerde görünür.
- **O mu, bu mu?** Oylama bitince "Sonuç" seçilip yüzdeler yazılabilir.
- Boyutlar: 1080×1350 (4:5 gönderi), 1080×1080 (kare), 1080×1920 (hikâye) ve 1080×1920 (TikTok ve Reels)
- **TikTok boyu:** TikTok sağdaki beğeni, yorum ve paylaş düğmelerini, altta da açıklamayı videonun üstüne bindirir. Bu boyda sağda 160, altta 430 piksel boş bırakılır; hiçbir yazı ya da arma düğmelerin altında kalmaz. 4:5 gönderi TikTok'a yüklenirse üstü ve altı siyah kalır, sağdaki sütun kapanır.
- **Hareketli video:** "Video indir" düğmesi gönderiyi 6, 10 ya da 15 saniyelik video olarak kaydeder (puan yarışı 8-20 saniye). Logolar içeri kayar, skorlar sayarak artar, satırlar sırayla gelir. Chrome, Edge ve güncel Safari MP4 verir; MP4 kaydedemeyen tarayıcılar WebM verir. Kayıt sırasında sekmeyi açık tut.
- **Videoya ses:** "Videoya ses ekle" ile kendi müziğini ya da tribün sesini seç; başlangıç saniyesini ayarla. Ses videoya karışır, sonunda yavaşça kısılır, kısa dosyalar başa sarar. Dosya yalnızca açık sayfada durur, kaydedilmez. Telifli müzik Instagram'da sessize alınabilir; kendi kaydını ya da telifsiz ses kullan.
- **Maç paketi:** maç sonucu, istatistik ya da anlık kart sekmesindeyken "Maç paketi (ZIP)" tek tıkla sonuç kartı, istatistik kartı, her gol için o anki skorla ayrı gol kartı ve ilk 11 kartını üretir; açıklama metinleri de `aciklamalar.txt` olarak pakete girer. İstatistik ve ilk 11 örnek veride kaldıysa ya da ilk 11'in takımı bu maçın değilse pakete eklenmez.
- **Karusel:** haftanın sonuçları, maç takvimi, puan tablosu, gol krallığı ve transfer özeti istenen satır sayısında sayfalara bölünür. Kapak sayfası, sayfa noktaları ve "kaydır" işareti eklenir; hepsi tek ZIP olarak iner.
- **Toplu kart:** haftanın sonuçlarındaki her maç için ayrı maç sonucu kartı, maç takvimindeki her maç için ayrı maç günü kartı (ZIP).
- **Paylaş:** destekleyen telefonlarda görsel ya da video doğrudan Instagram, TikTok veya WhatsApp'a gönderilir. Pencerede boyut seçilir; "Görseli paylaş" kartı (kaydırmalı gönderide bütün sayfaları) gönderir, "Video hazırla" kartı videoya çevirip önizler, "Videoyu paylaş" uygulamayı açar. Süre ve ses önizlemenin altından ayarlanır. Açıklama metni panoya kopyalanır, uygulamada yapıştırılır. Kayıt sırasında ekran kapanırsa video yeniden hazırlanmalıdır. Uygulama açılmadan otomatik gönderim yoktur: Instagram için Meta uygulaması ve sunucu gerekir, TikTok onaysız uygulamaların gönderilerini gizli tutar.
- **Taslaklar:** yarım kalan gönderiyi adıyla kaydet, sonra aç ya da sil (bu tarayıcıda saklanır).
- **Fotoğraf arka planı silme (deneysel):** fotoğraf alanındaki "Arka planı sil" düğmesi, oyuncuyu tarayıcının içinde arka plandan ayırır. İlk kullanımda yaklaşık 40 MB model indirilir. [@imgly/background-removal](https://github.com/imgly/background-removal-js) kütüphanesini kullanır; bu kütüphane AGPL lisanslıdır, ticari kullanımda lisans koşullarına bak. Claude içindeki sürümde çalışmaz.
- **Hazır zeminler:** stadyum ışıkları, çim dokusu, saha çizgileri, tribün ışıltısı. Kodla çizilir, telif sorunu yoktur; fotoğraf seçilmemişse kullanılır.
- **Lige göre puan tablosu bölgeleri:** Süper Lig, TFF 1. Lig, Premier Lig, La Liga, Serie A, Bundesliga, Ligue 1 ve UEFA lig aşaması (1-8 son 16, 9-24 play-off, 25-36 elendi) şablonları renkli bölgeleri ve açıklamayı doldurur; sonra elle değiştirilebilir. Kupa şampiyonu ilk dörtte bitirirse Avrupa bölgeleri kayabilir; bunu elle düzelt.
- **Hikâye çıkartma alanı:** 9:16 boyutunda içerik yukarı ya da aşağı kayar, Instagram anket veya soru çıkartması için boşluk kalır. Kesikli çerçeve yalnızca önizlemede görünür, görsele çıkmaz.
- **Filigran:** köşede ya da çapraz tekrar eden hafif kullanıcı adı veya logo; görünürlüğü ayarlanabilir.
- Renk temaları (listede üç grup):
  - **Genel:** Skor Ağı (turuncu-siyah) ve **Açık (beyaz)**. Açık temada zemin beyaz, yazılar ve çizgiler koyu olur; fotoğraf, hazır zemin ve filigran da buna uyar.
  - **Turnuva:** Süper Lig, Şampiyonlar Ligi, Avrupa Ligi, Konferans Ligi, Premier Lig, La Liga, Serie A, Bundesliga, Ligue 1, A Milli Takım, Türkiye Kupası, Basketbol.
  - **Kulüp:** Galatasaray, Fenerbahçe, Beşiktaş, Trabzonspor ve **Özel renkler**. Kulüp teması seçilince sağ üst etiket kulübün adıyla başlar. Özel renklerde zemin ve vurgu rengini kendin seçersin (ör. kendi takımının renkleri); seçim kaydedilir ve taslaklarla birlikte saklanır.
- Gerçek logolar (toplam 77): 2026-27 Süper Lig'in 18 kulübü, 1. Lig'in 20 kulübü, bilinen 2. Lig kulüpleri (Adana Demirspor, Ankaragücü, Eskişehirspor, Altay vb.), büyük Avrupa kulüpleri ve A Milli Takım. Tarayıcı Wikipedia'dan yükler, Marka bölümünden kapatılabilir. Logo yüklenemezse takım renkleriyle arma çizilir.
- Takım adı Türkçe karakter olmadan ya da "FK, SK" gibi eklerle yazılsa da tanınır: "Corum FK", "Amed SK", "BB Erzurumspor", "Keciorengucu" doğru logoyu bulur.
- Kendi yüklediğin logo her zaman önce gelir ve bütün şablonlarda kullanılır.
- Maç kartlarında (maç günü, maç sonucu, istatistik, rakiple geçmiş, skor tahmini, basketbol) armaların arkasında iki takımın kendi rengi durur. Renkler takım alanındaki renk kutularından gelir.
- Vurgu rengi zeminde soluk kalan temalarda (ör. Süper Lig) küçük yazılar aynı rengin daha açık tonuyla yazılır; okunurluk en az 4,5:1 tutulur.
- Maçın üst satırı ya da listenin alt başlığı sağ üst etiketle aynıysa ikinci kez yazılmaz.
- Bütün şablonlara isteğe bağlı arka plan fotoğrafı; fotoğrafın dikey konumu ve karartması ayarlanabilir. Transfer, son dakika, söz ve biliyor muydunuz kartlarında fotoğraf üstte durur ya da "Fotoğraf yerleşimi" ile tam arka plana alınır.
- Marka: sayfa adı, kullanıcı adı, alt bilgi, kendi logon
- Logo: iki Skor Ağı logosu hazır durur, "Tema, logo ve etiket" bölümünden dokunup seçilir: Yan yana ya da Alt alta. Marka bölümünden başka logo yüklersen üçüncü seçenek olarak eklenir
- Logo rengi: "Temaya göre" seçiliyken genel, açık, Avrupa Ligi ve basketbol temalarında turuncu; öteki lig ve kupa temalarında beyaz; Galatasaray temasında sarı, Fenerbahçe'de sarı, Beşiktaş'ta beyaz, Trabzonspor'da mavi olur; özel renklerde vurgu rengini alır. İstersen hep turuncu, hep beyaz ya da kendi rengin yapılır. Zeminde kaybolacak renk koyu temada beyaza, açık temada siyaha döner
- Kendi logon: çevresindeki boşluk kırpılır. Tek renkli ve arka planı saydamsa o da temaya göre boyanır; çok renkliyse olduğu gibi kalır
- Sağ üst etiket isteğe bağlı: "Sağ üst etiketi göster" kutucuğu kapatılınca görselde etiket çıkmaz.
- Gönderi verilerinden hazırlanan açıklama metni ve hashtag'ler (Kopyala düğmesi)
- Geri al (Ctrl+Z), örneğe dön, tarayıcıda otomatik kayıt
- Şablon çubuğundaki Maç, Lig, Kupa · Avrupa, Gündem ve Basketbol düğmeleri o grubun şablonlarına atlar. Telefonda "PNG indir" ve "Paylaş" ekranın altında sabit durur; Taslaklar, Marka ve Takım logoları bölümleri kapalı başlar, başlığına dokununca açılır.
- PNG olarak dışa aktarma

## Canlı veri: TFF (Süper Lig ve 1. Lig)
"Canlı veri" bölümünde kaynak varsayılan olarak **Hazır veri**'dir; anahtar gerekmez ve güncel sezonu verir. Süper Lig ve 1. Lig TFF'den gelir. Tek tuşla dolanlar:
- **İç saha, Deplasman ve Son 5 maç tabloları:** Puan tablosu şablonundaki düğmelerle sezonun bütün sonuçlarından hesaplanır. Eşit puanda önce averaja, sonra atılan gole bakılır (TFF'nin ikili averaj kuralı yalnızca resmî tabloda geçerlidir).
- **Takım karnesi:** listeden takım seçilince kart dolar. Sıra ve puan TFF tablosundan, seriler ve skorlar maç sonuçlarından gelir. "Bütün takımların karnesi (ZIP)" ligdeki her takım için bir kart ve hepsinin açıklama metnini (`aciklamalar.txt`) indirir. Golcü satırı yalnızca TFF'nin gol krallığı listesinde kesin olarak görünen takımlarda çıkar. Seriler hafta sırasına göre sayılır; ertelenen maç kendi haftasında sayılır.
- Puan tablosu (bölge renkleriyle), haftanın sonuçları (günlere ayrılmış), sıradaki haftanın programı (gün ve saatiyle)
- Gol krallığı (ilk 10), zirve yarışı (ilk 4, son 5 maçlık form, sıradaki 3 maç, kalan hafta)
- Maç günü ve skor tahmini: bu haftanın maçlarından birini seç; takımlar, tarih, saat ve stadyum dolar
- Maç sonucu: son oynanan maçlardan birini seç; skor, ilk yarı skoru, goller (dakika, penaltı, kendi kalesine) ve stadyum dolar. TFF golleri skordan saatler sonra yazabilir; o ana kadar ilk yarı skoru boş kalır
- Haftanın ve sezonun enleri, puan hesabı, devre arası özeti, puan yarışı videosu; "O mu, bu mu?" için iki takımın ya da iki golcünün karşılaştırması

Nasıl çalışır:
- GitHub'daki "TFF verisi" işi (`.github/workflows/tff-veri.yml`) Türkiye saatiyle 09.00 - 01.00 arası yarım saatte bir TFF'nin sitesini okur ve `skor-agi/veri/tff.json` dosyasına yazar. Veri değişmediyse dosyaya dokunmaz. Hemen güncellemek için GitHub'da Actions → TFF verisi → Run workflow.
- Okuyan betik `skor-agi/veri/tff-cek.mjs`. İlk çalışmada yaklaşık 40 sayfa, sonraki her çalışmada genelde 4 sayfa okur; biten maçların ayrıntısını bir kez alır. Gol sayısı skoru tutmuyorsa maç 14 gün boyunca 3 saatte bir yeniden okunur.
- Yalnızca bilgi alınır (skor, puan, tarih, gol atan, stadyum); TFF'nin fotoğraf, logo ve yazıları alınmaz. TFF'nin telif notu siteyi kişisel ve ticari olmayan kullanıma açıyor.
- Oyuncu adları TFF'deki resmî tam addan kısaltılır ("MASON WILL JOHN GREENWOOD" → "M. Greenwood"); arada düzeltmek gerekebilir. Sponsorlu takım adları ("TÜMOSAN KONYASPOR") editördeki adlara çevrilir.
- TFF istatistik, ilk 11 dizilişi, anlık olay ve oyuncu puanı yayımlamaz; bu şablonlar için kaynağı API-Football yap ya da elle doldur. Yayın kanalı da TFF'de yok, elle eklenir.
- TFF sitesinin düzeni değişirse iş hata verir ve son veri olduğu gibi kalır; o zaman betiğin güncellenmesi gerekir.

## Canlı veri: Premier Lig, La Liga, Serie A, Bundesliga
Aynı bölümde lig listesinden seçilir; anahtar gerekmez. Süper Lig'de tek tuşla dolan her şey bu liglerde de dolar: puan tablosu, iç saha, deplasman ve son 5 maç tabloları, haftanın sonuçları, program, gol krallığı, zirve yarışı, takım karnesi, enler, puan hesabı, puan yarışı videosu, sezon özeti, maç günü, skor tahmini, maç sonucu, "O mu, bu mu?". Lig seçilince tema, etiket ve hashtag'ler de o lige döner.
- **4 lig birlikte:** Maç takvimi, Haftanın sonuçları ve Gol krallığı şablonlarında ek düğme çıkar: "Avrupa'da bugün", "Avrupa'dan sonuçlar" ve "Avrupa'nın golcüleri". O gün 10'dan çok maç varsa her ligden en az biri kalacak biçimde öne çıkanlar seçilir ve kartta "Öne çıkan maçlar" yazar.
- Kaynak: `veri/avrupa.json`. "Avrupa verisi" işi (`.github/workflows/avrupa-veri.yml`) football-data.org'un ücretsiz üyeliğinden Türkiye saatiyle 14.00 - 02.30 arası yarım saatte bir okur; web sitesi de aynı dosyayı kullanır. Koşulları gereği "Football data provided by the Football-Data.org API" satırı editörde kalmalı.
- Bu kaynakta golü atanlar (maç maç), stadyum, istatistik ve kadro yok; skorlar gecikmeli gelir. İlk yarı skoru kaynak verdiğinde dolar.
- Eşit puanda sıra kaynağın resmî tablosundan alınır. İç saha, deplasman ve form tabloları editörde hesaplanır: averaj, sonra atılan gol. Seriler ve form maçların oynandığı tarihe göre sayılır.
- Avrupa bileti renkleri ligin olağan dağılımıdır; kupa kazananlar ve ek kontenjan değiştirebilir, "Renkli bölgeler" alanından düzeltilir.
- Kulüp logoları web sitesinin `site/logo/` klasöründen gelir. Yeni çıkan kulüp için `index.html` içindeki `TAKIM` listesine bir satır ve o klasöre logo eklemek yeter; eklenmezse kulübün adıyla iki renkli arma çizilir.
- Yabancı kulüp, lig ve oyuncu adları büyük harfe çevrilirken i, I olur (MANCHESTER CITY); Türkçe adlarda İ kalır.

## Canlı veri (API-Football)
Başka ligler ve maç istatistiği, kadro gibi ayrıntılar için "Canlı veri" bölümünde kaynağı API-Football yap ve anahtarını gir. Anahtar yalnızca o tarayıcıda saklanır.
- Puan tablosu: Avrupa ve küme düşme bölgeleriyle birlikte
- Son haftanın sonuçları, sıradaki haftanın programı (İstanbul saatiyle)
- Gol krallığı
- Maç sonucu ve istatistikler: listeden maçı seç; skor, ilk yarı, goller (penaltı ve kendi kalesine dahil), istatistikler ve maçın oyuncusu dolar
- Maç günü: tarih, saat ve stadyum dolar (yayın kanalını elle yaz)
- İlk 11: maçı seç; iki takımın dizilişi, ilk 11'i, yedekleri ve teknik direktörü gelir (kadrolar genelde maçtan yaklaşık 1 saat önce açıklanır)
- Anlık kart: maçı seç, sonra gol, kırmızı kart, VAR, başlama ya da ilk yarı olayını seç; dakika, oyuncu, asist ve o anki skor dolar
- Rakiple geçmiş: iki takımın bütün karşılaşmalarından genel tablo, gol toplamı ve son 5 maç; bu sezonki son 5 maçtan form
- Skor tahmini: maç bilgileri ve API-Football'un kazanma ihtimalleri
- Haftanın 11'i: son haftanın oyuncu puanlarından 4-3-3 kurulur
- Takım logoları API'den gelir ve bütün şablonlarda kullanılır

Ücretsiz plan yalnızca 2022-2024 sezonlarını açar ve dakikada 10 istekle sınırlıdır; editör dakikada en fazla 8 istek gönderir. Plan bir özelliği kapsamıyorsa API'nin mesajı editörde gösterilir.

## Son dakika haberleri (RSS)
Son dakika şablonunda "Son haberleri getir" düğmesi bir RSS akışındaki haberleri listeler (varsayılan NTV Spor; adresi değiştirebilirsin). Seçtiğin haberin başlığı, özeti, saati, kaynağı ve varsa fotoğrafı dolar. Akış rss2json.com üzerinden okunur, anahtar gerekmez.

Claude içindeki sürüm dış sitelere bağlanamadığı için canlı veri, RSS ve arka plan silme orada çalışmaz; bunlar için GitHub Pages adresini kullan.

Takım logoları kulüplerin tescilli markalarıdır. Resmî logoları ve haber fotoğraflarını yalnızca kullanma hakkın varsa paylaş.

/* SANDIK — ek gündem olayları ve zincirleme olaylar.
   chain: true olan olaylar rastgele çıkmaz; bir karardan birkaç ay sonra schedule() ile gelir. */

const evPay = (c) => { c = TL(c); if (S.money < c) return false; S.money -= c; return true; };
const evAP = () => { if (S.ap < 1) return false; S.ap -= 1; return true; };
const gwWhere = (f, v) => { for (const id of PLATES) { const m = f(id, PROVS[id]); if (m) S.prov[id].gw.p += v * m; } };
const lgWhere = (f, v) => { for (const id of PLATES) { const m = f(id, PROVS[id]); if (m) S.prov[id].lg.p = (S.prov[id].lg.p || 0) + v * m; } };
const statOf = (k) => PL().leader.stats[k];
const chance = (p) => rngNext(S) < p;
const PN = (id) => PROVS[id].name;
const QUAKE_PROVS = [34, 35, 41, 54, 16, 31, 46, 2, 44, 23, 65, 20, 9, 48, 45, 77, 81, 14, 13, 12, 49, 1, 80];
const FESTS = ["Kiraz Festivali", "Üzüm Hasat Şenliği", "Kültür ve Sanat Festivali", "Fındık Festivali", "Bal Festivali", "Halk Oyunları Şöleni", "Kavun Karpuz Festivali", "Zeytin Hasat Şenliği", "Gençlik Festivali"];

function schedule(id, d, a, b) { S.chain.push({ at: S.turn + rndInt(S, a, b), id, d }); }

EVENTS.push(
  /* ---------- Afetler ---------- */
  {
    id: "deprem", w: 0.45, cond: () => true,
    make: () => ({ id: pick(S, QUAKE_PROVS), mag: nfTR1.format(rnd(S, 5.6, 6.9)) }),
    view: (d) => { const c = 2 + PROVS[d.id].pop / 1000 * 0.6; return { icon: "home", title: `${PN(d.id)}: ${d.mag} büyüklüğünde deprem`, text: `${locSuffix(PN(d.id))} meydana gelen depremde çok sayıda bina hasar gördü. Arama kurtarma çalışmaları sürüyor; bütün ülke bölgeye kilitlendi.`,
      choices: [{ t: "Partiyi seferber et", sub: `-${fmtMoney(c)}, 1 eylem, ilde büyük destek` }, { t: "Kalıcı konut sözü ver", sub: "Destek şimdi, hesap 6 ay sonra" }, { t: "Siyaseti bir hafta askıya al", sub: "Marka +" }] }; },
    apply: (d, i) => {
      const ps = S.prov[d.id], c = 2 + PROVS[d.id].pop / 1000 * 0.6;
      if (i === 0) {
        if (S.ap < 1 || S.money < c) { gainBrand(0.01); return "Kaynakların yetmedi; yalnızca gönüllü listesi açabildin."; }
        S.money -= c; S.ap -= 1; ps.gw.p += 0.5; ps.lg.p += 0.08; gainBrand(0.02);
        PROVS[d.id].nb.forEach((n) => (S.prov[n].gw.p += 0.1));
        return "Çadır kent, aşevi ve yardım tırları: teşkilatın gece gündüz sahadaydı.";
      }
      if (i === 1) { ps.gw.p += 0.22; schedule("deprem_sonuc", { id: d.id }, 5, 7); return "Sözün manşetlerde. Depremzedeler bu sözü unutmayacak."; }
      gainBrand(0.022); return "Siyasi polemiklere girmemen geniş kesimlerde takdir topladı.";
    },
  },
  {
    id: "deprem_sonuc", chain: true, w: 0, cond: () => true, make: () => ({}),
    view: (d) => { const gov = S.president === "p" || S.prov[d.id].mayor === "p"; return { follow: true, icon: "home", title: `${PN(d.id)}: kalıcı konut sözü`, text: `Depremin üzerinden aylar geçti. ${locSuffix(PN(d.id))} konteyner kentlerde yaşayan aileler verdiğin kalıcı konut sözünü hatırlatıyor.`,
      choices: [gov ? { t: "Konut projesini başlat", sub: `-${fmtMoney(S.president === "p" ? TLD(25) : TLB(6))} ${S.president === "p" ? "devlet bütçesi" : "belediye bütçesi"}, kalıcı itibar` } : { t: "Parti kaynaklarıyla 200 konut yaptır", sub: `-${fmtTL(7)}, kalıcı itibar` }, { t: "Gecikmeyi açıkla, özür dile", sub: "İlde destek -" }] }; },
    apply: (d, i) => {
      const ps = S.prov[d.id];
      if (i === 0) {
        let ok = false;
        if (S.president === "p" && S.stateBud >= TLD(25)) { S.stateBud -= TLD(25); ok = true; }
        else if (ps.mayor === "p" && ps.bud >= TLB(6)) { ps.bud -= TLB(6); ok = true; }
        else ok = evPay(7);
        if (ok) { ps.lg.p += 0.3; ps.hap = clamp(ps.hap + 8, 0, 100); ps.dev = clamp(ps.dev + 1, 0, 100); gainBrand(0.025); addNews(`${PN(d.id)}: depremzedeler için kalıcı konutların temeli atıldı.`, "yatirim", d.id); return "Temel atma törenine binlerce kişi katıldı."; }
        ps.gw.p -= 0.3; gainBrand(-0.015); return "Kaynak bulunamadı; söz tutulamadı.";
      }
      ps.gw.p -= 0.25; gainBrand(-0.008); return "Özrün kabul edildi ama kırgınlık sürüyor.";
    },
  },
  {
    id: "kar", w: 0.6, cond: () => [11, 0, 1].includes(S.date.m),
    make: () => ({ id: pick(S, PLATES.filter((id) => PROVS[id].reg === 5 || [58, 25, 36, 75, 4, 13, 65].includes(id))) }),
    view: (d) => ({ icon: "road", title: `${PN(d.id)}: kar ve tipi`, text: `${locSuffix(PN(d.id))} yoğun kar yağışı nedeniyle 300 köy yolu kapandı. Hastaya ulaşamayan ambulanslar gündemde.`,
      choices: [{ t: "İş makinesi ve yakacak yardımı", sub: `-${fmtTL(1.2)}, ilde destek` }, { t: "Bölgeye git", sub: "1 eylem, ilde destek" }, { t: "Hükümetin hazırlıksızlığını eleştir", sub: "Marka +" }] }),
    apply: (d, i) => {
      const ps = S.prov[d.id];
      if (i === 0) { if (!evPay(1.2)) return "Hazine yetmedi."; ps.gw.p += 0.32; PROVS[d.id].nb.forEach((n) => (S.prov[n].gw.p += 0.05)); return "Kapanan yollar açıldı, köylere yakacak ulaştı."; }
      if (i === 1) { if (!evAP()) return "Eylem puanın kalmadığı için gidemedin."; ps.gw.p += 0.28; return "Tipide köy köy dolaşman ana haberlere çıktı."; }
      gainBrand(0.01); return "Eleştirin karşılık buldu.";
    },
  },
  {
    id: "kuraklik", w: 0.55, cond: () => S.date.m >= 5 && S.date.m <= 8,
    make: () => ({}),
    view: () => ({ icon: "sun", title: "Kuraklık alarmı", text: "Barajlarda doluluk %20'nin altına indi. Tarım havzalarında rekolte kaybı korkusu var; çiftçi borçlarını ödeyemiyor.",
      choices: [{ t: "Çiftçiye destek programı açıkla", sub: "Tarım illerinde destek" }, { t: "Su tasarrufu seferberliği", sub: "Kalıcı itibar, kentlerde etkili" }, { t: "Hükümetin su politikasını eleştir", sub: "Marka +" }] }),
    apply: (d, i) => {
      if (i === 0) { const m = PL().issues.includes("tarim") ? 1.4 : 1; gwWhere((id, st) => (st.tags.includes("T") ? 1 : 0), 0.08 * m); return "Ziraat odaları programını olumlu karşıladı."; }
      if (i === 1) { lgWhere((id, st) => (st.metro ? 1 : 0.3), 0.025); return "Kampanyan belediyelerde örnek gösterildi."; }
      gainBrand(0.01); return "Açıklaman gündem oldu.";
    },
  },
  {
    id: "maden", w: 0.35, cond: () => true,
    make: () => ({ id: pick(S, [67, 45, 74, 78, 43]) }),
    view: (d) => ({ icon: "factory", title: `${PN(d.id)}: maden kazası`, text: `${locSuffix(PN(d.id))} bir maden ocağında göçük meydana geldi. Madencilerin aileleri ocağın önünde haber bekliyor.`,
      choices: [{ t: "Ailelerin yanına git", sub: "1 eylem, ilde destek" }, { t: "İş güvenliği yasa teklifi hazırla", sub: "Sanayi illerinde destek" }, { t: "Taziye mesajı yayınla", sub: "Küçük etki" }] }),
    apply: (d, i) => {
      if (i === 0) { if (!evAP()) { S.prov[d.id].gw.p += 0.05; return "Eylem puanın kalmadığı için gidemedin."; } S.prov[d.id].gw.p += 0.36; return "Gece boyunca ailelerle birlikte bekledin."; }
      if (i === 1) { gwWhere((id, st) => (st.tags.includes("I") ? 1 : 0), 0.05); gainBrand((S.parliament.p || 0) > 0 ? 0.02 : 0.01); return (S.parliament.p || 0) > 0 ? "Teklifin Meclis Başkanlığına sunuldu." : "Teklif taslağın sendikalarla paylaşıldı."; }
      S.prov[d.id].gw.p += 0.04; return "Mesajın paylaşıldı.";
    },
  },

  /* ---------- Toplum ve ekonomi ---------- */
  {
    id: "festival", w: 0.8, cond: () => S.date.m >= 4 && S.date.m <= 9,
    make: () => ({ id: weightedPick(S, PLATES, (id) => Math.sqrt(PROVS[id].pop)), f: pick(S, FESTS) }),
    view: (d) => ({ icon: "music", title: `${PN(d.id)}: ${d.f}`, text: `${locSuffix(PN(d.id))} düzenlenen ${d.f} için onur konuğu olarak davet edildin. Binlerce kişi bekleniyor.`,
      choices: [{ t: "Katıl, halaya dur", sub: "1 eylem, ilde ve komşularında destek" }, { t: "Kutlama mesajı gönder", sub: "Küçük etki" }] }),
    apply: (d, i) => {
      if (i === 0) { if (!evAP()) return "Eylem puanın kalmadığı için katılamadın."; S.prov[d.id].gw.p += 0.26; PROVS[d.id].nb.forEach((n) => (S.prov[n].gw.p += 0.05)); return "Halay fotoğrafın sosyal medyada çok paylaşıldı."; }
      S.prov[d.id].gw.p += 0.04; return "Mesajın sahnede okundu.";
    },
  },
  {
    id: "futbol", w: 0.6, cond: () => true,
    make: () => ({ id: weightedPick(S, PLATES, (id) => PROVS[id].pop), up: chance(0.6) }),
    view: (d) => ({ icon: "ball", title: d.up ? `${PN(d.id)}: şampiyonluk sevinci` : `${PN(d.id)}: küme düşme hüznü`, text: d.up ? `Şehrin futbol takımı tarihinde ilk kez şampiyon oldu. Meydanlar dolu, herkes kutlamada.` : `Şehrin köklü futbol takımı küme düştü. Taraftarlar yönetime ve belediyeye öfkeli.`,
      choices: d.up ? [{ t: "Kutlamalara katıl, forma giy", sub: "1 eylem, ilde destek" }, { t: "Tebrik mesajı", sub: "Küçük etki" }, { t: "Spor siyasete karışmasın", sub: "Etkisiz" }] : [{ t: "Kulübe destek kampanyası", sub: `-${fmtTL(1)}, ilde destek` }, { t: "Taraftarı teselli eden mesaj", sub: "Küçük etki" }] }),
    apply: (d, i) => {
      const ps = S.prov[d.id];
      if (d.up) {
        if (i === 0) { if (!evAP()) return "Eylem puanın kalmadığı için gidemedin."; ps.gw.p += 0.3; gainBrand(0.006); return "Formalı fotoğrafın günün en çok paylaşılanı oldu."; }
        if (i === 1) { ps.gw.p += 0.06; return "Mesajın kulüp hesabında paylaşıldı."; }
        return "Bu tavrın bir kesimde takdir topladı.";
      }
      if (i === 0) { if (!evPay(1)) return "Hazine yetmedi."; ps.gw.p += 0.22; return "Kampanya taraftarı umutlandırdı."; }
      ps.gw.p += 0.05; return "Mesajın taraftar gruplarında paylaşıldı.";
    },
  },
  {
    id: "esnaf", w: 0.7, cond: () => true,
    make: () => ({}),
    view: () => ({ icon: "shop", title: "Esnaf kepenk indiriyor", text: "Kredi faizleri ve kira artışları nedeniyle her gün yüzlerce küçük işletme kapanıyor. Esnaf odaları çözüm bekliyor.",
      choices: [{ t: "Çarşı çarşı esnaf ziyareti", sub: "1 eylem, büyükşehirlerde destek" }, { t: "Borç yapılandırma önerisi sun", sub: "Ekonomi becerine bağlı" }, { t: "Uzak dur", sub: "Etkisiz" }] }),
    apply: (d, i) => {
      if (i === 0) { if (!evAP()) return "Eylem puanın kalmadı."; gwWhere((id, st) => (st.metro ? 1 : 0.3), 0.05); return "Esnafla çay içip dertlerini dinledin."; }
      if (i === 1) { const ok = statOf("eko") >= 6 || chance(0.3); gainBrand(ok ? 0.025 : 0.004); return ok ? "Önerin ekonomi sayfalarında övgüyle karşılandı." : "Önerin yeterince somut bulunmadı."; }
      return "Gündem değişti.";
    },
  },
  {
    id: "emekli", w: 0.7, cond: () => true,
    make: () => ({}),
    view: () => S.president === "p"
      ? ({ icon: "users", title: "Emeklilerden bayram ikramiyesi talebi", text: "Emekli dernekleri bayram öncesi ikramiyenin artırılmasını istiyor. Maliye bütçenin sınırda olduğunu söylüyor.",
        choices: [{ t: "İkramiyeyi iki katına çıkar", sub: `-${fmtMoney(TLD(20))} devlet bütçesi, onay +` }, { t: "Enflasyon kadar artır", sub: "Dengeli" }, { t: "Bütçe disiplini", sub: "Onay -" }] })
      : ({ icon: "users", title: "Emekliler meydanda", text: "En düşük emekli aylığı açlık sınırının altında kaldı. Emekliler büyükşehirlerde yürüyüş düzenliyor.",
        choices: [{ t: "En düşük aylığa büyük artış sözü ver", sub: "Marka +, ekonomistler eleştirebilir" }, { t: "Gerçekçi bir plan sun", sub: "Ekonomi becerine bağlı" }, { t: "Yürüyüşe katıl", sub: "1 eylem, büyükşehirlerde destek" }] }),
    apply: (d, i) => {
      const e = S.eco;
      if (S.president === "p") {
        if (i === 0) { if (S.stateBud >= TLD(20)) { S.stateBud -= TLD(20); e.boost += 0.035; e.inf += 0.5; return "Emekliler bayrama sevinçle giriyor."; } e.boost -= 0.01; return "Bütçe yetmedi; söz verilemedi."; }
        if (i === 1) { S.stateBud = Math.max(0, S.stateBud - TLD(6)); return "Karar makul bulundu."; }
        e.boost -= 0.03; return "Emekliler tepkili.";
      }
      if (i === 0) { gainBrand(0.028); if (statOf("eko") < 5) gainBrand(-0.008); return "Sözün yaşlı seçmenlerde büyük ilgi gördü."; }
      if (i === 1) { const ok = statOf("eko") >= 6 || chance(0.35); gainBrand(ok ? 0.02 : 0.005); return ok ? "Planın hesap uzmanlarından tam not aldı." : "Planın karmaşık bulundu."; }
      if (!evAP()) return "Eylem puanın kalmadı."; gwWhere((id, st) => (st.metro ? 1 : 0), 0.06); return "Emeklilerle omuz omuza yürüdün.";
    },
  },
  {
    id: "asgari", w: 1.4, cond: () => S.date.m === 11 || S.date.m === 0,
    make: () => ({}),
    view: () => S.president === "p"
      ? ({ icon: "coin", title: "Asgari ücret kararı", text: "Asgari ücret tespit komisyonu toplandı. Son söz Cumhurbaşkanı olarak sende.",
        choices: [{ t: "Yüksek zam (%45)", sub: "Onay ++, enflasyon +" }, { t: "Enflasyon kadar zam", sub: "Dengeli" }, { t: "Düşük zam (%20)", sub: "Onay -, büyüme +" }] })
      : ({ icon: "coin", title: "Asgari ücret tartışması", text: "Yeni yılın asgari ücreti belirleniyor. Sendikalar ve işverenler arasında uçurum var; senin tavrın soruluyor.",
        choices: [{ t: "Yüksek zam iste", sub: "Sanayi illerinde destek, piyasacı illerde tepki" }, { t: "Asgari ücrete vergi muafiyeti öner", sub: "Marka +" }, { t: "İşverenle orta yol öner", sub: "Piyasacı illerde destek" }] }),
    apply: (d, i) => {
      const e = S.eco;
      if (S.president === "p") {
        if (i === 0) { e.boost += 0.05; e.inf += 2.5; e.g -= 0.2; return "Çalışanlar memnun; piyasalar tedirgin."; }
        if (i === 1) { e.boost += 0.01; return "Karar dengeli bulundu."; }
        e.boost -= 0.045; e.g += 0.3; e.inf -= 0.8; return "İşveren örgütleri memnun, sendikalar öfkeli.";
      }
      if (i === 0) { gwWhere((id, st) => (st.tags.includes("I") || st.metro ? (st.lean[0] < 0.25 ? 1 : -0.4) : 0), 0.08); return "Sendikalar açıklamanı alkışladı."; }
      if (i === 1) { gainBrand(0.02); return "Önerin hem işçiden hem işverenden destek aldı."; }
      gwWhere((id, st) => (st.lean[0] > 0.3 ? 1 : 0), 0.06); return "İş dünyası önerini olumlu karşıladı.";
    },
  },
  {
    id: "ogretmen", w: 0.6, cond: () => true,
    make: () => ({}),
    view: () => ({ icon: "cap", title: "Atama bekleyen öğretmenler", text: "Yüz binlerce öğretmen adayı yıllardır atama bekliyor. Ankara'da oturma eylemi yapıyorlar.",
      choices: [{ t: "Eyleme destek ver", sub: "Üniversite illerinde destek" }, { t: "Eğitim reformu raporu yayınla", sub: "Kalıcı itibar" }, { t: "Uzak dur", sub: "Etkisiz" }] }),
    apply: (d, i) => {
      const m = PL().issues.includes("egitim") ? 1.3 : 1;
      if (i === 0) { gwWhere((id, st) => (st.tags.includes("E") ? 1 : 0.3), 0.06 * m); return "Öğretmen adayları sana teşekkür etti."; }
      if (i === 1) { lgWhere(() => 1, 0.012 * m * (bgIs("akademisyen") ? 1.5 : 1)); return "Raporun eğitim sendikalarında tartışılıyor."; }
      return "Gündem değişti.";
    },
  },
  {
    id: "saglik", w: 0.6, cond: () => true,
    make: () => ({ id: pick(S, [...METROS]) }),
    view: (d) => ({ icon: "cross", title: "Sağlık çalışanlarına şiddet", text: `${locSuffix(PN(d.id))} bir acil serviste doktora saldırıldı. Sağlık çalışanları iş bıraktı.`,
      choices: [{ t: "Caydırıcı yasa taslağı hazırla", sub: "Marka +" }, { t: "Hastaneyi ziyaret et", sub: "1 eylem, ilde destek" }, { t: "Kınama mesajı", sub: "Küçük etki" }] }),
    apply: (d, i) => {
      if (i === 0) { gainBrand(bgIs("doktor") ? 0.035 : 0.018); return bgIs("doktor") ? "Meslektaşların taslağını sahiplendi." : "Tabip odaları taslağı destekledi."; }
      if (i === 1) { if (!evAP()) return "Eylem puanın kalmadı."; S.prov[d.id].gw.p += 0.25; return "Sağlık çalışanlarıyla dayanışma içindeydin."; }
      S.prov[d.id].gw.p += 0.03; return "Mesajın paylaşıldı.";
    },
  },
  {
    id: "turizm", w: 0.6, cond: () => S.date.m >= 5 && S.date.m <= 8,
    make: () => ({}),
    view: () => ({ icon: "sun", title: "Rekor turizm sezonu", text: "Turist sayısında rekor kırıldı ama turizm çalışanları düşük ücret ve uzun mesaiden şikâyetçi.",
      choices: [{ t: "Turizm çalışanlarıyla buluş", sub: "1 eylem, turizm illerinde destek" }, { t: "Turizm vizyonunu açıkla", sub: "Marka +" }, { t: "Sektörü tebrik et", sub: "Küçük etki" }] }),
    apply: (d, i) => {
      if (i === 0) { if (!evAP()) return "Eylem puanın kalmadı."; gwWhere((id, st) => (st.tags.includes("U") ? 1 : 0), 0.1); return "Otel çalışanları dertlerini anlattı."; }
      if (i === 1) { gainBrand(0.014); return "Vizyon belgen sektör temsilcilerinden olumlu not aldı."; }
      gwWhere((id, st) => (st.tags.includes("U") ? 1 : 0), 0.02); return "Mesajın paylaşıldı.";
    },
  },
  {
    id: "fabrika", w: 0.6, cond: () => true,
    make: () => ({ id: pick(S, PLATES.filter((id) => PROVS[id].tags.includes("I"))) }),
    view: (d) => ({ icon: "factory", title: `${PN(d.id)}: fabrika kapanıyor`, text: `${locSuffix(PN(d.id))} 40 yıllık bir fabrika kapanma kararı aldı. 2.000 işçi kapıda bekliyor.`,
      choices: [{ t: "Söz ver: fabrikayı kurtaracağız", sub: "Destek şimdi, hesap birkaç ay sonra" }, { t: "Kooperatif modeli öner", sub: "Ekonomi becerine bağlı" }, { t: "Piyasanın işine karışma", sub: "Piyasacı illerde küçük destek" }] }),
    apply: (d, i) => {
      const ps = S.prov[d.id];
      if (i === 0) { ps.gw.p += 0.32; schedule("fabrika_sonuc", { id: d.id }, 4, 6); return "İşçiler sözünü alkışladı."; }
      if (i === 1) { const ok = statOf("eko") >= 6 || chance(0.35); if (ok) { ps.lg.p += 0.09; gainBrand(0.01); return "İşçiler kooperatif kurmaya karar verdi."; } ps.gw.p += 0.05; return "Model ilgi gördü ama hayata geçmedi."; }
      gwWhere((id, st) => (st.lean[0] > 0.35 ? 1 : 0), 0.02); ps.gw.p -= 0.08; return "İşçiler tepkili.";
    },
  },
  {
    id: "fabrika_sonuc", chain: true, w: 0, cond: () => true, make: () => ({}),
    view: (d) => ({ follow: true, icon: "factory", title: `${PN(d.id)}: fabrika sözü`, text: `Fabrika işçileri "Söz verdin, ne oldu?" pankartlarıyla genel merkezin önünde. Verdiğin sözün hesabı soruluyor.`,
      choices: [{ t: S.president === "p" ? "Devlet desteğiyle yaşat" : "Yatırımcı bul", sub: S.president === "p" ? `-${fmtMoney(TLD(12))} devlet bütçesi` : "Ekonomi becerine bağlı" }, { t: "Sözünü tutamadığını kabul et", sub: "İlde destek -" }] }),
    apply: (d, i) => {
      const ps = S.prov[d.id];
      if (i === 0) {
        const ok = S.president === "p" ? S.stateBud >= TLD(12) && ((S.stateBud -= TLD(12)), true) : statOf("eko") >= 7 || chance(0.25 + statOf("eko") * 0.05);
        if (ok) { ps.lg.p += 0.22; ps.hap = clamp(ps.hap + 5, 0, 100); gainBrand(0.02); addNews(`${PN(d.id)}: kapanan fabrika yeniden üretime başladı.`, "yatirim", d.id); return "Fabrikanın bacası yeniden tütüyor."; }
        ps.gw.p -= 0.32; gainBrand(-0.02); return "Görüşmeler sonuçsuz kaldı. İşçiler hayal kırıklığında.";
      }
      ps.gw.p -= 0.2; return "Dürüstlüğün bir kesimde takdir gördü ama işçiler kırgın.";
    },
  },

  /* ---------- Medya ve rakipler ---------- */
  {
    id: "universite", w: 0.6, cond: () => true,
    make: () => ({ id: pick(S, PLATES.filter((id) => PROVS[id].tags.includes("E"))) }),
    view: (d) => ({ icon: "cap", title: "Kampüste soru-cevap", text: `${locSuffix(PN(d.id))} bir üniversite seni konuşmacı olarak çağırdı. Salonda seni protesto etmeye hazırlanan öğrenciler de var.`,
      choices: [{ t: "Soru-cevaba açıl", sub: "Hitabet becerine bağlı" }, { t: "Kısa bir konuşma yap", sub: "İlde küçük destek" }, { t: "Daveti reddet", sub: "Etkisiz" }] }),
    apply: (d, i) => {
      if (i === 0) { if (chance(0.3 + statOf("hit") * 0.06)) { gwWhere((id, st) => (st.tags.includes("E") ? 1 : 0), 0.05); gainBrand(0.02); return "Protestocu öğrenciler bile seni ayakta alkışladı."; } gainBrand(-0.012); return "Gergin anların görüntüleri yayıldı."; }
      if (i === 1) { S.prov[d.id].gw.p += 0.08; return "Konuşman ilgiyle dinlendi."; }
      return "Davet geri çevrildi.";
    },
  },
  {
    id: "rakip_gaf", w: 0.7, cond: () => true,
    make: () => ({ r: pick(S, S.parties.filter((p) => p.ai)).id }),
    view: (d) => ({ icon: "tv", title: "Rakipten büyük gaf", text: `${leadRef(party(d.r))} canlı yayında ekmeğin fiyatını bilemedi. Görüntüler milyonlarca kez izlendi.`,
      choices: [{ t: "Sert eleştir", sub: "Marka +, rakip zayıflar" }, { t: "Mizahla karşılık ver", sub: "Hitabet becerine bağlı" }, { t: "Kişisel polemiğe girme", sub: "Küçük marka +" }] }),
    apply: (d, i) => {
      const R = party(d.r);
      if (i === 0) { gainBrand(0.012); R.brand = clamp(R.brand - 0.03, 0.15, 1.8); return "Açıklaman rakibin yarasına tuz bastı."; }
      if (i === 1) { if (chance(0.35 + statOf("hit") * 0.05)) { gainBrand(0.032); R.brand = clamp(R.brand - 0.02, 0.15, 1.8); return "Esprin günün en çok paylaşılan videosu oldu."; } gainBrand(0.004); return "Esprin pek tutmadı."; }
      gainBrand(0.01); R.brand = clamp(R.brand - 0.012, 0.15, 1.8); return "Olgun tavrın dikkat çekti.";
    },
  },
  {
    id: "rakip_saldiri", w: 0.7, cond: () => nationalShares().p > 0.025,
    make: () => { const ns = nationalShares(); return { r: S.parties.filter((p) => p.ai).sort((a, b) => ns[b.id] - ns[a.id])[rndInt(S, 0, 2)].id }; },
    view: (d) => ({ icon: "megaphone", title: "Hedef gösterildin", text: `${spokes(party(d.r), "Grup Başkanvekili")} grup toplantısında seni "${pick(S, ["deneyimsiz bir hevesli", "sistemin yedek lastiği", "sosyal medya politikacısı", "vaatlerini hesaplamayan biri"])}" diye eleştirdi.`,
      choices: [{ t: "Sert cevap ver", sub: "Riskli, hitabet becerine bağlı" }, { t: "Rakamlarla yanıt ver", sub: "Ekonomi becerine bağlı" }, { t: "Görmezden gel", sub: "Etkisiz" }] }),
    apply: (d, i) => {
      if (i === 0) { if (chance(0.3 + statOf("hit") * 0.06)) { gainBrand(0.03); return "Cevabın rakibi savunmaya geçirdi."; } gainBrand(-0.015); return "Polemik sana zarar verdi."; }
      if (i === 1) { const ok = chance(0.25 + statOf("eko") * 0.06); gainBrand(ok ? 0.022 : 0.003); return ok ? "Tablolarınla tartışmayı kazandın." : "Rakamların kafa karıştırdı."; }
      return "Tartışma kendiliğinden söndü.";
    },
  },
  {
    id: "yalan_haber", w: 0.55, cond: () => nationalShares().p > 0.03,
    make: () => ({}),
    view: () => ({ icon: "phone", title: "Sahte ses kaydı", text: "Sosyal medyada sana ait olduğu iddia edilen montajlı bir ses kaydı yayılıyor. Bazı kanallar haberi doğrulamadan verdi.",
      choices: [{ t: "Dava aç", sub: `-${fmtTL(1)}, ${bgIs("avukat") ? "avukatlık geçmişin avantaj" : "itibarını korur"}` }, { t: "Teknik analizle yalanla", sub: "Küçük kayıp" }, { t: "Görmezden gel", sub: "Riskli" }] }),
    apply: (d, i) => {
      if (i === 0) { if (!evPay(1)) { gainBrand(-0.015); return "Hazine yetmedi; kayıt yayılmaya devam etti."; } gainBrand(bgIs("avukat") ? 0.025 : 0.008); return "Mahkeme kaydın montaj olduğunu tespit etti."; }
      if (i === 1) { gainBrand(-0.004); return "Analiz kısmen ikna edici bulundu."; }
      if (chance(0.5)) { gainBrand(-0.03); return "Kayıt seçmenin aklında soru işareti bıraktı."; } return "Kayıt kimsenin ilgisini çekmedi.";
    },
  },
  {
    id: "hacker", w: 0.45, cond: () => S.members > 20000,
    make: () => ({}),
    view: () => ({ icon: "phone", title: "Siber saldırı", text: "Partinin internet sitesi hacklendi; üye bilgilerinin bir kısmı sızdırıldı.",
      choices: [{ t: "Özür dile, güvenliğe yatırım yap", sub: `-${fmtTL(2)}` }, { t: "Saldırıyı rakiplerine bağla", sub: "Riskli" }, { t: "Sessiz kal", sub: "Üye kaybı" }] }),
    apply: (d, i) => {
      if (i === 0) { if (!evPay(2)) { S.members *= 0.97; return "Hazine yetmedi; üyeler tedirgin."; } gainBrand(0.004); return "Şeffaf tavrın güven verdi."; }
      if (i === 1) { if (chance(0.45)) { gainBrand(0.012); return "İddian kamuoyunda karşılık buldu."; } gainBrand(-0.03); return "İddian kanıtsız kaldı; sert tepki aldın."; }
      S.members *= 0.95; gainBrand(-0.012); return "Bazı üyeler partiden ayrıldı.";
    },
  },
  {
    id: "tv_davet", w: 0.7, cond: () => true,
    make: () => ({}),
    view: () => ({ icon: "tv", title: "Akşam programına davet", text: "En çok izlenen akşam programı seni canlı yayına çağırıyor. Sunucu sert sorularıyla biliniyor.",
      choices: [{ t: "Davete katıl", sub: "1 eylem, hitabet becerine bağlı" }, { t: "Kibarca reddet", sub: "Etkisiz" }] }),
    apply: (d, i) => {
      if (i === 0) { if (!evAP()) return "Eylem puanın kalmadı."; if (chance(0.3 + statOf("hit") * 0.065)) { gainBrand(0.04); return "Programın reytingi rekor kırdı; konuşman çok beğenildi."; } gainBrand(-0.008); return "Zor sorular karşısında bocaladın."; }
      return "Program başka bir konukla yapıldı.";
    },
  },
  {
    id: "yabanci_basin", w: 0.5, cond: () => nationalShares().p > 0.04,
    make: () => ({}),
    view: () => ({ icon: "news", title: "Yabancı basından röportaj isteği", text: "Saygın bir uluslararası gazete seni Türkiye'nin yükselen siyasetçisi olarak tanıtmak istiyor.",
      choices: [{ t: "Ekonomi vizyonunu anlat", sub: "Ekonomi becerine bağlı" }, { t: "Demokrasi ve hukuk vurgusu yap", sub: "Üniversite illerinde destek" }, { t: "Yerli basına öncelik ver", sub: "Küçük marka +" }] }),
    apply: (d, i) => {
      if (i === 0) { gainBrand(statOf("eko") >= 6 ? 0.025 : 0.008); return "Röportaj piyasalarda ilgiyle okundu."; }
      if (i === 1) { gwWhere((id, st) => (st.tags.includes("E") ? 1 : 0), 0.05); return "Röportajın kampüslerde paylaşıldı."; }
      gainBrand(0.008); return "Yerli basın bu tavrını takdir etti.";
    },
  },
  {
    id: "sanatci", w: 0.5, cond: () => nationalShares().p > 0.03,
    make: () => ({ id: pick(S, [34, 6, 35, 16, 7, 1, 42, 33]) }),
    view: (d) => ({ icon: "music", title: "Ünlü sanatçıdan destek", text: `Sevilen bir türkücü ${locSuffix(PN(d.id))} düzenleyeceğin mitingde konser vermek istiyor.`,
      choices: [{ t: "Konserli miting düzenle", sub: `-${fmtTL(3)}, 1 eylem, büyük ilgi` }, { t: "Teşekkür et", sub: "Küçük marka +" }] }),
    apply: (d, i) => {
      if (i === 0) { if (S.ap < 1 || S.money < TL(3)) { gainBrand(0.005); return "Kaynakların yetmedi; konser ertelendi."; } S.money -= TL(3); S.ap -= 1; S.prov[d.id].gw.p += 0.42; gainBrand(0.025); return "Meydan hınca hınç doldu."; }
      gainBrand(0.006); return "Sanatçı destek mesajını sosyal medyadan paylaştı.";
    },
  },
  {
    id: "sporcu", w: 0.4, cond: () => nationalShares().p > 0.02,
    make: () => ({ id: weightedPick(S, PLATES, (id) => Math.sqrt(PROVS[id].pop)), sp: pick(S, ["güreşçi", "halterci", "voleybolcu", "boksör", "okçu", "taekwondocu"]) }),
    view: (d) => ({ icon: "trophy", title: "Olimpiyat madalyalı sporcu", text: `${PN(d.id)} doğumlu olimpiyat madalyalı ${d.sp} partine katılmak istiyor.`,
      choices: [{ t: "Rozetini tak", sub: "Marka +, memleketinde destek" }, { t: "Spor bakanlığı için aday göster", sub: "Marka ++, kadroda tartışma" }] }),
    apply: (d, i) => {
      if (i === 0) { gainBrand(0.018); S.prov[d.id].gw.p += 0.2; return "Katılım töreni coşkulu geçti."; }
      gainBrand(0.03); if (chance(0.4)) { for (const id of PLATES) if (S.prov[id].off > 0) S.prov[id].orgB = Math.max(0, S.prov[id].orgB - 0.01); return "Gençlik kollarında kıskançlık var ama kamuoyu memnun."; } return "Kadro kararı alkış aldı.";
    },
  },

  /* ---------- Parti içi ---------- */
  {
    id: "il_kongre", w: 0.6, cond: () => officeCount() >= 4,
    make: () => ({ id: pick(S, PLATES.filter((id) => S.prov[id].off > 0 && id !== PL().hq)) }),
    view: (d) => ({ icon: "users", title: `${PN(d.id)} il kongresinde kavga`, text: `${PN(d.id)} il kongresinde eski yönetim ile gençler arasında sandalyeler havada uçtu. Karar genel merkezde.`,
      choices: [{ t: "Deneyimli ekip kalsın", sub: "Teşkilat +, gençler küser" }, { t: "Gençlere şans ver", sub: "Teşkilat -, ilde destek +" }, { t: "Genel merkezden ortak liste", sub: "Küçük etki" }] }),
    apply: (d, i) => {
      const ps = S.prov[d.id];
      if (i === 0) { ps.orgB = Math.min(0.25, ps.orgB + 0.03); ps.gw.p -= 0.06; return "Eski yönetim görevde kaldı."; }
      if (i === 1) { ps.orgB = Math.max(0, ps.orgB - 0.03); ps.gw.p += 0.14; gainBrand(0.005); return "Yeni yönetim enerjik bir başlangıç yaptı."; }
      ps.gw.p += 0.02; return "Ortak liste kavgayı yatıştırdı.";
    },
  },
  {
    id: "yerel_aday", w: 1, cond: () => monthsTo(S.nextLocal) <= 12 && monthsTo(S.nextLocal) > 2 && officeCount() >= 2,
    make: () => { const c = PLATES.filter((id) => S.prov[id].off > 0 && S.prov[id].mayor !== "p"); if (!c.length) return null; return { id: pick(S, c), w: pick(S, ["eski bir belediye başkanı", "sevilen bir başhekim", "tanınmış bir iş insanı", "ilin en popüler gazetecisi", "eski bir milli sporcu"]) }; },
    view: (d) => ({ icon: "office", title: `${PN(d.id)} için güçlü aday`, text: `${PN(d.id)} halkının çok sevdiği ${d.w}, yerel seçimde partinden belediye başkan adayı olmak istiyor.`,
      choices: [{ t: "Aday olarak açıkla", sub: `-${fmtTL(1.5)}, ilde büyük destek` }, { t: "Kendi kadromuzdan aday çıkaracağız", sub: "Teşkilat +" }] }),
    apply: (d, i) => {
      const ps = S.prov[d.id];
      if (i === 0) { if (!evPay(1.5)) return "Hazine yetmedi; aday tanıtımı ertelendi."; ps.gw.p += 0.3; ps.lg.p += 0.1;
        const c = makeMayor(d.id, /iş insanı/.test(d.w) ? "isinsani" : "yerel", "iyi"); c.st.hlk = Math.max(c.st.hlk, 8); if (ps.off > 0 && nomOpen()) { ps.cand = c; ps.cAlt = null; } else ps.candPre = c; if (chance(0.3)) schedule("aday_skandal", { id: d.id }, 2, 4); return "Aday tanıtım toplantısı ilde büyük heyecan yarattı."; }
      ps.orgB = Math.min(0.25, ps.orgB + 0.03); return "Teşkilat bu kararı sevinçle karşıladı.";
    },
  },
  {
    id: "aday_skandal", chain: true, w: 0, cond: () => true, make: () => ({}),
    view: (d) => ({ follow: true, icon: "news", title: `${PN(d.id)} adayın tartışılıyor`, text: `Yerel bir gazete, ${PN(d.id)} adayının yıllar önceki bir ihale davasını manşete taşıdı.`,
      choices: [{ t: "Adayı değiştir", sub: "İlde destek -, marka korunur" }, { t: "Arkasında dur", sub: "Riskli" }] }),
    apply: (d, i) => {
      const ps = S.prov[d.id];
      if (i === 0) { ps.lg.p -= 0.08; gainBrand(0.005); if (ps.cand) { ps.cand = makeMayor(d.id, "sadik"); ps.cAlt = null; } else ps.candPre = null; return "Hızlı karar kamuoyunda karşılık buldu."; }
      if (chance(0.5)) { ps.lg.p -= 0.18; gainBrand(-0.02); return "Dava dosyası yeniden açıldı. Ağır hasar."; } ps.gw.p += 0.05; return "Mahkeme adayını aklamıştı; haber geri çekildi.";
    },
  },
  {
    id: "genc_yetenek", w: 0.5, cond: () => S.turn > 3,
    make: () => ({ good: chance(0.65) }),
    view: () => ({ icon: "phone", title: "Gençlik kollarında yıldız", text: "Gençlik kollarından bir üyenin videoları milyonlarca kişiye ulaşıyor. Onu parti sözcüsü yapmanı isteyenler var.",
      choices: [{ t: "Parti sözcüsü yap", sub: "Marka +, sonrası belirsiz" }, { t: "Gençlik kollarında kalsın", sub: "Teşkilat +" }] }),
    apply: (d, i) => {
      if (i === 0) { gainBrand(0.012); schedule("genc_sonuc", { good: d.good }, 4, 8); return "Genç sözcü ilk basın toplantısını yaptı."; }
      const hq = S.prov[PL().hq]; hq.orgB = Math.min(0.25, hq.orgB + 0.03); return "Gençlik kolları daha da canlandı.";
    },
  },
  {
    id: "genc_sonuc", chain: true, w: 0, cond: () => true, make: () => ({}),
    view: (d) => d.good
      ? ({ follow: true, icon: "star", title: "Genç sözcün parlıyor", text: "Atadığın genç sözcü, rakip partilerin sözcülerini canlı yayınlarda köşeye sıkıştırıyor. Gençler partine akın ediyor.",
        choices: [{ t: "Gençlik turnesine çıkar", sub: "Üniversite illerinde destek" }, { t: "Genel başkan yardımcısı yap", sub: "Marka +" }] })
      : ({ follow: true, icon: "news", title: "Sözcünün eski paylaşımları", text: "Genç sözcünün yıllar önce yazdığı bazı sert paylaşımlar gün yüzüne çıktı.",
        choices: [{ t: "Görevden al", sub: "Küçük kayıp" }, { t: "Arkasında dur", sub: "Marka -" }] }),
    apply: (d, i) => {
      if (d.good) {
        if (i === 0) { gwWhere((id, st) => (st.tags.includes("E") ? 1 : 0.2), 0.07); S.members *= 1.04; return "Kampüslerde yeni üye kayıtları patladı."; }
        gainBrand(0.03); return "Genç yüz, partinin yeni simgesi oldu.";
      }
      if (i === 0) { gainBrand(-0.004); return "Sözcü görevden ayrıldı; tartışma kapandı."; }
      gainBrand(-0.025); return "Tartışma haftalarca sürdü.";
    },
  },
  {
    id: "kitap", w: 0.45, cond: () => S.turn > 2,
    make: () => ({}),
    view: () => ({ icon: "pen", title: "Kitap teklifi", text: "Büyük bir yayınevi, siyasi hayatını ve vizyonunu anlatan bir kitap yazmanı istiyor.",
      choices: [{ t: "Yaz", sub: "1 eylem, sonuç birkaç ay sonra" }, { t: "Zamanım yok", sub: "Etkisiz" }] }),
    apply: (d, i) => {
      if (i === 0) { if (!evAP()) return "Eylem puanın kalmadı; yayınevine sonra döneceğini söyledin."; schedule("kitap_sonuc", { hit: chance(0.25 + statOf("hit") * 0.04 + statOf("kar") * 0.03) }, 3, 4); return "Gece yarılarına kadar yazıyorsun."; }
      return "Teklif rafa kalktı.";
    },
  },
  {
    id: "kitap_sonuc", chain: true, w: 0, cond: () => true, make: () => ({}),
    view: (d) => ({ follow: true, icon: "pen", title: d.hit ? "Kitabın çok satanlar listesinde" : "Kitabın raflarda", text: d.hit ? "Kitabın ilk haftada 100.000 sattı. Kitapçıların önünde imza kuyrukları var." : "Kitabın yayımlandı. Eleştirmenler ilgi gösterdi ama satışlar sınırlı.",
      choices: [{ t: "İmza günleri düzenle", sub: "1 eylem, büyükşehirlerde destek" }, { t: "Gelirini burs fonuna bağışla", sub: "Marka +" }] }),
    apply: (d, i) => {
      if (d.hit) gainBrand(0.03); else gainBrand(0.006);
      if (i === 0) { if (!evAP()) return "Eylem puanın kalmadı."; gwWhere((id, st) => (st.metro ? 1 : 0), d.hit ? 0.06 : 0.025); return "İmza günlerinde binlerce okurla buluştun."; }
      gainBrand(0.01); if (d.hit) S.money += TL(1.5); return d.hit ? "Telif gelirinin bir kısmı burs fonuna, bir kısmı parti kasasına aktarıldı." : "Bağışın takdir topladı.";
    },
  },
  {
    id: "anket_teklif", w: 0.45, cond: () => S.turn > 4,
    make: () => ({ caught: chance(0.45) }),
    view: () => ({ icon: "chart", title: "Kirli anket teklifi", text: "Bir anket şirketi, ücret karşılığında oy oranını olduğundan yüksek gösteren anketler yayımlamayı teklif ediyor.",
      choices: [{ t: "Kabul et", sub: `-${fmtTL(2)}, marka +, ifşa riski` }, { t: "Reddet ve ifşa et", sub: "Marka +" }] }),
    apply: (d, i) => {
      if (i === 0) { if (!evPay(2)) return "Hazine yetmedi; teklif düştü."; gainBrand(0.035); if (d.caught) schedule("anket_ifsa", {}, 3, 7); return "Anketler bir bir yayımlanıyor."; }
      gainBrand(0.016); return "İfşan gazetelerin birinci sayfasında.";
    },
  },
  {
    id: "anket_ifsa", chain: true, w: 0, cond: () => true, make: () => ({}),
    view: () => ({ follow: true, icon: "news", title: "Anket skandalı patladı", text: "Para karşılığı anket yayımlayan şirketin yazışmaları ortaya çıktı. Partinin adı da listede.",
      choices: [{ t: "Özür dile", sub: "Marka -" }, { t: "İnkâr et", sub: "Riskli" }] }),
    apply: (d, i) => {
      const red = bgIs("avukat") ? 0.6 : 1;
      if (i === 0) { gainBrand(-0.04 * red); return "Özrün kısmen karşılık buldu."; }
      if (chance(0.5)) { gainBrand(-0.075 * red); return "Yeni belgeler inkârını çürüttü. Ağır hasar."; } gainBrand(-0.01); return "Kanıtlar zayıf kaldı; konu kapandı.";
    },
  },
  {
    id: "bagisci_ifsa", chain: true, w: 0, cond: () => true, make: () => ({}),
    view: (d) => ({ follow: true, icon: "news", title: "Bağışçının ihaleleri ortaya çıktı", text: `Aylar önce ${fmtMoney(d.amt)} bağış yapan iş insanının, partinin yönettiği yerlerde ihale beklediğine dair yazışmalar yayımlandı.`,
      choices: [{ t: "Bağışı iade et", sub: `-${fmtMoney(d.amt)}, marka korunur` }, { t: "İnkâr et", sub: "Riskli" }, { t: "Özür dile", sub: "Marka -" }] }),
    apply: (d, i) => {
      const red = bgIs("avukat") ? 0.6 : 1;
      S.scandalRisk = Math.max(0, S.scandalRisk - 1);
      if (i === 0) { if (!evPay(d.amt)) { gainBrand(-0.05 * red); return "İade edecek para kalmamıştı. Ağır hasar."; } gainBrand(-0.008); return "İade kararı krizi büyük ölçüde söndürdü."; }
      if (i === 1) { if (chance(0.55)) { gainBrand(-0.07 * red); return "Yeni belgeler inkârını çürüttü."; } return "Haber kısa sürede unutuldu."; }
      gainBrand(-0.025 * red); return "Özrün kabul gördü.";
    },
  },

  /* ---------- Belediye, Meclis ve hükümet ---------- */
  {
    id: "su_kesintisi", w: 0.8, cond: () => mayorCount() > 0,
    make: () => ({ id: pick(S, PLATES.filter((id) => S.prov[id].mayor === "p")) }),
    view: (d) => { const c = 0.4 + PROVS[d.id].pop / 1000 * 0.5; return { icon: "drop", title: `${PN(d.id)}: su kesintileri`, text: `${PN(d.id)} Belediyesi'nin eski su şebekesi patlıyor. Mahalleler günlerdir susuz.`,
      choices: [{ t: "Şebekeye acil yatırım", sub: `-${fmtMoney(c)} belediye bütçesi, memnuniyet +` }, { t: "Önceki yönetimi suçla", sub: "Memnuniyet -" }, { t: "Özür dile, takvim açıkla", sub: "Küçük kayıp" }] }; },
    apply: (d, i) => {
      const ps = S.prov[d.id], c = 0.4 + PROVS[d.id].pop / 1000 * 0.5;
      if (i === 0) { if (ps.bud >= c) ps.bud -= c; else if (!evPay(c)) { ps.hap = clamp(ps.hap - 5, 0, 100); return "Bütçe yetmedi; kesintiler sürüyor."; } ps.hap = clamp(ps.hap + 6, 0, 100); ps.lg.p += 0.04; return "Yeni boru hattı rekor sürede döşendi."; }
      if (i === 1) { ps.hap = clamp(ps.hap - 4, 0, 100); gainBrand(0.004); return "Halk suçlu aramaktan çok su istiyor."; }
      ps.hap = clamp(ps.hap - 1.5, 0, 100); return "Takvime uyulursa sorun bir ayda bitecek.";
    },
  },
  {
    id: "imar", w: 0.7, cond: () => mayorCount() > 0,
    make: () => ({ id: pick(S, PLATES.filter((id) => S.prov[id].mayor === "p")), caught: chance(0.5) }),
    view: (d) => ({ icon: "crane", title: `${PN(d.id)}: imar değişikliği talebi`, text: `Büyük bir inşaat şirketi, ${PN(d.id)} kıyısındaki yeşil alanın konut alanına çevrilmesini istiyor. Karşılığında belediyeye ${fmtMoney(TLB(0.5 + PROVS[d.id].pop / 1000 * 1.2))} kaynak teklif ediyor.`,
      choices: [{ t: "Kabul et", sub: "Belediye bütçesi +, ifşa riski" }, { t: "Reddet", sub: "Memnuniyet +, marka +" }, { t: "Halk oylamasına sun", sub: `-${fmtTL(0.5)}, memnuniyet +` }] }),
    apply: (d, i) => {
      const ps = S.prov[d.id];
      if (i === 0) { ps.bud += TLB(0.5 + PROVS[d.id].pop / 1000 * 1.2); S.scandalRisk += 1; ps.hap = clamp(ps.hap - 2, 0, 100); if (d.caught) schedule("imar_ifsa", { id: d.id }, 4, 8); return "Plan değişikliği meclisten geçti."; }
      if (i === 1) { ps.hap = clamp(ps.hap + 3, 0, 100); gainBrand(0.01); return "Çevreciler kararını alkışladı."; }
      if (!evPay(0.5)) return "Hazine yetmedi."; ps.hap = clamp(ps.hap + 5, 0, 100); lgWhere((id) => (id === d.id ? 1 : 0), 0.05); return "Halk yeşil alanın korunmasını seçti.";
    },
  },
  {
    id: "imar_ifsa", chain: true, w: 0, cond: () => true, make: () => ({}),
    view: (d) => ({ follow: true, icon: "scale", title: `${PN(d.id)}: imar kararı mahkemede`, text: "Onaylanan imar değişikliği için açılan davada bilirkişi raporu belediye aleyhine çıktı. Muhalefet istifa çağrısı yapıyor.",
      choices: [{ t: "Kararı geri al", sub: "Memnuniyet -, marka korunur" }, { t: "Sonuna kadar savun", sub: "Riskli" }] }),
    apply: (d, i) => {
      const ps = S.prov[d.id];
      S.scandalRisk = Math.max(0, S.scandalRisk - 1);
      if (i === 0) { ps.hap = clamp(ps.hap - 4, 0, 100); gainBrand(-0.008); return "Yeşil alan geri kazanıldı."; }
      if (chance(0.5)) { ps.hap = clamp(ps.hap - 10, 0, 100); gainBrand(-0.04); return "Mahkeme kararı iptal etti; kriz büyüdü."; } return "Mahkeme belediyeyi haklı buldu.";
    },
  },
  {
    id: "belediye_grev", w: 0.6, cond: () => mayorCount() > 0,
    make: () => ({ id: pick(S, PLATES.filter((id) => S.prov[id].mayor === "p")) }),
    view: (d) => { const c = TLB(0.2 + PROVS[d.id].pop / 1000 * 0.3); return { icon: "users", title: `${PN(d.id)} Belediyesi'nde grev`, text: `Belediye işçileri toplu sözleşme için iş bıraktı. Sokaklarda çöpler birikiyor.`,
      choices: [{ t: "İstenen zammı ver", sub: `-${fmtMoney(c)} belediye bütçesi, memnuniyet +` }, { t: "Pazarlık masası kur", sub: "Sonuç belirsiz" }, { t: "Sert dur", sub: "Memnuniyet -" }] }; },
    apply: (d, i) => {
      const ps = S.prov[d.id], c = TLB(0.2 + PROVS[d.id].pop / 1000 * 0.3);
      if (i === 0) { if (ps.bud < c) { ps.hap = clamp(ps.hap - 4, 0, 100); return "Bütçe yetmedi; grev sürüyor."; } ps.bud -= c; ps.hap = clamp(ps.hap + 3, 0, 100); return "Anlaşma imzalandı, çöpler toplandı."; }
      if (i === 1) { if (chance(0.3 + statOf("org") * 0.05)) { ps.bud = Math.max(0, ps.bud - c * 0.5); ps.hap = clamp(ps.hap + 2, 0, 100); return "Orta yolda buluşuldu."; } ps.hap = clamp(ps.hap - 4, 0, 100); return "Görüşmeler uzadı; kent kokuyor."; }
      ps.hap = clamp(ps.hap - 7, 0, 100); return "Grev kırıldı ama kentte öfke var.";
    },
  },
  {
    id: "vekil_transfer", w: 0.6, cond: () => nationalShares().p > 0.04 && S.parties.some((p) => p.ai && (S.parliament[p.id] || 0) > 8),
    make: () => ({ r: pick(S, S.parties.filter((p) => p.ai && (S.parliament[p.id] || 0) > 8)).id }),
    view: (d) => ({ icon: "scale", title: "Milletvekili transferi", text: `${party(d.r).short} milletvekillerinden biri partisinden istifa edip senin partine katılmak istiyor.`,
      choices: [{ t: "Rozetini tak", sub: "Meclise 1 sandalye" }, { t: "Seçimle gelin, transferle değil", sub: "Marka +" }] }),
    apply: (d, i) => {
      if (i === 0) { S.parliament[d.r]--; S.parliament.p = (S.parliament.p || 0) + 1; gainBrand(0.006); addNews(`Bir ${party(d.r).short} milletvekili istifa ederek ${PL().short} saflarına katıldı. Yeni sandalye sayısı: ${S.parliament.p}.`, "parti"); return (S.parliament.p === 1 ? "Artık Meclis'te bir sesin var." : "Meclis'teki sayın arttı."); }
      gainBrand(0.012); return "İlkeli duruşun takdir topladı.";
    },
  },
  {
    id: "dogalgaz", w: 0.9, cond: () => S.president === "p" && [9, 10].includes(S.date.m),
    make: () => ({}),
    view: () => ({ icon: "bolt", title: "Kış öncesi doğalgaz faturası", text: "Enerji ithalatının maliyeti arttı. Maliye doğalgaza zam yapılmasını öneriyor; kış kapıda.",
      choices: [{ t: "Zam yap", sub: `+${fmtMoney(TLD(15))} devlet bütçesi, onay -` }, { t: "Sübvansiyonu sürdür", sub: `-${fmtMoney(TLD(15))} devlet bütçesi, onay +` }, { t: "Kademeli tarife", sub: "Dengeli" }] }),
    apply: (d, i) => {
      const e = S.eco;
      if (i === 0) { S.stateBud += TLD(15); e.boost -= 0.04; e.inf += 1; return "Faturalar kabardı; muhalefet sokakta."; }
      if (i === 1) { if (S.stateBud >= TLD(15)) { S.stateBud -= TLD(15); e.boost += 0.025; return "Kış faturaları sabit kaldı."; } e.inf += 1.5; return "Bütçe yetmedi; sübvansiyon borçla finanse edildi."; }
      S.stateBud += TLD(5); e.boost -= 0.008; return "Az tüketene indirim, çok tüketene zam getirildi.";
    },
  },
);

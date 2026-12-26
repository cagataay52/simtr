/* SANDIK — basın: ayın karikatürü, sosyal medya akışı ve seçim beyannamesi broşürü */

/* ---------- Ayın karikatürü ----------
   Büyük kafalı liderler, küçük gövdeler, mürekkep çizgisi. Konu ayın durumuna göre seçilir;
   aynı ay içinde çizim değişmez. */
const INK = "#1d1a14";
function ctFigure(P, x, y, o = {}) {
  /* y: ayakların değdiği yer; d: kafa çapı */
  const d = o.d || 58, mood = o.mood, look = P ? leaderLook(P) : null;
  const suit = P ? (SUIT_COLORS[look.suit] ?? SUIT_COLORS[0]) : o.coat || "#6b5a48";
  const skin = P ? (SKIN_TONES[look.skin] || SKIN_TONES[1]) : "#e2b48c";
  const top = y - d * 1.62, bw = d * 0.4, by = top + d * 0.9, bh = d * 0.38;
  const sx = o.flip ? -1 : 1;
  const arm = (dx, dy, ex, ey) => `<path d="M${x + dx * sx} ${by + 4} q${((ex - dx) / 2) * sx} ${dy} ${(ex - dx) * sx} ${ey}" stroke="${suit}" stroke-width="${(d * 0.085).toFixed(1)}" fill="none" stroke-linecap="round"/><circle cx="${x + ex * sx}" cy="${by + 4 + ey}" r="${(d * 0.06).toFixed(1)}" fill="${skin}" stroke="${INK}" stroke-width=".9"/>`;
  const A = {
    up: [[-bw / 2, -6, -bw * 1.2, -d * 0.42], [bw / 2, -6, bw * 1.2, -d * 0.42]],
    down: [[-bw / 2, 4, -bw * 0.75, d * 0.3], [bw / 2, 4, bw * 0.75, d * 0.3]],
    front: [[-bw / 2, 2, bw * 0.9, d * 0.08], [bw / 2, 2, bw * 1.3, -d * 0.02]],
    pull: [[-bw / 2, 0, bw * 1.5, d * 0.04], [bw / 2, 0, bw * 1.7, d * 0.08]],
    ears: [[-bw / 2, -8, -d * 0.36, -d * 0.62], [bw / 2, -8, d * 0.36, -d * 0.62]],
    run: [[-bw / 2, 0, -bw * 1.2, d * 0.18], [bw / 2, 0, bw * 1.2, -d * 0.16]],
  }[o.arms || "down"];
  const legs = o.run
    ? `<path d="M${x - 3} ${by + bh} l${-d * 0.2} ${d * 0.24}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path d="M${x + 3} ${by + bh} l${d * 0.16} ${d * 0.1} l${-d * 0.04} ${d * 0.14}" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M${x - bw * 0.22} ${by + bh} V${y}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path d="M${x + bw * 0.22} ${by + bh} V${y}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path d="M${x - bw * 0.22 - 5} ${y} h6 M${x + bw * 0.22 - 1} ${y} h6" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
  let s = `<g>${legs}${A.map((a) => arm(...a)).join("")}<path d="M${x - bw / 2} ${by} h${bw} l${bw * 0.08} ${bh} h${-bw * 1.16}z" fill="${suit}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`;
  if (P) s += `<g transform="translate(${x - d / 2} ${top})">${renderAvatar(look, { svgImg: true, crop: "head", w: d, h: d, mood })}</g>`;
  else s += vatandasHead(x, top + d * 0.5, d * 0.42, skin);
  return s + `</g>`;
}
/* karikatürün klasik vatandaşı: kasket, bıyık, yorgun gözler */
function vatandasHead(x, y, r, skin) {
  return `<circle cx="${x}" cy="${y + r * 0.15}" r="${r}" fill="${skin}" stroke="${INK}" stroke-width="1.4"/><path d="M${x - r * 1.05} ${y - r * 0.25} q${r} ${-r * 1.15} ${r * 2.1} 0 l${r * 0.35} ${r * 0.12} h${-r * 2.4}z" fill="#5b5248" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M${x - r * 0.42} ${y + r * 0.08} h${r * 0.22} M${x + r * 0.2} ${y + r * 0.08} h${r * 0.22}" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/><path d="M${x - r * 0.45} ${y + r * 0.5} q${r * 0.45} ${-r * 0.3} ${r * 0.9} 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
}
function ctBalloon(x, y, w, txt, tx, ty) {
  const lines = String(txt).split("\n"), h = 10 + lines.length * 11;
  return `<g><path d="M${x + w * 0.3} ${y + h - 1} L${tx} ${ty} L${x + w * 0.48} ${y + h - 1}" fill="#fff" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2.2}" fill="#fff" stroke="${INK}" stroke-width="1.3"/><rect x="${x + w * 0.3}" y="${y + h - 3}" width="${w * 0.18}" height="4" fill="#fff"/>
    ${lines.map((l, i) => `<text x="${x + w / 2}" y="${y + 15 + i * 11}" text-anchor="middle" font-size="10" font-weight="700" fill="${INK}" font-family="Barlow Condensed" letter-spacing=".3">${esc(l.toLocaleUpperCase("tr"))}</text>`).join("")}</g>`;
}
function ctTopic() {
  const ps = S.polls, n = ps.length, dp = n > 1 ? (ps[n - 1].s.p - ps[n - 2].s.p) * 100 : 0;
  const ne = typeof nextElectionIn === "function" ? nextElectionIn() : 99;
  const kinds = S.news.slice(0, 8).map((x) => x.kind);
  if (ne >= 0 && ne <= 3) return "yaris";
  if (dp >= 0.4) return "merdiven";
  if (dp <= -0.4) return "yagmur";
  if (kinds.includes("ekonomi")) return "pazar";
  return ["terazi", "halat", "megafon"][S.turn % 3];
}
function cartoonHTML() {
  const key = `${S.turn}|${PL().name}|${S.news.length}`;
  if (UI.cartoon && UI.cartoon.k === key) return UI.cartoon.h;
  const P = PL(), ns = nationalShares();
  const rivals = S.parties.filter((x) => x.ai).sort((a, b) => ns[b.id] - ns[a.id]);
  const R = rivals[0], R2 = rivals[1], gov = party(S.president) || R;
  const topic = ctTopic();
  let s = "", cap = "";
  const ground = (y) => `<path d="M8 ${y} q60 -2 120 0 t120 0 t70 0" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  switch (topic) {
    case "yaris": {
      const ne = nextElectionIn(), list = [P, R, R2].filter(Boolean).sort((a, b) => ns[b.id] - ns[a.id]);
      s += ground(176) + `<g transform="translate(286 176)"><rect x="-18" y="-34" width="36" height="30" fill="#fff" stroke="${INK}" stroke-width="1.6"/><rect x="-9" y="-36" width="18" height="3" fill="${INK}"/><text x="0" y="-15" text-anchor="middle" font-size="8.5" font-weight="800" fill="${INK}" font-family="Barlow Condensed">SANDIK</text><path d="M-14 -4 v4 M14 -4 v4" stroke="${INK}" stroke-width="1.6"/></g><path d="M256 132 v44 M256 132 q-4 22 0 44" stroke="#c8102e" stroke-width="1.4" fill="none" stroke-dasharray="3 2"/>`;
      list.forEach((X, i) => { const x = 70 + (2 - i) * 62 - i * 6, y = 176; s += `<path d="M${x - 40} ${y - 50} h22 M${x - 44} ${y - 40} h18 M${x - 38} ${y - 30} h14" stroke="${INK}" stroke-width="1" opacity=".5"/>` + ctFigure(X, x, y, { d: 46, mood: X.id === "p" ? "mutlu" : "kizgin", arms: "run", run: true }); });
      s += ctBalloon(150, 12, 104, list[0].id === "p" ? "Az kaldı,\nnefes nefese!" : "Arkamdan\ngelen kim?", 196, 98);
      cap = `Seçime ${ne <= 0 ? "günler" : ne + " ay"} kala: sandığa koşu.`;
      break;
    }
    case "merdiven": {
      s += ground(176);
      [[150, 150, 26], [178, 124, 52], [206, 98, 78], [234, 72, 104]].forEach(([x, y, h]) => (s += `<rect x="${x}" y="${y}" width="26" height="${h}" fill="#f4e7c6" stroke="${INK}" stroke-width="1.4"/>`));
      s += `<rect x="262" y="96" width="40" height="80" fill="${R.color}" opacity=".85" stroke="${INK}" stroke-width="1.4"/>`;
      s += ctFigure(P, 192, 124, { d: 44, mood: "mutlu", arms: "up" }) + ctFigure(R, 282, 96, { d: 36, mood: "saskin", arms: "down" });
      s += ctBalloon(214, 8, 90, "Bu merdiven\nnereden çıktı?", 276, 40);
      s += ctBalloon(40, 30, 96, `Yukarı,\nhep yukarı!`, 176, 66);
      cap = `${P.short} anketlerde tırmanıyor: ${fmtPct(ns.p)}.`;
      break;
    }
    case "yagmur": {
      s += ground(176) + `<path d="M58 34 q-14 -16 4 -22 q8 -16 28 -8 q14 -12 30 2 q18 0 14 16 q10 12 -8 16 h-64 q-14 -2 -4 -4z" fill="#8f9aa3" stroke="${INK}" stroke-width="1.4"/>`;
      for (let i = 0; i < 12; i++) s += `<path d="M${54 + (i % 6) * 14 + (i > 5 ? 6 : 0)} ${52 + (i > 5 ? 16 : 0)} l-3 9" stroke="#4d7ea8" stroke-width="1.4" stroke-linecap="round"/>`;
      s += `<path d="M62 92 q30 -26 60 0z" fill="${P.color}" stroke="${INK}" stroke-width="1.3"/><path d="M92 92 v26" stroke="${INK}" stroke-width="1.6"/>`;
      s += ctFigure(P, 92, 176, { d: 50, mood: "uzgun", arms: "front" });
      s += `<circle cx="262" cy="34" r="14" fill="#ffd76a" stroke="${INK}" stroke-width="1.3"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = (k / 8) * Math.PI * 2; return `<path d="M${262 + Math.cos(a) * 18} ${34 + Math.sin(a) * 18} l${Math.cos(a) * 6} ${Math.sin(a) * 6}" stroke="${INK}" stroke-width="1.2"/>`; }).join("");
      { const d = 46, top = 176 - d * 1.62, ey = top + d * 0.57, ex1 = 236 - d / 2 + d * 0.38, ex2 = 236 - d / 2 + d * 0.62;
        s += ctFigure(R, 236, 176, { d, mood: "mutlu", arms: "down" }) + `<g fill="#1d1a14"><ellipse cx="${ex1}" cy="${ey}" rx="4.6" ry="3.4"/><ellipse cx="${ex2}" cy="${ey}" rx="4.6" ry="3.4"/></g><path d="M${ex1 + 4} ${ey - 1} h${ex2 - ex1 - 8}" stroke="${INK}" stroke-width="1.2"/>`; }
      s += ctBalloon(130, 60, 84, "Hava nasıl\noralarda?", 222, 104);
      cap = `Anketlerde kara bulut: ${P.short} ${fmtPct(ns.p)}.`;
      break;
    }
    case "pazar": {
      const B = gov.id === R.id ? R2 : R;
      s += ground(176) + `<path d="M172 40 V176 M304 40 V176" stroke="${INK}" stroke-width="1.6"/><path d="M164 40 h148 l-8 22 h-132z" fill="#e8d6b0" stroke="${INK}" stroke-width="1.3"/><path d="M182 40 v22 M206 40 v22 M230 40 v22 M254 40 v22 M278 40 v22" stroke="#c8102e" stroke-width="5" opacity=".7"/>`;
      s += ctFigure(gov, 212, 144, { d: 40, mood: "dusunceli", arms: "front" }) + ctFigure(B, 266, 144, { d: 40, mood: "kizgin", arms: "front", flip: true });
      s += `<rect x="166" y="112" width="144" height="40" fill="#c99a5a" stroke="${INK}" stroke-width="1.3"/>${[0, 1, 2, 3, 4, 5, 6].map((k) => `<circle cx="${180 + k * 20}" cy="108" r="6" fill="${["#e0533a", "#f0a030", "#7cb342"][k % 3]}" stroke="${INK}" stroke-width=".9"/>`).join("")}<text x="238" y="136" text-anchor="middle" font-size="9" font-weight="800" fill="${INK}" font-family="Barlow Condensed">FİYAT SORMAYIN</text>`;
      ["₺", "₺", "%", "₺"].forEach((t, i) => (s += `<g transform="translate(${50 + i * 26} ${30 + (i % 2) * 18}) rotate(${i * 12 - 18})"><path d="M-9 -6 h18 v12 h-18z M-9 -6 l-5 6 l5 6" fill="#fffbe9" stroke="${INK}" stroke-width="1.1"/><text x="1" y="4" text-anchor="middle" font-size="10" font-weight="800" fill="${INK}" font-family="Barlow Condensed">${t}</text><path d="M-14 -10 q-6 -6 -12 0 M14 -10 q6 -6 12 0" stroke="${INK}" stroke-width="1" fill="none"/></g>`));
      s += ctFigure(null, 72, 176, { d: 52, arms: "down", coat: "#7d6b55" }) + `<path d="M84 150 q8 20 0 26 q-10 4 -14 -6z" fill="none" stroke="${INK}" stroke-width="1.2" stroke-dasharray="2 2"/>`;
      s += ctBalloon(98, 76, 92, "Bu file nasıl\ndolacak?", 84, 114);
      cap = "Pazarda fiyatlar uçtu, tezgâhta siyaset tartışılıyor.";
      break;
    }
    case "halat": {
      const A = gov, B = A.id === "p" ? R : (A.id === R.id ? P : R);
      s += ground(176) + `<path d="M84 140 C140 136 180 136 236 140" stroke="#8a6a4a" stroke-width="3.2" fill="none"/><g transform="translate(160 132)"><rect x="-17" y="-12" width="34" height="20" rx="2" fill="#f4e7c6" stroke="${INK}" stroke-width="1.3"/><text x="0" y="2" text-anchor="middle" font-size="8.5" font-weight="800" fill="${INK}" font-family="Barlow Condensed">KANUN</text></g>`;
      s += ctFigure(A, 66, 176, { d: 50, mood: "kizgin", arms: "pull" }) + ctFigure(B, 254, 176, { d: 50, mood: "kizgin", arms: "pull", flip: true });
      s += `<path d="M28 176 l10 -6 M36 176 l10 -6 M276 176 l10 -6 M284 176 l10 -6" stroke="${INK}" stroke-width="1"/>`;
      s += ctBalloon(18, 14, 74, "Çek!", 64, 84) + ctBalloon(222, 14, 84, "Bırakmam!", 254, 84);
      cap = `${A.short} ile ${B.short} arasında Meclis'te çekişme sürüyor.`;
      break;
    }
    case "megafon": {
      s += ground(176) + `<rect x="34" y="150" width="62" height="26" fill="#c99a5a" stroke="${INK}" stroke-width="1.3"/><text x="65" y="167" text-anchor="middle" font-size="9" font-weight="800" fill="${INK}" font-family="Barlow Condensed">SABUN</text>`;
      s += ctFigure(R, 64, 150, { d: 48, mood: "kizgin", arms: "front" }) + `<path d="M84 92 l40 -16 v38 z" fill="${R.color}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>` + [0, 1, 2].map((k) => `<path d="M${132 + k * 9} ${82 - k * 3} q8 13 0 26" stroke="${INK}" stroke-width="1.3" fill="none"/>`).join("");
      s += ctFigure(P, 252, 176, { d: 50, mood: "saskin", arms: "ears" });
      s += ctBalloon(150, 14, 92, "BEN! BEN!\nYİNE BEN!", 112, 74);
      cap = `${R.short} meydanlarda sesini yükseltiyor.`;
      break;
    }
    default: {
      const big = R, tilt = clamp((ns[big.id] - ns.p) * 60, -9, 9);
      s += ground(176) + `<path d="M150 176 l10 -22 l10 22z" fill="#c99a5a" stroke="${INK}" stroke-width="1.3"/><g transform="rotate(${tilt.toFixed(1)} 160 154)"><rect x="40" y="150" width="240" height="7" rx="2" fill="#a77b4a" stroke="${INK}" stroke-width="1.3"/>${ctFigure(P, 64, 150, { d: 44, mood: "saskin", arms: "up" })}${ctFigure(big, 256, 150, { d: 52, mood: "mutlu", arms: "down" })}</g>`;
      s += ctBalloon(14, 8, 92, "İnecek miyiz\nartık?", 70, 60);
      cap = `Terazi: ${big.short} ${fmtPct(ns[big.id])}, ${P.short} ${fmtPct(ns.p)}.`;
    }
  }
  const h = `<figure class="ct"><svg viewBox="0 0 320 190" aria-label="Ayın karikatürü"><rect x="2" y="2" width="316" height="186" fill="#fffdf6" stroke="${INK}" stroke-width="2"/>${s}<text x="312" y="184" text-anchor="end" font-size="7.5" font-style="italic" fill="#6d6455" font-family="Georgia, serif">Sandık Mizah</text></svg><figcaption>${esc(cap)}</figcaption></figure>`;
  UI.cartoon = { k: key, h };
  return h;
}

/* ---------- Sosyal medya: kurgusal "Meydan" uygulaması, telefon ekranında ----------
   Ayın gündeminden etiketler, partine dair duygu ölçeri ve liderlerle vatandaşların gönderileri.
   Gönderiler her ay aynı tohumdan üretilir; sayfayı yenilemek akışı değiştirmez. */
const SM_CIT = [["Hasan Amca", "emekli_hasan", "#8d6e63"], ["Zeynep", "ogrenci.zeynep", "#7e57c2"], ["Murat Usta", "esnaf_murat", "#ef6c00"], ["Ayşe", "uc_cocuk_annesi", "#d81b60"],
  ["Kemal", "ciftci_kemal", "#558b2f"], ["Elif", "muh.elif", "#00838f"], ["Ali Reis", "taksici_ali", "#f9a825"], ["Derya", "hemsire.derya", "#3949ab"], ["Kerem", "genc_kalem", "#6d4c41"], ["Selin", "selin_ogretmen", "#c2185b"]];
const SM_POS = ["{P} mitingine gittim, meydan hıncahınç doluydu. Bu sefer bir şeyler değişecek gibi.", "{P} liderinin dünkü konuşmasını dinledim. İlk defa biri bizim dilimizden konuşuyor.",
  "Mahallede {P} standı kurulmuş, çay ikram ettiler, derdimizi dinlediler. Hoşuma gitti.", "Anketlerde {P} yükseliyor diyorlar. Bakalım sandığa nasıl yansıyacak."];
const SM_NEG = ["{P} seçimden seçime hatırlıyor bizi. Vaatler güzel de icraat nerede?", "{P} lideri yine televizyonda. Biz pazarda fiyatlarla boğuşurken onlar stüdyoda.",
  "{P} teşkilatına üç kez ulaşmaya çalıştım, dönen olmadı.", "Anketlerde düşüş var. {P} rotayı değiştirmezse zor."];
const SM_ECO_BAD = ["Pazara çıktım, bir file domates için cüzdanı boşalttım. Enflasyon %{I} diyorlar, mutfakta iki katı.", "Maaş günü sevinci bir hafta sürmüyor artık. Kira, fatura, okul… #Enflasyon"];
const SM_ECO_OK = ["Fiyatlar bu ay biraz durdu gibi. Umarım kalıcı olur.", "Esnaf olarak bu ay biraz nefes aldık, sipariş arttı. Devamını dileriz."];
const smK = (n) => (n >= 1e6 ? nfTR1.format(n / 1e6) + " Mn" : n >= 1e4 ? nfTR1.format(n / 1e3) + " B" : fmtInt(n));
const smTags = (t) => t.split(/(#[0-9A-Za-zÇĞİÖŞÜçğıöşü]+)/).map((x, i) => (i % 2 ? `<span class="sm-tag">${esc(x)}</span>` : esc(x))).join("");
const smHandle = (t) => t.toLocaleLowerCase("tr").replace(/[çğıöşü]/g, (c) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" }[c])).replace(/[^a-z0-9]/g, "");
const smSlug = (t) => t.replace(/['’]/g, "").split(/\s+/).map((w) => w.charAt(0).toLocaleUpperCase("tr") + w.slice(1)).join("").replace(/[^0-9A-Za-zÇĞİÖŞÜçğıöşü]/g, "");
const SM_IC = {
  rep: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>`,
  share: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4l-3 3 3 3M4 7h11a4 4 0 0 1 4 4v1M17 20l3-3-3-3M20 17H9a4 4 0 0 1-4-4v-1"/></svg>`,
  like: `<svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>`,
  ok: `<svg viewBox="0 0 24 24" width="14" height="14"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M7.5 12.5l3 3 6-6.5" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};
function socialFeed() {
  const P = PL(), rnd = mulberry(S.turn * 7919 + P.name.length * 131 + 17), pick = (a) => a[Math.floor(rnd() * a.length)];
  const ns = nationalShares(), ps = S.polls, dp = ps.length > 1 ? (ps[ps.length - 1].s.p - ps[ps.length - 2].s.p) * 100 : 0;
  const reach = 0.25 + ns.p * 9 + Math.max(0, Math.log10(Math.max(S.members, 1000)) - 3) * 0.6;
  const big = (b) => Math.max(3, Math.round(b * reach * (0.55 + rnd() * 0.9)));
  const rivals = S.parties.filter((x) => x.ai && !x.gone).sort((a, b) => (ns[b.id] || 0) - (ns[a.id] || 0));
  const R = rivals[0], c = typeof crisisNow === "function" ? crisisNow() : null, sd = typeof specialDay === "function" ? specialDay(S.date.y, S.date.m) : null;
  const L = P.leader.name.split(" ")[0], fill = (t) => t.replace(/\{P\}/g, P.short).replace(/\{L\}/g, L).replace(/\{I\}/g, nfTR0.format(S.eco.inf));
  const leaderAva = (X, mood) => renderAvatar(leaderLook(X), { crop: "head", w: 40, h: 40, bg: X.color, mood, img: true });
  // gerçek siyasetçilerin kişisel hesabı taklit edilmez: parti basın birimi konuşur
  const acct = (X, mood) => X.leader.real ? { name: `${X.short} Basın Birimi`, handle: `${smHandle(X.short)}_basin`, ava: `<i style="background:${X.color}">${renderLogo(X, 30)}</i>`, ok: false }
    : { name: X.leader.name, handle: smHandle(X.leader.name), ava: leaderAva(X, mood), ok: true };
  const cit = () => { const [n, h, col] = pick(SM_CIT); return { name: n, handle: h, ava: `<i style="background:${col}">${n.charAt(0)}</i>` }; };
  const hrs = () => `${1 + Math.floor(rnd() * 11)} sa`;
  const posts = [];
  // 1) liderin resmî hesabı
  let lt = P.slogan ? `“${P.slogan}” diyoruz, yola devam. #${smSlug(P.short)}` : `Bu ay da 81 ilde halkımızın yanındayız. #${smSlug(P.short)}`;
  if (c && c.prov) lt = `${PROVS[c.prov].name} için tüm teşkilatımız sahada. Yardım tırlarımız yola çıktı. Geçmiş olsun ${PROVS[c.prov].name}.`;
  else if (sd) lt = sd.id === "bayram" ? `${sd.name}nız mübarek olsun. Sofralarınız bereketli, gönülleriniz bir olsun.` : sd.id === "yilbasi" ? "Yeni yılın ülkemize huzur, bereket ve adalet getirmesini diliyorum. Mutlu yıllar!" : `${sd.name} kutlu olsun!`;
  else if (dp >= 0.25) lt = `Her geçen ay daha güçlüyüz. Bize inanan herkese teşekkürler! #${smSlug(P.short)}`;
  posts.push({ ...acct(P, dp >= 0 ? "mutlu" : "dusunceli"), col: P.color, txt: lt, t: hrs(), lk: big(2400), sh: big(520), rp: big(380), mine: true });
  // 2) kulis muhabiri: son anket ve küçük çubuklar
  const top = Object.keys(ns).filter((k) => party(k)).sort((a, b) => ns[b] - ns[a]).slice(0, 4);
  if (!top.includes("p")) top[3] = "p";
  posts.push({ name: "Kulis Muhabiri", handle: "kulisci", ava: `<i style="background:#263238">${icon("news", 18)}</i>`, ok: true, txt: `Bu ayın anket ortalaması 👇 ${dp >= 0.25 ? `${P.short} yükselişte.` : dp <= -0.25 ? `${P.short} kan kaybediyor.` : "Dengeler yerinde."} #Anket`, t: hrs(), lk: big(900), sh: big(300), rp: big(120),
    extra: `<div class="sm-poll">${top.map((k) => { const X = party(k); return `<div><span>${esc(X.short)}</span><i style="width:${Math.max(2, ns[k] * 100 * 1.6).toFixed(0)}%;background:${X.color}"></i><b>${fmtPct(ns[k])}</b></div>`; }).join("")}</div>` });
  // 3) vatandaş: partin hakkında
  const v1 = cit();
  posts.push({ ...v1, txt: fill(pick(dp >= -0.1 ? SM_POS : SM_NEG)), t: hrs(), lk: big(160), sh: big(30), rp: big(40) });
  // 4) rakip lider
  if (R) {
    const rr = (S.rr || []).find((x) => x.p === R.id);
    const rt = rr ? `Bugün ${locSuffix(PROVS[rr.id].name)}${locSuffix(PROVS[rr.id].name).endsWith("e") ? "ydik" : "ydık"}. Meydanlar bizimle! #${smSlug(R.short)}` : (ns[R.id] || 0) > ns.p ? `${P.short} ne yaptı ki? Sadece konuşuyorlar. Biz iş yapıyoruz.` : `Anketlere bakıp heveslenenler sandıkta görecek. #${smSlug(R.short)}`;
    posts.push({ ...acct(R, rr ? "mutlu" : "kizgin"), col: R.color, txt: rt, t: hrs(), lk: big(1900), sh: big(420), rp: big(500) });
  }
  // 5) vatandaş: ekonomi ya da kriz
  const v2 = cit();
  if (c && c.prov) posts.push({ ...v2, txt: `${locSuffix(PROVS[c.prov].name)} yardım toplama noktaları açıldı. Battaniye, su ve bebek maması öncelikli. Lütfen paylaşın! #GeçmişOlsun${smSlug(PROVS[c.prov].name)}`, t: hrs(), lk: big(5200), sh: big(4100), rp: big(300) });
  else posts.push({ ...v2, txt: fill(pick(S.eco.inf > 30 ? SM_ECO_BAD : SM_ECO_OK)), t: hrs(), lk: big(420), sh: big(90), rp: big(60) });
  // gündem etiketleri
  const tags = [];
  if (c) tags.push([c.prov ? `#GeçmişOlsun${smSlug(PROVS[c.prov].name)}` : "#Kriz", 1.8]);
  if (sd) tags.push([`#${smSlug(sd.short)}`, 1.5]);
  tags.push([`#${smSlug(P.short)}`, 0.6 + ns.p * 6]);
  if (R) tags.push([`#${smSlug(R.short)}`, 0.6 + (ns[R.id] || 0) * 5]);
  tags.push([S.eco.inf > 30 ? "#Enflasyon" : "#Ekonomi", 0.9]);
  const mt = Math.min(monthsTo(S.nextPres), monthsTo(S.nextLocal));
  if (mt <= 6) tags.push([`#Seçim${(monthsTo(S.nextPres) <= monthsTo(S.nextLocal) ? S.nextPres : S.nextLocal).y}`, 1.6 - mt * 0.15]);
  if (S.news.slice(0, 8).some((n) => n.kind === "meclis")) tags.push(["#Meclis", 0.8]);
  const trend = tags.sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t, w]) => [t, Math.round(w * 18000 * (0.7 + rnd() * 0.6))]);
  const pos = clamp(0.5 + dp * 0.22 + (P.brand - 0.5) * 0.25 - (c && !c.prov ? 0.06 : 0), 0.08, 0.92);
  return { posts, trend, pos };
}
function socialHTML() {
  const F = socialFeed(), P = PL();
  const clock = `${String(9 + (S.turn % 13)).padStart(2, "0")}:${String((S.turn * 17 + 41) % 60).padStart(2, "0")}`;
  const post = (x) => `<article class="sm-post${x.mine ? " mine" : ""}"><span class="sm-ava" ${x.col ? `style="--c:${x.col}"` : ""}>${x.ava}</span><div class="sm-body">
    <div class="sm-who"><b>${esc(x.name)}</b>${x.ok ? `<span class="sm-ok">${SM_IC.ok}</span>` : ""}<small>@${esc(x.handle)} · ${x.t}</small></div>
    <p>${smTags(x.txt)}</p>${x.extra || ""}
    <div class="sm-acts"><span>${SM_IC.rep}${smK(x.rp)}</span><span>${SM_IC.share}${smK(x.sh)}</span><button class="sm-like" data-a="smLike" data-n="${x.lk}">${SM_IC.like}<em>${smK(x.lk)}</em></button></div></div></article>`;
  return `<div class="card sm-card"><h3>${icon("phone")} Sosyal medya</h3>
  <div class="phone"><div class="ph-scr">
    <div class="ph-bar"><b>${clock}</b><span class="ph-isl"></span><span class="ph-st"><i></i><i></i><i></i><i></i><em></em></span></div>
    <div class="sm-app"><b class="sm-logo"><i></i>meydan</b><span class="on">Gündem</span><span>Takip</span><em class="sm-sim">Simülasyon</em></div>
    <div class="sm-trend"><small>Türkiye gündemi</small>${F.trend.map(([t, n], i) => `<div><em>${i + 1}</em><b>${esc(t)}</b><small>${smK(n)} gönderi</small></div>`).join("")}</div>
    <div class="sm-mood"><small>${esc(P.short)} hakkında konuşulanlar</small><div class="sm-bar"><i style="width:${(F.pos * 100).toFixed(0)}%"></i></div><div class="sm-lg"><span class="up">Olumlu %${Math.round(F.pos * 100)}</span><span class="down">Olumsuz %${100 - Math.round(F.pos * 100)}</span></div></div>
    ${F.posts.map(post).join("")}
    <div class="ph-home"></div>
  </div></div></div>`;
}

/* ---------- Seçim beyannamesi: üç kanatlı broşür ve haritada broşür yağmuru ---------- */
const PROMISE = {
  ekonomi: "Mutfaktaki yangını söndüreceğiz: temel gıdada vergi sıfır.", issizlik: "Her ile bir üretim üssü, gençlere ilk iş garantisi.",
  egitim: "Her çocuğa ücretsiz öğle yemeği ve tam gün okul.", saglik: "Hastane randevusunda bekleme üç günü geçmeyecek.",
  ulasim: "Büyükşehirlere metro, 81 ile hızlı tren.", konut: "Kira artışına tavan, gençlere düşük faizli ilk ev.",
  tarim: "Çiftçiye mazotta ve gübrede destek, ürüne alım garantisi.", cevre: "Temiz hava yasası, her ile bir millet bahçesi.",
  adalet: "Bağımsız yargı, hızlı dava: bir yılda karar.", genclik: "Gençlere ücretsiz internet ve burs garantisi.",
};
function manifestoHTML() {
  const P = PL(), e = nextElection(), c = typeof careerStats === "function" ? careerStats() : null;
  const title = e.k === "genel" ? `${e.d.y} Genel Seçim Beyannamesi` : `${e.d.y} Yerel Seçim Beyannamesi`;
  const ink = readableOn(P.color);
  const done = [
    [icon("office", 16), `${mayorCount()} belediye`], [icon("flag", 16), `${officeCount()} ilde teşkilat`],
    [icon("scale", 16), `${(S.laws || []).filter((x) => x.by === "p").length} yasa`], [icon("users", 16), `${fmtInt(S.members)} üye`],
  ];
  return `<div class="br" style="--pc:${P.color};--pc2:${P.c2 || "#fff"};--pk:${ink}">
    <section class="br-p br-cover"><div class="br-flag">${renderFlag(P.flag, [P.color, P.c2, P.c3], { round: 4 })}</div><small>${esc(title)}</small><h2>${esc(P.slogan || P.name)}</h2>
      <div class="br-ldr">${renderAvatar(leaderLook(P), { w: 150, h: 172, bg: shade(P.color, -0.25), pin: { c1: P.color, c2: P.c2, emblem: P.flag.emblem }, mood: "mutlu", img: true })}</div>
      <b class="br-name">${esc(P.leader.name)}</b><span class="br-party">${esc(P.name)}</span></section>
    <section class="br-p br-in"><h3>Sözümüz</h3>${P.issues.map((k) => `<div class="br-pr"><span style="--ic:${ISSUE_COL[k] || P.color}">${icon(ISSUE_IC[k] || "check", 18)}</span><div><b>${esc(ISSUES[k])}</b><p>${esc(PROMISE[k] || "Bu başlıkta somut bir eylem planı hazırladık.")}</p></div></div>`).join("")}</section>
    <section class="br-p br-back"><h3>Neler yaptık</h3><div class="br-done">${done.map(([ic, t]) => `<div>${ic}<span>${t}</span></div>`).join("")}</div>
      <div class="br-date"><small>Sandık günü</small><b>${fmtDate(e.d.y, e.d.m)}</b></div>
      <div class="br-stamp"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="40" cy="40" r="27" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M26 41 l10 10 l19 -22" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${esc(P.short)}</span></div>
      <p class="br-foot">Oyunu ${esc(ek(P.short, "a"))} ver, geleceğine sahip çık.</p></section></div>`;
}
function openManifesto() {
  const a = NATIONAL_ACTIONS.find((x) => x.id === "beyanname"), c = costNational(a);
  openModal(`<div class="modal-hero"><div class="mi">${icon("news", 32)}</div><div><small>Ulusal eylem · ${fmtMoney(c)} · ${a.ap} eylem</small><h2>Seçim beyannamesi</h2></div></div>
    <div class="modal-body"><div class="br-wrap">${manifestoHTML()}</div><p class="muted" style="margin:10px 0 0;font-size:max(14px,var(--fm))">Broşürler 81 ilde kapı kapı dağıtılır. Gündemi programınla örtüşen illerde etkisi daha büyük olur.</p></div>
    <div class="modal-foot"><button class="btn" data-close>Vazgeç</button><button class="btn primary" data-go ${canPay(c, a.ap) ? "" : "disabled"}>${icon("megaphone", 16)} 81 ile dağıt</button></div>`, (root) => {
    root.classList.add("wide");
    root.querySelector("[data-close]").addEventListener("click", closeModal);
    root.querySelector("[data-go]").addEventListener("click", () => {
      const r = actNational("beyanname");
      if (!r.ok) { toast(r.msg, "bad"); SFX.bad(); return; }
      closeModal(); renderAll(); saveGame();
      toast(r.msg, "ok"); SFX.good();
      leafletRain();
    });
  });
}
/* haritaya yağan broşürler; programla örtüşen iller nabız gibi atar */
function leafletRain() {
  const st = document.querySelector("#scr-game .stage"); if (!st) return;
  const P = PL();
  if (!fxReduced()) {
    st.querySelector(".lf-rain")?.remove();
    const d = document.createElement("div");
    d.className = "lf-rain"; d.setAttribute("aria-hidden", "true");
    const rnd = mulberry(S.turn * 31 + 7);
    let h = "";
    for (let i = 0; i < 46; i++) {
      const x = (rnd() * 100).toFixed(1), del = (rnd() * 1.6).toFixed(2), dur = (2.2 + rnd() * 1.4).toFixed(2), r0 = Math.round(rnd() * 360), sw = Math.round(20 + rnd() * 50) * (rnd() < 0.5 ? -1 : 1);
      h += `<i style="left:${x}%;--del:${del}s;--dur:${dur}s;--r0:${r0}deg;--sw:${sw}px"><b style="background:${i % 3 === 0 ? P.c2 || "#fff" : P.color}"></b></i>`;
    }
    d.innerHTML = h; st.appendChild(d);
    setTimeout(() => d.remove(), 4200);
  }
  const hits = PLATES.map((id) => [id, PROVS[id].issues.filter((k) => P.issues.includes(k)).length]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1] || PROVS[b[0]].pop - PROVS[a[0]].pop).slice(0, 14);
  hits.forEach(([id], i) => setTimeout(() => UI.map && UI.map.pulse(id, P.color), 900 + i * 120));
}

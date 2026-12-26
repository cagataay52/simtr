/* SANDIK — Meclis görselleri: kanun kartları, çizimler, etki rozetleri, canlı Meclis haritası ve rakip tutumları */

const ISSUE_COL = { ekonomi: "#e0a100", issizlik: "#e07a2f", egitim: "#4c8bf5", saglik: "#e5484d", ulasim: "#22a6b3", konut: "#b0763a", tarim: "#5f9e43", cevre: "#2e9e6b", adalet: "#8a6fd6", genclik: "#d6468f" };
const ISSUE_IC = { ekonomi: "coin", issizlik: "factory", egitim: "cap", saglik: "cross", ulasim: "train", konut: "home", tarim: "wheat", cevre: "tree", adalet: "scale", genclik: "chip" };
const ISSUE_SHORT = { ekonomi: "Ekonomi", issizlik: "İşsizlik", egitim: "Eğitim", saglik: "Sağlık", ulasim: "Ulaşım", konut: "Konut", tarim: "Tarım", cevre: "Çevre", adalet: "Adalet", genclik: "Gençlik" };
const ISSUE_WHO = { ekonomi: "dar gelirliler", issizlik: "iş arayanlar", egitim: "öğrenciler", saglik: "hastalar", ulasim: "yolda saatlerini kaybedenler", konut: "kiracılar", tarim: "çiftçiler", cevre: "gelecek nesiller", adalet: "adalet bekleyenler", genclik: "gençler" };

/* her yasanın kapsam maddesi için üç seçenek (dar, orta, geniş) */
const KAPSAM_TXT = {
  asgari_vergi: ["Yalnızca gelir vergisi", "Gelir ve damga vergisi", "Asgari ücretin iki katına kadar"],
  kira_tavan: ["Yalnızca büyükşehirler", "Tüm iller", "Tüm iller ve işyerleri"],
  sosyal_konut: ["250 bin konut", "Bir milyon konut", "İki milyon konut"],
  kurumlar_vergi: ["Yalnızca küçük işletmeler", "Tüm şirketler, 5 puan", "Tüm şirketler, 10 puan"],
  ozellestirme: ["Yalnızca zarar edenler", "Zarar edenler ve limanlar", "Enerji dahil tümü"],
  ciftci: ["Küçük çiftçi", "Tüm üreticiler", "Üreticiler ve hayvancılık"],
  iklim: ["Gönüllü hedefler", "2035 hedefleri", "2030 hedefleri ve karbon vergisi"],
  yargi: ["Tutuksuz yargılama", "Atamalar ve tutuksuz yargılama", "Kurul yapısı dahil"],
  yerel_yetki: ["Yalnızca ulaşım", "Ulaşım ve imar", "Ulaşım, imar ve eğitim"],
  guvenlik: ["Yalnızca cezalar", "Cezalar ve kolluk yetkisi", "Olağanüstü yetkiler dahil"],
  aile: ["Doğum yardımı", "Doğum yardımı ve izin", "İzin, yardım ve aylık destek"],
  okul_yemek: ["Yalnızca ilkokul", "İlk ve ortaokul", "Tüm okullar"],
  saglik_prim: ["En düşük gelirliler", "Asgari ücretin altı", "Tüm vatandaşlar"],
  girisim: ["Yalnızca vergi desteği", "Vergi ve sermaye desteği", "Fon, vergi ve kuluçka merkezleri"],
  intibak: ["En mağdur kesim", "2000 sonrası emekliler", "Tüm emekliler"],
  toplu_tasima: ["Yalnızca öğrenciler", "26 yaş altı", "26 yaş altı ve 65 yaş üstü"],
};

/* ---------- Kanun çizimleri (160×90) ---------- */
const _fig = (x, y, s, body, head = "#f0c6a0", hair = "#3b2a20") => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-13" width="10" height="13" rx="4" fill="${body}"/><circle cy="-17" r="4.2" fill="${head}"/><path d="M-4.2,-18 a4.2,4.2 0 0 1 8.4,0 q-4,-2 -8.4,0z" fill="${hair}"/></g>`;
const _coins = (x, y, n) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x}" cy="${y - i * 3.4}" rx="9" ry="3.2" fill="#f5c400" stroke="#a87c00" stroke-width=".8"/>`).join("");
const _win = (x, y, cols, rows, dx, dy, w = 6, h = 5, lit = 0.35, seed = 1) => { let o = "", r = mulberry(seed); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) o += `<rect x="${x + i * dx}" y="${y + j * dy}" width="${w}" height="${h}" rx=".8" fill="${r() < lit ? "#ffd76a" : "#56697a"}"/>`; return o; };
const _ground = (c = "rgba(0,0,0,.2)") => `<rect y="72" width="160" height="18" fill="${c}"/>`;
const LAW_ART = {
  asgari_vergi: (c) => `${_ground()}<g transform="translate(30 12) rotate(-6)"><rect width="58" height="66" rx="3" fill="#fbf7ef"/><rect x="6" y="7" width="28" height="5" rx="1.5" fill="#1d2b36"/>${[17, 23, 29, 35].map((y, i) => `<rect x="6" y="${y}" width="${[44, 36, 44, 30][i]}" height="2.6" fill="#cfc7b8"/>`).join("")}<rect x="6" y="50" width="22" height="7" rx="1.5" fill="${c}"/><text x="51" y="57" font-size="10" text-anchor="end" font-weight="800" fill="#1d2b36" font-family="Barlow Condensed">₺</text></g>
    <g transform="translate(62 42) rotate(-14)"><rect x="-23" y="-9" width="46" height="18" rx="3" fill="rgba(255,255,255,.75)" stroke="#d93c44" stroke-width="2.4"/><text x="0" y="5" text-anchor="middle" font-size="11" font-weight="800" fill="#d93c44" font-family="Barlow Condensed" letter-spacing="1">VERGİ</text><line x1="-26" y1="9" x2="26" y2="-9" stroke="#d93c44" stroke-width="2.8" stroke-linecap="round"/></g>
    ${_coins(118, 70, 5)}${_coins(138, 70, 3)}<path d="M128 16 v16 m-5.5 -5.5 l5.5 5.5 l5.5 -5.5" stroke="#9ff0c3" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  kira_tavan: (c) => `${_ground()}<rect x="55" y="23" width="50" height="4" rx="1" fill="#c9bfae"/><rect x="58" y="27" width="44" height="45" fill="#ece4d6"/>${_win(63, 31, 3, 4, 12.5, 9.5, 7, 5.5, 0.4, 3)}<rect x="76" y="62" width="8" height="10" rx="1" fill="#7a5233"/>
    <line x1="22" y1="15" x2="138" y2="15" stroke="#ff6b6b" stroke-width="2.6" stroke-dasharray="6 3"/><path d="M34 18 v10 m-4 -4 l4 4 l4 -4 M126 18 v10 m-4 -4 l4 4 l4 -4" stroke="#ff6b6b" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M105 40 L118 48" stroke="#fff" stroke-width="1.2"/><g transform="translate(126 52) rotate(8)"><rect x="-15" y="-8" width="30" height="16" rx="3" fill="#fff"/><text x="0" y="4.5" text-anchor="middle" font-size="10" font-weight="800" fill="${shade(c, -0.3)}" font-family="Barlow Condensed">KİRA</text></g>`,
  sosyal_konut: (c) => `${_ground()}${[[14, "#e8dfcf"], [40, "#f2d9b8"], [66, "#e3e9ee"], [92, "#efd3c4"]].map(([x, col], i) => `<path d="M${x} 72 v-17 l11 -10 l11 10 v17z" fill="${col}"/><path d="M${x - 2} 56 l13 -12 l13 12" stroke="${shade(c, -0.35)}" stroke-width="3" fill="none" stroke-linejoin="round"/><rect x="${x + 8}" y="62" width="6" height="10" fill="#7a5233"/><rect x="${x + 3}" y="56" width="4.5" height="4.5" fill="${i % 2 ? "#ffd76a" : "#56697a"}"/><rect x="${x + 14.5}" y="56" width="4.5" height="4.5" fill="#56697a"/>`).join("")}
    <g stroke="#f5c400" stroke-width="2.4" fill="none"><path d="M134 72 V12 M112 14 H152 M134 12 l-6 6 M134 12 l6 6"/><path d="M118 14 v18" stroke-width="1" stroke="#fff"/></g><rect x="114" y="32" width="8" height="6" fill="#d9d2c4"/><rect x="146" y="14" width="7" height="9" fill="#55636e"/>`,
  kurumlar_vergi: (c) => `${_ground()}<rect x="62" y="20" width="7" height="34" fill="#b9b1a3"/><circle cx="66" cy="14" r="5" fill="rgba(255,255,255,.55)"/><circle cx="73" cy="8" r="4" fill="rgba(255,255,255,.4)"/><path d="M16 72 V46 l16 10 V46 l16 10 V46 l16 10 V72z" fill="#e2dbcd"/>${_win(22, 62, 3, 1, 16, 0, 8, 5, 0.6, 7)}
    ${_fig(92, 72, 1, "#2f6fb0")}${_fig(104, 72, 0.9, "#e07a2f", "#c99572")}<text x="132" y="50" text-anchor="middle" font-size="36" font-weight="800" fill="#fff" font-family="Barlow Condensed">%</text><path d="M148 22 v18 m-6 -6 l6 6 l6 -6" stroke="#9ff0c3" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  ozellestirme: (c) => `${_ground()}<path d="M24 34 L66 18 L108 34z" fill="#ece4d6"/><rect x="26" y="34" width="80" height="4" fill="#d9cfbe"/>${[32, 46, 60, 74, 88].map((x) => `<rect x="${x}" y="38" width="7" height="28" fill="#f4eee3"/>`).join("")}<rect x="22" y="66" width="88" height="6" fill="#d9cfbe"/>
    <path d="M132 72 V30 M120 30 H144" stroke="#8a6a4a" stroke-width="2.6"/><path d="M124 30 v6 M140 30 v6" stroke="#ddd" stroke-width="1"/><g transform="rotate(-4 132 46)"><rect x="116" y="36" width="32" height="18" rx="2" fill="#fff"/><text x="132" y="49" text-anchor="middle" font-size="10" font-weight="800" fill="#d93c44" font-family="Barlow Condensed">SATILIK</text></g>`,
  ciftci: (c) => `<circle cx="132" cy="20" r="10" fill="#ffd76a"/><circle cx="132" cy="20" r="15" fill="#ffd76a" opacity=".25"/><path d="M0 52 L160 46 V90 H0z" fill="#7fb35a"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${-10 + i * 40} 90 L${30 + i * 30} 50 L${44 + i * 30} 50 L${14 + i * 40} 90z" fill="${i % 2 ? "#6a9e48" : "#8cc265"}"/>`).join("")}
    <g transform="translate(46 58)"><rect x="0" y="0" width="34" height="12" rx="3" fill="#d64541"/><rect x="18" y="-12" width="14" height="13" rx="2" fill="#d64541"/><rect x="21" y="-9" width="8" height="7" fill="#bfe3f5"/><rect x="2" y="-6" width="3" height="7" fill="#444"/><circle cx="26" cy="14" r="9" fill="#2b2b2b"/><circle cx="26" cy="14" r="4" fill="#d9a400"/><circle cx="5" cy="16" r="5.5" fill="#2b2b2b"/><circle cx="5" cy="16" r="2.4" fill="#d9a400"/></g>`,
  iklim: (c) => `<circle cx="28" cy="22" r="9" fill="#ffd76a"/><ellipse cx="40" cy="86" rx="70" ry="22" fill="#5aa36f"/><ellipse cx="128" cy="88" rx="60" ry="20" fill="#4c9462"/>${[[60, 66, 1], [100, 70, 0.8], [136, 72, 0.65]].map(([x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-1.6 0 L-1 -46 H1 L1.6 0z" fill="#f4f1ea"/><g transform="translate(0 -46)"><g class="la-spin" style="animation-delay:${-i * 0.7}s"><circle r="26.5" fill="none"/>${[0, 120, 240].map((a) => `<path d="M0 0 L-2.4 -2 L0 -26 L2.4 -2z" fill="#fff" transform="rotate(${a})"/>`).join("")}<circle r="2.6" fill="#d8d2c6"/></g></g></g>`).join("")}`,
  yargi: (c) => `${_ground()}<g opacity=".35"><path d="M20 30 L80 14 L140 30z" fill="#fff"/>${[28, 48, 68, 88, 108, 128].map((x) => `<rect x="${x - 3}" y="32" width="6" height="40" fill="#fff"/>`).join("")}</g>
    <g stroke="#f5c400" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M80 18 V68 M66 70 H94 M48 28 H112"/><path d="M52 28 L42 50 M52 28 L62 50 M108 28 L98 46 M108 28 L118 46"/></g><path d="M40 50 a12 6 0 0 0 24 0z" fill="#f5c400"/><path d="M96 46 a12 6 0 0 0 24 0z" fill="#f5c400"/><circle cx="80" cy="16" r="4" fill="#f5c400"/>`,
  yerel_yetki: (c) => `${_ground()}<rect x="14" y="40" width="40" height="32" fill="#ece4d6"/><path d="M22 40 a12 12 0 0 1 24 0z" fill="#d9cfbe"/><rect x="33" y="22" width="2" height="8" fill="#fff"/><path d="M35 22 h8 v5 h-8z" fill="#e30a17"/>${_win(19, 46, 4, 2, 9, 10, 5, 6, 0.3, 4)}
    ${[[100, 52, 18], [124, 46, 22], [146, 56, 12]].map(([x, y, w], i) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${72 - y}" fill="${["#e3e9ee", "#f2d9b8", "#e8dfcf"][i]}"/>${_win(x - w / 2 + 3, y + 4, Math.floor(w / 7), 2, 6.5, 7, 4, 4, 0.4, 9 + i)}`).join("")}
    <g stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M58 34 Q78 18 96 36"/><path d="M90 34 l6 2 l0 -6"/><path d="M58 50 Q80 40 112 42"/><path d="M106 38 l6 4 l-5 4"/></g>`,
  guvenlik: (c) => `${_ground()}<path d="M80 12 L106 20 V40 C106 56 94 66 80 72 C66 66 54 56 54 40 V20z" fill="#e9eef2"/><path d="M80 18 L100 24 V40 C100 52 91 60 80 65 C69 60 60 52 60 40 V24z" fill="${shade(c, -0.25)}"/><path d="M80 30 l3.5 7.5 l8 .8 l-6 5.4 l1.8 8 l-7.3 -4.2 l-7.3 4.2 l1.8 -8 l-6 -5.4 l8 -.8z" fill="#ffd76a"/>
    <circle cx="28" cy="30" r="9" fill="#ff4d4d" opacity=".9"/><circle cx="28" cy="30" r="16" fill="#ff4d4d" opacity=".2"/><circle cx="132" cy="30" r="9" fill="#4d8bff" opacity=".9"/><circle cx="132" cy="30" r="16" fill="#4d8bff" opacity=".2"/>`,
  aile: (c) => `${_ground()}${_fig(52, 72, 1.5, "#2f6fb0")}${_fig(108, 72, 1.45, "#c2457a", "#e9b892", "#6b3b1f")}${_fig(72, 72, 0.95, "#f2a900")}${_fig(90, 72, 0.85, "#3ba776", "#f3d2b3", "#a0522d")}
    <path d="M58 50 Q65 54 68 58 M78 58 Q81 55 86 58 M94 58 Q99 53 102 50" stroke="#f0c6a0" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M80 26 c-5 -8 -16 -2 -9 7 l9 8 l9 -8 c7 -9 -4 -15 -9 -7z" fill="#ff6b81"/>`,
  okul_yemek: (c) => `${_ground()}<rect x="10" y="30" width="62" height="42" fill="#ece4d6"/><path d="M6 32 L41 16 L76 32z" fill="#d64541"/><rect x="40" y="6" width="1.6" height="12" fill="#fff"/><path d="M41.6 6 h9 v6 h-9z" fill="#e30a17"/>${_win(16, 38, 4, 2, 13, 12, 8, 7, 0.5, 12)}<rect x="36" y="60" width="10" height="12" fill="#7a5233"/>
    <rect x="84" y="54" width="68" height="18" rx="4" fill="#cfd6dc"/><rect x="88" y="57" width="26" height="12" rx="3" fill="#e9eef2"/><path d="M118 62 a14 9 0 0 0 28 0z" fill="#fff"/><ellipse cx="132" cy="62" rx="14" ry="3" fill="#f2a900"/><circle cx="100" cy="63" r="4.5" fill="#e5484d"/>
    <g stroke="#fff" stroke-width="1.8" fill="none" opacity=".8" stroke-linecap="round"><path d="M126 52 q-3 -5 0 -10 q3 -5 0 -10"/><path d="M134 52 q-3 -5 0 -10 q3 -5 0 -10"/></g>`,
  saglik_prim: (c) => `${_ground()}<rect x="34" y="24" width="64" height="48" fill="#f1f4f6"/><rect x="50" y="14" width="32" height="12" fill="#e3e9ee"/>${_win(39, 32, 5, 3, 12, 11, 7, 6, 0.3, 21)}<rect x="58" y="60" width="16" height="12" fill="#9fc6df"/>
    <rect x="108" y="18" width="34" height="34" rx="7" fill="#fff"/><path d="M120 24 h10 v10 h10 v10 h-10 v10 h-10 v-10 h-10 v-10 h10z" transform="translate(0 -3) scale(1)" fill="#e5484d"/>
    <path d="M0 80 H40 l6 -10 l6 18 l7 -26 l6 18 h95" stroke="#9ff0c3" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`,
  girisim: (c) => `<g stroke="rgba(255,255,255,.55)" stroke-width="1.6" stroke-dasharray="2 4" fill="none"><path d="M40 70 Q70 60 96 34 Q110 20 124 14"/></g><g transform="translate(126 14) rotate(40)"><path d="M0 -14 C6 -8 6 4 4 10 H-4 C-6 4 -6 -8 0 -14z" fill="#f4f1ea"/><circle cy="-3" r="2.6" fill="#4c8bf5"/><path d="M-4 6 L-9 12 L-4 10z M4 6 L9 12 L4 10z" fill="#e5484d"/><path d="M-3 11 Q0 22 3 11z" fill="#ffb02e"/></g>
    <rect x="22" y="44" width="58" height="34" rx="3" fill="#2b3742"/><rect x="26" y="48" width="50" height="26" fill="#123048"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${31 + i * 9}" y="${70 - [6, 10, 9, 15, 20][i]}" width="6" height="${[6, 10, 9, 15, 20][i]}" fill="${i === 4 ? "#3ddc97" : "#7cc4ff"}"/>`).join("")}<path d="M14 78 H88 l-6 6 H20z" fill="#8a96a1"/>`,
  intibak: (c) => `${_ground()}<rect x="36" y="58" width="72" height="5" rx="2" fill="#8a6a4a"/><rect x="40" y="63" width="3" height="9" fill="#6d5238"/><rect x="101" y="63" width="3" height="9" fill="#6d5238"/><rect x="36" y="46" width="72" height="4" rx="2" fill="#8a6a4a"/>
    ${_fig(58, 60, 1.3, "#5b6f86", "#efc6a2", "#dcdcdc")}${_fig(86, 60, 1.3, "#a14f6b", "#e9b892", "#e8e8e8")}<path d="M114 72 V48 q0 -4 4 -4" stroke="#6d5238" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <g transform="translate(130 22)"><circle r="11" fill="#f5c400" stroke="#a87c00"/><text y="4.5" text-anchor="middle" font-size="13" font-weight="800" fill="#7a5a00" font-family="Barlow Condensed">₺</text></g><g transform="translate(24 22)"><circle r="11" fill="#f5c400" stroke="#a87c00"/><text y="4.5" text-anchor="middle" font-size="13" font-weight="800" fill="#7a5a00" font-family="Barlow Condensed">₺</text></g><path d="M40 22 H114 M70 18 h20 M70 26 h20" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
  toplu_tasima: (c) => `<rect y="74" width="160" height="16" fill="rgba(0,0,0,.25)"/><path d="M0 76 H160" stroke="#9aa6ae" stroke-width="1.6"/><path d="M40 18 L52 26 M64 18 L52 26" stroke="#cfd6dc" stroke-width="1.4" fill="none"/><path d="M0 18 H160" stroke="#cfd6dc" stroke-width="1"/>
    <rect x="14" y="26" width="104" height="44" rx="9" fill="#f4f1ea"/><rect x="14" y="56" width="104" height="8" fill="${c}"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${22 + i * 18}" y="33" width="13" height="15" rx="2.5" fill="#7cc4ff"/>`).join("")}<circle cx="34" cy="72" r="4" fill="#333"/><circle cx="98" cy="72" r="4" fill="#333"/>
    ${_fig(134, 74, 1.1, "#d6468f", "#f0c6a0", "#2b1b12")}${_fig(148, 74, 1, "#4c8bf5", "#c99572")}<g transform="translate(140 30)"><rect x="-15" y="-8" width="30" height="16" rx="8" fill="#3ddc97"/><text y="4" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0b2a1c" font-family="Barlow Condensed">ÜCRETSİZ</text></g>`,
};
function lawArtSVG(law, cls = "") {
  const c = ISSUE_COL[law.issue] || "#6d8494", gid = "lag-" + law.id;
  return `<svg class="law-art ${cls}" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${shade(c, -0.08)}"/><stop offset="1" stop-color="${shade(c, -0.55)}"/></linearGradient></defs><rect width="160" height="90" fill="url(#${gid})"/><circle cx="80" cy="40" r="56" fill="#fff" opacity=".06"/>${(LAW_ART[law.id] || (() => ""))(c)}</svg>`;
}

/* ---------- Etki rozetleri ---------- */
const _lvl = (v, a, b) => (Math.abs(v) >= b ? 3 : Math.abs(v) >= a ? 2 : 1);
function lawImpacts(law, draft) {
  const d = draftOf(draft), m = KAPSAM[d.k].eff, fe = FINANS[d.f].eco, e = (k) => (law.eco[k] || 0) * m + (fe[k] || 0), out = [];
  const dg = e("dg"), di = e("di"), du = e("du");
  if (Math.abs(dg) > 0.001) out.push({ ic: "chart", t: "Büyüme", up: dg > 0, good: dg > 0, n: _lvl(dg, 0.015, 0.03) });
  if (Math.abs(di) > 0.001) out.push({ ic: "coin", t: "Enflasyon", up: di > 0, good: di < 0, n: _lvl(di, 0.015, 0.03) });
  if (Math.abs(du) > 0.001) out.push({ ic: "users", t: "İşsizlik", up: du > 0, good: du < 0, n: _lvl(du, 0.009, 0.014) });
  if (law.appr > 0) out.push({ ic: "star", t: "Halk desteği", up: true, good: true, n: _lvl(law.appr * m, 0.02, 0.03) });
  if (law.appr < 0) out.push({ ic: "star", t: "Halk desteği", up: false, good: false, n: 1 });
  if (law.stateBud) out.push({ ic: "crown", t: `Bütçeye ${fmtMoney(TLD(law.stateBud))}`, up: true, good: true, n: 0 });
  return out;
}
function impactBadges(law, draft, compact) {
  const arr = (x) => (x.n ? `<i class="ar">${(x.up ? "▲" : "▼").repeat(x.n)}</i>` : "");
  return `<span class="fxb iss" style="--bc:${ISSUE_COL[law.issue]}">${icon(ISSUE_IC[law.issue], 13)}${compact ? ISSUE_SHORT[law.issue] : esc(ISSUES[law.issue])}</span>` +
    lawImpacts(law, draft).map((x) => `<span class="fxb ${x.good ? "good" : "bad"}" title="${x.t} ${x.up ? "artar" : "azalır"}">${icon(x.ic, 13)}${compact && x.n ? "" : x.t}${arr(x)}</span>`).join("");
}

/* ---------- İdeoloji çubukları: yasa, sen ve (seçiliyse) rakip ---------- */
const AXES3 = [["Ekonomi", "Devletçi", "Piyasacı"], ["Toplum", "Özgürlükçü", "Muhafazakâr"], ["Yönetim", "Yerelci", "Merkeziyetçi"]];
function ideoBarsHTML(law, draft, other) {
  const L = lawIdeo(law, draft), P = PL(), pos = (v) => (((clamp(v, -1, 1) + 1) / 2) * 100).toFixed(1);
  return `<div class="ideo3">${AXES3.map(([n, a, b], i) => `<div class="ix"><small>${a}</small><span class="tr"><i class="me" style="left:${pos(P.ideo[i])}%;background:${P.color}" title="${esc(P.short)}"></i>${other ? `<i class="ot" style="left:${pos(party(other).ideo[i])}%;background:${party(other).color}" title="${esc(party(other).short)}"></i>` : ""}<i class="lw" style="left:${pos(L[i])}%" title="Yasa"></i></span><small>${b}</small></div>`).join("")}</div>`;
}

/* ---------- Kanun kartı ---------- */
function lawCardHTML(law, cp) {
  const av = lawAvailable(law), ok = cp.ok && av.ok;
  const pr = ok ? tallyLaw(law, "p", { k: 1, f: "butce" }) : null;
  const tag = !av.ok ? `<span class="lc-tag">${esc(av.why)}</span>` : "";
  return `<button class="lcard ${ok ? "" : "off"}" data-a="law" data-l="${law.id}" style="--ic:${ISSUE_COL[law.issue]}">
    <span class="lc-art">${lawArtSVG(law)}${tag}</span>
    <span class="lc-body"><b>${esc(law.name)}</b><span class="lc-fx">${impactBadges(law, null, true)}</span>
    ${pr ? `<span class="lc-pr ${pr.pass ? "ok" : "no"}">${pr.pass ? "Geçer" : "Zor"} <i>·</i> ${pr.evet} evet</span>` : ""}</span></button>`;
}

/* ---------- Canlı Meclis: oy rengine boyanmış 600 sandalye ---------- */
let _hemiPts = null;
function hemiPoints() {
  if (_hemiPts) return _hemiPts;
  const rows = 13, total = 600, pts = [];
  const radii = Array.from({ length: rows }, (_, i) => 0.38 + (0.62 * i) / (rows - 1)), sum = radii.reduce((a, b) => a + b, 0);
  const counts = radii.map((r) => Math.round((r / sum) * total)); counts[rows - 1] += total - counts.reduce((a, b) => a + b, 0);
  radii.forEach((r, i) => { for (let j = 0; j < counts[i]; j++) pts.push({ t: Math.PI - (j / (counts[i] - 1)) * Math.PI, r }); });
  pts.sort((a, b) => b.t - a.t || a.r - b.r);
  return (_hemiPts = pts);
}
/* partilerin sandalye blokları (ideolojik sıra, soldan sağa) */
function hemiBlocks() {
  const order = S.parties.slice().sort((a, b) => (a.ideo[0] + a.ideo[1]) - (b.ideo[0] + b.ideo[1]));
  const pts = hemiPoints(), out = []; let i = 0;
  for (const P of order) { const n = seatsOf(P.id); if (!n) continue; out.push({ pid: P.id, a: i, b: i + n - 1, t0: pts[i].t, t1: pts[Math.min(i + n - 1, 599)].t }); i += n; }
  return out;
}
const _arc = (r, a0, a1) => { const x0 = Math.cos(a0) * r, y0 = -Math.sin(a0) * r, x1 = Math.cos(a1) * r, y1 = -Math.sin(a1) * r; return { x0, y0, x1, y1 }; };
function wedgePath(t0, t1, r0, r1) {
  const pad = 0.012, a0 = t0 + pad, a1 = t1 - pad, o = _arc(r1, a0, a1), n = _arc(r0, a0, a1), big = a0 - a1 > Math.PI ? 1 : 0;
  return `M${o.x0.toFixed(1)},${o.y0.toFixed(1)} A${r1},${r1} 0 ${big} 1 ${o.x1.toFixed(1)},${o.y1.toFixed(1)} L${n.x1.toFixed(1)},${n.y1.toFixed(1)} A${r0},${r0} 0 ${big} 0 ${n.x0.toFixed(1)},${n.y0.toFixed(1)}Z`;
}
/* t: tallyLaw sonucu (ya da null: henüz oy yok); sel: seçili parti */
function hemiVoteSVG(t, opts = {}) {
  const pts = hemiPoints(), blocks = hemiBlocks(), seatPid = [];
  for (const B of blocks) for (let i = B.a; i <= B.b; i++) seatPid[i] = B.pid;
  const dots = pts.map((p, i) => {
    const pid = seatPid[i], v = t && pid ? t.by[pid] && t.by[pid].v : null;
    const B = pid ? blocks.find((x) => x.pid === pid) : null, dl = B ? Math.round(((i - B.a) / Math.max(1, B.b - B.a)) * 260) : 0;
    return `<circle data-s="${i}" data-p="${pid || ""}" cx="${(Math.cos(p.t) * p.r * 100).toFixed(1)}" cy="${(-Math.sin(p.t) * p.r * 100).toFixed(1)}" r="2.15" fill="${v ? VOTE_COL[v] : pid ? "rgba(255,255,255,.22)" : "rgba(255,255,255,.07)"}" style="transition-delay:${dl}ms"/>`;
  }).join("");
  const band = blocks.map((B) => `<path class="hb-band" d="${wedgePath(B.t0 + 0.004, B.t1 - 0.004, 104, 109)}" fill="${party(B.pid).color}"/>`).join("");
  const hit = opts.pick ? blocks.map((B) => `<path class="hb-hit ${opts.sel === B.pid ? "on" : ""}" data-hp="${B.pid}" d="${wedgePath(B.t0 + 0.004, B.t1 - 0.004, 32, 112)}" role="button" aria-label="${esc(party(B.pid).short)}"><title>${esc(party(B.pid).short)} · ${seatsOf(B.pid)}</title></path>`).join("") : "";
  return `<svg class="hemi hv ${opts.cls || ""}" viewBox="-114 -114 228 122" role="img" aria-label="Meclis oy dağılımı">${band}<g class="hv-dots">${dots}</g>${hit}<text class="hv-n" x="0" y="-8" text-anchor="middle">${t ? t.evet : ""}</text><text class="hv-l" x="0" y="4" text-anchor="middle">${t ? (opts.label || (t.pass ? "evet · geçer" : "evet · yetmez")) : ""}</text></svg>`;
}
/* sandalyeleri yeniden çizmeden yeni oy renklerine geçir (dalga) */
function hemiPaint(svg, t, sel) {
  if (!svg) return;
  svg.querySelectorAll(".hv-dots circle").forEach((c) => {
    const pid = c.dataset.p; if (!pid) return;
    const v = t && t.by[pid] ? t.by[pid].v : null;
    c.setAttribute("fill", v ? VOTE_COL[v] : "rgba(255,255,255,.22)");
    c.classList.toggle("dim", !!sel && pid !== sel);
  });
  svg.querySelectorAll(".hb-hit").forEach((h) => h.classList.toggle("on", h.dataset.hp === sel));
  const n = svg.querySelector(".hv-n"), l = svg.querySelector(".hv-l");
  if (n && t) n.textContent = t.evet;
  if (l && t) l.textContent = t.pass ? "evet · geçer" : "evet · yetmez";
}

/* ---------- Rakip tutumu: neden evet, neden hayır ---------- */
const _h = (s) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const _pick = (arr, key) => arr[_h(key) % arr.length];
const STANCE_Q = {
  "0+": ["Bu teklif sermayeye kıyak; emekçiye bir şey yok.", "Kamunun malını üç kuruşa satmaya göz yummayız.", "Zenginin vergisini düşürüp yükü halka bindiriyorsunuz."],
  "0-": ["Bütçeyi batırır, enflasyonu körükler.", "Bedava diye bir şey yok; faturayı kim ödeyecek?", "Piyasayı boğan bir düzenleme bu."],
  "1+": ["Özgürlükleri kısıtlıyor; imza atmayız.", "Toplumu tek tipleştirmeye çalışıyorsunuz.", "Hukuk devletiyle bağdaşmaz."],
  "1-": ["Toplumun değerleriyle örtüşmüyor.", "Aile yapımızı zayıflatır.", "Bu kadar serbestlik düzeni bozar."],
  "2+": ["Bütün yetkiyi Ankara'da topluyor.", "Yerel iradeyi hiçe sayıyor.", "Merkeziyetçiliği büyütmekten başka işe yaramaz."],
  "2-": ["Devletin bütünlüğünü zayıflatır.", "Belediyelere bu kadar yetki kaosa yol açar.", "Ankara'nın elini kolunu bağlıyor."],
};
const PERS_PRE = { agresif: ["Bu teklif bir skandal! ", "Kabul edilemez! ", ""], populist: ["Vatandaş bunu istemiyor. ", "Sokağa sorun, ", ""], temkinli: ["Acele edilmemeli. ", "Daha çalışılması gerek; ", ""] };
function stanceOf(pid, law, draft, v) {
  const P = party(pid), L = lawIdeo(law, draft), key = pid + law.id;
  if (v === "evet") return _pick(["Halkımızın yararına; destekliyoruz.", "İyi bir teklif, arkasındayız.", "Bu konuda aynı yerdeyiz.", "Evet deriz; yeter ki sözünüzü tutun."], key);
  let ax = 0, gap = 0;
  for (let i = 0; i < 3; i++) { const g = L[i] - P.ideo[i]; if (Math.abs(g) > Math.abs(gap)) { gap = g; ax = i; } }
  if (Math.abs(gap) < 0.3 && isGov(pid) && !isGov("p")) return _pick(["Muhalefetin teklifine evet demeyiz; hükümetin kendi çalışması var.", "Doğru konu, yanlış imza. Kendi tasarımızı getireceğiz."], key);
  const q = _pick(STANCE_Q[`${ax}${gap > 0 ? "+" : "-"}`], key), pre = _pick(PERS_PRE[P.leader.pers || "temkinli"], key + "p");
  if (v === "cekimser") return `Kararsızız. ${q.replace(/[.!]$/, "")}; bazı maddeler değişirse konuşuruz.`;
  return pre + (pre.endsWith(", ") ? q.charAt(0).toLowerCase() + q.slice(1) : q);
}
const moodOfVote = (v) => (v === "evet" ? "mutlu" : v === "hayir" ? "kizgin" : "dusunceli");

/* ---------- Pazarlık masası ---------- */
const dealCost = (pid) => TL(1 + seatsOf(pid) * 0.02);
const DEALS = [
  { id: "gorus", ic: "users", name: "Yüz yüze görüşme", sub: () => "Liderle baş başa ikna", add: () => 0 },
  { id: "yatirim", ic: "crane", name: "İllerine yatırım sözü", sub: (pid) => `${fmtMoney(dealCost(pid))} · kabul ederlerse ödenir`, add: () => 0.18 },
  { id: "komisyon", ic: "crown", name: "Komisyon başkanlığı", sub: () => "Kabul ederlerse markan biraz yıpranır", add: () => 0.22 },
  { id: "baski", ic: "megaphone", name: "Kamuoyu baskısı", sub: () => "Sevilen yasada etkili; ilişkiyi gerer", add: (law) => (law.appr || 0) * 5 + (PL().leader.stats.hit - 5) * 0.03 - 0.04 },
];
const dealChance = (pid, D, law) => clamp(persuadeChance(pid) + D.add(law), 0.05, 0.95);
const REFUSE_Q = { agresif: ["Bizi satın alamazsınız!", "Bu pazarlığı kameraların önünde anlatırım!"], populist: ["Halkın önünde böyle pazarlık olmaz.", "Seçmenimize bunu nasıl anlatırız?"], temkinli: ["Şimdilik bekleyelim.", "Grubumuz buna hazır değil."] };

/* imza: liderin adından üretilen el yazısı çizgisi */
function signaturePath(name) {
  const r = mulberry(_h(name)), pts = [];
  let x = 6;
  while (x < 150) { pts.push([x, 22 + (r() - 0.5) * 22]); x += 8 + r() * 12; }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) { const [px, py] = pts[i - 1], [cx, cy] = pts[i]; d += ` Q${((px + cx) / 2 + (r() - 0.5) * 10).toFixed(1)},${(py + (r() - 0.5) * 30).toFixed(1)} ${cx.toFixed(1)},${cy.toFixed(1)}`; }
  return d + ` M${pts[0][0] + 4},34 L${pts[pts.length - 1][0] - 10},30`;
}

/* ---------- Kanun teklifi ekranı: tasarı masası + canlı Meclis + pazarlık ---------- */
function openBillModal(lawId) { openBillStudio(lawId); }
function openBillStudio(lawId) {
  const law = lawById(lawId), P = PL();
  const st = { k: 1, f: "butce", bonus: {}, tried: {}, said: {}, sel: null, msg: "" };
  const tal = () => tallyLaw(law, "p", st, st.bonus);
  const others = () => allIds().filter((k) => k !== "p" && seatsOf(k) > 0).sort((a, b) => seatsOf(b) - seatsOf(a));
  const chipsHTML = (t) => others().map((k) => { const X = party(k), v = t.by[k].v; return `<button class="bp-chip ${st.sel === k ? "on" : ""}" data-hp="${k}" style="--pc:${X.color};--vc:${VOTE_COL[v]}"><i></i><b>${esc(X.short)}</b><small>${seatsOf(k)}</small><em>${VOTE_TXT[v]}</em></button>`; }).join("");
  const partyHTML = (t) => {
    const k = st.sel;
    if (!k) return `<div class="bp-hint">${icon("hand", 18)}<span>Bir partinin sıralarına ya da adına dokun: neden ${"evet ya da hayır"} dediğini gör, pazarlık et.</span></div>`;
    const X = party(k), v = t.by[k].v, tried = st.tried[k] || {}, done = !!st.bonus[k];
    const said = st.said[k] || stanceOf(k, law, st, v), mood = st.said[k] ? (done ? "mutlu" : "kizgin") : moodOfVote(v);
    const deals = v === "evet" && !done ? `<p class="bp-note">${icon("check", 15)} Bu parti zaten evet oyu veriyor.</p>` : done ? `<p class="bp-note ok">${icon("check", 15)} Anlaşma yapıldı.</p>` :
      `<div class="deals">${DEALS.map((D) => { const used = k in st.tried && D.id in tried, ch = dealChance(k, D, law), money = D.id === "yatirim" && S.money < dealCost(k), off = used || S.ap < 1 || money;
        return `<button class="deal ${off ? "off" : ""} ${used ? (tried[D.id] ? "won" : "lost") : ""}" data-deal="${D.id}" ${off ? "disabled" : ""}><span class="di">${icon(D.ic, 18)}</span><span class="dt"><b>${D.name}</b><small>${used ? (tried[D.id] ? "Kabul edildi" : "Reddedildi") : money ? "Hazine yetmiyor" : D.sub(k)}</small></span><span class="dp">%${Math.round(ch * 100)}</span></button>`; }).join("")}</div>
      <p class="bp-ap">${icon("bolt", 14)} Her deneme 1 eylem · kalan ${S.ap}</p>`;
    return `<div class="bp-card" style="--pc:${X.color}"><div class="bp-who"><span class="bp-ava">${renderAvatar(leaderLook(X), { crop: "head", w: 64, h: 64, bg: X.color, mood })}</span>
      <div><b>${esc(X.leader.name)}</b><small>${esc(X.short)} · ${seatsOf(k)} sandalye · ${roleOf(k)} ${persTag(X)}</small><span class="vchip" style="--vc:${VOTE_COL[v]}">${VOTE_TXT[v]}</span></div></div>
      <div class="bp-say">${esc(said)}</div>${ideoBarsHTML(law, st, k)}${deals}</div>`;
  };
  const docHTML = () => `<div class="doc-paper">
      <div class="doc-h">TÜRKİYE BÜYÜK MİLLET MECLİSİ BAŞKANLIĞINA</div>
      <p class="doc-intro">Aşağıdaki kanun teklifimiz gerekçesiyle birlikte ekte sunulmuştur. Gereğini arz ederiz.</p>
      <h4 class="doc-t">${esc(law.name.toLocaleUpperCase("tr"))} HAKKINDA KANUN TEKLİFİ</h4>
      <div class="madde"><b>MADDE 1 –</b> Kapsam<div class="dseg">${KAPSAM_TXT[law.id].map((x, i) => `<button class="${st.k === i ? "on" : ""}" data-k="${i}">${esc(x)}</button>`).join("")}</div></div>
      <div class="madde"><b>MADDE 2 –</b> Giderlerin karşılanması<div class="dseg">${Object.entries(FINANS).map(([id, F]) => `<button class="${st.f === id ? "on" : ""}" data-f="${id}">${F.name}</button>`).join("")}</div><small class="doc-fd">${FINANS[st.f].desc}</small></div>
      <div class="madde"><b>MADDE 3 –</b> Bu Kanun yayımı tarihinde yürürlüğe girer.</div>
      <div class="doc-gr"><b>GEREKÇE</b> ${esc(law.desc)}</div>
      <div class="doc-sign"><svg class="sig" viewBox="0 0 156 44" aria-hidden="true"><path d="${signaturePath(P.leader.name)}"/></svg><b>${esc(P.leader.name)}</b><small>${esc(P.short)} Genel Başkanı</small></div>
      <div class="doc-stamp" aria-hidden="true"><span>TBMM</span><b>TEKLİF ALINDI</b><span>${fmtDate(S.date.y, S.date.m)}</span></div>
    </div>`;
  const html = () => {
    const t = tal();
    return `<div class="bs-top" style="--ic:${ISSUE_COL[law.issue]}"><div class="bs-art">${lawArtSVG(law)}</div><div class="bs-head"><small>Kanun teklifi · ${esc(P.short)}</small><h2>${esc(law.name)}</h2><div class="bs-fx" id="bsFx">${impactBadges(law, st)}</div></div></div>
    <div class="modal-body bs-body"><div class="bs-seg seg" role="tablist"><button class="${st.view === "doc" ? "" : "on"}" data-bsv="hall">${icon("users", 15)} Meclis ve pazarlık</button><button class="${st.view === "doc" ? "on" : ""}" data-bsv="doc">${icon("pen", 15)} Teklif metni</button></div><div class="bs-grid" data-v="${st.view || "hall"}">
      <section class="bs-hall"><div class="bs-hemi" id="bsHemi">${hemiVoteSVG(t, { pick: true, sel: st.sel })}</div><div id="bsTally">${tallyBar(t)}</div>
        <div class="bp-chips" id="bsChips">${chipsHTML(t)}</div><div id="bsParty">${partyHTML(t)}</div><p class="bill-msg ${st.msg ? "" : "hidden"}" id="bsMsg">${st.msg}</p></section>
      <section class="bs-doc" id="bsDoc">${docHTML()}</section>
    </div></div>
    <div class="modal-foot"><button class="btn" data-close>Vazgeç</button><button class="btn primary bs-go ${S.ap >= 2 ? "" : "off"}" data-vote>${icon("pen", 18)}<span><b>İmzala ve kürsüye çık</b><small>2 eylem puanı</small></span></button></div>`;
  };
  let root;
  const refresh = (docToo) => {
    const t = tal();
    hemiPaint(root.querySelector("#bsHemi svg"), t, st.sel);
    root.querySelector("#bsTally").innerHTML = tallyBar(t);
    root.querySelector("#bsChips").innerHTML = chipsHTML(t);
    root.querySelector("#bsParty").innerHTML = partyHTML(t);
    root.querySelector("#bsFx").innerHTML = impactBadges(law, st);
    const m = root.querySelector("#bsMsg"); m.innerHTML = st.msg; m.classList.toggle("hidden", !st.msg);
    if (docToo) { root.querySelector("#bsDoc").innerHTML = docHTML(); }
  };
  const select = (k) => { st.sel = st.sel === k ? null : k; SFX.click(); refresh(); if (st.sel && sheetMode()) root.querySelector("#bsParty").scrollIntoView({ block: "nearest", behavior: "smooth" }); };
  const bind = (r) => {
    root = r; r.classList.add("wide", "bs-modal");
    r.addEventListener("click", (e) => {
      const bv = e.target.closest("[data-bsv]"); if (bv) { st.view = bv.dataset.bsv; SFX.click(); r.querySelectorAll("[data-bsv]").forEach((x) => x.classList.toggle("on", x === bv)); r.querySelector(".bs-grid").dataset.v = st.view; r.scrollTop = 0; return; }
      const hp = e.target.closest("[data-hp]"); if (hp) { select(hp.dataset.hp); return; }
      const kb = e.target.closest("[data-k]"); if (kb && r.contains(kb) && kb.closest(".dseg")) { st.k = +kb.dataset.k; SFX.click(); refresh(true); return; }
      const fb = e.target.closest("[data-f]"); if (fb && fb.closest(".dseg")) { st.f = fb.dataset.f; SFX.click(); refresh(true); return; }
      const db = e.target.closest("[data-deal]"); if (db && !db.disabled) { tryDeal(st.sel, db.dataset.deal); return; }
      if (e.target.closest("[data-close]")) { closeModal(); renderAll(); saveGame(); return; }
      if (e.target.closest("[data-vote]")) submit();
    });
  };
  const tryDeal = (k, id) => {
    const D = DEALS.find((x) => x.id === id), X = party(k);
    if (S.ap < 1) { toast("Eylem puanın kalmadı.", "bad"); SFX.bad(); return; }
    S.ap -= 1; (st.tried[k] = st.tried[k] || {});
    const ok = rngNext(S) < dealChance(k, D, law);
    st.tried[k][id] = ok;
    if (ok) {
      st.bonus[k] = 0.3;
      if (id === "yatirim") { S.money -= dealCost(k); relAdd(k, 0.04); }
      else if (id === "komisyon") { gainBrand(-0.008); relAdd(k, 0.03); }
      else if (id === "baski") relAdd(k, -0.02);
      else relAdd(k, 0.03);
      const nv = tal().by[k].v;
      st.said[k] = nv === "evet" ? _pick(["Anlaştık. Grubumuz evet oyu verecek.", "Tamam, bu şartlarla destekleriz.", "El sıkıştık; sözünüzü unutmayın."], k + id) : "Olumlu bakıyoruz ama grubun tamamını ikna etmek zor.";
      st.msg = `${esc(X.short)} ile anlaşma sağlandı.`; SFX.good(); buzz(14);
    } else {
      relAdd(k, id === "baski" ? -0.08 : -0.04);
      st.said[k] = _pick(REFUSE_Q[X.leader.pers || "temkinli"], k + id + S.turn);
      st.msg = `${esc(X.short)} teklifini geri çevirdi.`; SFX.bad(); buzz([30, 50, 30]);
    }
    renderHUD(); refresh();
  };
  const submit = () => {
    if (S.ap < 2) { toast("Teklif için 2 eylem puanı gerekir.", "bad"); SFX.bad(); return; }
    S.ap -= 2; renderHUD();
    const draft = { k: st.k, f: st.f };
    root.querySelectorAll("button").forEach((b) => (b.disabled = true));
    const doc = root.querySelector(".doc-paper"); root.querySelector(".doc-sign").scrollIntoView({ block: "center", behavior: "smooth" });
    doc.classList.add("signing"); SFX.tone(520, 0.25, "triangle", 0.02);
    const anim = sceneAnimOn();
    setTimeout(() => { doc.classList.add("stamped"); SFX.tone(110, 0.12, "square", 0.08); buzz(30); }, anim ? 1000 : 0);
    setTimeout(() => openKursu(law, draft, Object.assign({}, st.bonus)), anim ? 1900 : 300);
  };
  openModal(html(), bind, false);
}

/* ---------- Kürsü konuşması ---------- */
const TONES = {
  duygu: { name: "Duygusal", stat: "kar", sub: "kararsızları yumuşatır" },
  rakam: { name: "Rakamlarla", stat: "eko", sub: "görüşü yakın partileri ikna eder" },
  sert: { name: "Sert", stat: "hit", sub: "muhalefeti toplar, iktidarı kızdırır" },
};
function speechLines(law, tone) {
  const who = ISSUE_WHO[law.issue], ids = PLATES.filter((id) => PROVS[id].issues.includes(law.issue));
  const pop = ids.reduce((t, id) => t + PROVS[id].pop, 0) / 1000;
  if (tone === "duygu") return [`Sayın Başkan, değerli milletvekilleri; bu kürsüden ${who} adına konuşuyorum.`, `"${law.name}" bir annenin, bir gencin, bir emeklinin yüzünü güldürecek.`, "Vicdanınıza sesleniyorum: evet deyin!"];
  if (tone === "rakam") return [`Rakamlar ortada: bu teklif ${ids.length} ilde, ${nfTR1.format(pop)} milyon insanın gündelik hayatına dokunuyor.`, "Maliyeti hesaplı, getirisi kalıcı; tablolar önünüzde.", "Duyguyla değil, hesapla oy verin."];
  return [`Yıllardır ${who} görmezden gelindi!`, "Bugün kim halkın yanında, kim değil, hep birlikte göreceğiz.", "Hayır diyen, bu milletin karşısına çıkıp hesabını verecek!"];
}
function kursuSVG(P) {
  const blocks = hemiBlocks(), dots = [];
  for (let row = 0; row < 3; row++) {
    const r = 150 + row * 26, n = 26 + row * 8;
    for (let j = 0; j < n; j++) {
      const f = j / (n - 1), a = Math.PI * (0.06 + f * 0.88), seat = Math.min(599, Math.round(f * 599));
      const B = blocks.find((x) => seat >= x.a && seat <= x.b);
      dots.push(`<circle cx="${(200 - Math.cos(a) * r).toFixed(1)}" cy="${(250 - Math.sin(a) * r * 0.62).toFixed(1)}" r="${4 + row}" fill="${B ? party(B.pid).color : "#556"}" opacity=".85"/>`);
    }
  }
  return `<svg class="k-hall" viewBox="0 0 400 250" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="kwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a1e"/><stop offset="1" stop-color="#1c140e"/></linearGradient></defs>
    <rect width="400" height="250" fill="url(#kwall)"/><path d="M0 70 Q200 10 400 70" stroke="#7a5a3a" stroke-width="3" fill="none" opacity=".5"/>${dots.join("")}
    <rect x="120" y="190" width="160" height="60" fill="#5a3b24"/><rect x="120" y="190" width="160" height="6" fill="#7a5233"/></svg>
    <div class="k-ava">${renderAvatar(leaderLook(P), { w: 150, h: 172, pin: { c1: P.color, c2: P.c2, emblem: P.flag.emblem } })}</div>
    <svg class="k-pod" viewBox="0 0 160 90" aria-hidden="true"><path d="M78 6 L76 30 M82 6 L84 30" stroke="#222" stroke-width="2"/><circle cx="77" cy="6" r="3" fill="#333"/><circle cx="83" cy="6" r="3" fill="#333"/><path d="M14 26 H146 L136 90 H24z" fill="#6b4529"/><path d="M14 26 H146 V34 H14z" fill="#8a5d39"/><circle cx="80" cy="58" r="15" fill="#e30a17"/><circle cx="77" cy="58" r="8" fill="#fff"/><circle cx="79.5" cy="58" r="6.4" fill="#e30a17"/><path d="M86 54.5 l1.2 2.6 2.8 .2 -2.2 1.8 .8 2.7 -2.6 -1.6 -2.4 1.6 .7 -2.7 -2.1 -1.8 2.8 -.2z" fill="#fff"/></svg>`;
}
function openKursu(law, draft, bonus) {
  const P = PL(), st = P.leader.stats;
  const html = `<div class="kursu" style="--pc:${P.color}">${kursuSVG(P)}<div class="k-bub hidden" id="kBub"></div><div class="k-react" id="kReact"></div><span class="k-tag">TBMM Genel Kurulu · Kürsü</span></div>
  <div class="modal-body"><h3 class="k-q">Kürsüdesin. Nasıl konuşacaksın?</h3><div class="k-tones">${Object.entries(TONES).map(([id, T]) => `<button class="k-tone" data-tone="${id}"><b>${T.name}</b><small>${STATS.find((s) => s.id === T.stat).name} ${st[T.stat]} · ${T.sub}</small></button>`).join("")}</div><p class="bill-msg hidden" id="kMsg"></p></div>
  <div class="modal-foot"><button class="btn" data-skip>Konuşmadan oylamaya geç</button></div>`;
  openModal(html, (root) => {
    root.classList.add("wide", "k-modal");
    root.querySelector("[data-skip]").addEventListener("click", () => { SFX.click(); genelKurul(law, draft, bonus); });
    root.querySelectorAll("[data-tone]").forEach((b) => b.addEventListener("click", () => speak(root, b.dataset.tone)));
  }, false);
  const speak = (root, tone) => {
    root.querySelectorAll("[data-tone],[data-skip]").forEach((b) => (b.disabled = true));
    root.querySelector(`[data-tone="${tone}"]`).classList.add("on");
    const before = tallyLaw(law, "p", draft, bonus);
    for (const k of allIds()) {
      if (k === "p" || !seatsOf(k)) continue;
      let add = 0;
      if (tone === "duygu") add = before.by[k].v === "cekimser" ? 0.05 + st.kar * 0.012 : st.kar * 0.004;
      else if (tone === "rakam") { const L = lawIdeo(law, draft); let d2 = 0; for (let i = 0; i < 3; i++) d2 += (party(k).ideo[i] - L[i]) ** 2; add = Math.sqrt(d2) < 0.7 ? st.eko * 0.014 : 0.01; }
      else add = isGov(k) ? -0.05 : st.hit * 0.013;
      bonus[k] = (bonus[k] || 0) + add;
    }
    if (tone === "sert") gainBrand(0.004);
    const after = tallyLaw(law, "p", draft, bonus);
    const moved = allIds().filter((k) => k !== "p" && seatsOf(k) && before.by[k].v !== after.by[k].v && after.by[k].v !== "hayir").map((k) => party(k).short);
    const lines = speechLines(law, tone), bub = root.querySelector("#kBub"), anim = sceneAnimOn();
    bub.classList.remove("hidden");
    lines.forEach((l, i) => setTimeout(() => { bub.innerHTML = `<p>${esc(l)}</p>`; bub.classList.remove("pop"); void bub.offsetWidth; bub.classList.add("pop"); SFX.tone(300 + i * 60, 0.06, "triangle", 0.02); }, anim ? i * 1400 : 0));
    setTimeout(() => {
      const re = root.querySelector("#kReact"), good = moved.length > 0;
      re.innerHTML = Array.from({ length: good ? 9 : 4 }, (_, i) => `<span style="--x:${(8 + i * 10) % 92}%;--d:${(i % 4) * 0.12}s">${icon(good ? "hand" : "info", 20)}</span>`).join("");
      re.className = "k-react " + (good ? "clap" : "mur");
      const m = root.querySelector("#kMsg"); m.classList.remove("hidden");
      m.innerHTML = good ? `${icon("check", 16)} Salon alkışladı: ${moved.join(", ")} sıralarında oylar kıpırdadı.` : "Salonda uğultu: oylar yerinden oynamadı.";
      good ? SFX.good() : SFX.tick();
      const f = root.querySelector(".modal-foot"); f.innerHTML = `<button class="btn primary" data-go>${icon("scale", 18)} Oylamaya geç</button>`;
      f.querySelector("[data-go]").addEventListener("click", () => { SFX.click(); genelKurul(law, draft, bonus); });
      f.querySelector("[data-go]").focus({ preventScroll: true });
    }, anim ? lines.length * 1400 + 200 : 100);
  };
}

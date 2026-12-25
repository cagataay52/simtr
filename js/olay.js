/* SANDIK — Gündem olayı çizimleri: her olay TV ekranında konusuna uygun bir sahneyle gelir;
   seçimden sonra ekranda kararın ve etkisinin özeti görünür. */

let EVN = 0;
/* sahne 320×120; önemli öğeler x 40–270, y 8–92 arasında (alt bant ve kamera köşesi için boşluk) */
const _E = {
  bg: (g, a, b) => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="320" height="120" fill="url(#${g})"/>`,
  ground: (y, c) => `<rect y="${y}" width="320" height="${120 - y}" fill="${c}"/>`,
  skyline: (seed, y, col, lit = 0.25, h = 46) => {
    const r = mulberry(seed); let s = "", x = -4;
    while (x < 324) {
      const w = 14 + r() * 22, hh = h * (0.35 + r() * 0.65);
      s += `<rect x="${x.toFixed(1)}" y="${(y - hh).toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" fill="${col}"/>`;
      for (let wy = y - hh + 4; wy < y - 4; wy += 6) for (let wx = x + 3; wx < x + w - 4; wx += 5) if (r() < lit) s += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="2" height="2.6" fill="#ffd76a" opacity=".8"/>`;
      x += w + 1 + r() * 3;
    }
    return s;
  },
  /* kalabalık: arka sıralar küçük ve koyu */
  crowd: (seed, x0, x1, y, rows = 3, cols = ["#2f6fb0", "#e07a2f", "#3ba776", "#c2457a", "#6b5b95", "#d6a400", "#4a5560", "#b23a48"]) => {
    const r = mulberry(seed); let s = "";
    /* durağan küçük sahnelerde (kartlar, haber fotoğrafı) iki sıra ve saçsız: öğe sayısı üçte bire iner */
    const lite = _E.lite, from = lite ? Math.min(rows, 2) - 1 : rows - 1;
    for (let j = from; j >= 0; j--) {
      const sc = 1 - j * 0.16, yy = y - j * 7, dark = j * 0.18;
      for (let x = x0 + r() * 6; x < x1; x += (9 * sc + r() * 4) * (lite ? 1.3 : 1)) {
        const c = shade(cols[Math.floor(r() * cols.length)], -dark), sk = shade(["#f0c6a0", "#e2b48c", "#c99572", "#f3d2b3"][Math.floor(r() * 4)], -dark);
        const tx = x.toFixed(1), ty = (yy + r() * 2).toFixed(1);
        s += lite ? `<path d="M${tx} ${ty}m-6 14v-7a6 6 0 0 1 12 0v7z" fill="${c}"/><circle cx="${tx}" cy="${(+ty - 3).toFixed(1)}" r="4" fill="${sk}"/>`
          : `<g transform="translate(${tx} ${ty}) scale(${sc.toFixed(2)})"><path d="M-6 14 v-7 a6 6 0 0 1 12 0 v7z" fill="${c}"/><circle cy="-3" r="4" fill="${sk}"/><path d="M-4 -4 a4 4 0 0 1 8 0 q-4 -2 -8 0z" fill="${shade("#3b2a20", -dark)}"/></g>`;
      }
    }
    return s;
  },
  sign: (x, y, txt, c = "#fff", ink = "#b2222b", rot = 0, w = 0, i = 0) => {
    const ww = w || Math.max(30, txt.length * 5.2 + 10);
    return `<g class="e-bob" style="animation-delay:${(-i * 0.37).toFixed(2)}s"><g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-1" y="0" width="2" height="22" fill="#8a6a4a"/><rect x="${-ww / 2}" y="-14" width="${ww}" height="15" rx="1.5" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width=".6"/><text x="0" y="-3.4" text-anchor="middle" font-size="8.6" font-weight="800" fill="${ink}" font-family="Barlow Condensed" letter-spacing=".3">${esc(txt)}</text></g></g>`;
  },
  banner: (x, y, w, txt, c = "#b2222b", ink = "#fff") => `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="${w}" height="15" fill="${c}"/><rect x="-2" y="-3" width="2" height="30" fill="#8a6a4a"/><rect x="${w}" y="-3" width="2" height="30" fill="#8a6a4a"/><text x="${w / 2}" y="11" text-anchor="middle" font-size="10" font-weight="800" fill="${ink}" font-family="Barlow Condensed" letter-spacing=".6">${esc(txt)}</text></g>`,
  rain: (seed, n = 46, c = "rgba(200,220,240,.55)") => { const r = mulberry(seed); let s = ""; for (let i = 0; i < n; i++) { const x = r() * 340, y = r() * 140 - 20; s += `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - 4).toFixed(0)}" y2="${(y + 11).toFixed(0)}"/>`; } return `<g class="e-rain" stroke="${c}" stroke-width="1">${s}</g>`; },
  snow: (seed, n = 40) => { const r = mulberry(seed); let s = ""; for (let i = 0; i < n; i++) s += `<circle cx="${(r() * 330).toFixed(0)}" cy="${(r() * 130 - 10).toFixed(0)}" r="${(0.8 + r() * 1.6).toFixed(1)}"/>`; return `<g class="e-snow" fill="#fff" opacity=".9">${s}</g>`; },
  sun: (x, y, r = 12, c = "#ffd76a") => `<circle cx="${x}" cy="${y}" r="${r * 1.8}" fill="${c}" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,
  flame: (x, y, s = 1, i = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="e-flick" style="animation-delay:${(-i * 0.13).toFixed(2)}s"><path d="M0 0 C-12 0 -12 -14 -5 -22 C-4 -14 0 -14 0 -20 C3 -28 9 -30 8 -38 C16 -28 14 -10 10 -4 C9 -2 6 0 0 0z" fill="#ff7a1a"/><path d="M0 0 C-6 0 -6 -8 -2 -12 C-1 -8 2 -9 2 -13 C6 -9 6 -3 4 -1 C3 0 2 0 0 0z" fill="#ffd23f"/></g></g>`,
  smoke: (x, y, s = 1, i = 0, c = "#5b5550") => `<g transform="translate(${x} ${y}) scale(${s})"><g class="e-smoke" style="animation-delay:${(-i * 0.9).toFixed(2)}s"><circle r="9" fill="${c}" opacity=".55"/><circle cx="8" cy="-6" r="7" fill="${c}" opacity=".45"/><circle cx="-7" cy="-5" r="6" fill="${c}" opacity=".4"/></g></g>`,
  /* gerçek ülke bayrağı direkte (dünya haberleri); bayrak verisi yoksa boş döner */
  cflag: (x, y, id, s = 1) => { const f = id && typeof flagData === "function" ? flagData(id) : null; return f ? `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-.8" y="0" width="1.6" height="34" fill="#ddd"/><g class="e-flag"><svg x=".8" y="1" width="33" height="22" viewBox="${f[0]}" preserveAspectRatio="none">${f[1]}</svg><rect x=".8" y="1" width="33" height="22" fill="none" stroke="rgba(0,0,0,.3)" stroke-width=".6"/></g></g>` : ""; },
  pflag: (x, y, c, c2 = "#fff", s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-.8" y="0" width="1.6" height="30" fill="#ddd"/><g class="e-flag"><path d="M.8 1 q9 -3 18 0 t18 0 v14 q-9 -3 -18 0 t-18 0z" fill="${c}"/><circle cx="15" cy="8" r="3.6" fill="${c2}"/></g></g>`,
  trflag: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-.8" y="0" width="1.6" height="30" fill="#ddd"/><g class="e-flag"><path d="M.8 1 q9 -3 18 0 t18 0 v14 q-9 -3 -18 0 t-18 0z" fill="#e30a17"/><circle cx="14" cy="8" r="4.4" fill="#fff"/><circle cx="15.3" cy="8" r="3.5" fill="#e30a17"/><path d="M20.3 8 l-2.6 .9 1.6 -2.2 v2.7 l-1.6 -2.2z" fill="#fff"/></g></g>`,
  flash: (x, y, i = 0, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="e-flash" style="animation-delay:${(i * 0.41).toFixed(2)}s"><circle r="12" fill="#fff" opacity=".35"/><path d="M0 -14 L2.5 -2.5 L14 0 L2.5 2.5 L0 14 L-2.5 2.5 L-14 0 L-2.5 -2.5z" fill="#fff"/></g></g>`,
  mic: (x, y, c, h = 26, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-1.2" y="0" width="2.4" height="${h}" fill="#222"/><rect x="-4.5" y="-2" width="9" height="7" rx="1.4" fill="${c}"/><rect x="-3" y="-10" width="6" height="9" rx="3" fill="#333"/></g>`,
  siren: (x, y) => `<g transform="translate(${x} ${y})"><rect x="-3" y="-2" width="6" height="3" rx="1" fill="#333"/><circle cx="-1.6" cy="-3" r="2.2" class="e-blink" fill="#ff3b47"/><circle cx="1.6" cy="-3" r="2.2" class="e-blink" style="animation-delay:-.4s" fill="#4d8bff"/></g>`,
  car: (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0 v-6 q0 -3 3 -3 h4 l4 -5 h10 l5 5 h3 q3 0 3 3 v6z" fill="${c}"/><rect x="-5" y="-12.5" width="6" height="4" fill="#bfe3f5"/><rect x="3" y="-12.5" width="6" height="4" fill="#bfe3f5"/><circle cx="-7" cy="0" r="3.2" fill="#222"/><circle cx="9" cy="0" r="3.2" fill="#222"/></g>`,
  hat: (x, y, s, c = "#f5c400") => `<path transform="translate(${x} ${y}) scale(${s})" d="M-5 -19 a5 5 0 0 1 10 0 h1.4 v1.4 h-12.8 v-1.4z" fill="${c}"/>`,
};

/* sahneler: (g, o) → SVG içi; o = { pc: parti rengi, rc: rakip rengi, id, txt } */
const EV_ART = {
  sehir: (g) => `${_E.bg(g, "#1d4e6e", "#5d8fb0")}${_E.skyline(4, 104, "#173a52", 0.15, 60)}${_E.skyline(9, 112, "#0f2a3c", 0.3, 44)}${_E.ground(104, "#0b2030")}`,
  deprem: (g) => `${_E.bg(g, "#3c3236", "#c9925f")}${_E.skyline(11, 92, "#4a3d3a", 0.05, 40)}
    <g transform="rotate(9 120 92)"><rect x="96" y="30" width="46" height="62" fill="#d8cdbb"/>${_win(100, 36, 4, 5, 10, 10, 6, 6, 0.1, 21)}<path d="M118 30 l-4 12 l7 8 l-6 10 l5 9 l-4 23" stroke="#3a2f2a" stroke-width="1.6" fill="none"/></g>
    <path d="M60 104 L84 84 L98 90 L118 78 L136 88 L156 80 L190 104z" fill="#8b7d6e"/><path d="M76 104 L96 92 L112 98 L130 88 L150 96 L172 104z" fill="#6d6155"/>${[[90, 86, 8], [140, 82, -14], [168, 92, 22]].map(([x, y, a]) => `<rect x="${x}" y="${y}" width="16" height="3" fill="#5a4d42" transform="rotate(${a} ${x} ${y})"/>`).join("")}
    ${_E.smoke(110, 70, 1.3, 0, "#d9c3a6")}${_E.smoke(150, 66, 1, 1, "#d9c3a6")}
    ${[[204, 104, "#e07a2f"], [222, 104, "#e07a2f"], [240, 104, "#2f6fb0"]].map(([x, y, c]) => _fig(x, y, 1.15, c) + _E.hat(x, y, 1.15)).join("")}
    <g transform="translate(256 100)"><rect x="-18" y="-14" width="36" height="14" rx="2" fill="#f4f4f4"/><rect x="-6" y="-12" width="12" height="6" fill="#e5484d"/><rect x="-2.5" y="-14.5" width="5" height="9" fill="#e5484d"/><circle cx="-10" cy="0" r="3" fill="#222"/><circle cx="10" cy="0" r="3" fill="#222"/></g>${_E.siren(256, 85)}${_E.ground(104, "#5a4c40")}`,
  sel: (g) => `${_E.bg(g, "#263443", "#5f7385")}<path d="M0 40 q40 -16 80 -4 t90 -6 t90 2 t60 -2 v-40 h-320z" fill="#1c2733" opacity=".7"/>
    ${[[30, 54, "#e8dfcf"], [70, 48, "#efd3c4"], [222, 50, "#e3e9ee"], [262, 56, "#f2d9b8"]].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="34" height="${100 - y}" fill="${c}"/><path d="M${x - 3} ${y + 1} L${x + 17} ${y - 13} L${x + 37} ${y + 1}z" fill="#8f4c3a"/>${_win(x + 5, y + 6, 3, 2, 9, 10, 6, 6, 0.3, 30 + i)}`).join("")}
    ${_E.car(150, 86, "#d64541", 1.1)}<g transform="translate(118 78) rotate(-12)"><rect width="22" height="4" fill="#7a5233"/></g>
    <g class="e-wave"><path d="M-20 80 q15 -5 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 V120 H-20z" fill="#6b5a3e" opacity=".92"/><path d="M-20 84 q15 -4 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" stroke="#c9b48a" stroke-width="1.2" fill="none"/></g>
    <g transform="translate(196 82)"><path d="M-16 0 h32 l-5 7 h-22z" fill="#f2a900"/>${_fig(-4, 0, 0.8, "#e07a2f")}${_fig(6, 0, 0.8, "#e07a2f")}</g>${_E.rain(5)}`,
  yangin: (g) => `${_E.bg(g, "#2b1610", "#e0662d")}${_E.sun(250, 30, 10, "#ffb14a")}
    <path d="M0 78 Q60 50 120 70 T240 62 T320 70 V120 H0z" fill="#3b2418"/><path d="M0 92 Q80 72 160 88 T320 84 V120 H0z" fill="#22140d"/>
    ${[40, 62, 84, 108, 132, 170, 196, 222].map((x, i) => `<path d="M${x} ${92 - (i % 3) * 3} l7 -22 l7 22z" fill="#1a0f0a"/>`).join("")}
    ${[[56, 86, 1], [92, 84, 1.3], [128, 88, 0.9], [176, 84, 1.2], [214, 88, 0.85]].map(([x, y, s], i) => _E.flame(x, y, s, i)).join("")}
    ${[[70, 50, 1.6], [120, 44, 2], [190, 48, 1.7]].map(([x, y, s], i) => _E.smoke(x, y, s, i, "#4a3a33")).join("")}
    <g transform="translate(238 22)"><path d="M-16 0 h28 l6 -4 v6 l-6 2 h-28z" fill="#f2a900"/><path d="M-6 -1 l-6 -7 h4 l6 7z M-6 2 l-6 7 h4 l6 -7z" fill="#d68b00"/><path d="M-14 5 q-8 18 -26 34 l6 2 q14 -16 22 -36z" fill="#bfe3f5" opacity=".75"/></g>`,
  kar: (g) => `${_E.bg(g, "#6f8396", "#cfdae4")}<path d="M0 66 L50 34 L90 58 L140 24 L200 62 L250 36 L320 64 V120 H0z" fill="#e9eff4"/><path d="M50 34 L62 42 L56 44 z M140 24 L156 36 L146 38z M250 36 L262 44 L254 46z" fill="#fff"/>
    <path d="M0 88 Q160 80 320 90 V120 H0z" fill="#f4f7fa"/><path d="M0 96 L320 98 V108 L0 106z" fill="#7d8a96"/><path d="M0 101 L320 103" stroke="#fff" stroke-width="1" stroke-dasharray="8 6"/>
    ${_E.car(70, 104, "#2f6fb0")}<path d="M56 92 q14 -6 28 0z" fill="#fff"/>${_E.car(108, 104, "#5f9e43", 0.95)}<path d="M95 92 q13 -6 26 0z" fill="#fff"/>
    <g transform="translate(196 104)"><rect x="-22" y="-18" width="30" height="16" rx="2" fill="#f28c28"/><rect x="2" y="-26" width="16" height="24" rx="2" fill="#f28c28"/><rect x="5" y="-23" width="10" height="8" fill="#bfe3f5"/><path d="M18 -10 l12 -4 v14 h-12z" fill="#c9c9c9"/><circle cx="-14" cy="0" r="4" fill="#222"/><circle cx="8" cy="0" r="4" fill="#222"/></g>${_E.siren(206, 77)}${_E.snow(3)}`,
  kuraklik: (g) => `${_E.bg(g, "#f0a640", "#f7dda0")}${_E.sun(232, 28, 15, "#fff3c4")}
    <path d="M0 70 Q160 62 320 72 V120 H0z" fill="#c9965a"/>${[[20, 86, 60, 96], [80, 80, 120, 92], [150, 90, 190, 84], [210, 96, 260, 88], [60, 104, 110, 112], [140, 110, 200, 104]].map(([a, b, c, d]) => `<path d="M${a} ${b} L${(a + c) / 2} ${(b + d) / 2 + 4} L${c} ${d}" stroke="#8a6232" stroke-width="1.4" fill="none"/>`).join("")}
    <g transform="translate(70 70)"><rect x="-40" y="-26" width="80" height="26" fill="#b9b1a3"/><rect x="-40" y="-26" width="80" height="4" fill="#d9d2c4"/><path d="M-36 0 Q0 -8 36 0z" fill="#4c8bb0"/><path d="M-38 -20 H38" stroke="#7a6f62" stroke-dasharray="3 3" stroke-width=".8"/></g>
    <g stroke="#5a3d22" stroke-width="3" fill="none" stroke-linecap="round"><path d="M180 76 V44 M180 56 L168 46 M180 50 L192 40 M168 46 l-4 -6 M192 40 l5 -3"/></g>
    <g transform="translate(250 64)"><rect x="-4" y="-30" width="8" height="34" rx="4" fill="#fff"/><circle cy="6" r="7" fill="#fff"/><rect x="-2" y="-24" width="4" height="28" fill="#e5484d"/><circle cy="6" r="5" fill="#e5484d"/></g>`,
  fabrika: (g, o) => `${_E.bg(g, "#4d5863", "#a9b2bb")}
    <path d="M40 92 V56 l20 -12 v12 l20 -12 v12 l20 -12 v12 l20 -12 V92z" fill="#8d8478"/><rect x="128" y="46" width="44" height="46" fill="#a0968a"/>${_win(44, 64, 6, 2, 13, 10, 8, 5, 0.1, 41)}<rect x="138" y="70" width="24" height="22" fill="#5a524a"/>
    <rect x="150" y="18" width="8" height="28" fill="#6e665e"/><rect x="164" y="24" width="7" height="22" fill="#6e665e"/>${o.id === "grev" ? "" : _E.smoke(154, 14, 0.9, 0, "#ccc")}
    ${_E.crowd(7, 186, 270, 100, 3)}${_E.banner(190, 66, 72, o.txt || "GREV")}${_E.sign(100, 92, o.id === "grev" ? "İNSANCA ÜCRET" : "İŞİMİ İSTİYORUM", "#fff", "#b2222b", -4, 0, 1)}${_E.ground(100, "#4a4f55")}`,
  maden: (g) => `${_E.bg(g, "#2a2730", "#7d6a66")}<path d="M0 90 L60 30 L120 54 L180 20 L260 60 L320 40 V120 H0z" fill="#3f3a36"/><path d="M100 92 V64 a22 22 0 0 1 44 0 V92z" fill="#121010"/><path d="M98 92 V62 a24 24 0 0 1 48 0 V92" stroke="#8a6a4a" stroke-width="5" fill="none"/>
    <path d="M60 100 L122 84 M70 104 L124 88" stroke="#777" stroke-width="1.4"/><g transform="translate(84 92)"><path d="M-12 -8 h24 l-3 8 h-18z" fill="#5a5048"/><circle cx="-6" cy="1" r="2.4" fill="#222"/><circle cx="6" cy="1" r="2.4" fill="#222"/></g>
    ${[[176, "#2f6fb0"], [192, "#e07a2f"], [208, "#3ba776"], [224, "#6b5b95"], [240, "#2f6fb0"]].map(([x, c], i) => _fig(x, 104, 1.05 - (i % 2) * 0.08, c) + _E.hat(x, 104, 1.05 - (i % 2) * 0.08, "#f5f5f5") + `<circle cx="${x}" cy="${104 - 21 * (1.05 - (i % 2) * 0.08)}" r="1.3" fill="#fff6a0"/>`).join("")}
    <g transform="translate(262 100)"><rect x="-16" y="-13" width="32" height="13" rx="2" fill="#f4f4f4"/><rect x="-2.5" y="-11" width="5" height="9" fill="#e5484d"/><rect x="-5.5" y="-8" width="11" height="3" fill="#e5484d"/></g>${_E.siren(262, 85)}${_E.ground(104, "#2b2622")}`,
  eylem: (g, o) => {
    const t = o.txt || ["HAKKIMIZI İSTİYORUZ"], c = o.col || "#b2222b";
    return `${_E.bg(g, "#3b5f7d", "#a9c3d6")}${_E.skyline(21, 74, "#5d7c93", 0.1, 40)}<rect x="150" y="30" width="20" height="44" fill="#6f8ba0"/><path d="M146 30 h28 l-14 -10z" fill="#6f8ba0"/>
    ${_E.crowd(13, 36, 292, 98, 4)}${_E.banner(98, 58, 124, t[0], c)}${(t.slice(1).length ? t.slice(1) : ["HAK", "ADALET"]).map((s, i) => _E.sign([62, 246, 168][i] || 80, [80, 80, 86][i] || 80, s, "#fff", c, [-6, 5, 0][i] || 0, 0, i)).join("")}${_E.ground(104, "#3e4a54")}`;
  },
  esnaf: (g) => `${_E.bg(g, "#9fb7c8", "#dde6ec")}<rect x="20" y="22" width="280" height="80" fill="#e8dfcf"/>${_win(26, 26, 12, 1, 23, 0, 14, 10, 0.2, 51)}
    ${[0, 1, 2, 3].map((i) => { const x = 28 + i * 68, c = ["#d64541", "#2f6fb0", "#3ba776", "#f2a900"][i]; return `<rect x="${x}" y="42" width="60" height="10" fill="${c}"/><path d="M${x} 52 h60 l-4 6 h-52z" fill="${shade(c, -0.2)}"/><rect x="${x + 4}" y="58" width="52" height="44" fill="#9aa1a8"/>${Array.from({ length: 10 }, (_, j) => `<path d="M${x + 4} ${62 + j * 4} h52" stroke="#7d848b" stroke-width="1"/>`).join("")}${i === 1 || i === 3 ? `<rect x="${x + 14}" y="70" width="32" height="12" fill="#fff" transform="rotate(${i === 1 ? -5 : 4} ${x + 30} 76)"/><text x="${x + 30}" y="79" text-anchor="middle" font-size="8" font-weight="800" fill="#b2222b" font-family="Barlow Condensed" transform="rotate(${i === 1 ? -5 : 4} ${x + 30} 76)">KAPALI</text>` : ""}`; }).join("")}
    ${_E.ground(102, "#b9b1a3")}${_fig(160, 112, 1.3, "#7a5233")}`,
  ciftci: (g) => `${_E.bg(g, "#8fc0e0", "#e6f1f6")}${_E.sun(260, 22, 9)}<path d="M0 58 L320 50 V120 H0z" fill="#c9a94a"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${-20 + i * 40} 120 L${40 + i * 30} 54 L${52 + i * 30} 54 L${-4 + i * 40} 120z" fill="${i % 2 ? "#b8963a" : "#d6b857"}"/>`).join("")}
    ${[[70, 92, "#d64541"], [150, 88, "#2f6fb0"], [228, 92, "#3ba776"]].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="34" height="12" rx="3" fill="${c}"/><rect x="18" y="-12" width="14" height="13" rx="2" fill="${c}"/><rect x="21" y="-9" width="8" height="7" fill="#bfe3f5"/><rect x="2" y="-6" width="3" height="7" fill="#444"/><circle cx="26" cy="14" r="9" fill="#2b2b2b"/><circle cx="26" cy="14" r="4" fill="#d9a400"/><circle cx="5" cy="16" r="5.5" fill="#2b2b2b"/></g>`).join("")}
    ${_E.sign(126, 80, "MAZOT · GÜBRE", "#fff", "#5f6f2a", -5, 0, 0)}${_E.sign(212, 82, "ÜRETEN KAZANSIN", "#fff", "#5f6f2a", 4, 0, 1)}`,
  ekonomi: (g, o) => {
    const rows = [["USD", "41,82", 1], ["EUR", "45,16", 1], ["ALTIN", "4.312", 1], ["BIST", "9.870", -1]];
    return `${_E.bg(g, "#0e1a26", "#1d3346")}<rect x="40" y="12" width="132" height="80" rx="4" fill="#05090d" stroke="#2c3e4f" stroke-width="1.4"/>
    ${rows.map(([k, v, d], i) => `<text x="50" y="${32 + i * 17}" font-size="10" font-weight="800" fill="#c9d3da" font-family="Barlow Condensed">${k}</text><text x="134" y="${32 + i * 17}" text-anchor="end" font-size="12" font-weight="700" fill="${d > 0 ? "#ff6b6b" : "#ff6b6b"}" font-family="Courier New, monospace">${v}</text><path d="${d > 0 ? `M146 ${30 + i * 17} l5 -7 l5 7z` : `M146 ${23 + i * 17} l5 7 l5 -7z`}" fill="#ff6b6b" class="e-blink" style="animation-delay:${-i * 0.3}s"/>`).join("")}
    <g transform="translate(178 14)"><rect width="86" height="76" rx="4" fill="#0b1520" stroke="#2c3e4f"/><path d="M8 20 H78 M8 40 H78 M8 60 H78" stroke="#1d2d3c"/><path d="M8 22 L18 26 L27 20 L37 30 L46 28 L55 44 L64 40 L78 66" stroke="#ff6b6b" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M8 22 L18 26 L27 20 L37 30 L46 28 L55 44 L64 40 L78 66 V72 H8z" fill="#ff6b6b" opacity=".12"/></g>
    ${_coins(62, 112, 4)}${_coins(84, 112, 2)}${_E.ground(106, "#0b1520")}`;
  },
  banka: (g) => `${_E.bg(g, "#5c7488", "#c4d2dc")}<path d="M60 36 L140 16 L220 36z" fill="#e8e2d6"/><rect x="64" y="36" width="152" height="5" fill="#d1c9ba"/>${[74, 98, 122, 146, 170, 194].map((x) => `<rect x="${x}" y="41" width="10" height="44" fill="#f1ece2"/>`).join("")}<rect x="60" y="85" width="160" height="7" fill="#d1c9ba"/><text x="140" y="31" text-anchor="middle" font-size="9" font-weight="800" fill="#6c6355" font-family="Barlow Condensed" letter-spacing="2">BANKA</text>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => _fig(92 + i * 15, 108, 1.05, ["#2f6fb0", "#e07a2f", "#3ba776", "#c2457a", "#6b5b95", "#4a5560", "#d6a400", "#b23a48"][i])).join("")}${_E.ground(100, "#8f9aa3")}`,
  maas: (g, o) => `${_E.bg(g, "#d8c9a8", "#f2ead8")}<g transform="translate(84 14) rotate(-4)"><rect width="96" height="80" rx="3" fill="#fffdf6" stroke="#d6ccb6"/><text x="48" y="14" text-anchor="middle" font-size="9" font-weight="800" fill="#1d2b36" font-family="Barlow Condensed" letter-spacing="1">${esc(o.txt || "ASGARİ ÜCRET")}</text>${[24, 32, 40, 48].map((y, i) => `<rect x="10" y="${y}" width="${[60, 48, 66, 40][i]}" height="3" fill="#ddd4c2"/>`).join("")}<rect x="10" y="58" width="76" height="14" rx="2" fill="#f5c400"/><text x="48" y="69" text-anchor="middle" font-size="11" font-weight="800" fill="#1d2b36" font-family="Barlow Condensed">NET ₺ ? ? ?</text></g>
    ${_coins(210, 96, 6)}${_coins(232, 96, 3)}${_coins(196, 96, 2)}${_fig(60, 108, 1.4, "#2f6fb0")}${_fig(252, 108, 1.3, "#c2457a", "#e9b892", "#6b3b1f")}${_E.ground(96, "#c9b58e")}`,
  skandal: (g, o) => `${_E.bg(g, "#1b1f26", "#3a3f48")}<g transform="translate(160 54) rotate(-5)"><rect x="-56" y="-44" width="112" height="88" fill="#f5f1e6"/><text x="0" y="-32" text-anchor="middle" font-size="8" font-weight="700" fill="#555" font-family="Barlow Condensed" letter-spacing="2">GÜNDEM GAZETESİ</text><rect x="-50" y="-28" width="100" height="1.2" fill="#333"/>
    <text x="0" y="-11" text-anchor="middle" font-size="20" font-weight="800" fill="#b2222b" font-family="Barlow Condensed">${esc(o.txt || "SKANDAL!")}</text><rect x="-50" y="-4" width="44" height="34" fill="#b7b0a3"/><path d="M-50 30 L-36 14 L-24 22 L-6 6 V30z" fill="#8d867a"/>${[0, 6, 12, 18, 24].map((y) => `<rect x="0" y="${-2 + y}" width="${y === 24 ? 30 : 50}" height="2.4" fill="#cfc7b8"/>`).join("")}</g>
    ${_E.flash(66, 30, 0)}${_E.flash(258, 24, 1, 0.8)}${_E.flash(240, 70, 2, 0.7)}${_E.flash(84, 74, 3, 0.6)}
    ${_E.mic(126, 96, "#e5484d", 30, -8)}${_E.mic(146, 94, "#2f6fb0", 30, -2)}${_E.mic(170, 96, "#f2a900", 30, 4)}${_E.mic(192, 98, "#3ba776", 30, 10)}`,
  sosyal: (g, o) => `${_E.bg(g, "#3a2a5e", "#8b5fbf")}<g transform="translate(160 58)"><rect x="-30" y="-54" width="60" height="108" rx="9" fill="#111"/><rect x="-26" y="-46" width="52" height="88" rx="3" fill="${o.pc}"/><rect x="-26" y="-46" width="52" height="88" rx="3" fill="url(#${g}v)"/><path d="M-8 -16 v22 l18 -11z" fill="#fff" opacity=".92"/><rect x="-22" y="30" width="44" height="3" rx="1.5" fill="rgba(255,255,255,.35)"/><rect x="-22" y="30" width="30" height="3" rx="1.5" fill="#fff"/></g>
    <defs><linearGradient id="${g}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs>
    ${[[214, 80, "#ff4d6d", 0], [232, 70, "#ff4d6d", 1], [100, 78, "#4dabff", 2], [84, 64, "#ff4d6d", 3], [222, 90, "#ffd23f", 4], [110, 92, "#ff4d6d", 5]].map(([x, y, c, i]) => `<g transform="translate(${x} ${y})"><g class="e-rise" style="animation-delay:${(-i * 0.45).toFixed(2)}s">${i === 2 ? `<path d="M-6 2 v-6 h3 l3 -6 q2 0 2 2 v4 h5 q2 0 1.6 2 l-1.6 6 q-.4 2 -2.4 2 h-10.6z" fill="${c}"/>` : i === 4 ? `<path d="M0 -7 l2 4.4 l4.8 .5 l-3.6 3.2 l1 4.7 l-4.2 -2.4 l-4.2 2.4 l1 -4.7 l-3.6 -3.2 l4.8 -.5z" fill="${c}"/>` : `<path d="M0 6 C-14 -4 -6 -12 0 -5 C6 -12 14 -4 0 6z" fill="${c}"/>`}</g></g>`).join("")}
    <g transform="translate(222 26)"><rect x="-26" y="-10" width="52" height="20" rx="10" fill="#fff"/><text x="0" y="4.5" text-anchor="middle" font-size="11" font-weight="800" fill="#3a2a5e" font-family="Barlow Condensed">${esc(o.txt || "1,2 Mn ▶")}</text></g>`,
  sahte: (g, o) => `${_E.bg(g, "#24202b", "#4a3f55")}<g transform="translate(150 56)"><rect x="-30" y="-50" width="60" height="100" rx="9" fill="#111"/><rect x="-26" y="-42" width="52" height="80" rx="3" fill="#1d2330"/>${Array.from({ length: 13 }, (_, i) => { const h = [6, 14, 10, 22, 16, 8, 26, 12, 18, 8, 14, 20, 6][i]; return `<rect x="${-22 + i * 3.4}" y="${-h / 2}" width="2.2" height="${h}" rx="1" fill="#7fd1ff"/>`; }).join("")}<text x="0" y="30" text-anchor="middle" font-size="7" fill="#8a97a8" font-family="Barlow Condensed">ses_kaydi_0412.m4a</text></g>
    <g transform="translate(166 52) rotate(-14)"><rect x="-38" y="-13" width="76" height="26" rx="3" fill="rgba(36,32,43,.55)" stroke="#ff4d4d" stroke-width="3"/><text x="0" y="7" text-anchor="middle" font-size="18" font-weight="800" fill="#ff4d4d" font-family="Barlow Condensed" letter-spacing="2">SAHTE?</text></g>
    ${_E.flash(76, 30, 0, 0.8)}${_E.flash(244, 74, 2, 0.7)}`,
  hacker: (g) => `${_E.bg(g, "#05080b", "#102018")}<rect x="70" y="14" width="140" height="80" rx="4" fill="#0a0f0c" stroke="#2c3e35" stroke-width="2"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${78 + (i % 3) * 6}" y="${22 + i * 8}" width="${30 + ((i * 37) % 70)}" height="3" fill="#2ee67a" opacity="${0.35 + (i % 4) * 0.15}"/>`).join("")}
    <g transform="translate(176 52)"><rect x="-14" y="-6" width="28" height="22" rx="3" fill="#ff4d4d"/><path d="M-9 -6 v-6 a9 9 0 0 1 18 0 v6" stroke="#ff4d4d" stroke-width="4" fill="none"/><circle cy="4" r="3" fill="#0a0f0c"/></g><rect x="128" y="94" width="24" height="8" fill="#1a2420"/><rect x="104" y="102" width="72" height="4" rx="2" fill="#1a2420"/>
    <g transform="translate(246 40)" class="e-blink"><path d="M0 -16 L16 12 H-16z" fill="#f2a900"/><rect x="-1.6" y="-6" width="3.2" height="10" fill="#111"/><circle cy="7.5" r="1.8" fill="#111"/></g>`,
  studyo: (g, o) => `${_E.bg(g, "#0b1220", "#1e2b44")}<g class="e-sweep" style="transform-origin:60px -10px"><path d="M60 -10 L30 110 H96z" fill="#fff" opacity=".06"/></g><g class="e-sweep" style="transform-origin:260px -10px;animation-delay:-2s"><path d="M260 -10 L226 110 H292z" fill="#fff" opacity=".06"/></g>
    <rect x="96" y="12" width="128" height="52" rx="3" fill="${shade(o.rc || "#2f6fb0", -0.35)}"/><rect x="96" y="12" width="128" height="52" rx="3" fill="url(#${g}l)"/><defs><linearGradient id="${g}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><text x="160" y="44" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Barlow Condensed" letter-spacing="2" opacity=".9">${esc(o.txt || "GÜNDEM ÖZEL")}</text>
    ${_fig(124, 92, 1.5, "#2a3b5c")}${_fig(196, 92, 1.5, o.pc, "#e9b892", "#6b3b1f")}<path d="M96 88 Q160 76 224 88 L216 104 Q160 94 104 104z" fill="#3a4d6e"/><path d="M96 88 Q160 76 224 88" stroke="#7fb3ff" stroke-width="1.4" fill="none"/>
    <g transform="translate(262 78)"><rect x="-12" y="-10" width="22" height="14" rx="2" fill="#333"/><circle cx="12" cy="-3" r="5" fill="#222" stroke="#555"/><path d="M-4 4 L-12 30 M-4 4 L4 30 M-4 4 V30" stroke="#555" stroke-width="1.4"/><circle cx="-8" cy="-6" r="1.4" fill="#ff3b47" class="e-blink"/></g>${_E.ground(104, "#0b1220")}`,
  basin: (g, o) => `${_E.bg(g, "#20324a", "#5e7896")}<rect x="40" y="10" width="240" height="70" fill="#e9edf2" opacity=".93"/>${Array.from({ length: 8 }, (_, i) => `<circle cx="${62 + (i % 4) * 60}" cy="${26 + Math.floor(i / 4) * 30}" r="7" fill="${["#2f6fb0", "#e07a2f", "#3ba776", "#c2457a"][i % 4]}" opacity=".35"/>`).join("")}
    <path d="M136 104 L140 66 H180 L184 104z" fill="#5b4636"/><rect x="134" y="62" width="52" height="6" fill="#7a5233"/>${_fig(160, 62, 1.25, o.pc)}
    ${_E.mic(146, 62, "#e5484d", 8, -14)}${_E.mic(154, 61, "#2f6fb0", 8, -5)}${_E.mic(166, 61, "#f2a900", 8, 5)}${_E.mic(174, 62, "#3ba776", 8, 14)}
    ${_E.flash(76, 56, 0, 0.9)}${_E.flash(252, 48, 1, 0.8)}${_E.flash(226, 84, 2, 0.6)}${_E.crowd(17, 40, 120, 110, 2, ["#333", "#444", "#555"])}${_E.crowd(18, 204, 286, 110, 2, ["#333", "#444", "#555"])}`,
  miting: (g, o) => `${_E.bg(g, "#2a3550", "#7a8fb0")}${_E.skyline(31, 76, "#4b5c78", 0.1, 34)}<rect x="104" y="52" width="112" height="22" fill="#3a3a3a"/><rect x="100" y="48" width="120" height="6" fill="${o.rc}"/><text x="160" y="67" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="Barlow Condensed" letter-spacing="1">${esc(o.txt || "")}</text>
    ${_fig(160, 48, 1.5, shade(o.rc, -0.3))}<g transform="translate(169 22) rotate(-24)"><path d="M0 0 L16 -6 V10z" fill="#e9e9e9"/><rect x="-4" y="-1.5" width="5" height="5" fill="#bbb"/></g><g class="e-blink"><path d="M190 12 q6 4 0 10 M196 8 q10 8 0 18" stroke="#fff" stroke-width="1.6" fill="none"/></g>
    ${_E.crowd(23, 36, 292, 104, 4)}${_E.pflag(64, 58, o.rc)}${_E.pflag(240, 60, o.rc)}`,
  reklam: (g, o) => `${_E.bg(g, "#2c3e57", "#a0b6cc")}${_E.skyline(37, 96, "#566b82", 0.2, 40)}<rect x="120" y="60" width="5" height="44" fill="#555"/><rect x="196" y="60" width="5" height="44" fill="#555"/>
    <rect x="78" y="12" width="166" height="54" fill="#fff"/><rect x="82" y="16" width="158" height="46" fill="${o.rc}"/><text x="${o.txt ? 161 : 140}" y="46" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Barlow Condensed" letter-spacing="1"${o.txt && o.txt.length > 15 ? ` textLength="146" lengthAdjust="spacingAndGlyphs"` : ""}>${esc(o.txt || "?")}</text>
    <path d="M78 66 l-8 8 M244 66 l8 8" stroke="#888" stroke-width="2"/><g class="e-blink"><circle cx="96" cy="70" r="2.6" fill="#ffd76a"/><circle cx="224" cy="70" r="2.6" fill="#ffd76a"/></g>${_E.ground(104, "#3a4552")}`,
  kultur: (g, o) => `${_E.bg(g, "#120c22", "#3c2468")}<g class="e-sweep" style="transform-origin:90px -6px"><path d="M90 -6 L64 96 H118z" fill="#ffd23f" opacity=".14"/></g><g class="e-sweep" style="transform-origin:230px -6px;animation-delay:-2s"><path d="M230 -6 L202 96 H258z" fill="#7fd1ff" opacity=".14"/></g>
    <rect x="60" y="6" width="200" height="6" fill="#444"/><rect x="60" y="6" width="5" height="70" fill="#444"/><rect x="255" y="6" width="5" height="70" fill="#444"/><rect x="70" y="70" width="180" height="10" fill="#2b2b2b"/>
    ${_fig(160, 70, 1.6, "#d6468f", "#e9b892", "#2b1a10")}<path d="M166 50 l12 -12 l2 2 l-12 12z" fill="#8a5a2b"/><ellipse cx="166" cy="56" rx="6" ry="4" fill="#b5651d"/>
    ${[[110, 40, 0], [214, 34, 1], [196, 50, 2]].map(([x, y, i]) => `<g transform="translate(${x} ${y})"><g class="e-rise" style="animation-delay:${-i * 0.8}s"><path d="M0 0 v-12 l8 -2 v12" stroke="#fff" stroke-width="1.6" fill="none"/><circle cx="-2" cy="0" r="2.6" fill="#fff"/><circle cx="6" cy="-2" r="2.6" fill="#fff"/></g></g>`).join("")}
    ${_E.crowd(29, 30, 300, 112, 3, ["#2a2140", "#33284d", "#3d2f5a"])}${[60, 104, 150, 210, 256].map((x, i) => `<path d="M${x} 96 l-3 -12 M${x + 2} 96 l4 -12" stroke="#3d2f5a" stroke-width="3" stroke-linecap="round" class="e-bob" style="animation-delay:${-i * 0.3}s"/>`).join("")}`,
  stadyum: (g, o) => `${_E.bg(g, "#0d1a2b", "#1d3a5c")}<path d="M0 30 Q160 0 320 30 V70 Q160 46 0 70z" fill="#2a3442"/>${_E.crowd(41, 0, 320, 58, 3, [o.pc, "#ffffff", shade(o.pc, -0.3), "#ffd23f"])}<path d="M0 70 Q160 50 320 70 V120 H0z" fill="#2e8b3a"/><path d="M0 84 Q160 66 320 84" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/><ellipse cx="160" cy="92" rx="30" ry="8" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/>
    ${[40, 120, 200, 280].map((x, i) => `<g transform="translate(${x} 8)"><rect x="-10" y="-4" width="20" height="8" fill="#ddd"/><path d="M-10 4 L-40 120 H40 L10 4z" fill="#fff" opacity=".05"/></g>`).join("")}${_E.smoke(70, 46, 0.9, 0, "#ff5a5a")}${_E.smoke(250, 44, 0.9, 1, "#ff5a5a")}
    <g transform="translate(160 66)"><path d="M-10 -22 h20 v6 a10 10 0 0 1 -20 0z" fill="#f5c400"/><path d="M-10 -20 q-7 0 -6 6 q1 4 6 4 M10 -20 q7 0 6 6 q-1 4 -6 4" stroke="#f5c400" stroke-width="2" fill="none"/><rect x="-2" y="-6" width="4" height="6" fill="#d9a400"/><rect x="-7" y="0" width="14" height="4" fill="#d9a400"/></g>`,
  podyum: (g, o) => `${_E.bg(g, "#1b3a5c", "#6c9cc8")}${[[126, 70, 34, "2", "#c0c7cf"], [160, 58, 46, "1", "#f5c400"], [194, 76, 28, "3", "#cd7f32"]].map(([x, y, h, n, c]) => `<rect x="${x - 17}" y="${y}" width="34" height="${h}" fill="#e9eef2"/><text x="${x}" y="${y + 16}" text-anchor="middle" font-size="14" font-weight="800" fill="${c}" font-family="Barlow Condensed">${n}</text>`).join("")}
    ${_fig(160, 58, 1.5, "#e30a17")}<circle cx="160" cy="45" r="3.2" fill="#f5c400"/><path d="M157 36 L160 45 L163 36" stroke="#2f6fb0" stroke-width="1.4" fill="none"/>${_fig(126, 70, 1.3, "#555")}${_fig(194, 76, 1.3, "#555")}
    ${_E.trflag(60, 28, 1.3)}${_E.trflag(238, 30, 1.1)}${Array.from({ length: 16 }, (_, i) => `<rect x="${40 + ((i * 53) % 240)}" y="${8 + ((i * 29) % 60)}" width="3" height="5" fill="${["#ffd23f", "#e5484d", "#fff", "#4dabff"][i % 4]}" class="e-rise" style="animation-delay:${-i * 0.3}s" transform="rotate(${i * 23} ${40 + ((i * 53) % 240)} ${8 + ((i * 29) % 60)})"/>`).join("")}${_E.ground(104, "#22364c")}`,
  turizm: (g) => `${_E.bg(g, "#4fb3e6", "#c9ecfb")}${_E.sun(64, 26, 11, "#fff3a6")}<path d="M0 62 Q160 56 320 62 V82 H0z" fill="#1e88c8"/><g class="e-wave"><path d="M-20 70 q10 -3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#bfe9ff" stroke-width="1.2" fill="none"/></g><path d="M0 80 Q160 72 320 82 V120 H0z" fill="#f3dca6"/>
    ${[[96, "#e5484d"], [150, "#f2a900"], [206, "#3ba776"]].map(([x, c]) => `<rect x="${x - 0.8}" y="70" width="1.6" height="26" fill="#8a6a4a"/><path d="M${x - 18} 72 Q${x} 56 ${x + 18} 72z" fill="${c}"/><rect x="${x + 4}" y="90" width="16" height="3" rx="1" fill="#fff"/>`).join("")}
    <rect x="240" y="28" width="40" height="34" fill="#fff"/>${_win(244, 32, 5, 4, 7, 7, 4, 4, 0.2, 61)}<g transform="translate(200 18) rotate(-8)"><path d="M-14 0 h24 l6 -3 v5 l-6 2 h-24z" fill="#fff"/><path d="M-4 -1 l-5 -6 h3 l6 6z" fill="#ddd"/></g><path d="M186 22 q-30 6 -60 2" stroke="#fff" stroke-width="1.2" fill="none" opacity=".7"/>`,
  kampus: (g, o) => `${_E.bg(g, "#5d87b3", "#cfe0ee")}<path d="M76 34 L160 12 L244 34z" fill="#efe9dd"/><rect x="80" y="34" width="160" height="5" fill="#ddd5c6"/>${[92, 116, 140, 166, 190, 214].map((x) => `<rect x="${x}" y="39" width="9" height="42" fill="#f6f1e7"/>`).join("")}<rect x="74" y="81" width="172" height="6" fill="#ddd5c6"/><rect x="68" y="87" width="184" height="6" fill="#cfc7b8"/>
    ${_E.crowd(47, 50, 270, 108, 2)}${_E.mic(160, 86, o.pc, 22, 0)}`,
  parti: (g, o) => `${_E.bg(g, "#24303d", "#4d6072")}<rect x="40" y="8" width="240" height="64" fill="${shade(o.pc, -0.45)}"/><rect x="40" y="8" width="240" height="64" fill="url(#${g}p)"/><defs><radialGradient id="${g}p" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="${o.pc}" stop-opacity=".9"/><stop offset="1" stop-color="${o.pc}" stop-opacity="0"/></radialGradient></defs>
    <circle cx="160" cy="36" r="17" fill="#fff" opacity=".95"/><circle cx="160" cy="36" r="13" fill="${o.pc}"/><text x="160" y="41" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="Barlow Condensed">${esc(o.short || "")}</text>
    ${[76, 104, 132, 188, 216, 244].map((x, i) => _fig(x, 88, 1.25, ["#2a3b5c", "#4a5560", "#6b5b95", "#2a3b5c", "#7a5233", "#4a5560"][i], ["#f0c6a0", "#c99572", "#e2b48c"][i % 3])).join("")}${_fig(160, 84, 1.45, "#1d2b36")}
    <path d="M50 88 H270 L262 104 H58z" fill="#6a4a32"/><path d="M50 88 H270" stroke="#8a6a4a" stroke-width="2"/>${[90, 130, 190, 230].map((x) => `<rect x="${x}" y="84" width="10" height="4" fill="#fff"/>`).join("")}`,
  aday: (g, o) => `${_E.bg(g, "#151c2b", "#334466")}<path d="M160 -10 L120 104 H200z" fill="#ffe9a8" opacity=".16"/><ellipse cx="160" cy="104" rx="40" ry="6" fill="#ffe9a8" opacity=".22"/>${_fig(160, 102, 2, o.pc)}
    ${[[100, 28], [226, 22], [120, 70], [210, 66], [80, 52], [244, 48]].map(([x, y], i) => `<path transform="translate(${x} ${y}) scale(${0.6 + (i % 3) * 0.25})" class="e-blink" style="animation-delay:${-i * 0.35}s" d="M0 -7 l2 4.4 l4.8 .5 l-3.6 3.2 l1 4.7 l-4.2 -2.4 l-4.2 2.4 l1 -4.7 l-3.6 -3.2 l4.8 -.5z" fill="#ffd23f"/>`).join("")}
    <g transform="translate(252 92)"><rect x="-14" y="-16" width="28" height="22" rx="2" fill="#e9eef2"/><rect x="-6" y="-17" width="12" height="2.4" fill="#333"/><rect x="-5" y="-26" width="10" height="12" fill="#fff" transform="rotate(8)"/><text x="0" y="0" text-anchor="middle" font-size="6" font-weight="800" fill="#333" font-family="Barlow Condensed">SANDIK</text></g>`,
  diplomasi: (g, o) => `${_E.bg(g, "#2a3a4a", "#6f8496")}${_E.cflag(64, 12, o.lf, 1.3) || _E.pflag(70, 14, o.pc, "#fff", 1.3)}${_E.cflag(212, 12, o.rf, 1.3) || _E.pflag(212, 14, o.rc, "#fff", 1.3)}
    <g transform="translate(160 56)"><path d="M-62 6 L-26 -6 L-6 -4 L4 4 L-10 8 L-20 4" fill="${o.pc}"/><path d="M-26 -6 L-8 -12 L8 -6 L14 2 L4 4 L-6 -4z" fill="#f0c6a0"/><path d="M62 6 L28 -8 L10 -10 L-2 -2 L6 6 L18 10" fill="${o.rc}"/><path d="M10 -10 L-4 -14 L-14 -8 L-10 -2 L4 4 L14 2z" fill="#e2b48c"/></g>
    <path d="M70 94 H250 L242 106 H78z" fill="#6a4a32"/><rect x="116" y="88" width="34" height="6" fill="#fff" transform="rotate(-4 133 91)"/><rect x="170" y="88" width="34" height="6" fill="#fff" transform="rotate(5 187 91)"/><path d="M190 84 l14 -6" stroke="#1d2b36" stroke-width="1.6"/>
    ${_E.flash(52, 70, 0, 0.6)}${_E.flash(270, 66, 1, 0.6)}`,
  meclis: (g, o) => `${_E.bg(g, "#6d8fb0", "#dbe6ef")}<rect x="40" y="40" width="240" height="44" fill="#e8e2d6"/><rect x="36" y="36" width="248" height="6" fill="#d1c9ba"/>${Array.from({ length: 15 }, (_, i) => `<rect x="${46 + i * 15.6}" y="44" width="6" height="40" fill="#f3efe6"/>`).join("")}<rect x="148" y="14" width="24" height="24" fill="#e8e2d6"/><rect x="152" y="18" width="16" height="16" fill="#d1c9ba"/>${_E.trflag(16, 30, 1.2)}
    <rect x="30" y="84" width="260" height="8" fill="#d1c9ba"/>${o.id === "vekil_transfer" ? `<g transform="translate(206 108)">${_fig(0, 0, 1.4, "#2a3b5c")}<rect x="7" y="-12" width="10" height="7" rx="1" fill="#6a4a32"/></g><path d="M226 98 h22 m-6 -5 l6 5 l-6 5" stroke="${o.rc}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` : _E.crowd(53, 80, 240, 110, 2, ["#2a3b5c", "#4a5560", "#1d2b36"])}${_E.ground(100, "#9aa6b0")}`,
  bagis: (g, o) => `${_E.bg(g, "#1c1a16", "#4a4232")}<g transform="translate(160 70)"><rect x="-50" y="-24" width="100" height="34" rx="4" fill="#2b2117"/><path d="M-50 -24 L-40 -48 H40 L50 -24z" fill="#3b2d1f"/><rect x="-46" y="-22" width="92" height="28" fill="#4a3a28"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${-42 + i * 12.4}" y="-30" width="11" height="22" rx="1" fill="#6fae6a"/><rect x="${-42 + i * 12.4}" y="-22" width="11" height="4" fill="#d8e9c9"/>`).join("")}<rect x="-12" y="-52" width="24" height="5" rx="2" fill="#1a140d"/></g>
    ${_coins(70, 104, 5)}${_coins(250, 104, 4)}<g transform="translate(236 34) rotate(12)"><rect x="-16" y="-10" width="32" height="20" fill="#efe6d2"/><path d="M-16 -10 L0 2 L16 -10" stroke="#c9bfa8" fill="none"/></g>`,
  anket: (g, o) => `${_E.bg(g, "#e9eef2", "#cfd8e0")}<rect x="54" y="14" width="160" height="80" rx="4" fill="#fff" stroke="#c9d2da"/>${[[70, 50, o.pc], [100, 30, o.rc], [130, 62, "#9aa6b0"], [160, 44, "#c2457a"], [190, 70, "#d6a400"]].map(([x, h, c]) => `<rect x="${x - 9}" y="${86 - h}" width="18" height="${h}" fill="${c}"/>`).join("")}<path d="M60 86 H208" stroke="#555"/>
    <text x="248" y="70" text-anchor="middle" font-size="64" font-weight="800" fill="#e5484d" font-family="Barlow Condensed" class="e-blink">?</text><g transform="translate(108 56) rotate(-20)"><circle r="16" fill="rgba(255,255,255,.35)" stroke="#333" stroke-width="3.2"/><rect x="14" y="-2.5" width="20" height="5" rx="2" fill="#333"/></g>`,
  kitap: (g, o) => `${_E.bg(g, "#5a4030", "#b08a63")}<rect x="40" y="88" width="240" height="32" fill="#6a4a32"/>${[[70, 70, 18, "#2f6fb0"], [92, 66, 22, o.pc], [118, 72, 16, "#c2457a"]].map(([x, y, h, c]) => `<rect x="${x}" y="${y}" width="22" height="${88 - y}" fill="${c}"/>`).join("")}
    <g transform="translate(176 88) rotate(-6)"><rect x="-26" y="-68" width="52" height="68" rx="2" fill="${o.pc}"/><rect x="-22" y="-64" width="44" height="60" fill="${shade(o.pc, -0.2)}"/><text x="0" y="-40" text-anchor="middle" font-size="9" font-weight="800" fill="#fff" font-family="Barlow Condensed">${esc(o.txt || "YARIN")}</text><rect x="-14" y="-30" width="28" height="18" rx="2" fill="#fff" opacity=".85"/><text x="0" y="-16" text-anchor="middle" font-size="6" fill="#333" font-family="Barlow Condensed">${esc(o.who || "")}</text></g>
    <g transform="translate(236 84)"><rect x="-8" y="-12" width="16" height="12" rx="2" fill="#f4f4f4"/><path d="M8 -9 q6 0 4 5 q-2 3 -4 2" stroke="#f4f4f4" stroke-width="2" fill="none"/><path d="M-3 -16 q-2 -4 0 -7 M3 -16 q-2 -4 0 -7" stroke="#fff" opacity=".6" stroke-width="1.2" fill="none"/></g>`,
  su: (g) => `${_E.bg(g, "#9fb7c8", "#e3ebf0")}${_E.skyline(57, 70, "#b9c6d0", 0.1, 30)}<rect x="96" y="40" width="10" height="36" fill="#8a9299"/><path d="M96 40 h42 v10 h-8 v-4 h-34z" fill="#aab2b9"/><rect x="128" y="36" width="12" height="6" rx="2" fill="#666"/><g class="e-rise" style="animation-duration:1.6s"><path d="M134 60 q-3 5 0 7 q3 -2 0 -7z" fill="#4dabff"/></g>
    ${[60, 74, 88, 196, 210].map((x, i) => `<rect x="${x}" y="88" width="12" height="16" rx="2" fill="${["#2f6fb0", "#e5484d", "#f2a900", "#3ba776", "#2f6fb0"][i]}"/><rect x="${x + 3}" y="85" width="6" height="4" fill="#333"/>`).join("")}
    <g transform="translate(250 104)"><rect x="-26" y="-22" width="40" height="20" rx="8" fill="#4c8bf5"/><rect x="14" y="-20" width="14" height="18" rx="2" fill="#e9eef2"/><circle cx="-16" cy="0" r="4" fill="#222"/><circle cx="18" cy="0" r="4" fill="#222"/><text x="-6" y="-8" text-anchor="middle" font-size="7" font-weight="800" fill="#fff" font-family="Barlow Condensed">SU</text></g>${_fig(170, 104, 1.2, "#c2457a")}${_E.ground(104, "#b9b1a3")}`,
  insaat: (g) => `${_E.bg(g, "#7fa6c6", "#e0ecf4")}${[[70, 40, 44], [130, 52, 40], [196, 30, 40]].map(([x, y, w], i) => `<rect x="${x}" y="${y}" width="${w}" height="${100 - y}" fill="${["#d9cfbe", "#c9d2da", "#e3d2bf"][i]}"/>${_win(x + 4, y + 4, Math.floor(w / 9), Math.floor((96 - y) / 10), 9, 10, 5, 6, 0.15, 71 + i)}`).join("")}<g stroke="#8d969e" stroke-width="1"><path d="M196 30 v70 M236 30 v70 M196 50 h40 M196 70 h40"/></g>
    <g stroke="#f5c400" stroke-width="2.6" fill="none"><path d="M252 104 V10 M200 12 H290 M252 10 l-8 8 M252 10 l8 8"/></g><path d="M222 12 v22" stroke="#fff" stroke-width="1"/><rect x="216" y="34" width="12" height="7" fill="#8d6e4a"/><rect x="282" y="12" width="10" height="12" fill="#55636e"/>
    <path d="M40 100 h50" stroke="#e5484d" stroke-width="5" stroke-dasharray="7 7"/>${_E.ground(100, "#a8998a")}`,
  belediye: (g, o) => `${_E.bg(g, "#5d7c96", "#cddbe6")}<rect x="70" y="34" width="150" height="62" fill="#ece4d6"/><path d="M110 34 a35 22 0 0 1 70 0z" fill="#d9cfbe"/>${_win(78, 46, 7, 3, 20, 14, 10, 8, 0.3, 81)}<rect x="135" y="76" width="20" height="20" fill="#7a5233"/>${_E.trflag(40, 40, 1.1)}
    ${o.txt ? `<g transform="translate(240 56) rotate(10)"><rect x="-26" y="-20" width="52" height="40" fill="#fffdf6"/>${[-12, -6, 0].map((y) => `<rect x="-20" y="${y}" width="40" height="2.6" fill="#ddd4c2"/>`).join("")}<g transform="rotate(-18)"><rect x="-24" y="-1" width="48" height="16" rx="2" fill="none" stroke="#d93c44" stroke-width="2.4"/><text x="0" y="12" text-anchor="middle" font-size="12" font-weight="800" fill="#d93c44" font-family="Barlow Condensed">${esc(o.txt)}</text></g></g>` : ""}${_E.ground(96, "#a7a196")}`,
  hastane: (g, o) => `${_E.bg(g, "#7aa6c8", "#e1ecf4")}<rect x="60" y="24" width="130" height="72" fill="#f4f6f8"/>${_win(68, 46, 8, 3, 15, 14, 9, 8, 0.25, 91)}<rect x="110" y="6" width="30" height="20" fill="#f4f6f8"/><rect x="121" y="9" width="8" height="15" fill="#e5484d"/><rect x="117.5" y="12.5" width="15" height="8" fill="#e5484d"/>
    <g transform="translate(236 98)"><rect x="-26" y="-20" width="46" height="20" rx="3" fill="#f4f4f4"/><rect x="20" y="-14" width="12" height="14" rx="2" fill="#f4f4f4"/><rect x="-6" y="-16" width="5" height="12" fill="#e5484d"/><rect x="-9.5" y="-12.5" width="12" height="5" fill="#e5484d"/><circle cx="-14" cy="0" r="4" fill="#222"/><circle cx="14" cy="0" r="4" fill="#222"/></g>${_E.siren(232, 76)}
    ${o.id === "salgin" ? Array.from({ length: 7 }, (_, i) => `<g transform="translate(${44 + i * 40} ${20 + ((i * 37) % 50)})"><g class="e-rise" style="animation-delay:${-i * 0.5}s"><circle r="5" fill="#7bd389" opacity=".7"/>${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${(Math.cos(a / 57.3) * 7).toFixed(1)}" cy="${(Math.sin(a / 57.3) * 7).toFixed(1)}" r="1.5" fill="#7bd389" opacity=".7"/>`).join("")}</g></g>`).join("") : o.id === "saglik" ? _E.crowd(97, 40, 200, 108, 2, ["#fff", "#e9eef2", "#7fd1ff"]) + _E.sign(100, 88, "ŞİDDETE HAYIR", "#fff", "#b2222b", -5, 0, 0) : `${_E.crowd(98, 40, 200, 108, 2)}${[70, 104, 150].map((x, i) => `<g transform="translate(${x} 90)"><rect x="-.6" y="0" width="1.2" height="10" fill="#3ba776"/><circle cy="-1" r="3.4" fill="${["#ff6b81", "#ffd23f", "#fff"][i]}"/></g>`).join("")}`}${_E.ground(96, "#a9b3bb")}`,
  enerji: (g) => `${_E.bg(g, "#1d2a3a", "#4a6380")}${_E.snow(9, 18)}<path d="M0 84 H140 V70 H320" stroke="#f2a900" stroke-width="7" fill="none"/><rect x="132" y="62" width="16" height="28" rx="2" fill="#d9a400"/><g transform="translate(100 60)">${_E.flame(0, 18, 0.9)}</g>
    <g transform="translate(200 46)"><rect x="-28" y="-26" width="56" height="46" rx="4" fill="#e9eef2"/><rect x="-22" y="-18" width="44" height="14" rx="2" fill="#111"/><text x="0" y="-7" text-anchor="middle" font-size="10" fill="#2ee67a" font-family="Courier New, monospace" class="e-blink">8.412,6</text><text x="0" y="12" text-anchor="middle" font-size="7" font-weight="800" fill="#555" font-family="Barlow Condensed">m³ DOĞALGAZ</text></g>
    <g transform="translate(262 86) rotate(8)"><rect x="-18" y="-24" width="36" height="34" fill="#fffdf6"/><text x="0" y="-10" text-anchor="middle" font-size="6.5" font-weight="800" fill="#555" font-family="Barlow Condensed">FATURA</text><text x="0" y="4" text-anchor="middle" font-size="10" font-weight="800" fill="#d93c44" font-family="Barlow Condensed">₺ 4.870</text></g>`,
  imza: (g, o) => `${_E.bg(g, "#3d5a73", "#a9c1d4")}${_E.skyline(71, 92, "#58718a", 0.15, 30)}
    <rect x="66" y="8" width="188" height="24" rx="5" fill="#0f1c27" opacity=".86"/><rect x="72" y="14" width="176" height="12" rx="6" fill="rgba(255,255,255,.14)"/><rect x="72" y="14" width="${Math.max(6, 176 * clamp(o.n || 0, 0, 1)).toFixed(0)}" height="12" rx="6" fill="${o.pc}"/><text x="160" y="24" text-anchor="middle" font-size="9" font-weight="800" fill="#fff" font-family="Barlow Condensed" letter-spacing=".8">${esc(o.txt || "")}</text>
    ${[[62, "#2f6fb0"], [80, "#c2457a"], [98, "#3ba776"], [116, "#e07a2f"], [134, "#6b5b95"]].map(([x, c], i) => _fig(x, 102, 1.25 - (i % 2) * 0.08, c, ["#f0c6a0", "#c99572", "#e2b48c"][i % 3])).join("")}
    ${_fig(222, 86, 1.35, o.pc)}<path d="M156 86 H268 L264 92 H160z" fill="#eef1f4"/><rect x="162" y="92" width="3" height="12" fill="#8a96a0"/><rect x="258" y="92" width="3" height="12" fill="#8a96a0"/><rect x="156" y="86" width="112" height="2" fill="${o.pc}"/>
    <g transform="translate(182 84) rotate(-8)"><rect x="-10" y="-8" width="20" height="9" fill="#fffdf6" stroke="#c9bfa8" stroke-width=".6"/><path d="M-7 -5 h11 M-7 -2.5 h8" stroke="#8a8a8a" stroke-width=".7"/><path d="M-6 -1 q3 -3 5 0 t5 -1" stroke="#1d4e9e" stroke-width=".9" fill="none"/></g><path d="M196 82 l10 -6" stroke="#1d2b36" stroke-width="1.6" stroke-linecap="round"/>
    ${_E.pflag(280, 56, o.pc, "#fff", 1.1)}${_E.ground(102, "#4b5966")}`,
  secim: (g, o) => `${_E.bg(g, "#1c2b40", "#5a7898")}${_E.skyline(83, 90, "#33475f", 0.25, 34)}${_E.trflag(26, 16, 1.2)}
    <g transform="translate(160 100)"><rect x="-36" y="-44" width="72" height="46" rx="3" fill="#eef2f5" opacity=".95"/><rect x="-36" y="-44" width="72" height="46" rx="3" fill="none" stroke="#b9c4cd" stroke-width="1.6"/><rect x="-40" y="-48" width="80" height="6" rx="2" fill="#d6dde3"/><rect x="-14" y="-47" width="28" height="3.4" rx="1.6" fill="#1d2b36"/><text x="0" y="-14" text-anchor="middle" font-size="12" font-weight="800" fill="#1d2b36" font-family="Barlow Condensed" letter-spacing="2" opacity=".8">SANDIK</text>
    <g class="e-bob"><g transform="translate(0 -60) rotate(-6)"><rect x="-10" y="-7" width="20" height="13" fill="#e9d9b5"/><path d="M-10 -7 l10 7 l10 -7" stroke="#b8a37a" stroke-width="1" fill="none"/></g></g></g>
    <g transform="translate(232 30)"><rect x="0" y="0" width="64" height="44" rx="3" fill="#0f1c27" opacity=".85"/>${[[o.pc, 30], [o.rc || "#9aa6b0", 22], ["#9aa6b0", 12]].map(([c, w], i) => `<rect x="6" y="${8 + i * 12}" width="${w + 20}" height="7" rx="2" fill="${c}"/>`).join("")}</g>
    ${_E.crowd(87, 0, 110, 116, 2)}${_E.crowd(88, 214, 320, 116, 2)}${_E.ground(110, "#15212f")}`,
  /* kapı kapı: mahallede gönüllüler */
  kapi: (g, o) => `${_E.bg(g, "#86b2d3", "#dce9f1")}${_E.sun(286, 20, 8, "#fff3c4")}
    <rect x="14" y="24" width="96" height="80" fill="#e3d7c3"/><rect x="10" y="20" width="104" height="6" fill="#cbbda5"/>${_win(22, 32, 5, 4, 18, 15, 10, 9, 0.25, 77)}<rect x="52" y="86" width="18" height="18" fill="#6a4a32"/>
    <path d="M126 54 L166 30 L206 54z" fill="#b5523b"/><rect x="132" y="54" width="68" height="50" fill="#f0e6d6"/><rect x="140" y="62" width="14" height="12" fill="#bfe3f5"/><rect x="178" y="62" width="14" height="12" fill="#bfe3f5"/><rect x="156" y="80" width="16" height="24" fill="#1d1712"/><rect x="171" y="80" width="5" height="24" fill="#2f6fb0" transform="skewY(8)" transform-origin="171 80"/>
    <path d="M214 58 L250 36 L286 58z" fill="#9c4a36"/><rect x="220" y="58" width="60" height="46" fill="#e9dcc6"/><rect x="228" y="66" width="12" height="11" fill="#bfe3f5"/><rect x="260" y="66" width="12" height="11" fill="#bfe3f5"/><rect x="243" y="82" width="14" height="22" fill="#3ba776"/>
    ${_fig(166, 102, 1.25, "#6b5b95", "#e2b48c", "#5a3a22")}${_fig(144, 106, 1.5, o.pc)}<rect x="150" y="84" width="9" height="11" rx="1" fill="#fff" transform="rotate(-12 154 90)"/><rect x="151" y="87" width="6" height="2" fill="${o.pc}" transform="rotate(-12 154 90)"/>
    ${_fig(88, 106, 1.35, o.pc, "#c99572", "#2b1a10")}<rect x="93" y="88" width="8" height="10" rx="1" fill="#f4efe4"/>
    <g transform="translate(176 66)"><rect x="-12" y="-9" width="24" height="13" rx="6.5" fill="#fff"/><path d="M-3 3 l-3 6 l7 -5z" fill="#fff"/>${[-5, 0, 5].map((x) => `<circle cx="${x}" cy="-2.5" r="1.6" fill="#555"/>`).join("")}</g>
    <rect x="0" y="104" width="320" height="6" fill="#b9c0c6"/>${_E.ground(110, "#5b656e")}`,
  /* il başkanlığı: kat sayısı teşkilat seviyesiyle büyür */
  ilbina: (g, o) => {
    const sign = `${o.short} ${o.txt || ""} İL BAŞKANLIĞI`, lv = o.lv || 0, fl = lv ? lv + 1 : 1, w = lv ? 100 + lv * 6 : 70, x0 = 160 - w / 2, top = 104 - fl * 13 - (lv ? 12 : 8);
    let s = `${_E.bg(g, "#41678a", "#c0d3e2")}${_E.skyline(91, 96, "#5d7a95", 0.2, 40)}`;
    if (!lv) return s + `<rect x="${x0}" y="${top}" width="${w}" height="${104 - top}" fill="#d8cdb9"/><rect x="${x0 + 8}" y="${top + 10}" width="${w - 16}" height="${104 - top - 10}" fill="#2b3640"/><rect x="${x0 + 12}" y="${top + 14}" width="${w - 24}" height="18" fill="#3f5060"/>
      <g transform="rotate(-8 160 ${top + 30})"><rect x="132" y="${top + 22}" width="56" height="16" fill="#fff6d6" stroke="#c8102e" stroke-width="1.5"/><text x="160" y="${top + 34}" text-anchor="middle" font-size="10" font-weight="800" fill="#c8102e" font-family="Barlow Condensed" letter-spacing="1">KİRALIK</text></g>${_E.ground(104, "#4b5966")}`;
    s += `<rect x="${x0}" y="${top}" width="${w}" height="${104 - top}" fill="#efe8dc"/><rect x="${x0 - 3}" y="${top - 3}" width="${w + 6}" height="4" fill="#cfc6b6"/>`;
    for (let f = 0; f < fl; f++) s += _win(x0 + 8, top + 6 + f * 13, Math.floor((w - 10) / 14), 1, 14, 0, 8, 8, 0.45, 31 + f);
    s += `<rect x="${x0 + 6}" y="${104 - 21}" width="${w - 12}" height="9" fill="${o.pc}"/><text x="160" y="${104 - 14.6}" text-anchor="middle" font-size="6.6" font-weight="800" fill="#fff" font-family="Barlow Condensed" letter-spacing=".6"${sign.length * 3.4 > w - 18 ? ` textLength="${w - 18}" lengthAdjust="spacingAndGlyphs"` : ""}>${esc(sign)}</text><rect x="152" y="${104 - 11}" width="16" height="11" fill="#2b2117"/>`;
    s += `${_E.pflag(x0 + 10, top - 30, o.pc, "#fff", 0.9)}${_E.trflag(x0 + w - 36, top - 30, 0.9)}${_fig(132, 106, 1.2, "#4a5560")}${_fig(190, 106, 1.25, o.pc)}`;
    if (o.build) s += `<g stroke="#e0a526" stroke-width="1.4" fill="none">${Array.from({ length: Math.ceil(w / 16) + 1 }, (_, i) => `<path d="M${x0 - 4 + i * 16} ${top - 16} V${top + 14}"/>`).join("")}<path d="M${x0 - 4} ${top - 8} H${x0 + w + 4} M${x0 - 4} ${top + 6} H${x0 + w + 4}"/></g><path d="M${x0 + w + 18} 104 V${top - 30} H${x0 + w - 40}" stroke="#e0a526" stroke-width="2.4" fill="none"/><path d="M${x0 + w - 30} ${top - 30} V${top - 18}" stroke="#555" stroke-width=".8"/><rect x="${x0 + w - 34}" y="${top - 18}" width="8" height="5" fill="#8a96a0"/>`;
    return s + _E.ground(104, "#4b5966");
  },
  futbol: null,
};
EV_ART.futbol = EV_ART.stadyum;

/* olay → sahne (ve sahnedeki yazılar) */
const EV_THEME = {
  deprem: ["deprem"], deprem_sonuc: ["insaat"], sel: ["sel"], yangin: ["yangin"], kar: ["kar"], kuraklik: ["kuraklik"],
  grev: ["fabrika", { txt: "GREV" }], fabrika: ["fabrika", { txt: "FABRİKAMIZ KAPANMASIN" }], fabrika_sonuc: ["fabrika", { txt: "SÖZ TUTULSUN" }], maden: ["maden"],
  ogrenci: ["eylem", { txt: ["BARINMA HAKKI", "YURT", "KİRA"], col: "#2f6fb0" }], emekli: ["eylem", { txt: ["EMEKLİ AÇ", "İKRAMİYE", "İNSANCA YAŞAM"], col: "#6b5b95" }],
  ogretmen: ["eylem", { txt: ["ATAMA BEKLİYORUZ", "ÖĞRETMEN", "ATAMA"], col: "#2f6fb0" }], kamu_grev: ["eylem", { txt: ["İŞ BIRAKIYORUZ", "MAAŞ", "HAK"], col: "#b2222b" }],
  belediye_grev: ["eylem", { txt: ["BELEDİYE İŞÇİSİ GREVDE", "MAAŞ", "İŞ"], col: "#e07a2f" }], esnaf: ["esnaf"], ciftci: ["ciftci"],
  kur: ["ekonomi"], banka: ["banka"], asgari: ["maas", { txt: "ASGARİ ÜCRET" }], rakip_vaat: ["maas", { txt: "BÜYÜK VAAT" }], vaat_hesap: ["maas", { txt: "VAADİN HESABI" }], ajans_zam: ["maas", { txt: "REKLAM FATURASI" }], dogalgaz: ["enerji"],
  skandal: ["skandal", { txt: "YOLSUZLUK!" }], anket_ifsa: ["skandal", { txt: "ANKET HİLESİ" }], bagisci_ifsa: ["skandal", { txt: "İHALE SKANDALI" }], bakan_skandal: ["skandal", { txt: "BAKAN İDDİASI" }],
  belediye_skandal: ["skandal", { txt: "BELEDİYEDE İDDİA" }], ihale_skandali: ["skandal", { txt: "İHALE SKANDALI" }], aday_skandal: ["skandal", { txt: "ADAY TARTIŞMASI" }], genc_sonuc: ["skandal", { txt: "ESKİ TVİTLER" }],
  imar_ifsa: ["belediye", { txt: "MAHKEMEDE" }], borc: ["belediye", { txt: "BORÇ" }], bakan_istifa: ["meclis"], imar: ["insaat"], su_kesintisi: ["su"],
  viral: ["sosyal", { txt: "2,4 Mn ▶" }], viral_video: ["sosyal", { txt: "3,1 Mn ▶" }], genc_yetenek: ["sosyal", { txt: "850 B ▶" }], yalan_haber: ["sahte"], hacker: ["hacker"],
  tv_davet: ["studyo", { txt: "AKŞAM GÜNDEMİ" }], rakip_gaf: ["studyo", { txt: "CANLI YAYIN", rival: true }], kadro_tv: ["studyo", { txt: "GÜNDEM ÖZEL" }], yayin_cezasi: ["studyo", { txt: "YAYIN CEZASI" }],
  yabanci_basin: ["basin"], rakip_saldiri: ["miting", { rival: true }], agresif_iddia: ["miting", { rival: true }], slogan_tartisma: ["reklam", { own: true }], karsi_kampanya: ["reklam", { rival: true, txt: "KARŞI KAMPANYA" }],
  festival: ["kultur"], sanatci: ["kultur"], hemsehri: ["kultur"], futbol: ["stadyum"], sporcu: ["podyum"], turizm: ["turizm"], universite: ["kampus"],
  transfer: ["parti"], il_kongre: ["parti"], kadro_kriz: ["parti"], kurultay_cagri: ["parti"], il_baskani: ["parti"], parti_degistirme: ["parti"], kurultay_rakibi: ["parti"], kurultay: ["hastane", { id: "lider" }], lider_saglik: ["hastane", { id: "lider" }], lider_veda: ["hastane", { id: "lider" }],
  yerel_aday: ["aday"], aday_belirleme: ["aday"], yukselen_yildiz: ["aday"],
  ittifak: ["diplomasi"], koalisyon_teklif: ["diplomasi"], koalisyon_kur: ["diplomasi"], rakip_ortak: ["diplomasi"], vekil_transfer: ["meclis", { id: "vekil_transfer", rival: true }],
  bagisci: ["bagis"], anket_teklif: ["anket"], kitap: ["kitap"], kitap_sonuc: ["kitap"], salgin: ["hastane", { id: "salgin" }], saglik: ["hastane", { id: "saglik" }],
};
const EV_ICON_THEME = { home: "insaat", drop: "su", tree: "yangin", sun: "kuraklik", factory: "fabrika", users: "parti", news: "skandal", phone: "sosyal", tv: "studyo", music: "kultur", coin: "maas", chart: "ekonomi", cap: "kampus", cross: "hastane", hand: "diplomasi", office: "belediye", scale: "meclis", megaphone: "miting", ballot: "aday", star: "aday", billboard: "reklam", bolt: "enerji", wheat: "ciftci", road: "kar", shop: "esnaf", trophy: "podyum", ball: "stadyum", pen: "kitap", crane: "insaat" };

/* olayla ilgili rakip parti: olay verisinde varsa o, yoksa en güçlü rakip */
function evRival(d) {
  const pid = d && (d.pid || d.r || d.p || d.from || d.with);
  if (pid && typeof pid === "string" && pid !== "p") { const P = S.parties.find((x) => x.id === pid); if (P) return P; }
  const sh = nationalShares();
  return S.parties.filter((p) => p.ai).sort((a, b) => sh[b.id] - sh[a.id])[0] || PL();
}
function eventSceneHTML(pe, v) {
  const P = PL(), [th0, extra = {}] = EV_THEME[pe.id] || [EV_ICON_THEME[v.icon] || "sehir"], th = v.theme || th0;
  const R = evRival(pe.d);
  // v.art: olaya göre değişen çizim ayrıntıları (ör. iki ülkenin bayrağı)
  const o = { pc: P.color, rc: R.color, short: P.short, id: pe.id, who: P.leader.name, txt: undefined, ...extra, ...(v.art || {}) };
  if (th === "kitap") o.txt = P.short;
  if (th === "miting" && !o.txt) o.txt = R.short;
  if (th === "reklam" && extra.own) { o.rc = P.color; o.txt = P.slogan ? P.slogan.toLocaleUpperCase("tr-TR").slice(0, 22) : P.short; }
  if (th === "studyo" && extra.rival) o.pc = R.color;
  const g = "evs" + ++EVN;
  const fn = EV_ART[th] || EV_ART.sehir;
  return `<svg class="ev-scene${sceneAnimOn() ? " anim" : ""}" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${fn(g, o)}</svg>`;
}

/* seçimden sonra: kararın ve etkisinin özeti ekranda */
function eventResultHTML(choice, before, msg) {
  const sh = nationalShares().p, dSup = (sh - before.sh) * 100, dMon = S.money - before.money, dAp = S.ap - before.ap;
  const chips = [];
  if (Math.abs(dSup) >= 0.05) chips.push(`<span class="${dSup > 0 ? "up" : "dn"}">Destek ${dSup > 0 ? "+" : "−"}${nfTR1.format(Math.abs(dSup))} puan</span>`);
  if (Math.abs(dMon) >= 0.05) chips.push(`<span class="${dMon > 0 ? "up" : "dn"}">Hazine ${dMon > 0 ? "+" : "−"}${fmtMoney(Math.abs(dMon))}</span>`);
  if (dAp) chips.push(`<span class="dn">${dAp > 0 ? "+" : "−"}${Math.abs(dAp)} eylem</span>`);
  const mood = dSup > 0.05 ? "mutlu" : dSup < -0.05 ? "uzgun" : "dusunceli";
  return { mood, html: `<div class="tv-res"><small>Kararın</small><b>${esc(choice.t)}</b>${chips.length ? `<div class="tv-chips">${chips.join("")}</div>` : ""}<p>${esc(msg)}</p><em>Devam etmek için dokun</em></div>` };
}

/* ---------- Durağan sahneler: Ülke kartları ve haber akışı ---------- */
/* sahneyi animasyonsuz çizer (kartlarda boyama maliyeti olmasın) */
function sceneArt(th, extra = {}, cls = "") {
  const P = PL();
  const o = { pc: P.color, rc: P.color, short: P.short, who: P.leader.name, ...extra };
  const g = "evs" + ++EVN;
  _E.lite = true;
  try { return `<svg class="ev-scene still${cls ? " " + cls : ""}" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(EV_ART[th] || EV_ART.sehir)(g, o)}</svg>`; }
  finally { _E.lite = false; }
}
function natArt(id) {
  const P = PL();
  const slogan = P.slogan ? P.slogan.toLocaleUpperCase("tr-TR").slice(0, 22) : P.short;
  const m = {
    tv: ["studyo", { txt: "MÜNAZARA", rc: "#2f6fb0" }],
    reklam: ["reklam", { rc: P.color, txt: slogan }],
    sosyal: ["sosyal"],
    kongre: ["miting", { rc: P.color, txt: "BÜYÜK KONGRE" }],
    bagis: ["bagis"],
    imza: ["imza", { n: S.sigs / 100000, txt: `${fmtInt(Math.min(S.sigs, 100000))} / 100.000 İMZA` }],
    beyanname: ["kapi"],
  }[id] || ["sehir"];
  return sceneArt(m[0], m[1]);
}
/* haber türü → sahne */
const NEWS_ART = { meclis: "meclis", miting: "miting", rakip: "basin", parti: "parti", anket: "anket", ekonomi: "ekonomi", secim: "secim", uyari: "sehir", yatirim: "insaat", iktidar: "diplomasi", medya: "studyo", basarim: "podyum", dunya: "diplomasi" };
const NEWS_KIND = { meclis: "Meclis", miting: "Miting", rakip: "Rakipler", parti: "Parti", anket: "Anket", ekonomi: "Ekonomi", secim: "Seçim", uyari: "Uyarı", yatirim: "Yatırım", iktidar: "İktidar", medya: "Medya", basarim: "Başarı", dunya: "Dünya" };
function newsArt(n) {
  const th = NEWS_ART[n.kind] || "sehir";
  const ex = { txt: th === "miting" ? PL().short : th === "studyo" ? "GÜNDEM" : undefined };
  if (th === "meclis" || th === "diplomasi") ex.rc = "#2f6fb0";
  /* dünya haberi: Türkiye bayrağı ile haberde adı geçen ülkenin bayrağı */
  if (n.kind === "dunya" && typeof newsCountry === "function") { const c = newsCountry(n.txt); if (c) { ex.lf = "TUR"; ex.rf = c; } }
  if (th === "basin") ex.pc = "#4a5560";
  return sceneArt(th, ex);
}
/* il dosyası kampanya kartlarının çizimleri */
function provActArt(a, id) {
  const P = PL(), ps = S.prov[id], nm = PROVS[id].name.toLocaleUpperCase("tr-TR");
  if (a === "rally") return sceneArt("miting", { rc: P.color, txt: P.short });
  if (a === "door") return sceneArt("kapi");
  if (a === "ad") return sceneArt("reklam", { rc: P.color, txt: `${P.short} · ${nm}` });
  return sceneArt("ilbina", { lv: Math.min(5, ps.off + (ps.offP ? 1 : 0)), build: !!ps.offP, txt: nm });
}

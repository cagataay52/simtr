/* SANDIK — parti bayrağı, amblem ve logo çizimi.
   Amblemler 100x100 kutuda çizilir. */

function starPath(cx, cy, R, r, n = 5, rot = -90) {
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180, rr = i % 2 ? r : R;
    d += (i ? "L" : "M") + (cx + Math.cos(a) * rr).toFixed(2) + "," + (cy + Math.sin(a) * rr).toFixed(2);
  }
  return d + "Z";
}

function emblemSVG(name, c) {
  const f = `fill="${c}"`, st = `stroke="${c}"`;
  switch (name) {
    case "yildiz": return `<path d="${starPath(50, 53, 46, 19)}" ${f}/>`;
    case "gunes": {
      let r = "";
      for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; r += `M${50 + Math.cos(a) * 28},${50 + Math.sin(a) * 28} L${50 + Math.cos(a + 0.1) * 47},${50 + Math.sin(a + 0.1) * 47} L${50 + Math.cos(a - 0.1) * 47},${50 + Math.sin(a - 0.1) * 47}Z`; }
      return `<circle cx="50" cy="50" r="22" ${f}/><path d="${r}" ${f}/>`;
    }
    case "lale": return `<path d="M50,92 L50,56" ${st} stroke-width="6" stroke-linecap="round"/><path d="M50,78 C36,74 28,64 26,54 C38,56 46,64 50,74" ${f}/><path d="M50,62 C36,60 30,40 34,18 C42,26 46,34 50,40 C54,34 58,26 66,18 C70,40 64,60 50,62 Z" ${f}/><path d="M50,62 C44,48 44,28 50,10 C56,28 56,48 50,62 Z" ${f} opacity=".75"/>`;
    case "zeytin": {
      let l = "";
      const pts = [[30, 70, -40], [38, 58, -30], [46, 46, -20], [54, 34, -10], [62, 24, 0], [42, 76, 40], [52, 64, 50], [60, 52, 60], [68, 40, 70]];
      for (const [x, y, a] of pts) l += `<ellipse cx="${x}" cy="${y}" rx="11" ry="5" transform="rotate(${a} ${x} ${y})" ${f}/>`;
      return `<path d="M22,88 C40,70 56,44 72,14" ${st} stroke-width="4.5" fill="none" stroke-linecap="round"/>${l}<circle cx="72" cy="62" r="6" ${f}/>`;
    }
    case "basak": {
      let g = "";
      for (let i = 0; i < 6; i++) { const y = 18 + i * 10; g += `<ellipse cx="42" cy="${y + 4}" rx="6" ry="10" transform="rotate(-30 42 ${y + 4})" ${f}/><ellipse cx="58" cy="${y + 4}" rx="6" ry="10" transform="rotate(30 58 ${y + 4})" ${f}/>`; }
      return `<path d="M50,96 L50,12" ${st} stroke-width="5" stroke-linecap="round"/>${g}<ellipse cx="50" cy="12" rx="5" ry="9" ${f}/>`;
    }
    case "mesale": return `<path d="M38,44 L62,44 L56,56 L44,56 Z" ${f}/><path d="M44,58 L56,58 L52,96 L48,96 Z" ${f}/><path d="M50,40 C36,34 38,20 46,6 C46,18 54,18 54,10 C64,20 66,34 50,40 Z" ${f}/>`;
    case "agac": return `<path d="M46,96 L46,62 L54,62 L54,96 Z" ${f}/><circle cx="50" cy="38" r="26" ${f}/><circle cx="30" cy="54" r="16" ${f}/><circle cx="70" cy="54" r="16" ${f}/>`;
    case "kus": return `<path d="M8,48 C22,34 36,34 50,50 C62,30 78,22 94,24 C80,30 70,40 62,58 C56,70 44,76 32,74 C42,68 46,62 46,58 C34,50 22,46 8,48 Z" ${f}/>`;
    case "kalp": return `<path d="M50,88 C20,66 8,50 8,32 C8,18 20,8 32,8 C40,8 46,12 50,20 C54,12 60,8 68,8 C80,8 92,18 92,32 C92,50 80,66 50,88 Z" ${f}/>`;
    case "disli": {
      let t = "";
      for (let i = 0; i < 10; i++) t += `<rect x="44" y="4" width="12" height="16" rx="2" transform="rotate(${i * 36} 50 50)"/>`;
      return `<g ${f}>${t}<path fill-rule="evenodd" d="M50,17 a33,33 0 1 0 0.1,0 Z M50,37 a13,13 0 1 1 -0.1,0 Z"/></g>`;
    }
    case "kalkan": return `<path d="M50,6 L88,18 C88,54 76,78 50,96 C24,78 12,54 12,18 Z" ${f}/>`;
    case "dag": return `<path d="M4,86 L36,30 L50,50 L64,22 L96,86 Z" ${f}/><path d="M58,32 L64,22 L70,32 L64,36 Z" fill="#fff" opacity=".55"/>`;
    case "kitap": return `<path d="M50,26 C40,18 24,16 8,18 L8,80 C24,78 40,80 50,88 Z" ${f}/><path d="M50,26 C60,18 76,16 92,18 L92,80 C76,78 60,80 50,88 Z" ${f} opacity=".85"/>`;
    case "yaprak": return `<path d="M14,86 C10,46 40,12 90,10 C90,58 62,90 22,86 Z" ${f}/><path d="M18,82 C38,60 56,42 76,24" stroke="#000" stroke-opacity=".25" stroke-width="3" fill="none"/>`;
    case "defne": {
      let l = "";
      for (let i = 0; i < 7; i++) {
        const a = (200 + i * 19) * Math.PI / 180, x = 50 + Math.cos(a) * 36, y = 52 - Math.sin(a) * 36;
        const b = (340 - i * 19) * Math.PI / 180, x2 = 50 + Math.cos(b) * 36, y2 = 52 - Math.sin(b) * 36;
        l += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="9" ry="4.5" transform="rotate(${(-200 - i * 19 + 90 + 30).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" ${f}/><ellipse cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" rx="9" ry="4.5" transform="rotate(${(-(340 - i * 19) + 90 - 30).toFixed(0)} ${x2.toFixed(1)} ${y2.toFixed(1)})" ${f}/>`;
      }
      return `${l}<path d="${starPath(50, 52, 17, 7)}" ${f}/>`;
    }
    case "ok": return `<path d="M8,84 L36,56 L52,68 L80,32" ${st} stroke-width="11" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M62,22 L94,16 L88,48 Z" ${f}/>`;
    case "el": return `<circle cx="30" cy="26" r="11" ${f}/><circle cx="70" cy="26" r="11" ${f}/><path d="M14,92 L14,58 C14,44 22,40 30,40 C38,40 44,44 46,52 L50,62 L54,52 C56,44 62,40 70,40 C78,40 86,44 86,58 L86,92 L72,92 L72,64 L56,78 L44,78 L28,64 L28,92 Z" ${f}/>`;
    default: return "";
  }
}

/* Bayrak: cfg {pattern, emblem, emPos, emSize}, renkler [c1, c2, c3] */
function renderFlag(cfg, colors, opts = {}) {
  const [c1, c2, c3] = colors;
  const W = 300, H = 200, id = uid("fl");
  let bg = "";
  switch (cfg.pattern) {
    case "yatay2": bg = `<rect width="300" height="200" fill="${c1}"/><rect y="100" width="300" height="100" fill="${c2}"/>`; break;
    case "yatay3": bg = `<rect width="300" height="200" fill="${c1}"/><rect y="62" width="300" height="76" fill="${c2}"/>`; break;
    case "dikey3": bg = `<rect width="300" height="200" fill="${c1}"/><rect x="100" width="100" height="200" fill="${c2}"/>`; break;
    case "kanton": bg = `<rect width="300" height="200" fill="${c1}"/><rect width="130" height="110" fill="${shade(c1, -0.28)}"/><rect y="110" width="300" height="10" fill="${c2}"/><rect x="130" width="10" height="120" fill="${c2}"/>`; break;
    case "capraz": bg = `<rect width="300" height="200" fill="${c1}"/><path d="M0,200 L0,150 L230,0 L300,0 L300,50 L70,200 Z" fill="${c2}"/>`; break;
    case "ucgen": bg = `<rect width="300" height="200" fill="${c1}"/><path d="M0,0 L150,100 L0,200 Z" fill="${c2}"/>`; break;
    case "cerceve": bg = `<rect width="300" height="200" fill="${c2}"/><rect x="18" y="18" width="264" height="164" fill="${c1}"/>`; break;
    case "gunes": {
      let r = "";
      for (let i = 0; i < 24; i += 2) { const a1 = (i * 15 * Math.PI) / 180, a2 = ((i + 1) * 15 * Math.PI) / 180; r += `M150,100 L${150 + Math.cos(a1) * 400},${100 + Math.sin(a1) * 400} L${150 + Math.cos(a2) * 400},${100 + Math.sin(a2) * 400}Z`; }
      bg = `<rect width="300" height="200" fill="${c1}"/><path d="${r}" fill="${c2}" opacity=".22"/>`; break;
    }
    case "dalga": bg = `<rect width="300" height="200" fill="${c1}"/><path d="M0,140 C50,118 100,162 150,140 C200,118 250,162 300,140 L300,200 L0,200 Z" fill="${c2}"/><path d="M0,160 C50,138 100,182 150,160 C200,138 250,182 300,160 L300,200 L0,200 Z" fill="${shade(c1, -0.2)}" opacity=".9"/>`; break;
    case "serit": bg = `<rect width="300" height="200" fill="${c1}"/><rect y="150" width="300" height="12" fill="${c2}"/><rect y="172" width="300" height="12" fill="${c2}"/>`; break;
    case "daire": bg = `<rect width="300" height="200" fill="${c1}"/><circle cx="150" cy="100" r="70" fill="${c2}"/>`; break;
    default: bg = `<rect width="300" height="200" fill="${c1}"/>`;
  }
  // amblem konumu ve rengi
  let ex = 150, ey = 100, es = 96 * (cfg.emSize || 1);
  if (cfg.emPos === "kanton") { ex = 65; ey = 55; es *= 0.72; }
  if (cfg.emPos === "sol") { ex = 78; ey = 100; }
  // arka plan ile kontrast: amblem c3; ama daire/çerçeve gibi desenlerde zemin değişir
  let emC = c3;
  if (cfg.pattern === "daire" && cfg.emPos !== "kanton") emC = colorDist(c3, c2) < 120 ? c1 : c3;
  if (cfg.pattern === "ucgen" && cfg.emPos === "sol") emC = colorDist(c3, c2) < 120 ? c1 : c3;
  const em = cfg.emblem && cfg.emblem !== "yok" ? `<g transform="translate(${ex - es / 2} ${ey - es / 2}) scale(${es / 100})">${emblemSVG(cfg.emblem, emC)}</g>` : "";
  const wave = opts.wave
    ? `<defs><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".25" stop-color="#fff" stop-opacity=".14"/><stop offset=".5" stop-color="#000" stop-opacity=".12"/><stop offset=".75" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient></defs>`
    : "";
  const sheen = opts.wave ? `<rect width="300" height="200" fill="url(#${id}g)"/>` : "";
  const r = opts.round ?? 6;
  return `<svg class="flag" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Parti bayrağı" ${opts.w ? `width="${opts.w}"` : ""}>${wave}<clipPath id="${id}c"><rect width="300" height="200" rx="${r * 3}"/></clipPath><g clip-path="url(#${id}c)">${bg}${em}${sheen}</g></svg>`;
}

/* Yuvarlak parti logosu */
function renderLogo(p, size = 40) {
  const id = uid("lg");
  const c1 = p.color, c2 = p.c2 || "#fff";
  const em = p.flag && p.flag.emblem && p.flag.emblem !== "yok" ? p.flag.emblem : null;
  const emC = colorDist(c2, c1) < 90 ? readableOn(c1) : c2;
  return `<svg class="logo" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><defs><radialGradient id="${id}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${shade(c1, 0.22)}"/><stop offset="1" stop-color="${shade(c1, -0.22)}"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#${id})"/><circle cx="50" cy="50" r="43" fill="none" stroke="${emC}" stroke-opacity=".55" stroke-width="2"/>${em ? `<g transform="translate(22 22) scale(.56)">${emblemSVG(em, emC)}</g>` : `<text x="50" y="60" text-anchor="middle" font-size="30" font-weight="800" fill="${emC}" font-family="Barlow Condensed, sans-serif">${esc((p.short || "").slice(0, 3))}</text>`}</svg>`;
}

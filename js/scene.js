/* SANDIK — il dosyası için yordamsal şehir silüeti.
   Nüfus, kalkınma, coğrafya ve tamamlanan yatırımlar sahneye yansır. */

function renderCityScene(id, opts = {}) {
  const st = PROVS[id], ps = S.prov[id];
  const W = 400, H = 170, sid = uid("sc");
  let seed = id * 7919 + 17;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const m = S.date.m;
  const season = m === 11 || m <= 1 ? 0 : m <= 4 ? 1 : m <= 7 ? 2 : 3;
  const skies = [["#8fb0c8", "#dde7ee"], ["#6fb7e3", "#e3f2f6"], ["#3f9fdc", "#fbe3bb"], ["#6894bd", "#f1cfa0"]];
  const [sk1, sk2] = skies[season];
  const coastal = st.tags.includes("S");
  const east = st.reg >= 5 || st.reg === 3;
  const base = coastal ? 126 : 136;
  const done = ps.done || {};
  const has = (k) => (done[k] || 0) > 0;
  const mayorP = ps.mayor ? party(ps.mayor) : null;
  const pop = st.pop, dev = ps.dev;

  let s = `<svg class="scene" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(st.name)} silüeti"><defs>
  <linearGradient id="${sid}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sk1}"/><stop offset="1" stop-color="${sk2}"/></linearGradient>
  <linearGradient id="${sid}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f7fa8"/><stop offset="1" stop-color="#174a66"/></linearGradient>
  <linearGradient id="${sid}bld" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e4da"/><stop offset="1" stop-color="#b9b3a8"/></linearGradient>
  <linearGradient id="${sid}far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(sk1, "#5b7486", 0.55)}"/><stop offset="1" stop-color="${mix(sk2, "#7d8f99", 0.5)}"/></linearGradient>
  </defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#${sid}sky)"/>`;
  s += `<circle cx="${300 + r() * 60}" cy="${30 + r() * 14}" r="15" fill="#fff8de" opacity=".85"/>`;
  // bulutlar
  for (let i = 0; i < 3; i++) {
    const cx = r() * W, cy = 18 + r() * 30, w = 30 + r() * 40;
    s += `<g fill="#fff" opacity="${0.35 + r() * 0.3}"><ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="7"/><ellipse cx="${cx - w * 0.18}" cy="${cy - 5}" rx="${w / 4}" ry="7"/><ellipse cx="${cx + w * 0.15}" cy="${cy - 4}" rx="${w / 5}" ry="6"/></g>`;
  }
  if (has("havalimani")) s += `<g transform="translate(${70 + r() * 60} ${26}) rotate(-8)" fill="#fdfdfd"><path d="M0,0 L34,0 C38,0 40,2 40,3 C40,4 38,5 34,5 L0,5 Z"/><path d="M14,2 L4,-10 L9,-10 L24,2 Z"/><path d="M14,4 L6,14 L11,14 L24,4 Z"/><path d="M0,0 L-4,-8 L1,-8 L5,1 Z"/></g>`;

  // uzak dağlar / tepeler
  let d = `M0,${base - 10}`, caps = "";
  const peaks = east ? 6 : 9, step = W / peaks;
  for (let i = 0; i <= peaks; i++) {
    const x = i * step, y = base - (east ? 46 + r() * 40 : 18 + r() * 22), v = y + (east ? 20 : 8);
    d += ` L${x - step / 2},${v} L${x},${y}`;
    // karlı zirveler (doğuda, yaz dışında)
    if (east && season !== 2) {
      const sl = (step / 2) / (v - y) * 9;
      caps += `M${x - sl},${y + 9} L${x},${y} L${x + sl},${y + 9} L${x + sl * 0.3},${y + 6} L${x - sl * 0.2},${y + 9.5} Z`;
    }
  }
  d += ` L${W},${base} L0,${base} Z`;
  s += `<path d="${d}" fill="url(#${sid}far)" opacity=".9"/>`;
  if (caps) s += `<path d="${caps}" fill="#fff" opacity=".85"/>`;
  if (has("enerji")) {
    for (let i = 0; i < 3; i++) {
      const x = 30 + i * 26, y = base - 38 - i * 4;
      s += `<g stroke="#f4f4f4" stroke-width="1.6" stroke-linecap="round"><path d="M${x},${y} L${x},${y + 34}"/><path d="M${x},${y} L${x + 9},${y - 6}M${x},${y} L${x - 9},${y - 6}M${x},${y} L${x},${y + 11}" stroke-width="1.3"/></g>`;
    }
  }
  if (has("sulama")) s += `<path d="M${W - 120},${base - 30} L${W - 60},${base - 30} L${W - 52},${base} L${W - 128},${base} Z" fill="#cfd2cc"/><rect x="${W - 120}" y="${base - 38}" width="60" height="8" fill="#5aa3c9"/>`;

  // deniz
  if (coastal) {
    s += `<rect y="${base}" width="${W}" height="${H - base}" fill="url(#${sid}sea)"/>`;
    for (let i = 0; i < 7; i++) { const y = base + 8 + i * 6, x = r() * W; s += `<path d="M${x},${y} q6,-3 12,0 t12,0" stroke="#fff" stroke-opacity=".3" fill="none"/>`; }
    if (st.tags.includes("U") || id === 34) s += `<g transform="translate(${40 + r() * 80} ${base + 16})"><path d="M0,0 L40,0 L34,8 L5,8 Z" fill="#f7f7f7"/><rect x="12" y="-6" width="16" height="6" fill="#e9e9e9"/><rect x="18" y="-12" width="3" height="6" fill="#d33"/></g>`;
  }
  if (id === 34) {
    // boğaz köprüsü
    s += `<g stroke="#e8edf1" fill="none"><path d="M10,${base - 4} L390,${base - 4}" stroke-width="3"/><path d="M120,${base - 4} L120,${base - 62} M280,${base - 4} L280,${base - 62}" stroke-width="4"/><path d="M10,${base - 30} Q120,${base - 62} 120,${base - 62} Q200,${base - 10} 280,${base - 62} Q330,${base - 40} 390,${base - 30}" stroke-width="1.4"/></g>`;
  }

  // binalar (uzak sıra)
  const n = Math.round(8 + dev / 8 + Math.log(pop) * 1.5);
  const hMax = 26 + dev * 0.5 + (pop > 2000 ? 26 : pop > 900 ? 12 : 0);
  let x = 6;
  let far = "";
  while (x < W - 6) {
    const w = 12 + r() * 16, h = 14 + r() * hMax * 0.75;
    far += `<rect x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`;
    x += w + r() * 4;
  }
  s += `<g fill="${mix(sk2, "#6d7c86", 0.6)}" opacity=".85">${far}</g>`;

  // cami silüeti
  const mx = 150 + r() * 80, mw = 52;
  s += `<g fill="${mix(sk2, "#596a75", 0.75)}"><path d="M${mx},${base} L${mx},${base - 20} L${mx + mw},${base - 20} L${mx + mw},${base} Z"/><path d="M${mx + 8},${base - 20} A18,18 0 0 1 ${mx + mw - 8},${base - 20} Z"/><rect x="${mx + mw / 2 - 1}" y="${base - 46}" width="2" height="8"/>`;
  for (const mmx of id === 34 ? [mx - 10, mx - 4, mx + mw + 2, mx + mw + 8] : [mx - 6, mx + mw + 4]) s += `<rect x="${mmx}" y="${base - 58}" width="3.6" height="58"/><path d="M${mmx - 0.6},${base - 58} L${mmx + 1.8},${base - 70} L${mmx + 4.2},${base - 58} Z"/>`;
  s += `</g>`;

  // yakın sıra binalar + pencereler
  x = 2;
  let near = "", win = "";
  const nearCount = Math.round(n * 0.7);
  for (let i = 0; i < nearCount && x < W; i++) {
    const w = 16 + r() * 20, h = 10 + r() * hMax * (0.35 + r() * 0.6);
    if (Math.abs(x + w / 2 - (mx + mw / 2)) < 40 && h > 26) { x += w * 0.6; continue; }
    const shadeC = mix("#ece6db", "#8f9aa1", r() * 0.6);
    near += `<rect x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${shadeC}"/><rect x="${(x + w - 3).toFixed(1)}" y="${(base - h).toFixed(1)}" width="3" height="${h.toFixed(1)}" fill="#000" opacity=".12"/>`;
    for (let wy = base - h + 4; wy < base - 4; wy += 6) for (let wx = x + 3; wx < x + w - 5; wx += 5) if (r() < 0.55) win += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="2.2" height="3" />`;
    x += w + 1 + r() * 6;
  }
  s += `<g>${near}</g><g fill="#3d5566" opacity=".5">${win}</g>`;

  // yatırımlar: bina simgeleri
  const slots = [];
  const addB = (svg) => slots.push(svg);
  if (has("hastane")) addB((x) => `<rect x="${x}" y="${base - 34}" width="34" height="34" fill="#f4f6f7"/><rect x="${x + 13}" y="${base - 30}" width="8" height="20" fill="#e23"/><rect x="${x + 7}" y="${base - 24}" width="20" height="8" fill="#e23"/>`);
  if (has("universite")) addB((x) => `<path d="M${x - 2},${base - 26} L${x + 20},${base - 38} L${x + 42},${base - 26} Z" fill="#e7dfcf"/><rect x="${x}" y="${base - 26}" width="40" height="26" fill="#efe8da"/>${[4, 12, 20, 28, 36].map((c) => `<rect x="${x + c - 1}" y="${base - 24}" width="3" height="22" fill="#cdbfa6"/>`).join("")}`);
  if (has("konut")) addB((x) => `<rect x="${x}" y="${base - 54}" width="16" height="54" fill="#d9e2e8"/><rect x="${x + 18}" y="${base - 46}" width="16" height="46" fill="#cfd9df"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${x + 3}" y="${base - 50 + i * 6}" width="10" height="2" fill="#7f99ab"/><rect x="${x + 21}" y="${base - 42 + i * 5}" width="10" height="2" fill="#7f99ab"/>`).join("")}`);
  if (has("kultur")) addB((x) => `<rect x="${x}" y="${base - 22}" width="36" height="22" fill="#e9d9c0"/><path d="M${x - 2},${base - 22} L${x + 18},${base - 32} L${x + 38},${base - 22} Z" fill="#c95b4f"/>`);
  if (has("spor")) addB((x) => `<ellipse cx="${x + 22}" cy="${base - 8}" rx="24" ry="10" fill="#dfe6ea"/><ellipse cx="${x + 22}" cy="${base - 10}" rx="18" ry="5" fill="#4caf50"/>`);
  if (has("osb")) addB((x) => `<path d="M${x},${base} L${x},${base - 18} L${x + 10},${base - 12} L${x + 10},${base - 18} L${x + 20},${base - 12} L${x + 20},${base - 18} L${x + 30},${base - 12} L${x + 30},${base} Z" fill="#b9b2a5"/><rect x="${x + 32}" y="${base - 40}" width="5" height="40" fill="#9a8f80"/><circle cx="${x + 36}" cy="${base - 46}" r="4" fill="#fff" opacity=".6"/><circle cx="${x + 40}" cy="${base - 52}" r="5" fill="#fff" opacity=".45"/>`);
  if (has("kres")) addB((x) => `<rect x="${x}" y="${base - 16}" width="22" height="16" fill="#ffd166"/><path d="M${x - 2},${base - 16} L${x + 11},${base - 25} L${x + 24},${base - 16} Z" fill="#ef476f"/><circle cx="${x + 11}" cy="${base - 9}" r="3" fill="#118ab2"/>`);
  if (has("akilli")) addB((x) => `<rect x="${x + 8}" y="${base - 48}" width="3" height="48" fill="#8aa"/><path d="M${x + 2},${base - 50} a8,8 0 0 1 15,0 M${x - 2},${base - 54} a13,13 0 0 1 23,0" stroke="#3bd1ff" stroke-width="1.4" fill="none"/>`);
  if (has("genclikm")) addB((x) => `<rect x="${x}" y="${base - 18}" width="26" height="18" fill="#f0ece4"/><path d="M${x + 13},${base - 18} L${x + 13},${base - 34}" stroke="#555" stroke-width="1"/><path d="M${x + 13},${base - 34} L${x + 24},${base - 31} L${x + 13},${base - 28} Z" fill="${PL().color}"/>`);
  if (has("kooperatif")) addB((x) => `<rect x="${x}" y="${base - 16}" width="24" height="16" fill="#b5523b"/><path d="M${x - 2},${base - 16} L${x + 12},${base - 26} L${x + 26},${base - 16} Z" fill="#8f3d2b"/><rect x="${x + 9}" y="${base - 10}" width="6" height="10" fill="#f3e3c0"/>`);
  // inşaatlar
  for (const b of ps.builds) addB((x) => `<g stroke="#f5c400" stroke-width="1.6" fill="none"><path d="M${x + 6},${base} L${x + 6},${base - 52} L${x + 40},${base - 52} M${x + 6},${base - 46} L${x + 14},${base - 52} M${x + 34},${base - 52} L${x + 34},${base - 40}"/></g><rect x="${x + 31}" y="${base - 40}" width="6" height="5" fill="#f5c400"/><rect x="${x + 10}" y="${base - 22}" width="20" height="22" fill="none" stroke="#c9a400" stroke-dasharray="2 2"/>`);
  let sx = 14;
  for (const f of slots.slice(0, 7)) { s += f(sx); sx += 52; if (sx > W - 40) break; }

  // belediye binası ve bayrak
  const hx = W - 70;
  s += `<rect x="${hx}" y="${base - 26}" width="40" height="26" fill="#f1ece3"/><rect x="${hx + 16}" y="${base - 36}" width="8" height="10" fill="#e3dccf"/><rect x="${hx + 4}" y="${base - 20}" width="32" height="2" fill="#c8bfae"/>`;
  if (mayorP) s += `<path d="M${hx + 20},${base - 36} L${hx + 20},${base - 56}" stroke="#666" stroke-width="1"/><path d="M${hx + 20},${base - 56} C${hx + 26},${base - 58} ${hx + 30},${base - 53} ${hx + 36},${base - 55} L${hx + 36},${base - 47} C${hx + 30},${base - 45} ${hx + 26},${base - 50} ${hx + 20},${base - 48} Z" fill="${mayorP.color}"/>`;

  // ön plan
  if (!coastal) {
    s += `<rect y="${base}" width="${W}" height="${H - base}" fill="${season === 0 ? "#e9eef1" : st.tags.includes("T") ? "#9fb66a" : "#8c9a7a"}"/>`;
    if (st.tags.includes("T") && season !== 0) for (let i = 0; i < 6; i++) s += `<path d="M0,${base + 6 + i * 6} L${W},${base + 4 + i * 6}" stroke="${i % 2 ? "#c9b45a" : "#7f9a4c"}" stroke-width="3" opacity=".7"/>`;
  }
  if (has("ulasim")) {
    const ty = coastal ? base - 3 : base + 10;
    s += `<path d="M0,${ty + 6} L${W},${ty + 6}" stroke="#555" stroke-width="1.4"/><g transform="translate(${120 + r() * 120} ${ty - 6})"><rect width="58" height="12" rx="3" fill="${mayorP ? mayorP.color : "#d33"}"/><rect x="4" y="2" width="50" height="4" fill="#dff3ff"/><circle cx="10" cy="12" r="2" fill="#333"/><circle cx="48" cy="12" r="2" fill="#333"/></g>`;
  }
  if (has("otoyol")) s += `<path d="M0,${base - 6} L${W},${base - 12}" stroke="#7c8790" stroke-width="4"/><path d="M60,${base - 7} L60,${base} M160,${base - 9} L160,${base} M260,${base - 10} L260,${base} M360,${base - 11} L360,${base}" stroke="#7c8790" stroke-width="2"/>`;
  if (has("park")) for (let i = 0; i < 9; i++) { const tx = 10 + i * 44 + r() * 14, ty = coastal ? base - 2 : base + 14; s += `<rect x="${tx - 1}" y="${ty - 4}" width="2" height="6" fill="#6b4a2b"/><circle cx="${tx}" cy="${ty - 9}" r="${6 + r() * 3}" fill="${season === 3 ? "#d98c3a" : "#3f9c4a"}"/>`; }
  if (st.tags.includes("U") && coastal) for (let i = 0; i < 3; i++) { const tx = W - 30 - i * 18; s += `<path d="M${tx},${base + 6} Q${tx + 2},${base - 10} ${tx - 2},${base - 22}" stroke="#7a5a3a" stroke-width="2" fill="none"/><path d="M${tx - 2},${base - 22} q-10,-2 -14,6 M${tx - 2},${base - 22} q10,-2 14,6 M${tx - 2},${base - 22} q-4,-8 -12,-8 M${tx - 2},${base - 22} q4,-8 12,-8" stroke="#3f9c4a" stroke-width="3" fill="none" stroke-linecap="round"/>`; }
  if (season === 0) s += `<rect y="${base - 1}" width="${W}" height="2" fill="#fff" opacity=".8"/>`;
  s += `</svg>`;
  return s;
}

/* SANDIK — il dosyası için yordamsal şehir silüeti.
   Nüfus, kalkınma, coğrafya ve tamamlanan yatırımlar sahneye yansır. Yatırımlar hareketlidir:
   tramvay ve otobüs yürür, uçak kalkar, türbinler döner, fabrika tüter, stadyum ışıkları yanar.
   Hareket, efektler kapalıysa ya da sistem "hareketi azalt" diyorsa durur. */

const sceneAnimOn = () => (typeof fxEnabled !== "function" || fxEnabled()) && !(typeof fxReduced === "function" && fxReduced()) && (typeof gfxOn !== "function" || gfxOn("scene"));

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

  let s = `<svg class="scene${sceneAnimOn() && opts.anim !== false ? " anim" : ""}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(st.name)} silüeti"><defs>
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
  if (has("havalimani")) s += `<g transform="translate(${70 + r() * 60} 26)"><g class="sa-plane"><g transform="rotate(-8) scale(.8)" fill="#fdfdfd"><path d="M0,0 L34,0 C38,0 40,2 40,3 C40,4 38,5 34,5 L0,5 Z"/><path d="M14,2 L4,-10 L9,-10 L24,2 Z"/><path d="M14,4 L6,14 L11,14 L24,4 Z"/><path d="M0,0 L-4,-8 L1,-8 L5,1 Z"/><path d="M8,2.4 H30" stroke="${mayorP ? mayorP.color : "#d33"}" stroke-width="1"/></g></g></g>`;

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
    const nT = done.enerji >= 3 ? 5 : 3;
    for (let i = 0; i < nT; i++) {
      const x = 30 + i * 24, y = base - 38 - (i % 3) * 4;
      s += `<g transform="translate(${x} ${y})" stroke="#f4f4f4" stroke-linecap="round"><path d="M0,0 L0,34" stroke-width="1.6"/><g class="sa-rot" style="--dur:${(3.2 + i * 0.45).toFixed(2)}s"><path d="M0,0 L9.5,-5.5 M0,0 L-9.5,-5.5 M0,0 L0,11" stroke-width="1.3"/></g><circle r="1.3" fill="#e8e8e8" stroke="none"/></g>`;
    }
    if (done.enerji >= 2) s += `<g transform="translate(${W - 150} ${base - 9})">${Array.from({ length: 6 }, (_, i) => `<path d="M${i * 14},6 L${i * 14 + 4},0 L${i * 14 + 15},0 L${i * 14 + 11},6 Z" fill="#2c4f7c" stroke="#9fc2e8" stroke-width=".5"/>`).join("")}</g>`;
  }
  if (has("kayak")) {
    const kx = W - 140, ky = base - 74;
    s += `<path d="M${kx - 10},${base - 18} L${kx + 40},${ky} L${kx + 96},${base - 18} Z" fill="#f5f8fb" opacity=".92"/><path d="M${kx + 4},${base - 22} L${kx + 40},${ky + 4}" stroke="#555" stroke-width=".7"/>`;
    s += `<g transform="translate(${kx + 4} ${base - 22})">${[0, 1, 2].map((i) => `<g class="sa-gond" style="--dx:36px;--dy:-48px;--dur:9s;--del:-${i * 3}s"><path d="M0,0 v3 M-2,3 h4" stroke="#c33" stroke-width="1"/></g>`).join("")}</g>`;
    s += `<path d="M${kx + 30},${ky + 16} q6,8 2,16 q-6,8 4,18" stroke="#d9e3ea" stroke-width="2" fill="none"/>`;
  }
  if (has("sulama")) s += `<path d="M${W - 120},${base - 30} L${W - 60},${base - 30} L${W - 52},${base} L${W - 128},${base} Z" fill="#cfd2cc"/><rect x="${W - 120}" y="${base - 38}" width="60" height="8" fill="#5aa3c9"/>`;

  // deniz
  if (coastal) {
    s += `<rect y="${base}" width="${W}" height="${H - base}" fill="url(#${sid}sea)"/>`;
    let wv = "";
    for (let i = 0; i < 7; i++) { const y = base + 8 + i * 6, x = r() * W; wv += `<path d="M${x},${y} q6,-3 12,0 t12,0" stroke="#fff" stroke-opacity=".3" fill="none"/>`; }
    s += `<g class="sa-wave">${wv}</g>`;
    if (has("sahil")) s += `<rect y="${base}" width="${W}" height="3.5" fill="#f1dfb0"/>`;
    if (st.tags.includes("U") || id === 34) s += `<g transform="translate(${40 + r() * 80} ${base + 16})"><g class="sa-bob"><path d="M0,0 L40,0 L34,8 L5,8 Z" fill="#f7f7f7"/><rect x="12" y="-6" width="16" height="6" fill="#e9e9e9"/><rect x="18" y="-12" width="3" height="6" fill="#d33"/></g></g>`;
    if (has("liman")) {
      const lx = W - 168;
      s += `<rect x="${lx}" y="${base - 1}" width="70" height="7" fill="#8a8f93"/><g stroke="#e8b923" stroke-width="1.6" fill="none"><path d="M${lx + 10},${base} L${lx + 10},${base - 34} M${lx + 26},${base} L${lx + 26},${base - 34} M${lx + 2},${base - 34} L${lx + 60},${base - 34}"/></g><g transform="translate(${lx + 30} ${base - 34})"><g class="sa-trol"><rect x="-3" y="0" width="6" height="3" fill="#e8b923"/><path d="M0,3 L0,14" stroke="#555" stroke-width=".6"/><rect x="-4" y="14" width="8" height="4" fill="#d9534f"/></g></g>`;
      s += `<g transform="translate(${lx - 4} ${base + 9})"><g class="sa-dock"><path d="M-70,0 L0,0 L-6,9 L-66,9 Z" fill="#3a4b5c"/><rect x="-60" y="-6" width="12" height="6" fill="#d9534f"/><rect x="-47" y="-6" width="12" height="6" fill="#4f8cff"/><rect x="-34" y="-6" width="12" height="6" fill="#3ddc97"/><rect x="-21" y="-12" width="10" height="12" fill="#f0f0f0"/></g></g>`;
    }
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

  // yatırımlar: bina yuvaları (önce tamamlananlar, sonra inşaatlar)
  const o = { color: PL().color, mc: mayorP ? mayorP.color : "#d33", season };
  const doneB = Object.keys(SCENE_B).filter(has);
  const blds = ps.builds.slice(0, 2);
  const slotsN = 7;
  const pickB = doneB.slice(0, slotsN - blds.length);
  let sx = 14;
  for (const k of pickB) { s += SCENE_B[k](sx, base, { ...o, lv: done[k] }); sx += 52; }
  for (const b of blds) { s += sceneCrane(sx, base, b); sx += 52; }
  // belediye binası ve bayrak
  const hx = W - 70;
  s += `<rect x="${hx}" y="${base - 26}" width="40" height="26" fill="#f1ece3"/><rect x="${hx + 16}" y="${base - 36}" width="8" height="10" fill="#e3dccf"/><rect x="${hx + 4}" y="${base - 20}" width="32" height="2" fill="#c8bfae"/>`;
  if (mayorP) s += `<path d="M${hx + 20},${base - 36} L${hx + 20},${base - 56}" stroke="#666" stroke-width="1"/><path d="M${hx + 20},${base - 56} C${hx + 26},${base - 58} ${hx + 30},${base - 53} ${hx + 36},${base - 55} L${hx + 36},${base - 47} C${hx + 30},${base - 45} ${hx + 26},${base - 50} ${hx + 20},${base - 48} Z" fill="${mayorP.color}"/>`;

  // ön plan
  if (!coastal) {
    s += `<rect y="${base}" width="${W}" height="${H - base}" fill="${season === 0 ? "#e9eef1" : st.tags.includes("T") ? "#9fb66a" : "#8c9a7a"}"/>`;
    if (st.tags.includes("T") && season !== 0) for (let i = 0; i < 6; i++) s += `<path d="M0,${base + 6 + i * 6} L${W},${base + 4 + i * 6}" stroke="${i % 2 ? "#c9b45a" : "#7f9a4c"}" stroke-width="3" opacity=".7"/>`;
  }
  const mc = mayorP ? mayorP.color : "#d33";
  if (has("teleferik")) {
    const ax = 18, ay = base - 8, bx = 170, by = base - 84;
    s += `<path d="M${ax},${ay} L${bx},${by}" stroke="#4a4a4a" stroke-width=".8"/><rect x="${bx - 3}" y="${by - 2}" width="10" height="8" fill="#6b7680"/><rect x="${ax - 4}" y="${ay - 2}" width="10" height="10" fill="#6b7680"/>`;
    s += `<g transform="translate(${ax} ${ay})">${[0, 1].map((i) => `<g class="sa-gond" style="--dx:${bx - ax}px;--dy:${by - ay}px;--dur:14s;--del:-${i * 7}s" transform="translate(${(bx - ax) * (0.3 + i * 0.4)} ${(by - ay) * (0.3 + i * 0.4)})"><path d="M0,0 v4" stroke="#444" stroke-width=".7"/><rect x="-4" y="4" width="8" height="7" rx="1.5" fill="${mc}"/><rect x="-2.6" y="5.4" width="5.2" height="2.4" fill="#dff3ff"/></g>`).join("")}</g>`;
  }
  if (has("otoyol")) {
    s += `<path d="M0,${base - 6} L${W},${base - 12}" stroke="#7c8790" stroke-width="4"/><path d="M60,${base - 7} L60,${base} M160,${base - 9} L160,${base} M260,${base - 10} L260,${base} M360,${base - 11} L360,${base}" stroke="#7c8790" stroke-width="2"/>`;
    const cars = ["#f2f2f2", "#e5484d", "#4f8cff", "#ffc857"];
    s += cars.map((c, i) => `<g transform="translate(0 ${base - 10.5 - (i % 2) * 1.2}) rotate(-0.86)"><g class="sa-drive${i % 2 ? " rev" : ""}" style="--dur:${6 + i * 1.7}s;--del:-${i * 2.3}s" transform="translate(${60 + i * 80} 0)"><rect x="0" y="-2.4" width="7" height="2.6" rx="1" fill="${c}"/></g></g>`).join("");
  }
  if (has("ulasim")) {
    const ty = coastal ? base - 3 : base + 10, lv = done.ulasim;
    s += `<path d="M0,${ty + 6} L${W},${ty + 6}" stroke="#555" stroke-width="1.4"/>`;
    const tram = `<rect width="58" height="12" rx="3" fill="${mc}"/><rect x="4" y="2" width="50" height="4" fill="#dff3ff"/><circle cx="10" cy="12" r="2" fill="#333"/><circle cx="48" cy="12" r="2" fill="#333"/>`;
    s += `<g transform="translate(0 ${ty - 6})"><g class="sa-drive" style="--dur:19s" transform="translate(${120 + r() * 120} 0)">${tram}</g>${lv >= 3 ? `<g class="sa-drive rev" style="--dur:23s;--del:-9s" transform="translate(40 0)">${tram}</g>` : ""}</g>`;
    if (lv >= 2) s += `<g transform="translate(${W - 118} ${ty - 16})"><rect width="12" height="12" rx="2" fill="#e5484d"/><path d="M3,9 V3.5 L6,7 L9,3.5 V9" stroke="#fff" stroke-width="1.3" fill="none"/><rect x="5" y="12" width="2" height="10" fill="#555"/></g>`;
  }
  if (has("eotobus")) {
    const by = coastal ? base - 1 : base + 22;
    s += `<g transform="translate(0 ${by - 11})"><g class="sa-drive rev" style="--dur:15s;--del:-4s" transform="translate(260 0)"><rect width="34" height="11" rx="2.5" fill="#3ddc97"/><rect x="3" y="2" width="28" height="4" fill="#e9fbff"/><path d="M8,-1.5 h6" stroke="#333" stroke-width=".8"/><circle cx="8" cy="11" r="1.8" fill="#333"/><circle cx="27" cy="11" r="1.8" fill="#333"/></g></g>`;
  }
  if (has("hizlitren")) {
    const ty = coastal ? base + 30 : base + 30;
    if (coastal) s += `<rect y="${ty + 1}" width="${W}" height="5" fill="#9aa4ab"/>`;
    s += `<path d="M0,${ty + 1} L${W},${ty + 1}" stroke="#4a4a4a" stroke-width="1.2"/><g transform="translate(0 ${ty - 9})"><g class="sa-train" transform="translate(${W - 150} 0)"><path d="M0,0 H86 Q100,0 106,9 H0 Z" fill="#f5f5f5"/><path d="M0,5.5 H104" stroke="#e5484d" stroke-width="1.4"/><path d="M6,2 H82" stroke="#33485a" stroke-width="2.4" stroke-dasharray="7 2"/></g></g>`;
  }
  if (has("park")) for (let i = 0; i < 9; i++) { const tx = 10 + i * 44 + r() * 14, ty = coastal ? base - 2 : base + 14, rr = 6 + r() * 3; s += `<g transform="translate(${tx.toFixed(1)} ${ty + 2})"><g class="sa-sway" style="--del:-${(r() * 4).toFixed(2)}s"><rect x="-1" y="-6" width="2" height="6" fill="#6b4a2b"/><circle cy="-11" r="${rr.toFixed(1)}" fill="${season === 3 ? "#d98c3a" : season === 0 ? "#7c9a7f" : "#3f9c4a"}"/></g></g>`; }
  if (st.tags.includes("U") && coastal) for (let i = 0; i < 3; i++) { const tx = W - 30 - i * 18; s += `<g transform="translate(${tx} ${base + 6})"><g class="sa-sway" style="--del:-${i * 1.3}s"><path d="M0,0 Q2,-16 -2,-28" stroke="#7a5a3a" stroke-width="2" fill="none"/><path d="M-2,-28 q-10,-2 -14,6 M-2,-28 q10,-2 14,6 M-2,-28 q-4,-8 -12,-8 M-2,-28 q4,-8 12,-8" stroke="#3f9c4a" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>`; }
  if (has("sahil") && coastal) { const cols = ["#e5484d", "#ffc857", "#4f8cff", "#3ddc97"]; for (let i = 0; i < 6; i++) { const ux = 20 + i * 34 + r() * 10; s += `<path d="M${ux},${base + 3} L${ux},${base - 6}" stroke="#555" stroke-width=".6"/><path d="M${ux - 6},${base - 6} Q${ux},${base - 12} ${ux + 6},${base - 6} Z" fill="${cols[i % 4]}"/>`; } }
  if (season === 0) s += `<rect y="${base - 1}" width="${W}" height="2" fill="#fff" opacity=".8"/>`;
  s += `</svg>`;
  return s;
}

/* ---------- Bina yuvası çizimleri: (x, base, o) → svg; o = { lv, color, mc, season } ---------- */
const sWin = (x, y, cols, rows, dx, dy, c = "#7f99ab", w = 2.4, h = 2.6) => { let t = ""; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) t += `<rect x="${x + i * dx}" y="${y + j * dy}" width="${w}" height="${h}" fill="${c}"/>`; return t; };
const SCENE_B = {
  hastane: (x, b, o) => `<rect x="${x}" y="${b - 34}" width="34" height="34" fill="#f4f6f7"/><rect x="${x + 13}" y="${b - 30}" width="8" height="20" fill="#e23"/><rect x="${x + 7}" y="${b - 24}" width="20" height="8" fill="#e23"/>${o.lv >= 2 ? `<rect x="${x + 35}" y="${b - 46}" width="12" height="46" fill="#e4eaee"/>${sWin(x + 37, b - 42, 2, 6, 5, 7)}` : ""}<circle class="sa-blink" cx="${x + 30}" cy="${b - 36}" r="1.4" fill="#e23"/>`,
  universite: (x, b, o) => `<path d="M${x - 2},${b - 26} L${x + 20},${b - 38} L${x + 42},${b - 26} Z" fill="#e7dfcf"/><rect x="${x}" y="${b - 26}" width="40" height="26" fill="#efe8da"/>${[4, 12, 20, 28, 36].map((c) => `<rect x="${x + c - 1}" y="${b - 24}" width="3" height="22" fill="#cdbfa6"/>`).join("")}${o.lv >= 3 ? `<path d="M${x + 12},${b - 38} a8,8 0 0 1 16,0 Z" fill="#c9b27c"/>` : ""}`,
  teknopark: (x, b, o) => `<rect x="${x}" y="${b - 58}" width="18" height="58" fill="#79c2e3"/><path d="M${x},${b - 40} L${x + 18},${b - 52} M${x},${b - 20} L${x + 18},${b - 32}" stroke="#fff" stroke-opacity=".45" stroke-width="2"/><rect x="${x + 20}" y="${b - 30}" width="24" height="30" fill="#a4d8ee"/>${sWin(x + 22, b - 27, 5, 4, 4.6, 7, "#5aa9cf", 3, 4)}<path d="M${x + 9},${b - 58} v-7" stroke="#888" stroke-width="1"/><circle class="sa-blink" cx="${x + 9}" cy="${b - 66}" r="1.6" fill="#ff4d4d"/>`,
  konut: (x, b) => `<rect x="${x}" y="${b - 54}" width="16" height="54" fill="#d9e2e8"/><rect x="${x + 18}" y="${b - 46}" width="16" height="46" fill="#cfd9df"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${x + 3}" y="${b - 50 + i * 6}" width="10" height="2" fill="#7f99ab"/><rect x="${x + 21}" y="${b - 42 + i * 5}" width="10" height="2" fill="#7f99ab"/>`).join("")}`,
  kentsel: (x, b) => `<rect x="${x}" y="${b - 40}" width="13" height="40" fill="#f3d9b1"/><rect x="${x + 15}" y="${b - 52}" width="14" height="52" fill="#cde3d6"/><rect x="${x + 31}" y="${b - 34}" width="13" height="34" fill="#d6dcf0"/>${sWin(x + 2, b - 37, 2, 6, 5, 6, "#a77b3f")}${sWin(x + 17, b - 49, 2, 8, 5, 6, "#5b8f73")}${sWin(x + 33, b - 31, 2, 5, 5, 6, "#6a77a8")}`,
  kultur: (x, b, o) => `<rect x="${x}" y="${b - 22}" width="36" height="22" fill="#e9d9c0"/><path d="M${x - 2},${b - 22} L${x + 18},${b - 32} L${x + 38},${b - 22} Z" fill="#c95b4f"/>${o.lv >= 2 ? `<rect x="${x + 6}" y="${b - 16}" width="6" height="16" fill="#8a5b3c"/><rect x="${x + 24}" y="${b - 16}" width="6" height="16" fill="#8a5b3c"/>` : ""}`,
  spor: (x, b, o) => o.lv >= 3
    ? `<path d="M${x - 2},${b} L${x + 2},${b - 18} Q${x + 22},${b - 26} ${x + 42},${b - 18} L${x + 46},${b} Z" fill="#dfe6ea"/><ellipse cx="${x + 22}" cy="${b - 6}" rx="16" ry="4" fill="#4caf50"/>${[x + 2, x + 42].map((px) => `<path d="M${px},${b - 18} L${px},${b - 40}" stroke="#9aa" stroke-width="1.2"/><rect class="sa-flood" x="${px - 4}" y="${b - 44}" width="8" height="4" rx="1" fill="#fff6c8"/>`).join("")}`
    : `<ellipse cx="${x + 22}" cy="${b - 8}" rx="24" ry="10" fill="#dfe6ea"/><ellipse cx="${x + 22}" cy="${b - 10}" rx="18" ry="5" fill="#4caf50"/>${o.lv >= 2 ? `<rect x="${x + 30}" y="${b - 5}" width="14" height="4" rx="1" fill="#46b4e8"/>` : ""}`,
  osb: (x, b) => `<path d="M${x},${b} L${x},${b - 18} L${x + 10},${b - 12} L${x + 10},${b - 18} L${x + 20},${b - 12} L${x + 20},${b - 18} L${x + 30},${b - 12} L${x + 30},${b} Z" fill="#b9b2a5"/><rect x="${x + 32}" y="${b - 40}" width="5" height="40" fill="#9a8f80"/>${[0, 1, 2].map((i) => `<circle class="sa-smoke" style="--del:-${i * 1.1}s" cx="${x + 35}" cy="${b - 44}" r="${3.5 + i}" fill="#fff" opacity=".55"/>`).join("")}`,
  lojistik: (x, b) => `<path d="M${x},${b} L${x},${b - 16} L${x + 22},${b - 22} L${x + 44},${b - 16} L${x + 44},${b} Z" fill="#c8c2b4"/><rect x="${x + 6}" y="${b - 10}" width="8" height="10" fill="#7c7466"/><rect x="${x + 18}" y="${b - 10}" width="8" height="10" fill="#7c7466"/>${[["#d9534f", 30, 0], ["#4f8cff", 30, 5], ["#3ddc97", 37, 0]].map(([c, cx, cy]) => `<rect x="${x + cx}" y="${b - 5 - cy}" width="7" height="5" fill="${c}"/>`).join("")}`,
  kres: (x, b) => `<rect x="${x}" y="${b - 16}" width="22" height="16" fill="#ffd166"/><path d="M${x - 2},${b - 16} L${x + 11},${b - 25} L${x + 24},${b - 16} Z" fill="#ef476f"/><circle cx="${x + 11}" cy="${b - 9}" r="3" fill="#118ab2"/>`,
  etut: (x, b) => `<rect x="${x}" y="${b - 20}" width="30" height="20" fill="#f2efe8"/><rect x="${x + 4}" y="${b - 27}" width="22" height="7" rx="1.5" fill="#4f8cff"/><path d="M${x + 10},${b - 25} h10 M${x + 10},${b - 23} h7" stroke="#fff" stroke-width=".8"/>${sWin(x + 3, b - 16, 5, 2, 5.4, 6)}`,
  akilli: (x, b) => `<rect x="${x + 8}" y="${b - 48}" width="3" height="48" fill="#8aa"/><path class="sa-pulse" d="M${x + 2},${b - 50} a8,8 0 0 1 15,0" stroke="#3bd1ff" stroke-width="1.4" fill="none"/><path class="sa-pulse" style="--del:-.6s" d="M${x - 2},${b - 54} a13,13 0 0 1 23,0" stroke="#3bd1ff" stroke-width="1.4" fill="none"/>`,
  genclikm: (x, b, o) => `<rect x="${x}" y="${b - 18}" width="26" height="18" fill="#f0ece4"/><path d="M${x + 13},${b - 18} L${x + 13},${b - 34}" stroke="#555" stroke-width="1"/><g transform="translate(${x + 13} ${b - 34})"><path class="sa-flag" d="M0,0 L11,3 L0,6 Z" fill="${o.color}"/></g>`,
  kooperatif: (x, b) => `<rect x="${x}" y="${b - 16}" width="24" height="16" fill="#b5523b"/><path d="M${x - 2},${b - 16} L${x + 12},${b - 26} L${x + 26},${b - 16} Z" fill="#8f3d2b"/><rect x="${x + 9}" y="${b - 10}" width="6" height="10" fill="#f3e3c0"/>`,
  kadinkoop: (x, b) => `<rect x="${x}" y="${b - 18}" width="30" height="18" fill="#f6efe2"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${x - 2 + i * 6.8},${b - 18} l3.4,5 l3.4,-5 Z" fill="${i % 2 ? "#fff" : "#c2417a"}"/>`).join("")}<rect x="${x + 4}" y="${b - 10}" width="9" height="7" fill="#9fd6ee"/><rect x="${x + 18}" y="${b - 10}" width="7" height="10" fill="#8a5b3c"/>`,
  itfaiye: (x, b) => `<rect x="${x}" y="${b - 24}" width="34" height="24" fill="#efe6dc"/><rect x="${x + 26}" y="${b - 40}" width="8" height="16" fill="#d9cfc2"/><rect x="${x + 3}" y="${b - 15}" width="10" height="15" fill="#c33"/><rect x="${x + 15}" y="${b - 15}" width="10" height="15" fill="#c33"/><circle class="sa-blink" cx="${x + 30}" cy="${b - 42}" r="1.6" fill="#ff4d4d"/><g transform="translate(${x + 36} ${b - 7})"><rect width="12" height="6" rx="1" fill="#e5484d"/><circle cx="3" cy="6" r="1.3" fill="#333"/><circle cx="9.5" cy="6" r="1.3" fill="#333"/></g>`,
  geridonusum: (x, b) => `<rect x="${x}" y="${b - 20}" width="30" height="20" fill="#d8e4d2"/><g transform="translate(${x + 15} ${b - 28})"><circle r="7" fill="#3f9c4a"/><g class="sa-rot" style="--dur:6s"><path d="M0,-4.5 L3.9,2.25 L-3.9,2.25 Z" fill="none" stroke="#fff" stroke-width="1.2"/></g></g>${["#3f9c4a", "#4f8cff", "#ffc857"].map((c, i) => `<rect x="${x + 33 + i * 4.5}" y="${b - 7}" width="3.6" height="7" rx=".8" fill="${c}"/>`).join("")}`,
  pazar: (x, b) => [0, 1, 2].map((i) => `<rect x="${x + i * 15}" y="${b - 9}" width="13" height="9" fill="#d9c7a7"/><path d="M${x + i * 15 - 1},${b - 9} L${x + i * 15 + 2},${b - 16} L${x + i * 15 + 12},${b - 16} L${x + i * 15 + 14},${b - 9} Z" fill="${["#e5484d", "#3ddc97", "#ffc857"][i]}"/><path d="M${x + i * 15 + 3.5},${b - 16} L${x + i * 15 + 2.5},${b - 9} M${x + i * 15 + 8.5},${b - 16} L${x + i * 15 + 9.5},${b - 9}" stroke="#fff" stroke-width="1.6"/><circle cx="${x + i * 15 + 4}" cy="${b - 6}" r="1.4" fill="#e66"/><circle cx="${x + i * 15 + 8}" cy="${b - 6}" r="1.4" fill="#fb3"/>`).join(""),
  yasli: (x, b, o) => `<rect x="${x}" y="${b - 18}" width="26" height="18" fill="#f3e8d6"/><path d="M${x - 2},${b - 18} L${x + 13},${b - 28} L${x + 28},${b - 18} Z" fill="#a35d3d"/><rect x="${x + 10}" y="${b - 10}" width="6" height="10" fill="#6b4a2b"/><path d="M${x + 31},${b - 3} h9 M${x + 32},${b - 3} v3 M${x + 39},${b - 3} v3 M${x + 31},${b - 6} h9" stroke="#8a5b3c" stroke-width="1.2"/><g transform="translate(${x + 44} ${b})"><g class="sa-sway"><rect x="-1" y="-6" width="2" height="6" fill="#6b4a2b"/><circle cy="-10" r="5" fill="${o.season === 3 ? "#d98c3a" : "#3f9c4a"}"/></g></g>`,
  altyapi: (x, b) => `<path d="M${x + 6},${b} L${x + 10},${b - 26} M${x + 26},${b} L${x + 22},${b - 26} M${x + 8},${b - 12} L${x + 24},${b - 12}" stroke="#7c8790" stroke-width="1.6"/><path d="M${x + 4},${b - 26} L${x + 28},${b - 26} L${x + 26},${b - 40} Q${x + 16},${b - 46} ${x + 6},${b - 40} Z" fill="#5aa3c9"/><path d="M${x + 9},${b - 34} h14" stroke="#fff" stroke-opacity=".6"/>`,
  sinirkapi: (x, b) => `<rect x="${x}" y="${b - 30}" width="8" height="30" fill="#cfc6b6"/><rect x="${x + 34}" y="${b - 30}" width="8" height="30" fill="#cfc6b6"/><rect x="${x}" y="${b - 34}" width="42" height="6" fill="#b8ae9c"/>${[x + 4, x + 38].map((px) => `<path d="M${px},${b - 34} L${px},${b - 46}" stroke="#666" stroke-width=".8"/><g transform="translate(${px} ${b - 46})"><path class="sa-flag" d="M0,0 L9,1.5 L9,6.5 L0,5 Z" fill="#e23"/></g>`).join("")}<path d="M${x + 9},${b - 8} L${x + 33},${b - 8}" stroke="#e23" stroke-width="1.6" stroke-dasharray="3 2"/>`,
  afetgonullu: (x, b) => `<path d="M${x},${b} L${x + 14},${b - 18} L${x + 28},${b} Z" fill="#f28c28"/><path d="M${x + 14},${b - 18} L${x + 14},${b}" stroke="#c46a12" stroke-width="1"/><g transform="translate(${x + 36} ${b - 10})"><circle r="6" fill="none" stroke="#e23" stroke-width="3"/><circle r="6" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="3 6.4"/></g>`,
};

/* inşaat: bina boyu ilerlemeyle yükselir, vinç kancası sallanır */
function sceneCrane(x, b, bl) {
  const f = clamp((bl.tot - bl.left) / bl.tot, 0, 1), hFull = 40, h = Math.max(5, hFull * (0.15 + 0.85 * f));
  return `<rect x="${x + 10}" y="${b - hFull}" width="22" height="${hFull}" fill="none" stroke="#c9a400" stroke-dasharray="2 2"/><rect x="${x + 10}" y="${(b - h).toFixed(1)}" width="22" height="${h.toFixed(1)}" fill="#cfc8bb"/>${sWin(x + 13, b - h + 3, 3, Math.max(0, Math.floor((h - 6) / 7)), 6, 7, "#9aa7b0")}
  <g stroke="#f5c400" stroke-width="1.6" fill="none"><path d="M${x + 6},${b} L${x + 6},${b - 52} L${x + 42},${b - 52} M${x + 6},${b - 46} L${x + 14},${b - 52} M${x - 2},${b - 52} L${x + 6},${b - 52}"/></g><rect x="${x - 4}" y="${b - 52}" width="5" height="4" fill="#9a8f80"/>
  <g transform="translate(${x + 34} ${b - 52})"><g class="sa-hook"><path d="M0,0 L0,14" stroke="#444" stroke-width=".7"/><rect x="-3" y="14" width="6" height="5" fill="#f5c400"/></g></g><circle class="sa-blink" cx="${x + 42}" cy="${b - 53}" r="1.3" fill="#ff4d4d"/>
  <rect x="${x + 11}" y="${b - 9}" width="20" height="8" rx="1.5" fill="#f5c400"/><text x="${x + 21}" y="${b - 3}" text-anchor="middle" font-size="6.5" font-weight="700" fill="#1b1b1b">%${Math.round(f * 100)}</text>`;
}

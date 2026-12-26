/* SANDIK — animasyonlar 2: hızlı tren ağı, reklam dalgaları, açılış töreni ve reklam filmi.
   Hepsi efektler kapalıyken ya da "hareketi azalt" tercihinde durağan görünür. */

/* ---------- Hızlı tren ağı ---------- */
const RAIL_SEED = [6, 71, 66, 58, 26, 11, 54, 41, 34, 42];
function ensureRails() {
  if (S.railInit) return;
  S.railInit = true;
  for (const id of RAIL_SEED) if (S.prov[id] && !S.prov[id].done.hizlitren) S.prov[id].done.hizlitren = 1;
}
const GEO_PT = {};
for (const p of TR_GEO.provinces) GEO_PT[p.id] = p;
let _rail = { key: null, edges: [] };
/* istasyonları en kısa toplam hatla bağla (Prim) */
function railEdges() {
  const st = PLATES.filter((id) => (S.prov[id].done.hizlitren || 0) > 0);
  const key = st.join(",");
  if (key === _rail.key) return _rail.edges;
  const d = (a, b) => Math.hypot(GEO_PT[a].x - GEO_PT[b].x, GEO_PT[a].y - GEO_PT[b].y);
  const edges = [];
  if (st.length > 1) {
    const inT = new Set([st[0]]);
    while (inT.size < st.length) {
      let best = null, bd = Infinity;
      for (const a of inT) for (const b of st) if (!inT.has(b)) { const x = d(a, b); if (x < bd) { bd = x; best = [a, b]; } }
      edges.push(best); inT.add(best[1]);
    }
  }
  _rail = { key, edges };
  return edges;
}

/* ---------- Ay sonu reklam efektleri: sosyal medya dalgaları ve panolar ---------- */
function adTurnFX() {
  const R = S.adRep;
  if (!R || R.t !== S.turn - 1 || !R.spend || !UI.map || !sceneAnimOn()) return;
  const P = PL();
  if ((R.ch.sosyal || 0) > TL(0.05)) {
    const ids = PLATES.filter((id) => PROVS[id].metro || PROVS[id].tags.includes("E")).sort((a, b) => PROVS[b].pop - PROVS[a].pop).slice(0, 8);
    ids.forEach((id, i) => setTimeout(() => UI.map.fx(id, rippleSVG("#ff5fa2"), 2600, 1.2), 300 + i * 170));
  }
  (R.targets || []).forEach((id, i) => setTimeout(() => UI.map.fx(id, boardPopSVG(P.color), 2000, 1.3), 700 + i * 150));
}
const rippleSVG = (c) => `<g class="sm-rip"><circle r="4" fill="none" stroke="${c}" stroke-width="1.4"/><circle r="4" fill="none" stroke="${c}" stroke-width="1" style="animation-delay:.35s"/><circle r="4" fill="none" stroke="${c}" stroke-width=".8" style="animation-delay:.7s"/><g class="sm-heart"><path d="M0,-4 c-1.5,-2 -4.5,-1 -4,1.2 c.4,1.8 4,4 4,4 s3.6,-2.2 4,-4 c.5,-2.2 -2.5,-3.2 -4,-1.2z" fill="${c}" stroke="#fff" stroke-width=".5"/></g></g>`;
const boardPopSVG = (c) => `<g class="bd-pop"><circle class="bd-fl" r="7" fill="#fff6c8" opacity=".55"/><path d="M0,4.2 L0,0.5" stroke="#1b1b1b" stroke-width=".9"/><rect x="-5" y="-4.6" width="10" height="5.6" rx=".9" fill="${c}" stroke="#fff" stroke-width=".8"/><path d="M-3,-2.6 H2.4 M-3,-0.9 H1" stroke="#fff" stroke-width=".7"/></g>`;

/* ---------- Açılış töreni ---------- */
function ceremonySVG(pr, lvl, P) {
  const W = 400, H = 230, sid = uid("cer");
  const hasB = !!SCENE_B[pr.id];
  const bld = hasB
    ? `<g transform="translate(${200 - 22 * 2.5} 150) scale(2.5)">${SCENE_B[pr.id](0, 0, { lv: lvl + 1, color: P.color, mc: P.color, season: 1 })}</g>`
    : `<g transform="translate(200 150)"><rect x="-70" y="-62" width="140" height="62" rx="4" fill="#eef1f3"/><rect x="-70" y="-62" width="140" height="10" fill="${shade(P.color, -0.1)}"/>${[-52, -28, 4, 28].map((x) => `<rect x="${x}" y="-44" width="20" height="26" fill="#9fd6ee"/>`).join("")}<rect x="-12" y="-30" width="24" height="30" fill="#7c6a58"/><circle cy="-80" r="20" fill="${P.color}" stroke="#fff" stroke-width="3"/><g transform="translate(-12 -92)" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[pr.icon] || ICONS.crane}"/></g></g>`;
  const rc = P.color === "#e5484d" ? "#c81e3a" : "#e5484d";
  // kalabalık
  let crowd = "";
  const rr = mulberry(pr.id.length * 97 + lvl);
  for (let i = 0; i < 34; i++) {
    const row = i % 2, x = 8 + ((i * 23.7) % 384) + rr() * 6, y = 206 + row * 12 + rr() * 3;
    const body = mix(i % 3 === 0 ? P.color : ["#2f4858", "#6b4f3a", "#4a5568", "#7a3e48"][i % 4], "#fff", rr() * 0.15);
    const flag = i % 7 === 3;
    crowd += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="cr-b" style="animation-delay:${(-rr() * 0.6).toFixed(2)}s">${flag ? `<path d="M3,-8 L3,-22" stroke="#ddd" stroke-width=".8"/><path class="cr-f" d="M3,-22 L12,-20 L3,-17 Z" fill="${P.color}"/>` : ""}<path d="M-5,10 L-5,0 Q0,-6 5,0 L5,10 Z" fill="${body}"/><circle cy="-6" r="4" fill="${CROWD_SKIN[Math.floor(rr() * 5)]}"/></g></g>`;
  }
  let conf = "";
  for (let i = 0; i < 46; i++) {
    const x = rr() * W, c = [P.color, P.c2 || "#fff", P.c3 || "#ffc857", "#fff", "#ffc857"][i % 5];
    conf += `<rect class="cf" x="${x.toFixed(1)}" y="-8" width="3" height="5" fill="${c}" style="--x:${((rr() - 0.5) * 60).toFixed(0)}px;--r:${Math.round(rr() * 720)}deg;animation-delay:${(1.5 + rr() * 0.9).toFixed(2)}s;animation-duration:${(1.8 + rr() * 1.4).toFixed(2)}s"/>`;
  }
  const av = renderAvatar(leaderLook(P), { w: 64, h: 74 }).replace("<svg ", `<svg x="104" y="118" `);
  return `<svg class="cer-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Açılış töreni">
  <defs><linearGradient id="${sid}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb2e6"/><stop offset="1" stop-color="#dff1fa"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#${sid}sk)"/><circle cx="330" cy="40" r="18" fill="#fff8de"/>
  <g class="cer-rays" transform="translate(200 120)" opacity=".18">${Array.from({ length: 12 }, (_, i) => `<path d="M0,0 L${(Math.cos((i * Math.PI) / 6) * 260).toFixed(0)},${(Math.sin((i * Math.PI) / 6) * 260).toFixed(0)} L${(Math.cos((i * Math.PI) / 6 + 0.13) * 260).toFixed(0)},${(Math.sin((i * Math.PI) / 6 + 0.13) * 260).toFixed(0)} Z" fill="#fff"/>`).join("")}</g>
  <rect y="150" width="${W}" height="${H - 150}" fill="#9cb886"/><rect y="150" width="${W}" height="6" fill="#c9c2b4"/>
  ${bld}
  <g transform="translate(200 20)"><rect x="-96" y="0" width="192" height="24" rx="5" fill="${P.color}" stroke="#fff" stroke-width="2"/><text y="16.5" text-anchor="middle" font-size="12" font-weight="800" fill="${readableOn(P.color)}" font-family="var(--disp)" letter-spacing=".5">${esc(projName(pr, lvl).toLocaleUpperCase("tr"))}</text></g>
  ${av}
  <path d="M82,148 L82,200 M318,148 L318,200" stroke="#b08d57" stroke-width="5" stroke-linecap="round"/><circle cx="82" cy="148" r="5" fill="#e8c46a"/><circle cx="318" cy="148" r="5" fill="#e8c46a"/>
  <path class="rb-l" d="M82,160 Q140,170 200,164" stroke="${rc}" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path class="rb-r" d="M318,160 Q260,170 200,164" stroke="${rc}" stroke-width="6" fill="none" stroke-linecap="round"/>
  <g class="rb-bow" transform="translate(200 164)"><path d="M0,0 C-16,-14 -22,8 0,0 C16,-14 22,8 0,0 Z" fill="${rc}"/><path d="M0,0 L-8,18 M0,0 L8,18" stroke="${rc}" stroke-width="4"/><circle r="3.5" fill="${shade(rc, -0.2)}"/></g>
  <g class="sci" transform="translate(206 150)"><g transform="scale(1.7)" stroke="#2b2f36" stroke-width="1.8" fill="#e9edf1" stroke-linecap="round"><g class="sci-a"><path d="M0,0 L18,-4" stroke-width="2.4"/><circle cx="-6" cy="4" r="4" fill="none" stroke="${P.color}" stroke-width="2.2"/></g><g class="sci-b"><path d="M0,0 L18,4" stroke-width="2.4"/><circle cx="-6" cy="-4" r="4" fill="none" stroke="${P.color}" stroke-width="2.2"/></g></g></g>
  ${crowd}
  <g class="conf">${conf}</g>
  </svg>`;
}
function playRibbon(r, back) {
  const pr = projById(r.k), st = PROVS[r.id], P = PL(), anim = sceneAnimOn();
  openModal(`<div class="cer ${anim ? "anim" : ""}">${ceremonySVG(pr, r.lvl, P)}</div>
  <div class="modal-body cer-body"><small class="muted">${fmtDate(S.date.y, S.date.m)} · ${esc(st.name)} · açılış töreni</small><h2>${esc(projName(pr, r.lvl))} hizmette!</h2>
  <p>Kurdele kesildi, kalabalık alkışlıyor. ${esc(st.name)} ve komşu illerde görünürlüğün arttı; tören akşam haberlerinde.</p></div>
  <div class="modal-foot"><button class="btn primary" data-close>${back ? "Özete dön" : "Harika"}</button></div>`, (root) => {
    root.querySelector("[data-close]").addEventListener("click", () => {
      closeModal();
      if (UI.afterCer) { const f = UI.afterCer; UI.afterCer = null; setTimeout(f, 150); }
    });
  }, !back);
  if (anim) setTimeout(() => { if (document.querySelector(".cer")) celebrate(); }, 1450);
  else celebrate();
}

/* ---------- Reklam filmi ---------- */
function adFilmHTML(P, T) {
  const N = 16, flag = renderFlag(P.flag, [P.color, P.c2, P.c3], { round: 0 });
  return `<div class="af-screen" style="--pc:${P.color};--pc2:${shade(P.color, -0.45)}">
    <div class="af-rays"></div>
    <div class="af-pole"></div>
    <div class="af-flag">${Array.from({ length: N }, (_, i) => `<div class="af-s" style="--i:${i};left:${((i * 100) / N).toFixed(3)}%;width:calc(${(100 / N).toFixed(3)}% + 1px)"><div class="af-in" style="width:${N * 100}%;left:-${i * 100}%">${flag}</div></div>`).join("")}</div>
    <div class="af-logo">${renderLogo(P, 44)}</div>
    <div class="af-slogan"><span class="af-type"></span><i class="af-caret"></i></div>
    <div class="af-lower"><b>${esc(P.name)}</b><small>${esc(T.name)} temalı reklam filmi</small></div>
    <div class="af-tag">REKLAM</div>
  </div>`;
}
let _afTimer = null;
function playAdFilm() {
  ensureMedia();
  const P = PL(), T = AD_THEMES.find((t) => t.id === S.ad.film.theme) || AD_THEMES[0], slogan = adSlogan(T), anim = sceneAnimOn();
  const run = (root) => {
    clearInterval(_afTimer);
    const host = root.querySelector(".adfilm");
    host.innerHTML = adFilmHTML(P, T);
    const el = host.querySelector(".af-type");
    if (!anim) { el.textContent = `“${slogan}”`; return; }
    let i = 0; const txt = `“${slogan}”`;
    setTimeout(() => { _afTimer = setInterval(() => { el.textContent = txt.slice(0, ++i); if (i >= txt.length) clearInterval(_afTimer); }, 55); }, 1100);
    if (P.song) playSong(P.song, { from: 0, bars: 2, vol: 0.3 }); else SFX.good();
  };
  openModal(`<div class="modal-hero"><div class="mi">${icon("tv", 34)}</div><div><small>Kampanya filmi · ${esc(T.name)}</small><h2>Reklam filmi</h2></div></div>
  <div class="modal-body"><div class="adfilm ${anim ? "anim" : ""}"></div><p class="muted" style="font-size:max(14px,var(--fm));margin:10px 0 0">Film televizyonda, sosyal medyada ve panolarda dönüyor. ${P.song ? "Fonda seçim şarkın çalıyor." : "Şarkı stüdyosunda bir seçim şarkısı bestelersen filmin fonunda çalar."}</p></div>
  <div class="modal-foot"><button class="btn" data-again>${icon("reset", 16)} Tekrar izle</button><button class="btn primary" data-close>Kapat</button></div>`, (root) => {
    run(root);
    root.querySelector("[data-again]").addEventListener("click", () => run(root));
    root.querySelector("[data-close]").addEventListener("click", () => { clearInterval(_afTimer); stopSong(); closeModal(); });
  });
}

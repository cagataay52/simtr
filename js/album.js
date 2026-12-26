/* Sandık — anı albümü (polaroidler, sayfa çevirme), genel başkanlar galerisi, paylaşım kartı */

/* ---------- Anı albümü ----------
   Kariyerin önemli anları polaroid fotoğraf olur: kuruluş, genel başkanlar, seçimler, kurultaylar,
   yasalaşan teklifler, başarımlar ve yaşanan krizler. Fotoğraflar oyunun kendi sahne çizimleridir. */
function addMemory(th, t, extra = {}) {
  (S.album || (S.album = [])).push({ y: S.date.y, m: S.date.m, th, t, ...extra });
  if (S.album.length > 80) S.album.splice(0, S.album.length - 80);
}
function albumItems() {
  const P = PL(), out = [];
  const why = { gercek: "ile yeni dönem başladı", istek: "genel başkanlığı devraldı", saglik: "görevi devraldı", kurultay: "kurultayda genel başkan seçildi" };
  (S.leaders || []).forEach((L, i) => out.push(i === 0 && L.why === "kurucu"
    ? { y: L.y, m: L.m, th: "parti", t: `${P.name} kuruldu`, ex: { pc: P.color, short: P.short } }
    : { y: L.y, m: L.m, th: "aday", t: `${L.name} ${why[L.why] || "genel başkan oldu"}` }));
  for (const h of S.history || []) {
    if (h.real) continue; // oyun öncesi gerçek seçim sonuçları albüme girmez
    if (h.type === "genel") out.push({ y: h.y, m: h.m, th: "secim", t: h.win === "p" ? "Cumhurbaşkanlığı kazanıldı!" : `Genel seçim: ${fmtPct(h.nat.p || 0)}, ${h.seats.p || 0} vekil`, win: h.win === "p" });
    else out.push({ y: h.y, m: h.m, th: "belediye", t: `Yerel seçim: ${h.count.p || 0} belediye`, win: (h.count.p || 0) >= 10 });
  }
  for (const k of S.kurLog || []) out.push({ y: k.y, m: k.m, th: "parti", t: k.rival ? (k.win ? `Kurultay zaferi (%${Math.round(k.share * 100)})` : "Kurultayda yenilgi") : "Olağan kurultay" });
  for (const x of S.laws || []) if (x.by === "p") { const L = lawById(x.id); if (L) out.push({ y: x.y, m: x.m, th: "meclis", t: `${L.name} yasalaştı`, ex: { rc: "#2f6fb0" } }); }
  for (const a of ACHIEVEMENTS) if (S.ach && S.ach[a.id] !== undefined) { const d = turnDate(S.ach[a.id]); out.push({ y: d.y, m: d.m, th: "podyum", t: a.name, ach: a.id }); }
  for (const x of S.album || []) out.push(x);
  out.sort((a, b) => a.y * 12 + a.m - (b.y * 12 + b.m));
  return out;
}
function polaroidHTML(x, i) {
  const rot = ((i * 37) % 9) - 4, tape = ((i * 53) % 7) - 3;
  const art = x.ach ? `<div class="pol-tr">${trophySVG(x.ach, true)}</div>` : sceneArt(EV_ART[x.th] ? x.th : "sehir", x.ex || {});
  return `<figure class="pol" style="--r:${rot}deg;--tp:${tape}deg"><span class="pol-tape"></span><div class="pol-ph">${art}${x.win ? `<span class="pol-stamp">ZAFER</span>` : ""}</div>
    <figcaption>${esc(x.t)}<small>${fmtDate(x.y, x.m)}</small></figcaption></figure>`;
}
/* albüm: iki sayfalık kitap (telefonda tek sayfa), her sayfada iki fotoğraf; köşeden çevrilir */
const ALB = { page: 0, per: 2, view: 2, items: [], back: null };
function albumPageHTML(p) {
  const it = ALB.items.slice(p * ALB.per, p * ALB.per + ALB.per);
  if (p < 0 || (!it.length && p > 0)) return `<div class="alb-pg blank"></div>`;
  if (!it.length) return `<div class="alb-pg"><p class="alb-empty">Albüm henüz boş. Seçimler, kurultaylar ve başarımlar buraya fotoğraf olarak eklenecek.</p></div>`;
  return `<div class="alb-pg">${it.map((x, k) => polaroidHTML(x, p * ALB.per + k)).join("")}<span class="alb-no">${p + 1}</span></div>`;
}
function albumSpreadHTML() {
  let h = "";
  for (let k = 0; k < ALB.view; k++) h += `<div class="alb-side s${k}">${albumPageHTML(ALB.page + k)}</div>`;
  return h;
}
function albumPages() { return Math.max(1, Math.ceil(ALB.items.length / ALB.per)); }
function openAlbum(back = null) {
  ALB.items = albumItems(); ALB.back = back;
  ALB.view = window.innerWidth < 720 ? 1 : 2;
  const n = albumPages();
  ALB.page = Math.max(0, (Math.ceil(n / ALB.view) - 1) * ALB.view); // en yeni anılar açık gelir
  const P = PL();
  openModal(`<div class="modal-hero"><div class="mi">${icon("star", 32)}</div><div><small>${esc(P.name)} · ${ALB.items.length} anı</small><h2>Anı albümü</h2></div></div>
    <div class="modal-body alb-body"><div class="alb-book v${ALB.view}" style="--pc:${P.color}"><div class="alb-spread">${albumSpreadHTML()}</div></div>
    <div class="alb-nav"><button class="iconbtn" data-pg="-1" aria-label="Önceki sayfa">${icon("arrowL", 20)}</button><span class="alb-pos"></span><button class="iconbtn" data-pg="1" aria-label="Sonraki sayfa">${icon("arrowR", 20)}</button></div></div>
    <div class="modal-foot">${back ? `<button class="btn" data-back>${icon("arrowL", 16)} Kariyer özeti</button>` : ""}<button class="btn primary" data-close>Kapat</button></div>`, (root) => {
    if (ALB.view === 2) root.classList.add("wide");
    const book = root.querySelector(".alb-book"), sp = root.querySelector(".alb-spread");
    const pos = () => {
      const last = n - 1, a = ALB.page + 1, b = Math.min(ALB.page + ALB.view, n);
      root.querySelector(".alb-pos").textContent = a === b || ALB.view === 1 ? `Sayfa ${a} / ${n}` : `Sayfa ${a}–${b} / ${n}`;
      root.querySelector('[data-pg="-1"]').disabled = ALB.page <= 0;
      root.querySelector('[data-pg="1"]').disabled = ALB.page + ALB.view > last;
    };
    let busy = false;
    const turn = (dir) => {
      const to = ALB.page + dir * ALB.view;
      if (busy || to < 0 || to > n - 1) return;
      busy = true; SFX.click(); if (typeof ripSound === "function") ripSound();
      // çevrilen yaprak: önü eski sayfa, arkası yeni sayfa
      const oldSide = sp.querySelector(dir > 0 ? `.s${ALB.view - 1}` : ".s0").innerHTML;
      ALB.page = to;
      const backHTML = albumPageHTML(dir > 0 ? to : to + ALB.view - 1);
      sp.innerHTML = albumSpreadHTML();
      if (fxReduced()) { busy = false; pos(); return; }
      const leaf = document.createElement("div");
      leaf.className = `alb-leaf ${dir > 0 ? "fwd" : "bwd"} v${ALB.view}`;
      leaf.innerHTML = `<div class="lf front">${oldSide}</div><div class="lf back">${backHTML}</div>`;
      book.appendChild(leaf);
      leaf.addEventListener("animationend", () => { leaf.remove(); busy = false; }, { once: true });
      setTimeout(() => { if (leaf.isConnected) { leaf.remove(); busy = false; } }, 1200);
      pos();
    };
    root.querySelectorAll("[data-pg]").forEach((b) => b.addEventListener("click", () => turn(+b.dataset.pg)));
    // kaydırarak çevirme
    let x0 = null;
    book.addEventListener("pointerdown", (e) => { x0 = e.clientX; });
    book.addEventListener("pointerup", (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) turn(e.clientX < x0 ? 1 : -1); x0 = null; });
    root.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") turn(1); if (e.key === "ArrowLeft") turn(-1); });
    root.querySelector("[data-close]").addEventListener("click", closeModal);
    const bk = root.querySelector("[data-back]"); if (bk) bk.addEventListener("click", () => back());
    pos();
  }, !(back && back.final));
}
/* Parti sekmesindeki küçük albüm kartı: son üç fotoğraf üst üste */
function albumCardHTML() {
  const it = albumItems();
  if (!it.length) return "";
  const last = it.slice(-3);
  return `<div class="card alb-card"><h3>${icon("star")} Anı albümü</h3><button class="alb-stack" data-a="album" aria-label="Anı albümünü aç">${last.map((x, i) => polaroidHTML(x, it.length - last.length + i)).join("")}</button>
    <p class="muted" style="margin:8px 0 0;font-size:max(14px,var(--fm))">${it.length} anı biriktirdin. Albümü açıp sayfaları çevirebilirsin.</p></div>`;
}

/* ---------- Genel başkanlar galerisi ----------
   Genel merkezin koridorunda ahşap duvar, altın çerçeveli portreler ve pirinç isim levhaları.
   Giden her liderin portresi görevi bıraktığı günkü hâliyle (ağarmış saç, rozet) asılı kalır. */
function galleryHTML() {
  if (typeof ensureParty === "function") ensureParty();
  const P = PL(), L = S.leaders || [], ym = (x) => x.y * 12 + x.m;
  const why = { kurucu: "Kurucu", gercek: "Oyun başında görevde", istek: "Devir teslim", saglik: "Veda sonrası devraldı", kurultay: "Kurultayla geldi" };
  const sil = `<svg viewBox="0 0 84 98" aria-hidden="true"><circle cx="42" cy="38" r="17" fill="#3a3026"/><path d="M12 98 q0 -34 30 -34 q30 0 30 34z" fill="#3a3026"/><text x="42" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#6b5a44" font-family="Barlow Condensed">?</text></svg>`;
  const frames = L.map((x, i) => {
    const cur = i === L.length - 1, end = cur ? null : x.end || L[i + 1];
    const look = cur ? leaderLook(P) : x.look;
    const wins = (S.history || []).filter((h) => h.type === "genel" && h.win === "p" && ym(h) >= ym(x) && (!end || ym(h) < ym(end))).length;
    const por = look ? renderAvatar(look, { w: 84, h: 98, bg: shade(P.color, -0.5), pin: { c1: P.color, c2: P.c2, emblem: P.flag.emblem }, img: true }) : sil;
    const yrs = `${x.y}–${end ? end.y : "…"}`;
    return `<figure class="gl-fr${cur ? " cur" : ""}" style="--d:${(i * 0.15).toFixed(2)}s"><span class="gl-wire"></span><div class="gl-gold"><div class="gl-pic">${por}</div></div>
      <figcaption><em>${i + 1}. Genel Başkan</em><b>${esc(x.name)}</b><small>${yrs}${wins ? ` · ${wins} kez Cumhurbaşkanı` : ""}</small><small class="gl-why">${why[x.why] || ""}</small></figcaption>${cur ? `<span class="gl-now">Görevde</span>` : ""}</figure>`;
  }).join("");
  const empty = L.length < 3 ? `<figure class="gl-fr empty"><span class="gl-wire"></span><div class="gl-gold"><div class="gl-pic"></div></div><figcaption><em>${L.length + 1}. Genel Başkan</em><b>Gelecek</b><small>Bu çerçeve boş</small></figcaption></figure>` : "";
  return `<div class="card gl-card"><h3>${icon("crown")} Genel başkanlar galerisi</h3><div class="gl-wall"><div class="gl-row">${frames}${empty}</div></div></div>`;
}

/* ---------- Paylaşım kartı (PNG) ----------
   Kariyer özeti, seçim sonucu ya da başarım için 1080×1350 bir kart çizilir; indirilebilir ya da paylaşılabilir. */
const SC = { W: 1080, H: 1350 };
const scImg = (url) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; });
const svgData = (svg) => "data:image/svg+xml," + encodeURIComponent(svg.includes("xmlns=") ? svg : svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'));
function scRound(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
function scText(c, t, x, y, font, color, align = "left", maxW = 0) {
  c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = "alphabetic";
  if (maxW && c.measureText(t).width > maxW) { const px = parseFloat(font.match(/(\d+)px/)[1]); let s = px; while (s > 12 && (c.font = font.replace(/\d+px/, s + "px"), c.measureText(t).width > maxW)) s -= 2; }
  c.fillText(t, x, y);
}
function scWrap(c, t, x, y, maxW, lh, font, color, align = "left", maxLines = 4) {
  c.font = font; const words = t.split(" "), lines = []; let cur = "";
  for (const w of words) { const n = cur ? cur + " " + w : w; if (c.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; }
  if (cur) lines.push(cur);
  lines.slice(0, maxLines).forEach((l, i) => scText(c, l, x, y + i * lh, font, color, align));
  return Math.min(lines.length, maxLines);
}
async function shareCanvas(kind, arg) {
  try { await Promise.all([document.fonts.load('800 60px "Barlow Condensed"'), document.fonts.load('600 30px "Barlow"')]); } catch (e) {}
  const P = PL(), { W, H } = SC, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d"), D = '"Barlow Condensed", "Arial Narrow", sans-serif', T = '"Barlow", "Segoe UI", sans-serif';
  // zemin
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, shade(P.color, -0.35)); g.addColorStop(0.55, "#0b1a24"); g.addColorStop(1, "#071017");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalAlpha = 0.12; c.fillStyle = P.color; c.beginPath(); c.arc(W - 80, 120, 360, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  c.save(); c.globalAlpha = 0.05; c.strokeStyle = "#fff"; c.lineWidth = 2; for (let x = -H; x < W; x += 36) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + H, 0); c.stroke(); } c.restore();
  // başlık ve alt bilgi
  const label = { kariyer: "KARİYER ÖZETİ", secim: "SEÇİM SONUCU", basarim: "BAŞARIM" }[kind];
  scText(c, "SANDIK", 64, 104, `800 58px ${D}`, "#ffffff");
  c.fillStyle = P.color; c.fillRect(64, 122, 132, 8);
  scText(c, label, W - 64, 82, `800 30px ${D}`, "#ffffff", "right");
  scText(c, fmtDate(S.date.y, S.date.m), W - 64, 120, `600 26px ${T}`, "rgba(255,255,255,.7)", "right");
  const flag = await scImg(svgData(renderFlag(P.flag, [P.color, P.c2, P.c3], { round: 6 })));
  if (flag) c.drawImage(flag, 64, H - 108, 72, 48);
  scText(c, P.name, 152, H - 72, `800 34px ${D}`, "#ffffff", "left", 560);
  scText(c, "Sandık · siyaset oyunu", W - 64, H - 72, `600 24px ${T}`, "rgba(255,255,255,.55)", "right");
  const ava = async (look, w, h, bg, mood) => scImg(avatarURL(look, { w, h, bg, mood }));
  if (kind === "kariyer") {
    const st = careerStats();
    scRound(c, 64, 170, 440, 506, 28); c.fillStyle = P.color; c.fill();
    const a = await ava(leaderLook(P), 440, 506, P.color, "mutlu"); if (a) { c.save(); scRound(c, 64, 170, 440, 506, 28); c.clip(); c.drawImage(a, 64, 170, 440, 506); c.restore(); }
    scText(c, P.short, 548, 300, `800 150px ${D}`, P.color === "#ffffff" ? "#fff" : shade(P.color, 0.25), "left", 470);
    scText(c, P.leader.name, 548, 380, `800 54px ${D}`, "#ffffff", "left", 470);
    scText(c, `${P.leader.age} yaşında · Genel başkan`, 548, 426, `500 28px ${T}`, "rgba(255,255,255,.7)", "left", 470);
    scWrap(c, st.years || st.months ? `${durTxt(st)} süren siyasi yolculuk.` : "Siyasete yeni adım attı.", 548, 500, 470, 40, `600 32px ${T}`, "rgba(255,255,255,.88)");
    const tiles = [["Zirve anket", fmtPct(st.peakPoll)], ["En çok vekil", String(st.peakSeats)], ["En çok belediye", String(st.peakMayors)], ["Cumhurbaşkanlığı", st.wins ? `${st.wins} dönem` : "—"]];
    tiles.forEach(([k, v], i) => {
      const x = 64 + (i % 2) * 486, y = 716 + Math.floor(i / 2) * 186;
      scRound(c, x, y, 466, 166, 22); c.fillStyle = "rgba(255,255,255,.07)"; c.fill();
      c.fillStyle = P.color; c.fillRect(x, y + 28, 8, 110);
      scText(c, v, x + 36, y + 100, `800 78px ${D}`, "#ffffff", "left", 400);
      scText(c, k.toLocaleUpperCase("tr"), x + 36, y + 140, `700 24px ${T}`, "rgba(255,255,255,.6)");
    });
    // anket çizgisi
    const d = (S.polls || []).map((x) => x.s.p || 0);
    if (d.length > 1) {
      const x0 = 64, y0 = 1128, w = W - 128, h = 96, mx = Math.max(...d, 0.02), mn = Math.min(...d) * 0.7, Yv = (v) => y0 + h - ((v - mn) / (mx - mn || 1)) * h;
      c.strokeStyle = "rgba(255,255,255,.12)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0 + h); c.lineTo(x0 + w, y0 + h); c.stroke();
      c.beginPath(); d.forEach((v, i) => { const X = x0 + (i / (d.length - 1)) * w, Y = Yv(v); i ? c.lineTo(X, Y) : c.moveTo(X, Y); });
      c.strokeStyle = shade(P.color, 0.2); c.lineWidth = 6; c.lineJoin = "round"; c.stroke();
      c.lineTo(x0 + w, y0 + h); c.lineTo(x0, y0 + h); c.closePath(); c.globalAlpha = 0.18; c.fillStyle = P.color; c.fill(); c.globalAlpha = 1;
      scText(c, "ANKETTEKİ YOLCULUK", x0, y0 - 14, `700 22px ${T}`, "rgba(255,255,255,.55)");
    }
  } else if (kind === "secim") {
    const h = arg, gen = h.type === "genel";
    scText(c, gen ? `${h.y} Genel Seçimi` : `${h.y} Yerel Seçimleri`, 64, 250, `800 84px ${D}`, "#ffffff", "left", W - 128);
    scText(c, fmtDate(h.y, h.m), 64, 300, `600 30px ${T}`, "rgba(255,255,255,.7)");
    let y = 360;
    if (gen && h.win) {
      const Wp = party(h.win);
      scRound(c, 64, y, W - 128, 200, 26); c.fillStyle = "rgba(255,255,255,.08)"; c.fill();
      const a = await ava(leaderLook(Wp), 160, 184, Wp.color, h.win === "p" ? "mutlu" : undefined);
      if (a) { c.save(); scRound(c, 94, y + 16, 160, 168, 20); c.clip(); c.fillStyle = Wp.color; c.fillRect(94, y + 16, 160, 168); c.drawImage(a, 94, y + 8, 160, 184); c.restore(); }
      scText(c, "CUMHURBAŞKANI", 290, y + 70, `700 26px ${T}`, "rgba(255,255,255,.6)");
      scText(c, Wp.leader.name, 290, y + 132, `800 64px ${D}`, "#ffffff", "left", W - 380);
      scText(c, Wp.name, 290, y + 172, `600 28px ${T}`, Wp.color === "#ffffff" ? "#fff" : shade(Wp.color, 0.3), "left", W - 380);
      y += 250;
    }
    const val = gen ? h.nat : h.count, keys = Object.keys(val).filter((k) => party(k) && val[k] > 0).sort((a, b) => val[b] - val[a]).slice(0, gen ? 6 : 7);
    if (!keys.includes("p") && val.p !== undefined) keys[keys.length - 1] = "p";
    const mx = Math.max(...keys.map((k) => val[k]), 0.0001);
    scText(c, gen ? "OY ORANI · SANDALYE" : "KAZANILAN BELEDİYE", 64, y + 10, `700 24px ${T}`, "rgba(255,255,255,.55)");
    y += 40;
    for (const k of keys) {
      const X = party(k), me = k === "p", bw = (W - 64 - 230 - 250) * (val[k] / mx);
      if (me) { scRound(c, 50, y - 6, W - 100, 86, 18); c.fillStyle = "rgba(255,255,255,.1)"; c.fill(); }
      scText(c, X.short, 64, y + 50, `800 42px ${D}`, "#ffffff", "left", 150);
      scRound(c, 230, y + 14, Math.max(8, bw), 46, 10); c.fillStyle = X.color; c.fill();
      scText(c, gen ? `${fmtPct(val[k])}${h.seats && h.seats[k] ? ` · ${h.seats[k]} MV` : ""}` : `${val[k]} il`, W - 64, y + 50, `800 38px ${D}`, me ? "#ffffff" : "rgba(255,255,255,.85)", "right", 230);
      y += 92;
    }
  } else if (kind === "basarim") {
    const A = ACHIEVEMENTS.find((x) => x.id === arg) || ACHIEVEMENTS[0], t = S.ach[A.id], dt = t !== undefined ? turnDate(t) : S.date;
    const cx = W / 2, cy = 470;
    c.fillStyle = "#c8102e"; c.beginPath(); c.moveTo(cx - 120, cy - 300); c.lineTo(cx - 40, cy - 300); c.lineTo(cx + 10, cy - 120); c.lineTo(cx - 70, cy - 90); c.closePath(); c.fill();
    c.fillStyle = "#1f5fbf"; c.beginPath(); c.moveTo(cx + 120, cy - 300); c.lineTo(cx + 40, cy - 300); c.lineTo(cx - 10, cy - 120); c.lineTo(cx + 70, cy - 90); c.closePath(); c.fill();
    const mg = c.createRadialGradient(cx - 50, cy - 60, 20, cx, cy, 200); mg.addColorStop(0, "#fff2b0"); mg.addColorStop(0.45, "#f0c24a"); mg.addColorStop(1, "#a8740f");
    c.fillStyle = mg; c.beginPath(); c.arc(cx, cy, 190, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#8a5d0a"; c.lineWidth = 10; c.beginPath(); c.arc(cx, cy, 160, 0, Math.PI * 2); c.stroke();
    c.fillStyle = "#fff7d6"; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 50 : 112, a = -Math.PI / 2 + (i * Math.PI) / 5; c.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } c.closePath(); c.fill();
    scText(c, "BAŞARIM KAZANILDI", cx, 760, `800 34px ${D}`, "rgba(255,255,255,.65)", "center");
    scText(c, A.name, cx, 850, `800 92px ${D}`, "#ffffff", "center", W - 128);
    scWrap(c, A.desc, cx, 920, W - 220, 46, `500 34px ${T}`, "rgba(255,255,255,.82)", "center", 3);
    const a = await ava(leaderLook(P), 120, 138, P.color, "mutlu");
    scRound(c, 64, 1060, W - 128, 150, 24); c.fillStyle = "rgba(255,255,255,.07)"; c.fill();
    if (a) { c.save(); scRound(c, 88, 1076, 118, 118, 59); c.clip(); c.fillStyle = P.color; c.fillRect(88, 1076, 118, 118); c.drawImage(a, 88, 1072, 118, 136); c.restore(); }
    scText(c, P.leader.name, 232, 1130, `800 48px ${D}`, "#ffffff", "left", 560);
    scText(c, `${P.short} · ${fmtDate(dt.y, dt.m)}`, 232, 1172, `600 28px ${T}`, "rgba(255,255,255,.7)", "left", 560);
  }
  return cv;
}
async function openShareCard(kind, arg) {
  const cv = await shareCanvas(kind, arg), url = cv.toDataURL("image/png");
  const name = `sandik-${kind}-${S.date.y}-${S.date.m + 1}.png`;
  const canShare = !!(navigator.canShare && window.File);
  openModal(`<div class="modal-hero"><div class="mi">${icon("star", 32)}</div><div><small>1080 × 1350 PNG</small><h2>Paylaşım kartı</h2></div></div>
    <div class="modal-body"><img class="sc-img" src="${url}" alt="Paylaşım kartı önizlemesi"></div>
    <div class="modal-foot"><button class="btn" data-close>Kapat</button>${canShare ? `<button class="btn" data-share>${icon("arrowR", 16)} Paylaş</button>` : ""}<a class="btn primary" href="${url}" download="${name}">${icon("down", 16)} İndir</a></div>`, (root) => {
    root.querySelector("[data-close]").addEventListener("click", closeModal);
    const sh = root.querySelector("[data-share]");
    if (sh) sh.addEventListener("click", () => cv.toBlob(async (b) => {
      try { const f = new File([b], name, { type: "image/png" }); if (navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: "Sandık" }); else toast("Bu cihaz dosya paylaşmayı desteklemiyor; İndir'i kullan.", "bad"); }
      catch (e) { if (e && e.name !== "AbortError") toast("Paylaşılamadı; İndir'i kullan.", "bad"); }
    }, "image/png"));
  });
}

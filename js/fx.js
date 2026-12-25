/* SANDIK — görsel efektler: miting kalabalığı, kampanya otobüsü, gece-gündüz ve hava durumu */

const FX = { key: "", cycle: 240 };
const fxEnabled = () => { try { return localStorage.getItem("sandik_fx") !== "0"; } catch (e) { return true; } };
/* hareket azaltma: cihaz ayarı ya da en düşük grafik seviyesi */
const fxReduced = () => (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || (typeof gfxOn === "function" && !gfxOn("anim"));
/* efektler kapalıyken cam bulanıklığı da kapanır: zayıf cihazda kaydırma akıcı kalsın */
document.documentElement.classList.toggle("nofx", !fxEnabled());
function setFxEnabled(on) { try { localStorage.setItem("sandik_fx", on ? "1" : "0"); } catch (e) {} document.documentElement.classList.toggle("nofx", !on); FX.key = ""; applyAmbient(true); }

/* ---------- Miting ---------- */
const CROWD_SKIN = ["#f1c9a5", "#e0ac83", "#c68a5e", "#9c6640", "#7a4a2c"];
/* Haritanın içindeki her hareketli parça bütün haritayı her karede yeniden boyatır: düşük grafikte kalabalık küçülür,
   rakiplerin ay sonu mitingleri yalnız bir nabız olarak görünür; orta ayarda rakip mitingleri sade (bayraksız, konfetisiz) */
function rallyFX(map, pid, color, rival) {
  if (fxReduced()) { map.pulse(pid, color); return; }
  const rich = typeof gfxOn !== "function" || gfxOn("crowd");
  if (rival && !rich) { map.pulse(pid, color); return; }
  const full = rich && !rival;
  const r = mulberry(pid * 977 + S.turn * 31);
  let s = `<g class="rfx">`;
  // ses dalgaları
  s += `<g transform="translate(0 -12)"><path class="rw" d="M-5,-2 a6,6 0 0 1 10,0" stroke="${color}" stroke-width="1.1" fill="none"/><path class="rw d2" d="M-5,-2 a6,6 0 0 1 10,0" stroke="${color}" stroke-width="1" fill="none"/></g>`;
  // kürsü
  s += `<rect x="-5.5" y="-11" width="11" height="3.2" rx=".8" fill="#f4f1e8" stroke="${shade(color, -0.3)}" stroke-width=".5"/><rect x="-1.4" y="-15" width="2.8" height="4.4" rx="1" fill="${color}"/><circle cy="-16.2" r="1.3" fill="${CROWD_SKIN[1]}"/>`;
  // kalabalık: kürsünün önünde yarım halka
  const n = full ? 30 : 12;
  for (let i = 0; i < n; i++) {
    const row = i % 3, a = Math.PI * (0.08 + 0.84 * ((i * 0.618) % 1));
    const rad = 6 + row * 3.4 + r() * 1.4;
    const x = Math.cos(a) * rad * 1.5, y = -6 + Math.sin(a) * rad * 0.75;
    const body = mix(color, i % 4 === 0 ? "#ffffff" : "#1b2530", 0.12 + r() * 0.3);
    const flag = full && i % 6 === 2;
    const d1 = Math.round(i * 38 + r() * 120), d2 = 600 + Math.round(r() * 300);
    s += `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)})"><g class="rp" style="animation-delay:${d1}ms"><g class="rj" style="animation-delay:${d2 + d1}ms">`
      + (flag ? `<path d="M.9,-2 L.9,-6.4" stroke="#e8e8e8" stroke-width=".35"/><path class="rf" d="M.9,-6.4 L4,-5.6 L.9,-4.8Z" fill="${color}" stroke="#fff" stroke-width=".2"/>` : "")
      + `<path d="M-1.3,1.2 L-1.3,-.2 Q0,-1.7 1.3,-.2 L1.3,1.2Z" fill="${body}"/><circle cy="-2" r="1.05" fill="${CROWD_SKIN[Math.floor(r() * 5)]}"/></g></g></g>`;
  }
  // konfeti
  for (let i = 0; i < (full ? 14 : 0); i++) {
    const x = (r() - 0.5) * 30, y = -14 - r() * 8;
    s += `<rect class="rc" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="1.1" height="1.6" fill="${i % 2 ? color : "#ffffff"}" style="animation-delay:${Math.round(300 + r() * 900)}ms"/>`;
  }
  s += `</g>`;
  map.fx(pid, s, 3200, 1.8);
}
function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ---------- Kampanya otobüsü ---------- */
const busAt = () => S.bus || PL().hq;
function busDiscount(id) { const b = busAt(); return id === b ? 0.6 : PROVS[b].nb.includes(id) ? 0.7 : 1; }
function busNote(id) { const b = busAt(); return id === b ? "otobüs burada −%40" : PROVS[b].nb.includes(id) ? "otobüs yakın −%30" : ""; }
/* Miting sonrası: otobüs yeni ile gider, ardından kalabalık toplanır */
function rallyTrip(from, to) {
  const P = PL(), map = UI.map;
  if (from === to || fxReduced()) { rallyFX(map, to, P.color); return; }
  UI.busMoving = true; renderMap();
  map.travel(from, to, busShape(P.color), 900, () => { UI.busMoving = false; renderMap(); rallyFX(map, to, P.color); });
}

/* ---------- Gece-gündüz ve hava ---------- */
const WEATHER = {
  acik: { name: "Açık", icon: "sun" },
  sicak: { name: "Sıcak", icon: "sun" },
  bulut: { name: "Bulutlu", icon: "cloud" },
  yagmur: { name: "Yağmurlu", icon: "rain" },
  kar: { name: "Karlı", icon: "snow" },
};
function weatherOf(y, m) {
  const h = (((y * 12 + m) * 2654435761) >>> 0) % 100;
  if (m === 11 || m <= 1) return h < 65 ? "kar" : h < 85 ? "bulut" : "acik";
  if (m <= 4) return h < 40 ? "yagmur" : h < 70 ? "bulut" : "acik";
  if (m <= 7) return h < 80 ? "sicak" : "bulut";
  return h < 40 ? "yagmur" : h < 72 ? "bulut" : "acik";
}
function weatherNow() { return WEATHER[weatherOf(S.date.y, S.date.m)]; }
function particles(kind) {
  let s = "";
  if (kind === "kar") for (let i = 0; i < 70; i++) { const sz = 2 + Math.random() * 3.5; s += `<i class="sn" style="left:${(Math.random() * 100).toFixed(1)}%;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;animation-duration:${(7 + Math.random() * 7).toFixed(1)}s,${(2.5 + Math.random() * 2).toFixed(1)}s;animation-delay:-${(Math.random() * 14).toFixed(1)}s,-${(Math.random() * 4).toFixed(1)}s;opacity:${(0.45 + Math.random() * 0.5).toFixed(2)}"></i>`; }
  if (kind === "yagmur") for (let i = 0; i < 90; i++) s += `<i class="rn" style="left:${(Math.random() * 110 - 5).toFixed(1)}%;animation-duration:${(0.55 + Math.random() * 0.45).toFixed(2)}s;animation-delay:-${(Math.random() * 1.2).toFixed(2)}s;opacity:${(0.25 + Math.random() * 0.4).toFixed(2)}"></i>`;
  if (kind === "bulut" || kind === "yagmur") for (let i = 0; i < 5; i++) s += `<b class="cl" style="top:${(Math.random() * 70).toFixed(0)}%;width:${(220 + Math.random() * 260).toFixed(0)}px;height:${(120 + Math.random() * 100).toFixed(0)}px;animation-duration:${(70 + Math.random() * 60).toFixed(0)}s;animation-delay:-${(Math.random() * 120).toFixed(0)}s"></b>`;
  return s;
}
/* Ay değiştiğinde ya da ayar değiştiğinde haritanın atmosferini kurar */
function applyAmbient(force = false) {
  const sky = $("#sky"); if (!sky || !S || !UI.map) return;
  const on = fxEnabled(), wk = weatherOf(S.date.y, S.date.m);
  /* grafik seviyesi düşükse parçacıklar ve gece-gündüz döngüsü kapanır; kar örtüsü durağan olduğu için kalır */
  const wx = on && (typeof gfxOn !== "function" || gfxOn("weather")), cyc = on && (typeof gfxOn !== "function" || gfxOn("cycle"));
  const key = `${on}-${wx}-${cyc}-${S.date.y}-${S.date.m}`;
  if (!force && key === FX.key) return;
  FX.key = key;
  const reduce = fxReduced();
  sky.className = `sky wx-${wk}${wx ? "" : " off"}${reduce ? " still" : ""}`;
  sky.innerHTML = wx && !reduce ? `<div class="parts">${particles(wk)}</div>` : "";
  // şehir ışıkları (nüfusa göre)
  UI.map.setLights(cyc ? PLATES.filter((id) => PROVS[id].pop > 350).map((id) => ({ id, r: (2.2 + Math.sqrt(PROVS[id].pop) * 0.075).toFixed(2) })) : []);
  UI.map.setSnow(on && wk === "kar" ? PLATES.filter((id) => PROVS[id].reg === 5 || [25, 36, 75, 4, 69, 24, 58, 38, 66, 50].includes(id)) : []);
  // gece-gündüz döngüsü: haritadaki ışıklar ve gökyüzü aynı saatle senkron
  const delay = `-${((Date.now() / 1000) % FX.cycle).toFixed(1)}s`;
  UI.map.setCycle(cyc && !reduce, delay);
}

/* ---------- Boşta tasarruf ----------
   Bir süre dokunulmazsa ya da sekme gizlenirse, her karede yeniden çizim isteyen süs animasyonları
   (il sahnesi, haritadaki trenler, kanun kartı çizimleri, başlık haritası) durur; ilk dokunuşta sürer.
   Ekran dışına kayan il sahneleri ve kartlar da kendiliğinden durur. */
const IDLE = { on: false, t: 0, last: 0, ms: 30000 };
function idleSet(on) {
  if (IDLE.on === on) return;
  IDLE.on = on;
  document.documentElement.classList.toggle("idle", on);
  if (typeof UI !== "undefined" && UI.map) UI.map.pauseAnim(on);
}
function idlePoke() {
  const now = Date.now();
  if (!IDLE.on && now - IDLE.last < 1000) return;
  IDLE.last = now;
  idleSet(false);
  clearTimeout(IDLE.t);
  IDLE.t = setTimeout(() => idleSet(true), IDLE.ms);
}
for (const ev of ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "scroll"]) addEventListener(ev, idlePoke, { passive: true, capture: true });
document.addEventListener("visibilitychange", () => (document.hidden ? idleSet(true) : idlePoke()));
idlePoke();
const VIEW_IO = typeof IntersectionObserver === "function" ? new IntersectionObserver((es) => { for (const e of es) e.target.classList.toggle("paused", !e.isIntersecting); }) : null;
function watchOffscreen(root) {
  if (!root) return;
  calmScenes(root);
  if (!VIEW_IO) return;
  VIEW_IO.disconnect();
  root.querySelectorAll(".scene.anim, .lcard, .hq-svg").forEach((el) => VIEW_IO.observe(el));
}
/* İl sahnesi belirdikten sonra birkaç saniye canlı oynar, sonra dinlenir: sahne her karede yeniden boyanır
   ve telefonda haritanın akıcılığını ve pili yer. Sahneye dokununca (ya da üstüne gelince) yeniden oynar. */
const CALM_MS = 9000;
function calmScenes(root) {
  root.querySelectorAll(".scene.anim").forEach((el) => {
    if (el._calm) return;
    el._calm = 1;
    const wake = () => { el.classList.remove("rest"); clearTimeout(el._ct); el._ct = setTimeout(() => el.classList.add("rest"), CALM_MS); };
    el.addEventListener("pointerenter", wake, { passive: true });
    el.addEventListener("pointerdown", wake, { passive: true });
    wake();
  });
}

/* ---------- Ay geçişi: duvar takviminden eski ayın yaprağı koparılır ---------- */
function calPage(y, m, cls) {
  const first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  const sd = typeof specialDays === "function" ? specialDays(y, m) : [], hd = new Set(sd.map((x) => x.d));
  let g = "";
  for (let i = 0; i < 42; i++) { const d = i - first + 1; g += d >= 1 && d <= days ? `<i class="d${i % 7 === 6 ? " su" : ""}${hd.has(d) ? " hd" : ""}"></i>` : "<i></i>"; }
  return `<div class="mf-page ${cls}"><b>${MONTHS[m]}</b><span>${y}</span><div class="mf-grid">${g}</div>${sd.length ? `<em>${sd.map((x) => `${x.d} ${MONTHS[m]} · ${esc(x.short === x.name ? x.name : x.name.replace(/^\d+ \S+ /, ""))}`).join("<br>")}</em>` : ""}</div>`;
}
function ripSound() {
  if (!SFX.on) return; SFX.init(); const c = SFX.ctx; if (!c) return;
  try {
    const t = c.currentTime + 0.2, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noiseBuf(c); f.type = "bandpass"; f.Q.value = 0.8;
    f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(800, t + 0.22);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.045, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    src.connect(f); f.connect(g); g.connect(c.destination); src.start(t); src.stop(t + 0.28);
  } catch (e) {}
}
/* süre ~1,1 sn; sonraki pencere (ay sonu özeti, olay) MONTH_FLIP_MS sonra açılır */
const MONTH_FLIP_MS = 900;
function monthFlip(from, to) {
  const st = document.querySelector("#scr-game .stage");
  if (!st || fxReduced()) return false;
  st.querySelector(".mflip")?.remove();
  const d = document.createElement("div");
  d.className = "mflip";
  d.setAttribute("aria-hidden", "true");
  d.innerHTML = `<div class="mf-cal"><div class="mf-top"><i></i><i></i></div><div class="mf-stack">${calPage(to.y, to.m, "next")}${calPage(from.y, from.m, "old")}</div></div>`;
  st.appendChild(d);
  ripSound();
  setTimeout(() => d.remove(), 1250);
  return true;
}

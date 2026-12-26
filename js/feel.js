/* SANDIK — mikro geri bildirim: üst çubukta sayan sayılar, harcanan paranın hazineye uçması,
   eylem noktalarının sönmesi, il desteği değişim balonu ve dokunmatik cihazlarda kısa titreşim.
   Efektler kapalıyken ya da "hareketi azalt" açıkken sayılar doğrudan yazılır. */

const vibOn = () => { try { return localStorage.getItem("sandik_vib") !== "0"; } catch (e) { return true; } };
function setVibOn(on) { try { localStorage.setItem("sandik_vib", on ? "1" : "0"); } catch (e) {} }
const canVibrate = () => !!(navigator.vibrate && window.matchMedia && matchMedia("(pointer: coarse)").matches);
function buzz(pattern) {
  if (!vibOn() || !canVibrate()) return;
  try { navigator.vibrate(pattern); } catch (e) {}
}

const easeOut = (t) => 1 - Math.pow(1 - t, 3);
function tween(dur, fn, done) {
  const t0 = performance.now();
  const step = (now) => { const t = Math.min(1, (now - t0) / dur); fn(easeOut(t)); if (t < 1) requestAnimationFrame(step); else if (done) done(); };
  requestAnimationFrame(step);
}
/* bir öğedeki sayıyı eskiden yeniye saydırır */
function countUp(el, from, to, fmt, dur = 700) {
  if (!el) return;
  if (!sceneAnimOn() || from === to) { el.textContent = fmt(to); return; }
  el.textContent = fmt(from);
  tween(dur, (k) => { el.textContent = fmt(from + (to - from) * k); });
}

/* ---------- Üst çubuk sayaçları ---------- */
const HUD_NUM = [
  { k: "money", sel: ".s-money .v", eps: 0.05, get: () => S.money, fmt: (v) => fmtMoney(v) },
  { k: "poll", sel: ".s-poll .v", eps: 0.0004, get: () => S.polls[S.polls.length - 1].s.p, fmt: (v) => fmtPct(v) },
  { k: "mem", sel: ".s-mem .v", eps: 1, get: () => S.members, fmt: (v) => fmtInt(Math.round(v)) },
];
const FEEL = { S: null, shown: {}, anims: {}, raf: 0, ap: null };
function feelFrame(now) {
  FEEL.raf = 0;
  let live = false;
  for (const n of HUD_NUM) {
    const a = FEEL.anims[n.k]; if (!a) continue;
    const t = Math.min(1, (now - a.t0) / a.dur), v = a.from + (a.to - a.from) * easeOut(t);
    FEEL.shown[n.k] = v;
    const el = document.querySelector("#hud-stats " + n.sel);
    if (el) { el.textContent = n.fmt(v); el.closest(".stat").classList.toggle(a.to > a.from ? "cnt-up" : "cnt-down", t < 1); }
    if (t >= 1) { FEEL.shown[n.k] = a.to; delete FEEL.anims[n.k]; } else live = true;
  }
  if (live) FEEL.raf = requestAnimationFrame(feelFrame);
}
/* renderHUD'dan sonra çağrılır: değişen sayıları eski değerden saydırır */
function hudFeel() {
  const fresh = FEEL.S !== S, anim = sceneAnimOn() && !fresh, now = performance.now();
  FEEL.S = S;
  for (const n of HUD_NUM) {
    const to = n.get(), el = document.querySelector("#hud-stats " + n.sel);
    const a = FEEL.anims[n.k];
    const cur = a ? a.from + (a.to - a.from) * easeOut(Math.min(1, (now - a.t0) / a.dur)) : FEEL.shown[n.k];
    if (!anim || cur == null) { FEEL.shown[n.k] = to; delete FEEL.anims[n.k]; continue; }
    const target = a ? a.to : cur;
    if (Math.abs(to - target) < n.eps) {
      if (a && el) { el.textContent = n.fmt(cur); el.closest(".stat").classList.add(a.to > a.from ? "cnt-up" : "cnt-down"); }
      continue;
    }
    if (Math.abs(to - cur) < n.eps) { FEEL.shown[n.k] = to; delete FEEL.anims[n.k]; continue; }
    FEEL.anims[n.k] = { from: cur, to, t0: now, dur: Math.abs(to - cur) / Math.max(Math.abs(cur), 1) > 0.5 ? 900 : 650 };
    if (el) { el.textContent = n.fmt(cur); el.closest(".stat").classList.add(to > cur ? "cnt-up" : "cnt-down"); }
  }
  if (Object.keys(FEEL.anims).length && !FEEL.raf) FEEL.raf = requestAnimationFrame(feelFrame);
  // eylem noktaları: harcananlar söner, yeni ayda dolanlar parlar
  const dots = document.querySelectorAll("#hud-stats .ap-dots i");
  if (anim && FEEL.ap != null && FEEL.ap !== S.ap) {
    if (S.ap < FEEL.ap) for (let i = S.ap; i < Math.min(FEEL.ap, dots.length); i++) dots[i].classList.add("drain");
    else for (let i = FEEL.ap; i < Math.min(S.ap, dots.length); i++) { dots[i].classList.add("fill"); dots[i].style.animationDelay = `${(i - FEEL.ap) * 90}ms`; }
  }
  FEEL.ap = S.ap;
}

/* ---------- Uçan para ve değişim balonları ---------- */
function flyChip(fromRect, txt, targetSel, kind = "cost") {
  if (!sceneAnimOn() || !fromRect) return;
  const tg = document.querySelector(targetSel);
  if (!tg || !tg.offsetParent) return;
  const tr = tg.getBoundingClientRect();
  const el = document.createElement("div");
  el.className = "fly-chip " + kind;
  el.textContent = txt;
  document.body.appendChild(el);
  const w = el.offsetWidth, h = el.offsetHeight;
  const x0 = fromRect.left + fromRect.width / 2 - w / 2, y0 = fromRect.top + fromRect.height / 2 - h / 2;
  const x1 = tr.left + tr.width / 2 - w / 2, y1 = tr.top + tr.height / 2 - h / 2;
  el.style.left = x0 + "px"; el.style.top = y0 + "px";
  const dx = x1 - x0, dy = y1 - y0;
  const an = el.animate([
    { transform: "translate(0,0) scale(0.7)", opacity: 0 },
    { transform: "translate(0,-14px) scale(1.05)", opacity: 1, offset: 0.18 },
    { transform: `translate(${dx * 0.55}px,${dy * 0.55 - 30}px) scale(0.95)`, opacity: 1, offset: 0.6 },
    { transform: `translate(${dx}px,${dy}px) scale(0.55)`, opacity: 0.15 },
  ], { duration: 850, easing: "cubic-bezier(.45,.05,.55,.95)" });
  an.onfinish = () => { el.remove(); const st = tg.closest(".stat") || tg; st.classList.remove("hit"); void st.offsetWidth; st.classList.add("hit"); };
  setTimeout(() => el.isConnected && el.remove(), 1500);
}
function popDelta(host, txt, up) {
  if (!host || !sceneAnimOn()) return;
  const el = document.createElement("span");
  el.className = "pop-delta " + (up ? "up" : "down");
  el.textContent = txt;
  host.classList.add("pop-host");
  host.appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

/* onaylanan eylemin düğmesine kısa süre kırmızı "Onaylandı" mührü basılır (panel yeniden çizildikten sonra aynı düğme bulunur) */
const stampSel = (b) => (/^(nat|rally|door|ad|office)$/.test(b.dataset.a || "") ? `#panel [data-a="${b.dataset.a}"]${b.dataset.n ? `[data-n="${b.dataset.n}"]` : ""}` : "");
function stampOk(sel) {
  if (!sel) return;
  setTimeout(() => {
    const b = document.querySelector(sel); if (!b) return;
    b.classList.add("onay"); setTimeout(() => b.classList.remove("onay"), 1500);
  }, 60);
}

/* onPanelClick çevresinde: eylemden önce durum alınır, sonra farklar gösterilir */
function feelBefore(b) {
  const id = UI.sel;
  return { money: S.money, ap: S.ap, sel: b ? stampSel(b) : "", rect: b ? b.getBoundingClientRect() : null, id, sh: id ? S.prov[id].sh.p : null };
}
function feelAfter(pre, ok, quiet) {
  if (!ok) { buzz([30, 50, 30]); return; }
  const spent = pre.money - S.money;
  if (quiet && spent <= 0.01 && pre.ap === S.ap) return;
  buzz(14);
  stampOk(pre.sel);
  if (spent > 0.01) flyChip(pre.rect, `−${fmtMoney(spent)}`, "#hud-stats .s-money .v");
  else if (pre.ap > S.ap) flyChip(pre.rect, `−${pre.ap - S.ap} eylem`, "#hud-stats .s-ap .ap-dots", "ap");
  if (pre.id && UI.sel === pre.id && UI.tab === "il") {
    const d = S.prov[pre.id].sh.p - pre.sh;
    if (Math.abs(d) >= 0.0005) popDelta(document.querySelector("#panel .dkv > .hl"), `${d > 0 ? "+" : "−"}${nfTR1.format(Math.abs(d * 100))}`, d > 0);
  }
}

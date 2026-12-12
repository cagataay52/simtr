/* SANDIK — yol haritası: oyunun amacı dört aşamada.
   1 Partini kur (41 il, %7) → 2 Belediyeleri kazan → 3 Cumhurbaşkanı ol → 4 Türkiye'yi yönet.
   Adımlar bir kez tutturulunca işaretli kalır; bir aşamanın bütün adımları tamamlanınca aşama biter.
   Gerçek bir partiyle başlayınca o partinin zaten geçtiği aşamalar sessizce tamamlanmış sayılır. */

const metroCount = (pid = "p") => [...METROS].filter((id) => S.prov[id].mayor === pid).length;
// cumhurbaşkanı olunan bu dönemde Meclis'ten geçen kendi kanunun
const lawInTerm = () => S.president === "p" && (S.laws || []).some((x) => x.by === "p" && monthsBetween(S.presSince, { y: x.y, m: x.m }) >= 0);

const GOALS = [
  {
    id: "kur", n: "Partini kur", short: "Kuruluş", ic: "flag",
    desc: "41 ilde teşkilatlan ve anketlerde %7 barajını aş (ya da Meclis'te grup kur): genel seçime girer, Meclis'e girme şansı kazanırsın.",
    steps: [
      { id: "il41", t: () => `41 ilde teşkilat (${Math.min(officeCount(), 41)}/41)`, ok: () => officeCount() >= 41, prog: () => officeCount() / 41 },
      // Meclis'te grubu olan (20 vekil) yerleşik bir parti bu adımı geçmiş sayılır
      { id: "baraj", t: () => (S.parliament.p || 0) >= 20 ? `Meclis'te grup (${S.parliament.p} vekil)` : `Anketlerde %7 barajı ya da Meclis'te grup (anket ${fmtPct(nationalShares().p)})`, ok: () => nationalShares().p >= 0.07 || (S.parliament.p || 0) >= 20, prog: () => Math.max(nationalShares().p / 0.07, (S.parliament.p || 0) / 20) },
    ],
    hint: () => "Haritada bir il seç, teşkilat aç. Miting, kapı kapı çalışma ve reklamla desteğini büyüt; her ay eylem puanların yenilenir.",
    act: [["il", "map", "İl seç"]],
  },
  {
    id: "yerel", n: "Belediyeleri kazan", short: "Belediyeler", ic: "office",
    desc: "Yerel seçimde il belediyeleri ve en az bir büyükşehir kazan. Belediye; bütçe, yatırım ve yetişmiş kadro demektir.",
    steps: [
      { id: "bel10", t: () => `10 il belediyesi (${Math.min(mayorCount(), 10)}/10)`, ok: () => mayorCount() >= 10, prog: () => mayorCount() / 10 },
      { id: "metro", t: () => `Bir büyükşehir belediyesi${metroCount() ? ` (${metroCount()})` : ""}`, ok: () => metroCount() >= 1, prog: () => Math.min(1, metroCount()) },
    ],
    hint: () => { const ml = monthsTo(S.nextLocal); return `Yerel seçim ${fmtDate(S.nextLocal.y, S.nextLocal.m)}, ${ml > 0 ? ml + " ay sonra" : "bu ay"}. Adaylar seçimden ${NOM_MONTHS} ay önce belirlenir; önde olduğun ya da az farkla geride kaldığın illere yoğunlaş.`; },
    act: [["il", "map", "İl seç"], ["cal", "calendar", "Seçim takvimi"]],
  },
  {
    id: "cb", n: "Cumhurbaşkanı ol", short: "Cumhurbaşkanlığı", ic: "crown",
    desc: "Aday gösterme hakkını kazan ve genel seçimde oyların yarısından fazlasını al; gerekirse ikinci turda.",
    steps: [
      { id: "aday", t: () => presEligible() ? "Cumhurbaşkanı adayı gösterme hakkı" : `Adaylık hakkı: 20 vekil, son seçimde %5 ya da 100.000 imza (${fmtInt(Math.max(S.sigs, S.members))})`, ok: () => presEligible(), prog: () => Math.max(Math.max(S.sigs, S.members) / 100000, (S.parliament.p || 0) / 20, (S.lastGeneral.p || 0) / 0.05) },
      { id: "kazan", t: () => "Cumhurbaşkanlığı seçimini kazan", ok: () => S.president === "p", prog: () => clamp(nationalShares().p / 0.5, 0, 0.99) },
    ],
    hint: () => { const mp = monthsTo(S.nextPres); return `Genel seçim ${fmtDate(S.nextPres.y, S.nextPres.m)}, ${mp > 0 ? mp + " ay sonra" : "bu ay"}. Tek başına %50 zor: ittifak kur, münazaraya çık, büyük şehirlerde miting yap.`; },
    act: [["cal", "calendar", "Seçim takvimi"], ["ulke", "flag", "Ülke eylemleri"]],
  },
  {
    id: "yonet", n: "Türkiye'yi yönet", short: "Yönetim", ic: "star",
    desc: "Cumhurbaşkanı olarak ülkeyi yönet: Meclis'ten kanun geçir, ekonomiye güveni yükselt ve bir sonraki seçimde iktidarı koru.",
    steps: [
      { id: "kanun", t: () => "Bu dönemde Meclis'ten bir kanun geçir", ok: () => lawInTerm(), prog: () => 0 },
      { id: "eko", t: () => `Ekonomiye güven %55 (şu an ${fmtPct(S.eco.appr, 0)})`, ok: () => S.president === "p" && S.eco.appr >= 0.55, prog: () => S.president === "p" ? S.eco.appr / 0.55 : 0 },
      { id: "koru", t: () => "Bir sonraki genel seçimde iktidarı koru", ok: () => !!(S.goal && S.goal.reelect), prog: () => 0 },
    ],
    hint: () => S.president === "p" ? "Meclis sekmesinden kanun teklif et; Ülke sekmesinde ekonomi politikasını ve bütçeyi ayarla. Dış ilişkiler (Dünya sekmesi) ticareti ve büyümeyi destekler." : "Bu aşama Cumhurbaşkanı olunca açılır.",
    act: [["meclis", "scale", "Meclis"], ["ulke", "flag", "Hükümet"], ["dunya", "globe", "Dünya"]],
  },
];

function goalState() {
  if (!S.goal) { S.goal = { done: {}, st: {}, pend: [], reelect: 0, won: 0 }; checkGoals(true); }
  return S.goal;
}
const goalDone = (id) => !!goalState().done[id];
const stepDone = (s) => !!goalState().st[s.id];
const goalStageOpen = (g) => g.id !== "yonet" || S.president === "p" || goalDone("yonet");
// şu anki aşama: tamamlanmamış ilk aşama (hepsi bittiyse son aşama)
function goalCurrent() { return GOALS.find((g) => !goalDone(g.id)) || GOALS[GOALS.length - 1]; }
const goalCount = () => GOALS.filter((g) => goalDone(g.id)).length;

/* Ay sonunda ve her hamleden sonra çağrılır (checkAchievements içinden). silent: ilk kurulumda haber ve kutlama yok */
function checkGoals(silent = false) {
  const st = S.goal; if (!st) return goalState();
  for (const g of GOALS) {
    if (st.done[g.id]) continue;
    if (!goalStageOpen(g)) continue;
    for (const s of g.steps) if (!st.st[s.id] && s.ok()) st.st[s.id] = S.turn + 1;
    if (g.steps.every((s) => st.st[s.id])) {
      st.done[g.id] = { y: S.date.y, m: S.date.m, t: S.turn };
      if (!silent) {
        st.pend.push(g.id);
        addNews(`Yol haritası: "${g.n}" aşaması tamamlandı.`, "basarim");
      }
    }
  }
  if (!st.won && GOALS.every((g) => st.done[g.id])) { st.won = S.turn + 1; if (!silent) st.pend.push("zafer"); }
  return st;
}
/* genel seçim sonucu: cumhurbaşkanlığı el değiştirmeden partide kaldıysa iktidar korunmuş olur */
function goalAfterGeneral(prev, win) { const st = goalState(); if (prev === "p" && win === "p" && goalDone("cb")) st.reelect = S.turn + 1; }

/* ---------- görünüm ---------- */
function goalStepHTML(s, done) {
  const ok = done || stepDone(s), p = ok ? 1 : clamp(s.prog() || 0, 0, 1);
  return `<div class="gl-step ${ok ? "ok" : ""}">${icon(ok ? "check" : "info", 15)}<span>${esc(s.t())}</span>${ok ? "" : p > 0 ? `<i class="gl-bar"><b style="width:${(p * 100).toFixed(0)}%"></b></i>` : ""}</div>`;
}
// dört durak: tamamlanan, şu anki, sıradaki
function goalTrackHTML(cls = "") {
  const cur = goalCurrent();
  return `<div class="gl-track ${cls}" aria-label="Yol haritası: ${goalCount()}/4">${GOALS.map((g, i) => {
    const d = goalDone(g.id), on = !d && g === cur;
    return `<div class="gl-stop ${d ? "done" : on ? "cur" : ""}"><i>${icon(d ? "check" : g.ic, 16)}</i><span>${g.short}</span></div>${i < GOALS.length - 1 ? `<b class="gl-link ${d ? "done" : ""}"></b>` : ""}`;
  }).join("")}</div>`;
}
/* Ülke sekmesinde ve il seçilmemişken panelde: kısa yol haritası kartı */
function goalCardHTML() {
  const g = goalCurrent(), all = !!goalState().won;
  return `<div class="card gl-card"><h3>${icon("map")} Yol haritası <span class="gl-n">${goalCount()}/4</span></h3>
    ${goalTrackHTML()}
    ${all ? `<p class="gl-cur"><b>Türkiye'yi yönettin.</b> Dört aşamanın hepsi tamam; oyun sürüyor, iktidarı korumaya devam et.</p>`
      : `<p class="gl-cur"><small>${GOALS.indexOf(g) + 1}. aşama</small><b>${esc(g.n)}</b></p>${g.steps.map((s) => goalStepHTML(s)).join("")}`}
    <button class="btn small ghost" data-a="goals">${icon("arrowR", 15)} Ayrıntılar</button></div>`;
}
function goalHudHTML() {
  const g = goalCurrent(), n = goalCount();
  return `<button class="stat s-goal" data-a="goals" title="Yol haritası: ${esc(g.n)}">${icon("map", 18)}<div><div class="gl-dots">${GOALS.map((x) => `<i class="${goalDone(x.id) ? "on" : x === g ? "cur" : ""}"></i>`).join("")}</div><div class="l">${n >= 4 ? "Hedefler tamam" : esc(g.short)}</div></div></button>`;
}

/* süslü yol: dört durak, yolun sonunda taç */
function goalRoadSVG() {
  const n = goalCount(), cur = GOALS.indexOf(goalCurrent()), P = PL();
  const xs = [40, 150, 260, 370], ys = [70, 34, 74, 36];
  let road = `M8 82 C 24 82, 28 ${ys[0]}, ${xs[0]} ${ys[0]}`;
  for (let i = 1; i < 4; i++) { const mx = (xs[i - 1] + xs[i]) / 2; road += ` C ${mx} ${ys[i - 1]}, ${mx} ${ys[i]}, ${xs[i]} ${ys[i]}`; }
  road += ` C 400 ${ys[3]}, 404 20, 428 20`;
  const stops = GOALS.map((g, i) => {
    const d = goalDone(g.id), on = !d && i === cur;
    return `<g class="gr-stop ${d ? "done" : on ? "cur" : ""}" transform="translate(${xs[i]} ${ys[i]})">${on ? `<circle r="17" class="gr-pulse"/>` : ""}<circle r="12"/><text y="4.5">${i + 1}</text></g>`;
  }).join("");
  return `<svg class="gl-road" viewBox="0 0 440 104" aria-hidden="true">
    <path d="${road}" class="gr-base"/><path d="${road}" class="gr-line"/>
    <path d="${road}" class="gr-prog" pathLength="100" stroke-dasharray="${Math.min(100, n * 25 + (n < 4 ? 4 : 0))} 100" style="stroke:${P.color}"/>
    ${stops}
    <g class="gr-crown ${n >= 4 ? "won" : ""}" transform="translate(428 18)"><path d="M-11 6 L-13 -7 L-5 -1 L0 -10 L5 -1 L13 -7 L11 6 Z"/><rect x="-11" y="7" width="22" height="4" rx="1"/></g>
  </svg>`;
}

function openGoals() {
  const st = goalState(), cur = goalCurrent();
  const body = GOALS.map((g, i) => {
    const d = st.done[g.id], on = !d && g === cur, open = goalStageOpen(g);
    return `<section class="gl-stage ${d ? "done" : on ? "cur" : ""}">
      <div class="gl-badge">${icon(d ? "check" : g.ic, 22)}</div>
      <div class="gl-main"><small>${i + 1}. aşama · ${d ? `tamamlandı, ${fmtDate(d.y, d.m)}` : on ? "şu anki hedef" : open ? "sırada" : "Cumhurbaşkanı olunca açılır"}</small>
        <h3>${esc(g.n)}</h3>${d ? "" : `<p>${esc(g.desc)}</p>`}
        ${on ? g.steps.map((s) => goalStepHTML(s)).join("") : ""}
        ${on ? `<p class="gl-hint">${icon("info", 15)} ${esc(g.hint())}</p><div class="gl-acts">${g.act.map(([k, ic, n]) => `<button class="btn small" data-g="${k}">${icon(ic, 15)} ${n}</button>`).join("")}</div>` : ""}
      </div></section>`;
  }).join("");
  openModal(`<div class="modal-hero gl-hero"><div class="mi">${icon("map", 34)}</div><div><small>${esc(PL().name)} · ${goalCount()}/4 aşama</small><h2>Yol haritası</h2></div></div>
    <div class="modal-body gl-body">${goalRoadSVG()}<p class="gl-lead">Amacın: partini kur, belediyeleri kazan, Cumhurbaşkanı ol ve Türkiye'yi yönet.</p>${body}</div>
    <div class="modal-foot"><button class="btn primary" data-close>Kapat</button></div>`, (root) => {
    root.querySelector("[data-close]").addEventListener("click", closeModal);
    root.querySelectorAll("[data-g]").forEach((b) => b.addEventListener("click", () => { closeModal(); goalGo(b.dataset.g); }));
  });
}
function goalGo(k) {
  if (k === "cal") { UI.tab = "il"; UI.sel = null; if (UI.map) UI.map.select(null); }
  else UI.tab = k;
  if (sheetMode()) sheetForTab();
  renderPanel(); renderMap();
}

/* Aşama bitince kutlama: açık pencere, seçim ya da ay geçişi bitince gösterilir */
let goalWait = 0;
function goalCelebrate() {
  const st = S && S.goal; if (!st || !st.pend.length || goalWait) return;
  const tryShow = () => {
    goalWait = 0;
    if (!S || !S.goal || !S.goal.pend.length) return;
    const busy = document.querySelector(".modal-back:not(.closing)") || !document.querySelector("#scr-game:not(.hidden)") || (typeof turnBusy !== "undefined" && turnBusy) || document.querySelector(".mflip");
    if (busy) { goalWait = setTimeout(tryShow, 700); return; }
    showGoalDone(S.goal.pend.shift());
  };
  goalWait = setTimeout(tryShow, 900);
}
function goalSealSVG(ic, color) {
  const pts = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 46 : 52; return `${(60 + Math.cos(a) * r).toFixed(1)},${(60 + Math.sin(a) * r).toFixed(1)}`; }).join(" ");
  return `<svg class="gl-seal" viewBox="0 0 120 120" aria-hidden="true"><polygon points="${pts}" fill="${color}"/><circle cx="60" cy="60" r="38" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.6" stroke-dasharray="2 3"/><circle cx="60" cy="60" r="31" fill="rgba(0,0,0,.18)"/><g transform="translate(40 40) scale(1.66)" stroke="#fff" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[ic] || ICONS.star}"/></g></svg>`;
}
function showGoalDone(id) {
  const P = PL();
  if (id === "zafer") {
    openModal(`<div class="gl-win"><div class="gl-win-bg"></div>${goalSealSVG("crown", P.color)}
      <small>Yol haritası tamamlandı</small><h2>Türkiye'yi yönettin</h2>
      <p>${esc(P.leader.name)} ve ${esc(P.name)}: parti kuruldu, belediyeler kazanıldı, Cumhurbaşkanlığı alındı ve iktidar korundu. ${fmtInt(mayorCount())} belediye, Mecliste ${S.parliament.p || 0} sandalye.</p>
      <p class="muted">Oyun burada bitmiyor: iktidarı korudukça yolculuğun sürer.</p></div>
      <div class="modal-foot"><button class="btn" data-career>${icon("chart", 16)} Kariyer özeti</button><button class="btn primary" data-close>Devam et</button></div>`, (root) => {
      root.querySelector("[data-close]").addEventListener("click", () => { closeModal(); goalCelebrate(); });
      root.querySelector("[data-career]").addEventListener("click", () => openCareer());
    });
  } else {
    const g = GOALS.find((x) => x.id === id); if (!g) return;
    const next = GOALS.find((x) => !goalDone(x.id));
    openModal(`<div class="gl-win"><div class="gl-win-bg"></div>${goalSealSVG(g.ic, P.color)}
      <small>${GOALS.indexOf(g) + 1}. aşama tamamlandı · ${goalCount()}/4</small><h2>${esc(g.n)}: tamam</h2>
      <p>${esc(g.desc)}</p>
      ${next ? `<div class="gl-next">${icon("arrowR", 16)}<div><small>Sıradaki hedef</small><b>${esc(next.n)}</b></div></div>` : ""}</div>
      <div class="modal-foot"><button class="btn" data-goals>${icon("map", 16)} Yol haritası</button><button class="btn primary" data-close>Devam et</button></div>`, (root) => {
      root.querySelector("[data-close]").addEventListener("click", () => { closeModal(); goalCelebrate(); });
      root.querySelector("[data-goals]").addEventListener("click", () => { closeModal(); openGoals(); });
    });
  }
  if (typeof confetti === "function" && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) confetti([P.color, P.c2 || "#ffffff", "#ffd23f"]);
  if (typeof celebrate === "function") celebrate();
  saveGame();
}

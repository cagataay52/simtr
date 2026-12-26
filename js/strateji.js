/* SANDIK — strateji katmanı: hamle yapan rakipler, ittifaklar, transferler ve erken seçim.
   Rakip partiler her ay bir seçmen grubunu hedefler, bir rakibe yüklenir; seçim yaklaşınca ittifak kurar,
   iktidar seçim öncesi vaat paketleri açıklar. Milletvekilleri ve belediye başkanları yükselen partilere geçebilir. */

const EARLY_VOTES = 360; // Anayasa md. 116: seçimlerin yenilenmesi için Meclis üye tamsayısının beşte üçü

/* ---------- Rakip hamleleri ---------- */
function rmove(pid, txt, ic, foe) {
  S.rmoves = S.rmoves || [];
  S.rmoves.unshift({ t: S.turn, p: pid, txt, ic: ic || "megaphone", foe: foe || null });
  if (S.rmoves.length > 40) S.rmoves.length = 40;
}
const pollNow = () => (S.polls.length ? S.polls[S.polls.length - 1].s : nationalShares());
const pollAgo = (n) => (S.polls.length > n ? S.polls[S.polls.length - 1 - n].s : pollNow());
/* bir partinin seçmen havuzunda en çok çakıştığı rakip */
function rivalOf(P) {
  const ns = pollNow();
  let best = null, bv = -1;
  for (const X of S.parties) {
    if (X.id === P.id || X.gone) continue;
    const bl = blocOf(P.id);
    if (bl && bl.mem.includes(X.id)) continue;
    let d2 = 0;
    for (let i = 0; i < 3; i++) d2 += (P.ideo[i] - X.ideo[i]) ** 2;
    let v = Math.exp(-d2 / 0.9) * Math.sqrt(ns[X.id] || 0.001);
    if (X.id === "p" && (ns.p || 0) > (pollAgo(3).p || 0) * 1.15) v *= 1.6; // yükselen oyuncu dikkat çeker
    if (X.id === S.president) v *= 1.25;
    if (v > bv) { bv = v; best = X.id; }
  }
  return best;
}
/* hedef grup: büyük, partiye çok uzak olmayan ve henüz kazanılmamış */
function targetGroup(P) {
  let best = GROUPS[0].id, bv = -1e9;
  for (const g of GROUPS) {
    const st = standing(P, g.id);
    const size = PLATES.reduce((t, id) => t + GROUP_W[id][g.id] * PROVS[id].pop, 0) / TOTAL_POP;
    const v = size * (1 - Math.abs(st - 0.25)) + rnd(S, 0, 0.05);
    if (st > -0.5 && v > bv) { bv = v; best = g.id; }
  }
  return best;
}
const GROUP_PITCH = {
  muh: "aile ve değerler paketi", mil: "beka ve güvenlik vurgusu", lai: "cumhuriyet ve laiklik mitingleri", kur: "barış ve eşit yurttaşlık çağrısı",
  genc: "gençlere iş ve burs vaadi", emk: "emekliye refah payı sözü", ucr: "asgari ücrete ara zam talebi", esn: "esnaf ve çiftçiye ucuz kredi vaadi",
};

function rivalTurn() {
  const ns = pollNow(), camp = isCampaign(), mt = monthsTo(S.nextPres);
  for (const P of S.parties) {
    if (!P.ai || P.gone) continue;
    const pl = (P.plan = P.plan || { g: null, foe: null, until: -1 });
    if (S.turn >= pl.until) {
      pl.g = targetGroup(P);
      pl.foe = rivalOf(P);
      pl.until = S.turn + rndInt(S, 3, 5);
      const g = GROUPS.find((x) => x.id === pl.g);
      if (rngNext(S) < 0.7) rmove(P.id, `${P.short} ${g.name.toLocaleLowerCase("tr")} için yeni bir kampanya başlattı: ${GROUP_PITCH[pl.g]}.`, g.icon);
      if (pl.foe === "p") rmove(P.id, `${P.short} seni ana rakip olarak görüyor; söylemini sana göre ayarlıyor.`, "megaphone", "p");
    }
    // seçmen grubuna yatırım: kampanyada daha yoğun
    gstAdd(P.id, { [pl.g]: (camp ? 0.022 : 0.012) * S.diffAI });
    // rakibe yüklenme: hedefin markası aşınır, kendisi biraz sertleşir
    const F = party(pl.foe);
    if (F && rngNext(S) < 0.45) {
      gainBrand(-(0.003 + (P.leader.pers === "agresif" ? 0.003 : 0)) * S.diffAI, F.id === "p" ? undefined : F);
      if (F.id === "p" && rngNext(S) < 0.25) rmove(P.id, `${P.short} ${pick(S, ["ekonomi politikalarını", "kadrolarını", "vaatlerini", "belediyelerini"])} hedef aldı.`, "megaphone", "p");
    }
  }
  // iktidar: seçim öncesi vaat paketleri
  const G = party(S.president);
  if (G && G.ai && mt > 0 && mt <= 8 && rngNext(S) < 0.3) {
    const pk = pick(S, [
      ["emeklilere bayram ikramiyesi artışı", { emk: 0.08 }, 0.4],
      ["asgari ücrete ara zam", { ucr: 0.08, genc: 0.02 }, 0.6],
      ["çiftçiye mazot ve gübre desteği", { esn: 0.08 }, 0.2],
      ["öğrencilere burs ve kredi artışı", { genc: 0.08 }, 0.2],
    ]);
    gstAdd(G.id, pk[1]); S.eco.inf += pk[2]; S.eco.boost += 0.01;
    rmove(G.id, `Hükümet seçim öncesi ${pk[0]} açıkladı.`, "coin");
    addNews(`Hükümet ${pk[0]} açıkladı. Ekonomistler bütçe açığı uyarısı yaptı.`, "iktidar");
  }
  transferTurn(ns);
  aiAllianceTurn(ns);
  earlyAITurn();
}

/* ---------- Transferler ---------- */
function transferTurn(ns) {
  const was = pollAgo(6), trend = (k) => (ns[k] || 0) - (was[k] || 0);
  // milletvekili: düşen partiden yükselen partiye
  if (rngNext(S) < 0.08) {
    const from = S.parties.filter((P) => P.ai && !P.gone && seatsOf(P.id) >= 6 && trend(P.id) < -0.005).sort((a, b) => trend(a.id) - trend(b.id))[0];
    const to = S.parties.filter((P) => P.ai && !P.gone && P.id !== (from && from.id) && trend(P.id) > 0.003).sort((a, b) => trend(b.id) - trend(a.id))[0];
    if (from && to && ideoDist(from.id, to.id) < 1.3) {
      const n = rndInt(S, 1, Math.min(3, seatsOf(from.id) - 3));
      S.parliament[from.id] -= n; S.parliament[to.id] = seatsOf(to.id) + n;
      rmove(to.id, `${n} ${from.short} milletvekili ${ek(to.short, "a")} geçti.`, "users");
      addNews(`${n} ${from.short} milletvekili istifa ederek ${ek(to.short, "a")} katıldı. ${to.short} Meclis'te ${seatsOf(to.id)} sandalyeye ulaştı.`, "meclis");
    }
  }
  // oyuncunun milletvekilleri: parti çökerse ayrılırlar
  if ((S.parliament.p || 0) >= 4 && trend("p") < -0.02 && rngNext(S) < 0.12) {
    const to = S.parties.filter((P) => P.ai && !P.gone).sort((a, b) => ideoDist("p", a.id) - ideoDist("p", b.id))[0];
    if (to) {
      S.parliament.p--; S.parliament[to.id] = seatsOf(to.id) + 1;
      rmove(to.id, `Bir ${PL().short} milletvekili ${ek(to.short, "a")} geçti.`, "users", "p");
      addNews(`${PL().short} milletvekillerinden biri partisinden istifa ederek ${ek(to.short, "a")} katıldı.`, "meclis");
    }
  }
  // belediye başkanı: zayıflayan partiden iktidara ya da yükselen partiye
  if (rngNext(S) < 0.05) {
    const cands = PLATES.filter((id) => { const m = S.prov[id].mayor; return m && m !== "p" && party(m) && m !== S.president && trend(m) < -0.004; });
    if (cands.length) {
      const id = pick(S, cands), from = party(S.prov[id].mayor);
      const to = trend(S.president) > -0.01 && ideoDist(from.id, S.president) < 1.5 ? party(S.president) : S.parties.filter((P) => P.ai && !P.gone && P.id !== from.id).sort((a, b) => trend(b.id) - trend(a.id))[0];
      if (to && to.id !== from.id) {
        S.prov[id].mayor = to.id;
        rmove(to.id, `${PROVS[id].name} Belediye Başkanı ${ek(from.short, "dan")} ${ek(to.short, "a")} geçti.`, "office");
        addNews(`${PROVS[id].name} Belediye Başkanı ${ek(from.short, "dan")} istifa ederek ${ek(to.short, "a")} katıldı.`, "rakip", id);
      }
    }
  }
  // yükselen oyuncuya başkan teklifi (olay)
  if (trend("p") > 0.012 && (ns.p || 0) > 0.06 && !S.pendingEvent && rngNext(S) < 0.06) {
    const cands = PLATES.filter((id) => { const m = S.prov[id].mayor; return m && m !== "p" && m !== S.president && party(m) && ideoDist("p", m) < 1.2 && trend(m) < 0; });
    if (cands.length) S.chain.push({ at: S.turn + 1, id: "baskan_transfer", d: { id: pick(S, cands) } });
  }
}

/* ---------- Yapay zekâ ittifakları ---------- */
const BLOC_NAMES = ["Demokrasi İttifakı", "Halkın İttifakı", "Ata İttifakı", "Gelecek İttifakı", "Emek ve Özgürlük İttifakı"];
function aiAllianceTurn(ns) {
  const mt = monthsTo(S.nextPres);
  if (mt < 2 || mt > 10 || rngNext(S) > 0.25) return;
  const inBloc = (k) => !!blocOf(k);
  // barajın altında kalan ya da sınırdaki partiler bir büyük ortak arar
  const small = S.parties.filter((P) => P.ai && !P.gone && !inBloc(P.id) && (ns[P.id] || 0) < 0.085 && (ns[P.id] || 0) > 0.01);
  for (const A of small) {
    const pool = S.parties.filter((B) => B.ai && !B.gone && B.id !== A.id && (ns[B.id] || 0) > (ns[A.id] || 0) && ideoDist(A.id, B.id) < 0.95);
    if (!pool.length) continue;
    const B = pool.sort((x, y) => ideoDist(A.id, x.id) - ideoDist(A.id, y.id))[0];
    const bb = blocOf(B.id);
    if (bb && bb.mine) continue; // oyuncunun ittifakına kendi kendine katılmaz
    if (bb) { bb.mem.push(A.id); addNews(`${A.short}, ${bb.name}'na katıldığını açıkladı.`, "rakip"); rmove(A.id, `${A.short} ${bb.name}'na katıldı.`, "hand"); }
    else {
      const used = new Set((S.blocs || []).map((b) => b.name));
      const name = BLOC_NAMES.find((n) => !used.has(n)) || "Yeni İttifak";
      S.blocs.push({ name, lead: B.id, mem: [B.id, A.id], formed: S.turn });
      addNews(`${B.short} ile ${A.short} ${name} adıyla seçim ittifakı kurdu. Ortak cumhurbaşkanı adayı ${B.leader.name}.`, "rakip");
      rmove(B.id, `${B.short} ile ${A.short} ${name}'nı kurdu.`, "hand");
    }
    return; // ayda bir ittifak gelişmesi
  }
  // yükselen oyuncuya ittifak teklifi
  if (!S.alliance && !inBloc("p") && (ns.p || 0) > 0.03 && (ns.p || 0) < 0.09 && !S.pendingEvent && rngNext(S) < 0.3) {
    const B = S.parties.filter((X) => X.ai && !X.gone && ideoDist("p", X.id) < 1.0 && (ns[X.id] || 0) > (ns.p || 0)).sort((a, b) => ideoDist("p", a.id) - ideoDist("p", b.id))[0];
    if (B) S.chain.push({ at: S.turn, id: "ittifak_daveti", d: { pid: B.id } });
  }
}

/* ---------- Erken seçim ---------- */
function earlyStance(pid, by) {
  if (pid === by) return 1;
  const ns = pollNow(), gain = (ns[pid] || 0) - (S.lastGeneral[pid] || 0);
  const bl = blocOf(by);
  if (bl && bl.mem.includes(pid)) return 0.92;
  let p = 0.22 + gain * 6 + (S.rel && S.rel[pid] ? S.rel[pid] * 0.2 : 0);
  if (pid === S.president && termLimited(pid)) p += 0.5; // görev süresi dolan iktidar erken seçimle yeniden aday olabilir
  return clamp(p, 0.04, 0.95);
}
function earlyTally(by, playerYes) {
  const out = { evet: 0, hayir: 0, parts: [] };
  for (const P of S.parties) {
    const n = seatsOf(P.id); if (!n) continue;
    const yes = P.id === "p" ? playerYes : rngNext(S) < earlyStance(P.id, by);
    out[yes ? "evet" : "hayir"] += n;
    out.parts.push({ id: P.id, n, yes });
  }
  const x = S.parliament.x || 0, xy = Math.round(x * 0.45);
  out.evet += xy; out.hayir += x - xy;
  out.pass = out.evet >= EARLY_VOTES;
  return out;
}
function applyEarly(t, by) {
  S.earlyTried = (S.earlyTried || 0) + 1;
  S.earlyCd = S.turn + 6;
  if (!t.pass) {
    addNews(`Erken seçim önergesi ${t.evet} oyda kaldı; ${EARLY_VOTES} gerekiyordu. Seçim takvimi değişmedi.`, "meclis");
    return false;
  }
  const d = { y: S.date.y, m: S.date.m + 3 };
  if (d.m > 11) { d.m -= 12; d.y++; }
  if (monthsBetween(d, S.nextPres) > 0) S.nextPres = d;
  S.earlyParl = true;
  // seçim yılına kayarsa Hazine yardımının seçim farkı ödenir
  if (S.hz && S.hz.paid === S.nextPres.y && S.date.y === S.nextPres.y) {
    const extra = hazineYearly("p", S.date.y) * (2 / 3);
    if (extra > 0) { S.money += extra; addNews(`Erken seçim kararıyla Hazine yardımının seçim farkı ödendi: ${fmtMoney(extra)}.`, "parti"); }
  }
  addNews(`Meclis ${t.evet} oyla erken seçim kararı aldı. Cumhurbaşkanlığı ve milletvekili seçimi ${dateEk(S.nextPres.y, S.nextPres.m, "da")}.${termLimitedNote()}`, "secim");
  return true;
}
function termLimitedNote() {
  const G = party(S.president);
  return G && S.presTerms >= 2 ? ` Karar Meclis'ten çıktığı için ${S.presLeader} yeniden aday olabilecek.` : "";
}
/* iktidar partisi (yapay zekâ) görev süresi dolmuşsa erken seçim önergesi verir */
function earlyAITurn() {
  const G = party(S.president);
  if (!G || !G.ai || !termLimited(G.id) || (S.earlyTried || 0) >= 2 || S.turn < 3 || S.turn < (S.earlyCd || 0)) return;
  const mt = monthsTo(S.nextPres);
  if (mt < 5 || rngNext(S) > 0.12) return;
  if ((S.parliament.p || 0) > 0 && !S.pendingEvent) { S.chain.push({ at: S.turn, id: "erken_secim", d: { by: G.id } }); S.earlyCd = S.turn + 2; return; }
  applyEarly(earlyTally(G.id, false), G.id);
}
/* oyuncunun önergesi (Meclis sekmesi) */
function earlyAvailable() {
  if ((S.parliament.p || 0) < 20) return { ok: false, why: "Önerge için Meclis grubu (20 milletvekili) gerekir." };
  if (monthsTo(S.nextPres) < 5) return { ok: false, why: "Seçime zaten çok az kaldı." };
  if (S.turn < (S.earlyCd || 0)) return { ok: false, why: `Yeni önerge için ${S.earlyCd - S.turn} ay beklemelisin.` };
  if (S.ap < 1) return { ok: false, why: "Eylem puanın kalmadı." };
  return { ok: true };
}
function proposeEarly() {
  const av = earlyAvailable(); if (!av.ok) return av;
  S.ap -= 1;
  const t = earlyTally("p", true), ok = applyEarly(t, "p");
  return { ok, t, msg: ok ? `Önerge ${t.evet} oyla kabul edildi. Seçim ${dateEk(S.nextPres.y, S.nextPres.m, "da")}.` : `Önerge ${t.evet} oyda kaldı (${EARLY_VOTES} gerekiyordu).` };
}
function earlyCardHTML() {
  const pres = party(S.president), mt = monthsTo(S.nextPres), av = earlyAvailable();
  const lim = S.presTerms >= 2 && !S.earlyParl;
  const yesNow = S.parties.reduce((t, P) => t + (P.id === "p" ? 0 : seatsOf(P.id) * earlyStance(P.id, "p")), 0) + seatsOf("p") + (S.parliament.x || 0) * 0.45;
  return `<div class="card early-card"><h3>${icon("calendar")} Seçim takvimi</h3>
  <div class="kv k3"><div><div class="k">Genel seçim</div><div class="v sm">${fmtDate(S.nextPres.y, S.nextPres.m)}</div><div class="k">${mt} ay sonra</div></div><div><div class="k">Yerel seçim</div><div class="v sm">${fmtDate(S.nextLocal.y, S.nextLocal.m)}</div><div class="k">${monthsTo(S.nextLocal)} ay sonra</div></div><div><div class="k">Erken seçim</div><div class="v sm">${EARLY_VOTES} oy</div><div class="k">Meclis kararı</div></div></div>
  <p class="muted" style="font-size:max(14px,var(--fm));margin:8px 0">${lim ? `${esc(S.presLeader)} iki dönemini doldurdu: olağan seçimde aday olamaz. Meclis erken seçim kararı alırsa yeniden aday olabilir; bu yüzden ${esc(pres.short)} erken seçim isteyebilir.` : S.earlyParl ? "Meclis erken seçim kararı aldı." : "Cumhurbaşkanlığı ve milletvekili seçimi birlikte yapılır. İlk turda %50'yi geçen olmazsa iki hafta sonra ikinci tur yapılır."}</p>
  ${(S.parliament.p || 0) >= 20 ? `<button class="btn block ${av.ok ? "" : "off"}" data-a="early" ${av.ok ? "" : `title="${esc(av.why)}"`}>${icon("ballot", 16)} Erken seçim önergesi ver <small>· 1 eylem · tahmini ${Math.round(yesNow)} evet</small></button>` : ""}</div>`;
}

/* ---------- Olaylar ---------- */
EVENTS.push(
  {
    id: "erken_secim", chain: true, w: 0, cond: () => true, make: () => ({}),
    view: (d) => {
      const G = party(d.by), est = Math.round(S.parties.reduce((t, P) => t + (P.id === "p" ? 0 : seatsOf(P.id) * earlyStance(P.id, d.by)), 0) + (S.parliament.x || 0) * 0.45);
      return { icon: "ballot", title: "Erken seçim önergesi", text: `${G.short}, Meclis'e erken seçim önergesi verdi. Kabul için ${EARLY_VOTES} oy gerekiyor; senin ${seatsOf("p")} milletvekilin var, diğer partilerden tahminen ${est} evet bekleniyor. Önerge geçerse ${S.presLeader} yeniden aday olabilecek ve seçim üç ay sonra yapılacak.`,
        choices: [{ t: "Evet oyu ver", sub: "Seçim öne çekilir; hazırlık süren kısalır" }, { t: "Hayır oyu ver", sub: "Takvim korunur; iktidar başka aday çıkarmak zorunda kalabilir" }] };
    },
    apply: (d, i) => {
      const t = earlyTally(d.by, i === 0), ok = applyEarly(t, d.by);
      const decisive = Math.abs(t.evet - EARLY_VOTES) < seatsOf("p") || (i === 0 ? t.evet - seatsOf("p") < EARLY_VOTES : t.evet + seatsOf("p") >= EARLY_VOTES);
      if (decisive) gainBrand(0.006);
      return ok ? `Önerge ${t.evet} oyla kabul edildi. Seçim ${dateEk(S.nextPres.y, S.nextPres.m, "da")}.` : `Önerge ${t.evet} oyda kaldı.${decisive ? " Senin oyların belirleyici oldu." : ""}`;
    },
  },
  {
    id: "baskan_transfer", chain: true, w: 0, cond: (d) => { const m = S.prov[d.id].mayor; return !!m && m !== "p" && !!party(m); }, make: () => ({}),
    view: (d) => { const F = party(S.prov[d.id].mayor); return { icon: "office", title: `${PROVS[d.id].name} Belediye Başkanı kapıda`, text: `${ek(F.short, "li")} ${PROVS[d.id].name} Belediye Başkanı, partisiyle yollarını ayırmak ve ${ek(PL().short, "a")} katılmak istiyor. Belediye seninle çalışırsa ilde görünürlüğün artar; ama transfer siyaseti eleştiri de alır.`,
      choices: [{ t: "Rozetini tak", sub: "Belediye senin olur; marka biraz aşınabilir" }, { t: "Teşekkür et, kapıyı açık bırak", sub: "İlişkiler bozulmaz" }] }; },
    apply: (d, i) => {
      const ps = S.prov[d.id], F = party(ps.mayor);
      if (i === 0) {
        relAdd(F.id, -0.15); gainBrand(-0.004);
        ps.mayor = "p"; ps.bud = Math.max(ps.bud || 0, munIncome(d.id) * 2); ps.pol = "dengeli";
        if (typeof installMayors === "function") installMayors({ [d.id]: "p" });
        ps.gw.p += 0.2;
        addNews(`${PROVS[d.id].name} Belediye Başkanı ${ek(F.short, "dan")} istifa ederek ${ek(PL().short, "a")} katıldı.`, "parti", d.id);
        return `${PROVS[d.id].name} Belediyesi artık ${ek(PL().short, "da")}.`;
      }
      relAdd(F.id, 0.03); return "Kapıyı açık bıraktın.";
    },
  },
  {
    id: "ittifak_daveti", chain: true, w: 0, cond: (d) => !S.alliance && !!party(d.pid) && !blocOf(d.pid), make: () => ({}),
    view: (d) => { const B = party(d.pid); return { icon: "hand", title: `${ek(B.short, "dan")} ittifak daveti`, text: `${B.leader.name} (${B.short}) yaklaşan seçim için ittifak öneriyor. İttifak, %7 barajını birlikte aşmanızı sağlar; cumhurbaşkanlığında ortak aday ${B.leader.name} olur ve sen aday çıkarmazsın.`,
      choices: [{ t: "İttifaka katıl", sub: "Baraj güvencesi, ortak aday onlardan" }, { t: "Kendi yolumuzda devam", sub: "Bağımsız aday ve liste" }] }; },
    apply: (d, i) => {
      const B = party(d.pid);
      if (i === 0) { S.alliance = { with: B.id, lead: B.id, since: S.turn, name: "Seçim İttifakı" }; relAdd(B.id, 0.2); addNews(`${PL().short} ile ${B.short} seçim ittifakı kurdu. Ortak cumhurbaşkanı adayı ${B.leader.name}.`, "parti"); return "İttifak protokolü imzalandı."; }
      relAdd(B.id, -0.05); return "Kendi listenle seçime gireceksin.";
    },
  },
);

/* ---------- Arayüz: rakiplerin son hamleleri ---------- */
function rivalMovesHTML(n = 6) {
  const L = (S.rmoves || []).filter((x) => S.turn - x.t <= 2).slice(0, n);
  if (!L.length) return "";
  return `<div class="card"><h3>${icon("megaphone")} Rakiplerin son hamleleri</h3><div class="rmv">${L.map((x) => { const P = party(x.p); return P ? `<div class="rm ${x.foe === "p" ? "me" : ""}"><span class="rm-dot" style="background:${P.color}">${icon(x.ic, 14)}</span><span>${esc(x.txt)}</span></div>` : ""; }).join("")}</div></div>`;
}
function rivalPlanTag(P) {
  if (!P.plan || !P.plan.g) return "";
  const g = GROUPS.find((x) => x.id === P.plan.g), F = party(P.plan.foe), bl = blocOf(P.id);
  return `<small class="rv-plan">Hedef: ${g ? g.name.toLocaleLowerCase("tr") : "—"}${F ? ` · Rakip: ${F.id === "p" ? "<b>sen</b>" : esc(F.short)}` : ""}${bl ? ` · ${esc(bl.name)}` : ""}</small>`;
}

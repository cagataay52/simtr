/* SANDIK — parti içi: kadrolar (MYK), parti içi huzur, kurultay, lider sağlığı ve halef, bölünme */

const CADRE_ROLES = [
  { id: "sekreter", name: "Genel Sekreter", stat: "org", icon: "users", desc: "Teşkilat açmak ucuzlar, üye artışı hızlanır" },
  { id: "sozcu", name: "Parti Sözcüsü", stat: "hit", icon: "megaphone", desc: "TV, reklam ve sosyal medya daha etkili" },
  { id: "ekonomi", name: "Ekonomi Kurmayı", stat: "eko", icon: "coin", desc: "Bağışlar artar" },
  { id: "secim", name: "Seçim Koordinatörü", stat: "kar", icon: "flag", desc: "Miting ve kapı kapı çalışma güçlenir" },
  { id: "genclik", name: "Gençlik Kolları", stat: "kar", icon: "spark", desc: "Sosyal medya ve imza kampanyası güçlenir" },
  { id: "medya", name: "Medya Koordinatörü", stat: "hit", icon: "megaphone", desc: "Tanıtım ekibini yönetir; reklam bütçesi daha verimli harcanır" },
];
const cadreRole = (id) => CADRE_ROLES.find((r) => r.id === id);
const KUR_DELEGATES = 1200;

/* ---------- Kadrolar ---------- */
function makeCadre(role, q = "orta") {
  const g = rngNext(S) < 0.42 ? "k" : "e";
  const look = randomLook(g, () => rngNext(S));
  const age = role === "genclik" ? rndInt(S, 27, 36) : rndInt(S, 36, 62);
  look.age = age; look.tie = PL().color;
  const skill = q === "iyi" ? rndInt(S, 6, 9) : q === "zayif" ? rndInt(S, 3, 6) : rndInt(S, 4, 8);
  const loy = q === "sadik" ? rndInt(S, 8, 10) : rndInt(S, 5, 8);
  const amb = q === "sadik" ? rndInt(S, 1, 4) : q === "iyi" ? rndInt(S, 5, 9) : rndInt(S, 2, 8);
  return { name: personName(g), g, look, age, role, skill: q === "sadik" ? Math.max(3, skill - 2) : skill, loy, amb, birth: pick(S, PLATES), bg: pick(S, BACKGROUNDS).id, since: S.turn, rew: -99 };
}
/* Eski kayıtlarda ve yeni oyunda parti içi alanları kurar (idempotent) */
function ensureParty() {
  if (!S) return;
  if (!S.cadres) S.cadres = {};
  for (const r of CADRE_ROLES) if (!S.cadres[r.id]) S.cadres[r.id] = makeCadre(r.id);
  if (S.dissent === undefined) S.dissent = 12;
  if (!S.nextKurultay) S.nextKurultay = { y: S.date.y + 3, m: 9 };
  if (!S.leaders) S.leaders = [{ name: PL().leader.name, y: S.date.y, m: S.date.m, why: PL().real ? "gercek" : "kurucu" }];
  if (!S.kurLog) S.kurLog = [];
  if (PL().leader.hp === undefined) PL().leader.hp = 100;
  if (!S.peak) S.peak = { poll: 0, seats: 0, mayors: 0, members: 0, start: { y: S.date.y, m: S.date.m } };
}
/* Kadro becerisinin eylemlere etkisi: 1 + (beceri-5)·k; koltuk boşsa ceza */
function cadreMult(role, k = 0.04) { if (!S.cadres) return 1; const c = S.cadres[role]; return c ? 1 + (c.skill - 5) * k : 1 - 2 * k; }
function pollTrend(n) {
  const L = S.polls.length; if (L < 2) return 0;
  const a = S.polls[L - 1], b = S.polls[Math.max(0, L - 1 - n)];
  return ((a.s.p || 0) - (b.s.p || 0)) * 100;
}
function dissentLabel(v = S.dissent) { return v < 25 ? "Sakin" : v < 45 ? "Kıpırdanma var" : v < 62 ? "Huzursuz" : "İsyan eşiğinde"; }
function hpLabel(hp) { return hp >= 75 ? "Dinç" : hp >= 50 ? "Yorgun" : hp >= 30 ? "Yıpranmış" : "Tükenmiş"; }
function pickChallenger() {
  const list = Object.values(S.cadres).filter((c) => c.amb >= 5 && c.loy <= 6.5);
  if (!list.length) return null;
  list.sort((a, b) => (b.amb - b.loy * 0.6 + b.skill * 0.3) - (a.amb - a.loy * 0.6 + a.skill * 0.3));
  return list[0];
}
function chainHas(prefix) { return S.chain.some((x) => x.id.startsWith(prefix)) || (S.pendingEvent && S.pendingEvent.id.startsWith(prefix)); }
function pushNow(id, d) { S.chain.push({ at: S.turn, id, d }); }

/* Rakip liderler de yaşlanır; yaşlı liderler zamanla görevi bırakır */
function aiLeaderTurnover() {
  for (const P of S.parties) {
    if (!P.ai) continue;
    P.leader.look.age = P.leader.age;
    // gerçek liderler oyunun ilk yıllarında görevde kalır; kurgusal halefler daha erken değişebilir
    const p0 = P.leader.real ? (P.leader.age - 75) * 0.05 : (P.leader.age - 69) * 0.07;
    if (P.leader.age >= 71 && rngNext(S) < p0) {
      const old = P.leader.name, g = rngNext(S) < 0.4 ? "k" : "e";
      const look = randomLook(g, () => rngNext(S)); look.tie = P.color;
      const age = rndInt(S, 44, 60); look.age = age;
      P.leader = { name: personName(g), gender: g, age, birth: null, look, stats: { kar: rndInt(S, 5, 8), hit: rndInt(S, 5, 8), eko: rndInt(S, 4, 7), org: rndInt(S, 5, 8) }, pers: P.leader.pers };
      addNews(`${ek(P.short, "da")} dönem kapandı: ${old}, genel başkanlığı ${ek(P.leader.name, "a")} devretti.`, "rakip");
    }
  }
}

/* Her ay sonunda (takvim ilerledikten sonra) çalışır */
function partyTurn(newYear) {
  ensureParty();
  const P = PL(), L = P.leader;
  if (newYear) {
    L.look.age = L.age;
    for (const r in S.cadres) { const c = S.cadres[r]; c.age++; c.look.age = c.age; }
    if (L.age >= 65) L.hp = clamp(L.hp - ((L.age - 64) * 1.1 + rnd(S, 0, 4)), 0, 100);
    aiLeaderTurnover();
  }
  if (L.hp < 100 && L.age < 65) L.hp = Math.min(100, L.hp + 1.5);
  const perf = pollTrend(6);
  for (const r in S.cadres) {
    const c = S.cadres[r];
    let tgt = 6.2 + clamp(perf * 0.6, -2.5, 2) + (L.stats.kar - 5) * 0.15 - Math.max(0, c.amb - 5) * (0.25 + S.dissent / 200);
    if (L.age > 72) tgt -= (L.age - 72) * 0.12 * (c.amb / 5);
    if (S.president === "p") tgt += 0.6;
    c.loy = clamp(c.loy + (tgt - c.loy) * 0.05 + gauss(S) * 0.12, 0, 10);
  }
  const low = Object.values(S.cadres).filter((c) => c.loy < 4).length;
  const cur = S.polls.length ? S.polls[S.polls.length - 1].s.p || 0 : 0;
  const stuck = S.turn > 30 && cur < 0.07 && S.president !== "p" ? 1.25 + Math.min(1, (S.turn - 30) / 60) * 0.6 : 0; // yıllardır baraj altında kalan parti huzursuzlanır
  S.dissent = clamp(S.dissent - 1.1 + low * 0.55 + stuck - clamp(perf, -3, 3) * 0.7 + (L.age > 74 ? 0.4 : 0) + (L.hp < 35 ? 0.5 : 0), 0, 100);
  // zirve değerleri (kariyer özeti için)
  const pk = S.peak, ns = S.polls.length ? S.polls[S.polls.length - 1].s.p || 0 : 0;
  pk.poll = Math.max(pk.poll, ns); pk.seats = Math.max(pk.seats, S.parliament.p || 0); pk.mayors = Math.max(pk.mayors, mayorCount()); pk.members = Math.max(pk.members, Math.round(S.members));

  // olağan kurultay
  if (S.date.y === S.nextKurultay.y && S.date.m === S.nextKurultay.m) {
    S.nextKurultay = { y: S.date.y + 3, m: S.date.m };
    const ch = S.dissent >= 38 ? pickChallenger() : null;
    if (ch && !chainHas("kurultay")) pushNow("kurultay", { role: ch.role, regular: true });
    else {
      gainBrand(0.012); S.dissent = Math.max(0, S.dissent - 8);
      S.kurLog.push({ y: S.date.y, m: S.date.m, regular: true, share: 1, win: true, rival: null });
      addNews(`${P.short} olağan kurultayı: ${L.name} tek aday olarak yeniden genel başkan seçildi.`, "parti");
    }
    return;
  }
  if (S.chain.some((x) => x.at <= S.turn)) return; // bu ay zaten bir gelişme var
  if (L.hp <= 15 && !chainHas("lider_veda")) { pushNow("lider_veda", {}); return; }
  if (S.dissent >= 62 && S.turn >= (S.kurCd || 0) && !chainHas("kurultay")) {
    const ch = pickChallenger();
    if (ch) { pushNow("kurultay_cagri", { role: ch.role }); S.kurCd = S.turn + 10; return; }
  }
  if (L.age >= 65 && L.hp < 65 && S.turn >= (S.hpCd || 0) && rngNext(S) < (65 - L.hp) / 150) { pushNow("lider_saglik", {}); S.hpCd = S.turn + 8; return; }
  const weak = Object.values(S.cadres).filter((c) => c.loy < 2.6);
  if (weak.length && S.turn >= (S.kadroCd || 0) && rngNext(S) < 0.14) { pushNow("kadro_kriz", { role: pick(S, weak).role }); S.kadroCd = S.turn + 5; }
}

/* ---------- Seçim sonuçlarına parti içi tepki ---------- */
function partyAfterGeneral(prevShare, prevSeats, gen, win) {
  ensureParty();
  const sh = gen.nat.p || 0, seats = gen.seats.p || 0;
  let d = 0;
  if (win === "p") d = -35;
  else {
    const exp = S.polls.length > 4 ? S.polls[S.polls.length - 4].s.p || sh : sh;
    if (sh < exp * 0.85) d += 12;
    if (prevShare > 0.005 && sh < prevShare * 0.9) d += 16;
    else if (prevShare > 0.005 && sh > prevShare * 1.15) d -= 14;
    if (prevSeats > 0 && seats < prevSeats * 0.8) d += 8;
    if (seats > prevSeats) d -= 6;
    if (sh < 0.07 && S.turn > 24) d += 10; // baraj altı
  }
  S.dissent = clamp(S.dissent + d, 0, 100);
  if (d >= 14) addNews(`${PL().short} içinde seçim sonrası sesler yükseliyor: "Hesap sorulmalı."`, "parti");
}
function partyAfterLocal(prev, now) {
  ensureParty();
  let d = 0;
  if (now < prev) d = 10 + (prev - now) * 1.2;
  else if (now > prev) d = -(8 + (now - prev) * 0.8);
  else if (now === 0 && S.turn > 30) d = 6;
  S.dissent = clamp(S.dissent + clamp(d, -30, 30), 0, 100);
  if (d >= 12) addNews(`${PL().short} il başkanları yerel seçim yenilgisini tartışıyor.`, "parti");
}

/* ---------- Lider değişimi ---------- */
function leaderFromCadre(c, color) {
  const stats = { kar: rndInt(S, 4, 7), hit: rndInt(S, 4, 7), eko: rndInt(S, 4, 7), org: rndInt(S, 4, 7) };
  const k = c.prov ? "kar" : cadreRole(c.role).stat;
  stats[k] = Math.max(stats[k], c.skill);
  return { name: c.name, gender: c.g, age: c.age, birth: c.birth, bg: c.bg, stats, look: { ...c.look, gender: c.g, age: c.age, tie: color }, hp: 100 };
}
function becomeLeader(c, why) {
  S.successionNow = null;
  const P = PL(), old = P.leader.name;
  // galeri için giden liderin son hâli
  const prev = S.leaders[S.leaders.length - 1];
  if (prev) { prev.look = JSON.parse(JSON.stringify(leaderLook(P))); prev.end = { y: S.date.y, m: S.date.m }; }
  P.leader = leaderFromCadre(c, P.color);
  S.leaders.push({ name: c.name, y: S.date.y, m: S.date.m, why });
  if (c.prov) mayorVacate(c.prov); // kurultayı kazanan belediye başkanı belediyeden ayrılır
  else S.cadres[c.role] = makeCadre(c.role, "zayif");
  for (const r in S.cadres) { const x = S.cadres[r]; if (x.amb >= 7) x.loy = Math.max(0, x.loy - 2); }
  S.dissent = why === "kurultay" ? 22 : 12;
  gainBrand(why === "kurultay" ? -0.02 : -0.01);
  if (S.president === "p") { S.presName = c.name; S.presTerms = 0; }
  S.apMax = apMaxFor(); S.ap = Math.min(S.ap, S.apMax);
  const txt = why === "kurultay" ? `${P.short} kurultayında sürpriz: ${c.name} genel başkan seçildi, ${old} dönemi kapandı.`
    : why === "saglik" ? `${old} sağlık sorunları nedeniyle görevi bıraktı. ${ek(P.short, "in")} yeni genel başkanı ${c.name}.`
    : `${old}, genel başkanlığı ${ek(c.name, "a")} devretti.`;
  addNews(txt, "parti");
}

/* ---------- Bölünme: oyuncu partiden ayrılıp yeni parti kurar ---------- */
function freeShort(s) { const u = s.toLocaleUpperCase("tr"); return !S.parties.some((p) => p.short.toLocaleUpperCase("tr") === u); }
function splitParty(f, ch) {
  const P = PL();
  let n = 1; while (party("k" + n)) n++;
  const nid = "k" + n;
  const op = {
    id: nid, ai: true, name: P.name, short: P.short, color: P.color, c2: P.c2, c3: P.c3, flag: { ...P.flag },
    ideo: P.ideo.slice(), issues: P.issues.slice(), brand: clamp(P.brand * 0.8, 0.15, 1.8), base: clamp(P.base * 0.85, 0.3, 1.4), org: 0.45, hq: P.hq,
    leader: { ...leaderFromCadre(ch, P.color), birth: null, pers: "temkinli" },
  };
  S.parties.push(op);
  P.name = f.name; P.short = f.short; P.color = f.color; P.c2 = f.c2; P.c3 = f.c3; P.slogan = f.slogan || "";
  P.brand = clamp(P.brand * 0.6, 0.12, 1.8); P.base = clamp(P.base * 0.62, 0.2, 1.2);
  P.leader.look.tie = f.color;
  let lostOff = 0, lostMay = 0;
  for (const id of PLATES) {
    const ps = S.prov[id];
    ps.org[nid] = clamp(ps.org.p * 0.75 + 0.05, 0.04, 0.95);
    ps.gw[nid] = (ps.gw.p || 0) * 0.5; ps.gw.p = (ps.gw.p || 0) * 0.5;
    ps.lg[nid] = (ps.lg.p || 0) * 0.6; ps.lg.p = (ps.lg.p || 0) * 0.45;
    ps.sh[nid] = 0;
    if (ps.off > 0) { if (id !== P.hq && rngNext(S) < 0.45) { ps.off = 0; ps.offP = 0; lostOff++; } else ps.off = Math.max(1, ps.off - 1); }
    ps.orgB *= 0.5;
    syncPlayerOrg(id);
    if (ps.mayor === "p" && rngNext(S) < 0.5) { ps.mayor = nid; lostMay++; }
  }
  const seats = S.parliament.p || 0, keep = Math.round(seats * 0.4);
  S.parliament[nid] = seats - keep; S.parliament.p = keep;
  S.lastGeneral[nid] = S.lastGeneral.p || 0; S.lastGeneral.p = 0;
  S.money *= 0.35; S.members = Math.max(500, Math.round(S.members * 0.38)); S.sigs = 0;
  S.rel[nid] = -0.7;
  if (S.alliance && S.alliance.with === nid) S.alliance = null;
  for (const r in S.cadres) { const c = S.cadres[r]; if (r === ch.role || c.loy < 7) S.cadres[r] = makeCadre(r, "zayif"); else c.look.tie = f.color; }
  S.dissent = 5; S.nextKurultay = { y: S.date.y + 3, m: S.date.m }; S.kurCd = S.turn + 12;
  S.splits = (S.splits || 0) + 1;
  updateSupport();
  if (S.polls.length) S.polls[S.polls.length - 1].s = { ...nationalShares() };
  addNews(`${P.leader.name}, ${ek(op.short, "dan")} ayrılarak ${P.name} (${P.short}) partisini kurdu. ${keep} milletvekili yeni partiye geçti.`, "parti");
  addNews(`${ek(op.short, "in")} yeni genel başkanı ${op.leader.name}. ${lostMay} belediye başkanı eski partisinde kaldı, ${lostOff} il teşkilatı dağıldı.`, "parti");
}

/* ---------- Kariyer sonu ---------- */
function careerStats() {
  ensureParty();
  const pk = S.peak, st = pk.start;
  const months = (S.date.y - st.y) * 12 + (S.date.m - st.m);
  const gens = S.history.filter((h) => h.type === "genel" && !h.real);
  return {
    years: Math.floor(months / 12), months: months % 12,
    peakPoll: pk.poll, peakSeats: pk.seats, peakMayors: pk.mayors, peakMembers: pk.members,
    wins: gens.filter((h) => h.win === "p").length, generals: gens.length,
    locals: S.history.filter((h) => h.type === "yerel" && !h.real).length,
    laws: (S.laws || []).filter((x) => x.by === "p").length,
    projects: S.stats.projects || 0, rallies: S.stats.rallies || 0,
    ach: Object.keys(S.ach).length, leaders: S.leaders.length, splits: S.splits || 0,
  };
}
function endCareer(reason) { openCareer(true, reason); }

/* ---------- Kurultay ekranı ---------- */
function kurultayBase(ch, regular) {
  const L = PL().leader, st = L.stats;
  return clamp(0.63 - S.dissent * 0.0036 + (st.kar + st.hit - 10) * 0.01 + clamp(pollTrend(6), -4, 4) * 0.012 - (ch.skill - 5) * 0.015
    + (regular ? 0.03 : 0) + (S.president === "p" ? 0.05 : 0) - (L.age > 72 ? 0.03 : 0), 0.18, 0.88);
}
function kurCandHTML(name, sub, look, color, cls) {
  return `<div class="kur-cand ${cls}"><span class="kur-ava">${renderAvatar(look, { bg: color, w: 110, h: 126 })}</span><b>${esc(name)}</b><small>${esc(sub)}</small><span class="kur-n num">0</span></div>`;
}
/* ---------- Kurultay salonu ----------
   Sahnede iki aday kürsüde, salonda 240 koltuk (her biri 5 delege). Oylamada koltuklar
   adayların rengine boyanır; taktikler salonun bir bölümünü kısa süre senden yana ışıtır. */
const KUR_DOTS = 240;
function kurRivalColor(c) {
  const pal = ["#e0a100", "#2f6fb0", "#c2457a", "#3ba776", "#e07a2f", "#8a6fd6"];
  return pal.slice().sort((x, y) => colorDist(y, c) - colorDist(x, c))[0];
}
function kurDots() {
  if (kurDots.c) return kurDots.c;
  const pts = [];
  for (let j = 0; j < 6; j++) for (let i = 0; i < 40; i++) {
    const x = 22 + i * 8.2 + (j % 2) * 4.1, y = 12 + j * 12.5 + Math.pow((x - 180) / 160, 2) * 12;
    pts.push([x, y, 3.3 + j * 0.12]);
  }
  return (kurDots.c = pts);
}
function kurHallSVG(P, regular) {
  const no = (S.kurLog || []).filter((k) => k.regular).length + 1;
  return `<svg class="kur-bg" viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="kurW" cx="50%" cy="30%" r="75%"><stop offset="0" stop-color="${shade(P.color, -0.05)}"/><stop offset="1" stop-color="${shade(P.color, -0.62)}"/></radialGradient></defs>
    <rect width="360" height="150" fill="url(#kurW)"/>${[60, 120, 180, 240, 300].map((x, i) => `<path d="M${x} 0 L${x - 30} 150 H${x + 30}z" fill="#fff" opacity="${i % 2 ? 0.04 : 0.06}"/>`).join("")}
    <rect x="70" y="10" width="220" height="22" rx="2" fill="rgba(0,0,0,.35)"/><text x="180" y="26" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff" font-family="Barlow Condensed" letter-spacing="1.4">${esc(P.short)} ${regular ? `${no}. OLAĞAN` : "OLAĞANÜSTÜ"} KURULTAYI</text>
    <g transform="translate(166 36)">${renderLogo(P, 28)}</g>
    <rect y="118" width="360" height="32" fill="#2b2118"/><rect y="116" width="360" height="4" fill="${P.color}"/>
</svg>`;
}
function kurDeleSVG() {
  return `<svg class="kur-dele" viewBox="0 0 360 92" aria-label="Delegeler">${kurDots().map(([x, y, r], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" data-i="${i}"/>`).join("")}</svg>`;
}
function openKurultay(d) {
  S.kurNow = d;
  const P = PL(), L = P.leader, ch = d.prov ? mayorRival(d) : S.cadres[d.role];
  if (!ch) { S.kurNow = null; return; }
  const st = { bonus: 0, used: {}, done: false };
  const base = kurultayBase(ch, d.regular);
  const est = () => clamp(base + st.bonus, 0.05, 0.95);
  const estTxt = () => { const e = est(); return e >= 0.58 ? "Delegelerin çoğu arkanda" : e >= 0.5 ? "Başa baş, hafif öndesin" : e >= 0.42 ? "Başa baş, hafif geridesin" : "Rakibin önde"; };
  const tactics = [
    { id: "ara", t: "Delegeleri tek tek ara", sub: "2 eylem puanı · güçlü etki", ok: () => S.ap >= 2, run: () => { S.ap -= 2; st.bonus += 0.06; return "Gece boyunca il il delegelerle konuştun."; } },
    { id: "soz", t: "İl başkanlarına kaynak sözü", sub: `${fmtTL(5)} · orta etki`, ok: () => S.money >= TL(5), run: () => { S.money -= TL(5); st.bonus += 0.05; return "İl başkanlıklarına seçim sonrası destek sözü verdin."; } },
    { id: "nutuk", t: "Kürsüye çık", sub: "Hitabetine bağlı, riskli", ok: () => true, run: () => { const b = (L.stats.hit - 5) * 0.012 + rnd(S, -0.02, 0.05); st.bonus += b; return b > 0.03 ? "Salon ayağa kalktı, konuşman alkışlarla kesildi." : b > 0 ? "Konuşman beğenildi." : "Konuşman salonu ısıtmadı."; } },
  ];
  const cb = kurRivalColor(P.color);
  openModal(`<div class="kur-hall" style="--ka:${P.color};--kb:${cb}">${kurHallSVG(P, d.regular)}
    <div class="kur-top"><small>${d.regular ? "Olağan" : "Olağanüstü"} kurultay · ${fmtDate(S.date.y, S.date.m)}</small><h2>Genel başkanlık seçimi</h2></div>
    <div class="kur-vs">${kurCandHTML(L.name, "Genel Başkan", leaderLook(P), P.color, "a")}<span class="kur-x">vs</span>${kurCandHTML(ch.name, ch.title || cadreRole(ch.role).name, ch.look, cb, "b")}</div></div>
  <div class="modal-body">
    ${kurDeleSVG()}
    <div class="kur-bar"><i class="a" style="width:0%"></i><i class="b" style="width:0%"></i><span class="kur-mid"></span></div>
    <p class="kur-est muted">${KUR_DELEGATES.toLocaleString("tr-TR")} delege oy kullanacak; kazanmak için ${KUR_DELEGATES / 2 + 1} oy gerekir. <b>${estTxt()}</b>.</p>
    <div class="kur-tac choices">${tactics.map((x) => `<button class="choice" data-t="${x.id}"><b>${x.t}</b><small>${x.sub}</small></button>`).join("")}</div>
    <div class="kur-res hidden"></div>
  </div>
  <div class="modal-foot"><button class="btn primary" data-vote>Oylamayı başlat</button></div>`, (root) => {
    root.style.setProperty("--ka", P.color); root.style.setProperty("--kb", cb);
    const estEl = root.querySelector(".kur-est b");
    root.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => {
      const x = tactics.find((t) => t.id === b.dataset.t);
      if (st.used[x.id] || st.done) return;
      if (!x.ok()) { toast(x.id === "ara" ? "Eylem puanın yetmiyor." : "Hazinede yeterli para yok.", "bad"); SFX.bad(); return; }
      st.used[x.id] = 1; const b0 = st.bonus, m = x.run(); b.classList.add("off"); b.disabled = true;
      toast(m, "ok"); SFX.click(); estEl.textContent = estTxt(); renderHUD();
      // salonun bir kısmı kısa süre senden yana ışır
      const n = clamp(Math.round((st.bonus - b0) * KUR_DOTS * 2.2), 0, 60), dots = root.querySelectorAll(".kur-dele circle");
      for (let k = 0; k < n; k++) { const c = dots[Math.floor(Math.random() * dots.length)]; c.classList.remove("lean"); void c.getBBox; c.classList.add("lean"); setTimeout(() => c.classList.remove("lean"), 1500); }
    }));
    root.querySelector("[data-vote]").addEventListener("click", (e) => {
      if (st.done) return; st.done = true; e.currentTarget.classList.add("hidden");
      root.querySelector(".kur-tac").classList.add("hidden");
      const share = clamp(est() + gauss(S) * 0.035, 0.05, 0.95);
      const va = Math.round(KUR_DELEGATES * share), vb = KUR_DELEGATES - va;
      const win = va > KUR_DELEGATES / 2;
      const na = root.querySelector(".kur-cand.a .kur-n"), nb = root.querySelector(".kur-cand.b .kur-n");
      const ba = root.querySelector(".kur-bar .a"), bb = root.querySelector(".kur-bar .b");
      // koltuklar karışık sırayla boyanır: ilk NA koltuk sana, kalanı rakibe
      const dots = [...root.querySelectorAll(".kur-dele circle")], rr = mulberry(S.turn * 13 + 7), perm = dots.map((_, i) => i);
      for (let i = perm.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
      const NA = Math.round((va / KUR_DELEGATES) * KUR_DOTS);
      let pa = 0, pb = 0;
      const paint = (a, bv) => {
        const ta = Math.min(NA, Math.round(a / 5)), tb = Math.min(KUR_DOTS - NA, Math.round(bv / 5));
        for (; pa < ta; pa++) dots[perm[pa]].setAttribute("class", "a");
        for (; pb < tb; pb++) dots[perm[NA + pb]].setAttribute("class", "b");
      };
      let k = 0; const steps = 40;
      const tm = setInterval(() => {
        k++; const f = k / steps, ease = 1 - Math.pow(1 - f, 2);
        const wob = k < steps ? Math.sin(k * 0.9) * 0.03 * (1 - f) : 0;
        const a = Math.round(va * ease * (1 + wob)), bv = Math.round(vb * ease * (1 - wob));
        na.textContent = a.toLocaleString("tr-TR"); nb.textContent = bv.toLocaleString("tr-TR");
        ba.style.width = (a / KUR_DELEGATES) * 100 + "%"; bb.style.width = (bv / KUR_DELEGATES) * 100 + "%";
        paint(k >= steps ? va : Math.min(a, va), k >= steps ? vb : Math.min(bv, vb));
        if (k % 3 === 0) SFX.tick();
        if (k >= steps) { clearInterval(tm); kurultayResult(root, d, ch, win, share); }
      }, 70);
    });
  }, false);
}
function kurultayResult(root, d, ch, win, share) {
  const P = PL(), res = root.querySelector(".kur-res");
  S.kurNow = null;
  S.kurLog.push({ y: S.date.y, m: S.date.m, regular: !!d.regular, share, win, rival: ch.name });
  root.querySelector(win ? ".kur-cand.a" : ".kur-cand.b").classList.add("won");
  root.querySelector(win ? ".kur-cand.b" : ".kur-cand.a").classList.add("lost");
  const avA = root.querySelector(".kur-cand.a .kur-ava"), avB = root.querySelector(".kur-cand.b .kur-ava");
  if (avA) avA.innerHTML = renderAvatar(leaderLook(P), { bg: P.color, w: 110, h: 126, mood: win ? "mutlu" : "uzgun" });
  if (avB) avB.innerHTML = renderAvatar(ch.look, { bg: kurRivalColor(P.color), w: 110, h: 126, mood: win ? "uzgun" : "mutlu" });
  res.classList.remove("hidden");
  setTimeout(() => res.scrollIntoView({ block: "nearest", behavior: "smooth" }), 60);
  if (win) {
    celebrate(); confetti([P.color, P.c2, "#ffffff"]);
    S.dissent = Math.max(5, S.dissent - 40); gainBrand(0.02);
    let fate;
    if (ch.prov) {
      fate = mayorLostKurultay(ch);
      addNews(`${P.short} kurultayında ${P.leader.name} kazandı. ${fate}`, "parti");
    } else if (ch.amb >= 7) {
      const out = Math.round((S.parliament.p || 0) * 0.12 * rngNext(S));
      const to = S.parties.filter((x) => x.ai).sort((a, b) => ideoGap(a) - ideoGap(b))[0];
      if (out > 0 && to) { S.parliament.p -= out; S.parliament[to.id] = (S.parliament[to.id] || 0) + out; }
      S.cadres[ch.role] = makeCadre(ch.role, "sadik");
      fate = `${ch.name} yenilgiyi kabullenemedi ve partiden istifa etti${out > 0 ? `; ${out} milletvekili de ${ek(to.short, "a")} geçti` : ""}.`;
      addNews(`${P.short} kurultayında ${P.leader.name} kazandı. ${fate}`, "parti");
    } else {
      ch.loy = 6.5; ch.amb = Math.max(1, ch.amb - 2);
      fate = `${ch.name} seni tebrik etti ve görevine devam edecek.`;
      addNews(`${P.short} kurultayında ${P.leader.name} %${Math.round(share * 100)} oyla yeniden genel başkan seçildi.`, "parti");
    }
    res.innerHTML = `<h2 style="color:var(--up)">Yeniden genel başkansın</h2><p>${Math.round(share * 100)}% delege oyu. ${esc(fate)} Parti içi huzur yeniden sağlandı.</p>`;
    const f = root.querySelector(".modal-foot"); f.innerHTML = `<button class="btn primary" data-ok>Devam</button>`;
    f.querySelector("[data-ok]").addEventListener("click", () => { closeModal(); renderAll(); saveGame(); });
    saveGame();
    return;
  }
  SFX.bad();
  res.innerHTML = `<h2 style="color:var(--down)">Kurultayı kaybettin</h2><p>${esc(ch.name)} delegelerin %${Math.round((1 - share) * 100)} oyunu aldı. Artık bir karar vermelisin.</p>
  <div class="choices"><button class="choice" data-l="devam"><b>${esc(ch.name)} ile devam et</b><small>Partinin yeni genel başkanını sen yönetirsin; oyun kaldığı yerden sürer.</small></button>
  <button class="choice" data-l="ayril"><b>Partiden ayrıl, yeni parti kur</b><small>Sadık vekiller ve teşkilatın bir kısmı seninle gelir; hazinenin çoğu eski partide kalır.</small></button>
  <button class="choice" data-l="birak"><b>Siyaseti bırak</b><small>Kariyerin sona erer, özetini görürsün.</small></button></div>`;
  root.querySelector(".modal-foot").innerHTML = "";
  res.querySelectorAll("[data-l]").forEach((b) => b.addEventListener("click", () => {
    const l = b.dataset.l;
    if (l === "devam") { becomeLeader(ch, "kurultay"); closeModal(); applyPartyTheme(); renderAll(); saveGame(); toast(`${ch.name} genel başkan.`, "ok"); }
    else if (l === "ayril") openSplitForm(ch);
    else endCareer("Kurultay yenilgisinden sonra siyaseti bıraktın.");
  }));
  saveGame();
}
function ideoGap(P) { const a = PL().ideo; return P.ideo.reduce((t, v, i) => t + (v - a[i]) ** 2, 0); }

/* Yeni parti formu */
function openSplitForm(ch) {
  const pals = PARTY_PALETTES.filter((p) => S.parties.every((x) => colorDist(x.color, p[0]) >= 90));
  const f = { name: "", short: "", pal: pals[0] || PARTY_PALETTES[0] };
  const draw = (root) => {
    root.querySelector(".split-flag").innerHTML = renderFlag(PL().flag, [f.pal[0], f.pal[1], f.pal[2]], { wave: true, round: 0 });
    root.querySelectorAll("[data-pal]").forEach((b) => b.classList.toggle("on", pals[+b.dataset.pal] === f.pal));
  };
  openModal(`<div class="modal-hero"><div class="mi">${icon("flag", 34)}</div><div><small>Yeni bir başlangıç</small><h2>Yeni partini kur</h2></div></div>
  <div class="modal-body"><div class="split-flag"></div>
    <div class="field"><label for="spName">Parti adı</label><input class="inp" id="spName" maxlength="40" autocomplete="off" placeholder="Örneğin: Yeni Yol Partisi"></div>
    <div class="field"><label for="spShort">Kısaltma</label><input class="inp" id="spShort" maxlength="5" autocomplete="off" placeholder="YYP"></div>
    <div class="field"><span class="lab">Renk</span><div class="palettes">${pals.map((p, i) => `<button class="pal" data-pal="${i}" aria-label="Renk ${i + 1}"><span style="background:${p[0]};flex:2"></span><span style="background:${p[1]}"></span><span style="background:${p[2]}"></span></button>`).join("")}</div></div>
    <p class="muted" style="font-size:max(14px,var(--fm))">Bayrağının deseni ve amblemi seninle gelir. Vekillerin yaklaşık %40'ı, sadık kadroların ve teşkilatın bir kısmı yeni partine katılır.</p></div>
  <div class="modal-foot"><button class="btn primary" data-go>Partiyi kur</button></div>`, (root) => {
    draw(root);
    root.querySelectorAll("[data-pal]").forEach((b) => b.addEventListener("click", () => { f.pal = pals[+b.dataset.pal]; draw(root); SFX.click(); }));
    root.querySelector("[data-go]").addEventListener("click", () => {
      const name = root.querySelector("#spName").value.trim(), short = root.querySelector("#spShort").value.trim().toLocaleUpperCase("tr");
      if (name.length < 3) { toast("Parti adı en az 3 harf olmalı.", "bad"); return; }
      if (short.length < 2) { toast("Kısaltma en az 2 harf olmalı.", "bad"); return; }
      if (!freeShort(short)) { toast("Bu kısaltma başka bir partide var.", "bad"); return; }
      if (S.parties.some((x) => x.name.toLocaleLowerCase("tr") === name.toLocaleLowerCase("tr"))) { toast("Bu adda bir parti zaten var.", "bad"); return; }
      splitParty({ name, short, color: f.pal[0], c2: f.pal[1], c3: f.pal[2] }, ch);
      closeModal(); applyPartyTheme(); renderAll(); saveGame(); SFX.fanfare();
      toast(`${name} kuruldu.`, "ok");
    });
  }, false);
}

/* ---------- Halef seçimi ---------- */
function openSuccession(why, forced = false) {
  const P = PL(), list = Object.values(S.cadres).slice().sort((a, b) => b.skill - a.skill);
  const title = why === "saglik" ? "Halefini belirle" : "Genel başkanlığı devret";
  const lead = why === "saglik" ? "Doktorların uyarısı açık: görevi bırakma zamanı. Partiyi kime emanet edeceksin? Oyuna seçtiğin kişiyle devam edeceksin." : "Genel başkanlığı bir kadrona devredip oyuna onunla devam edebilirsin. Değişim kısa süre markayı yıpratır, yeni bir yüz ise tazelik getirir.";
  openModal(`<div class="modal-hero"><div class="mi">${icon("crown", 34)}</div><div><small>${esc(P.leader.name)} · ${P.leader.age} yaşında</small><h2>${title}</h2></div></div>
  <div class="modal-body"><p>${lead}</p><div class="choices">${list.map((c) => { const k = cadreRole(c.role).stat, sn = STATS.find((s) => s.id === k).name; return `<button class="choice cand-min" data-r="${c.role}"><span class="mava">${renderAvatar(c.look, { crop: "head", w: 48, h: 48, bg: P.color, img: true })}</span><span><b>${esc(c.name)}, ${c.age}</b><small>${cadreRole(c.role).name} · ${sn} ${c.skill} · ${BACKGROUNDS.find((b) => b.id === c.bg).name}</small></span></button>`; }).join("")}</div></div>
  ${forced ? "" : `<div class="modal-foot"><button class="btn" data-close>Vazgeç</button></div>`}`, (root) => {
    const cl = root.querySelector("[data-close]"); if (cl) cl.addEventListener("click", closeModal);
    root.querySelectorAll("[data-r]").forEach((b) => b.addEventListener("click", () => {
      const c = S.cadres[b.dataset.r];
      becomeLeader(c, why);
      closeModal(); renderAll(); saveGame(); SFX.good();
      toast(`${c.name} partinin yeni genel başkanı.`, "ok");
    }));
  }, !forced);
}

/* ---------- Kadro değişikliği ---------- */
function openCadreModal(role) {
  const R = cadreRole(role), cur = S.cadres[role];
  const cands = [makeCadre(role, "iyi"), makeCadre(role, "sadik"), makeCadre(role)];
  const kind = (c, i) => (i === 0 ? "Yetenekli ama hırslı" : i === 1 ? "Sadık isim" : "Deneyimli kadro");
  openModal(`<div class="modal-hero"><div class="mi">${icon(R.icon, 34)}</div><div><small>Kadro değişikliği · 1 eylem</small><h2>${R.name}</h2></div></div>
  <div class="modal-body"><p class="muted" style="font-size:max(15px,var(--fm))">Şu an: <b>${esc(cur.name)}</b> (yetenek ${cur.skill}, sadakat ${Math.round(cur.loy)}). ${cur.amb >= 7 ? "Hırslı biri; görevden alınırsa küsebilir." : ""}</p>
  <div class="choices">${cands.map((c, i) => `<button class="choice cand-min" data-i="${i}"><span class="mava">${renderAvatar(c.look, { crop: "head", w: 48, h: 48, bg: PL().color, img: true })}</span><span><b>${esc(c.name)}, ${c.age}</b><small>${kind(c, i)} · Yetenek ${c.skill} · Sadakat ${c.loy} · Hırs ${c.amb}</small></span></button>`).join("")}</div></div>
  <div class="modal-foot"><button class="btn" data-close>Vazgeç</button></div>`, (root) => {
    root.querySelector("[data-close]").addEventListener("click", closeModal);
    root.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => {
      if (S.ap < 1) { toast("Eylem puanın kalmadı.", "bad"); SFX.bad(); return; }
      S.ap -= 1;
      const old = S.cadres[role], c = cands[+b.dataset.i];
      S.cadres[role] = c;
      if (old.amb >= 7) { S.dissent = clamp(S.dissent + 8, 0, 100); addNews(`Görevden alınan ${old.name} küskün: "Partide tek adam yönetimi var."`, "parti"); }
      addNews(`${ek(PL().short, "da")} görev değişimi: ${R.name} ${c.name} oldu.`, "parti");
      closeModal(); toast(`${c.name} göreve başladı.`, "ok"); SFX.good(); renderAll(); saveGame();
    }));
  });
}
function rewardCadre(role) {
  const c = S.cadres[role], cost = TL(1.5);
  if (S.turn - c.rew < 6) { toast(`Tekrar ödüllendirmek için ${6 - (S.turn - c.rew)} ay bekle.`, "bad"); return; }
  if (S.money < cost) { toast("Hazinede yeterli para yok.", "bad"); SFX.bad(); return; }
  S.money -= cost; c.rew = S.turn; c.loy = Math.min(10, c.loy + 2);
  S.dissent = Math.max(0, S.dissent - 2);
  toast(`${c.name} ödüllendirildi. Sadakati arttı.`, "ok"); SFX.coin(); renderAll(); saveGame();
}

/* ---------- Arayüz ---------- */
/* ---------- Genel merkez binası ----------
   Parti büyüdükçe bina büyür (3 → 5 kat, sonunda cam kule). Kadrolar pencerelerde oturur:
   pencere ışığı sadakati, ünlem hırsı gösterir; en üst katta genel başkanın odası.
   Önde destekçiler; parti içi huzur bozulursa kapıda istifa pankartları. */
function hqTier() {
  if (isGov("p") || S.members >= 400000) return 3;
  if (S.members >= 60000 || officeCount() >= 30 || (S.parliament.p || 0) >= 30) return 2;
  return 1;
}
const HQ_TIER_NAME = ["Mütevazı bir bina", "Büyük genel merkez", "Genel merkez kulesi"];
function hqSVG() {
  ensureParty();
  const P = PL(), L = P.leader, tier = hqTier(), floors = [3, 4, 5][tier - 1], huzur = 100 - S.dissent;
  const W = [164, 184, 196][tier - 1], x0 = 180 - W / 2, fh = 25, lobby = 28, gy = 196, VH = 214, topY = gy - lobby - floors * fh;
  const facade = ["#e6dccb", "#ece6da", "#cfe3ee"][tier - 1], trim = ["#cbbfa9", "#d6cdbd", "#9fc1d6"][tier - 1];
  const r = mulberry(7 + tier * 31 + Math.round(S.members / 5000));
  const ww = 26, wh = 17, cols = Math.floor((W - 12) / 34), gap = (W - cols * ww) / (cols + 1);
  const wx = (c) => x0 + gap + c * (ww + gap);
  // kadroların pencereleri: lider en üst katta, kadrolar altındaki katlara dağılır
  const cadreFloors = floors === 3 ? [0, 1] : floors === 4 ? [0, 1, 2] : [1, 2, 3];
  const per = Math.ceil(CADRE_ROLES.length / cadreFloors.length);
  const slotCols = per === 3 ? [0, Math.floor((cols - 1) / 2), cols - 1] : [0, cols - 1];
  const slot = {};
  CADRE_ROLES.forEach((R, i) => { slot[cadreFloors[Math.floor(i / per)] + ":" + slotCols[i % per]] = R; });
  let s = `<defs><linearGradient id="hqSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27466a"/><stop offset="1" stop-color="#e9a86b"/></linearGradient>
    <linearGradient id="hqGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <rect width="360" height="${VH}" fill="url(#hqSky)"/>${_E.skyline(P.hq * 7 + 3, gy - 4, "#3b4f66", 0.18, 80)}<rect y="${gy}" width="360" height="${VH - gy}" fill="#55606a"/><rect y="${gy}" width="360" height="3" fill="#7d8790"/>`;
  // bina gövdesi
  s += `<rect x="${x0 - 4}" y="${topY - 6}" width="${W + 8}" height="7" fill="${trim}"/><rect x="${x0}" y="${topY}" width="${W}" height="${gy - topY}" fill="${facade}"/>`;
  if (tier === 3) s += `<rect x="${x0}" y="${topY}" width="${W}" height="${gy - topY - lobby}" fill="url(#hqGlass)"/>`;
  s += `<rect x="${x0}" y="${topY}" width="5" height="${gy - topY}" fill="${P.color}"/><rect x="${x0 + W - 5}" y="${topY}" width="5" height="${gy - topY}" fill="${P.color}"/>`;
  for (let f = 0; f < floors; f++) {
    const y = gy - lobby - (f + 1) * fh + 4;
    s += `<rect x="${x0}" y="${y + wh + 2}" width="${W}" height="1.6" fill="${trim}"/>`;
    if (f === floors - 1) {
      // genel başkanın odası
      const lw = 58, lx = 180 - lw / 2;
      s += `<g class="hq-w hq-lead" data-a="hqLead"><title>${esc(L.name)} · Genel Başkan</title><rect x="${lx}" y="${y - 2}" width="${lw}" height="${wh + 4}" rx="1.5" fill="#ffe7a8"/><g transform="translate(${180 - 10.5} ${y - 1})">${renderAvatar(leaderLook(P), { crop: "head", w: 21, h: 21, bg: "#ffe7a8", mood: huzur >= 50 ? undefined : "dusunceli", svgImg: true })}</g><rect x="${lx + 4}" y="${y + wh - 1}" width="${lw - 8}" height="3" fill="#7a5233"/><rect x="${lx + 6}" y="${y + 1}" width="1.2" height="10" fill="#ddd"/><path d="M${lx + 7.2} ${y + 1.5} h8 v5 h-8z" fill="${P.color}"/></g>`;
      for (let c = 0; c < cols; c++) { const x = wx(c); if (x + ww < 180 - lw / 2 - 2 || x > 180 + lw / 2 + 2) s += `<rect x="${x}" y="${y}" width="${ww}" height="${wh}" rx="1" fill="${r() < 0.5 ? "#ffd98a" : "#5f7387"}"/>`; }
      continue;
    }
    for (let c = 0; c < cols; c++) {
      const x = wx(c), R = slot[f + ":" + c];
      if (!R) { s += `<rect x="${x}" y="${y}" width="${ww}" height="${wh}" rx="1" fill="${r() < 0.42 ? "#ffd98a" : "#5f7387"}"/>`; continue; }
      const cd = S.cadres[R.id], loy = cd.loy, light = loy >= 6 ? "#ffe7a8" : loy >= 4 ? "#ffc46b" : "#ff8f7a";
      s += `<g class="hq-w" data-a="hqCadre" data-r="${R.id}"><title>${esc(R.name)}: ${esc(cd.name)}</title><rect x="${x}" y="${y}" width="${ww}" height="${wh}" rx="1" fill="${light}"/><g transform="translate(${x + ww / 2 - 8.5} ${y + 0.5})">${renderAvatar(cd.look, { crop: "head", w: 17, h: 17, bg: light, mood: loy < 4 ? "kizgin" : undefined, svgImg: true })}</g>${cd.amb >= 7 ? `<g transform="translate(${x + ww - 1} ${y})"><circle r="4.2" fill="#e5484d" stroke="#fff" stroke-width="1"/><rect x="-.7" y="-2.6" width="1.4" height="3.2" fill="#fff"/><circle cy="1.8" r=".75" fill="#fff"/></g>` : ""}</g>`;
    }
  }
  // giriş katı, tabela ve çatı
  const ly = gy - lobby;
  s += `<rect x="${x0}" y="${ly}" width="${W}" height="${lobby}" fill="${shade(facade, -0.08)}"/><rect x="${180 - 18}" y="${ly + 8}" width="36" height="${lobby - 8}" fill="#2b3a48"/><rect x="${180 - 0.6}" y="${ly + 8}" width="1.2" height="${lobby - 8}" fill="#8aa0b4"/>
    <path d="M${180 - 30} ${ly + 8} h60 l-5 -6 h-50z" fill="${P.color}"/><rect x="${180 - 40}" y="${ly - 1}" width="80" height="9" rx="1" fill="#1d2b36"/><text x="180" y="${ly + 6}" text-anchor="middle" font-size="6.4" font-weight="800" fill="#fff" font-family="Barlow Condensed" letter-spacing="1.2">${esc(P.short)} GENEL MERKEZİ</text>
    <rect x="${180 - 30}" y="${gy}" width="60" height="3" fill="#9aa3ab"/><rect x="${180 - 36}" y="${gy + 3}" width="72" height="3" fill="#8a939b"/>`;
  s += `<g transform="translate(${180 - 15} ${topY - 34})">${renderLogo(P, 30)}</g><rect x="${180 - 1}" y="${topY - 6}" width="2" height="2" fill="#555"/>`;
  s += _E.pflag(x0 + 8, topY - 36, P.color, P.c2 || "#fff", 0.95) + _E.trflag(x0 + W - 42, topY - 36, 0.95);
  if (tier >= 2) s += `<g transform="translate(${x0 + W + 4} ${topY + 10})"><rect width="22" height="${Math.min(70, gy - topY - lobby - 16)}" fill="${P.color}"/><g transform="translate(2 4)">${renderLogo(P, 18)}</g></g>`;
  // önde destekçiler; huzur bozuksa pankartlar
  const crowdN = clamp(Math.round(Math.log10(Math.max(10, S.members)) * 3 - 6), 2, 14);
  const fr = mulberry(19 + crowdN);
  for (let i = 0; i < crowdN; i++) { const left = i % 2 === 0, x = left ? x0 - 12 - (i >> 1) * 10 - fr() * 4 : x0 + W + 12 + (i >> 1) * 10 + fr() * 4; if (x < 8 || x > 352) continue; s += _fig(x, gy + 15 - fr() * 3, 1, i % 3 === 0 ? P.color : ["#4a5560", "#6b5b95", "#2f6fb0", "#c2457a"][i % 4]); }
  if (huzur < 40) s += _E.sign(x0 - 22, gy - 4, "İSTİFA", "#fff", "#b2222b", -6, 0, 0) + _E.sign(x0 + W + 24, gy - 2, "KURULTAY!", "#fff", "#b2222b", 5, 0, 1);
  else s += _E.pflag(x0 - 34, gy - 26, P.color, P.c2 || "#fff", 0.7) + _E.pflag(x0 + W + 20, gy - 26, P.color, P.c2 || "#fff", 0.7);
  return `<svg class="hq-svg${sceneAnimOn() ? " anim" : ""}" viewBox="0 0 360 ${VH}" role="img" aria-label="${esc(P.short)} genel merkez binası">${s}</svg>`;
}
function hqHTML() {
  const P = PL(), tier = hqTier();
  return `<div class="hq"><div class="hq-pic">${hqSVG()}<span class="hq-tag">${HQ_TIER_NAME[tier - 1]} · ${esc(PROVS[P.hq].name)}</span></div>
  <div class="hq-legend"><span><i style="background:#ffe7a8"></i>Sadık</span><span><i style="background:#ffc46b"></i>Kararsız</span><span><i style="background:#ff8f7a"></i>Küskün</span><span><i class="amb">!</i>Hırslı</span><span class="muted">Pencereye dokun</span></div></div>`;
}
function partyMgmtHTML() {
  ensureParty();
  const P = PL(), L = P.leader, dv = Math.round(S.dissent);
  const huzur = 100 - dv, col = huzur >= 60 ? "var(--up)" : huzur >= 40 ? "var(--warn)" : "var(--down)";
  let h = `<div class="card"><h3>${icon("users")} Parti yönetimi</h3>
  <div class="kv"><div><div class="k">Parti içi huzur</div><div class="v" style="color:${col}">%${huzur}</div><div class="k">${dissentLabel()}</div></div><div><div class="k">Olağan kurultay</div><div class="v sm">${fmtDate(S.nextKurultay.y, S.nextKurultay.m)}</div></div><div><div class="k">Liderin enerjisi</div><div class="v sm" style="color:${L.hp >= 60 ? "var(--up)" : L.hp >= 35 ? "var(--warn)" : "var(--down)"}">${hpLabel(L.hp)}</div></div></div>
  <div class="huzur"><i style="width:${huzur}%;background:${col}"></i></div>
  ${hqHTML()}
  <p class="muted" style="font-size:max(14px,var(--fm));margin:8px 0 6px">Yetenekli kadrolar eylemlerini güçlendirir. Seçim yenilgileri ve küskün kadrolar huzuru bozar; huzur çok düşerse olağanüstü kurultay kapıya dayanır.</p>
  <div class="cadres">${CADRE_ROLES.map((R) => { const c = S.cadres[R.id], loy = Math.round(c.loy); const cool = S.turn - c.rew < 6;
    return `<div class="cadre pg-atom" id="cd-${R.id}"><span class="mava">${renderAvatar(c.look, { crop: "head", w: 44, h: 44, bg: P.color, img: true })}</span><div class="mp-n"><small>${R.name}</small><b>${esc(c.name)}${c.amb >= 7 ? ` <span class="tag-amb">Hırslı</span>` : ""}</b><small><span class="cd-m">Yetenek ${pips(c.skill)}</span> <span class="cd-m">Sadakat <span class="loyb"><i style="width:${loy * 10}%;background:${loy >= 6 ? "var(--up)" : loy >= 4 ? "var(--warn)" : "var(--down)"}"></i></span></span></small></div>
    <div class="cd-act"><button class="btn small ${cool || S.money < TL(1.5) ? "off" : ""}" data-a="cdRew" data-r="${R.id}" title="${fmtTL(1.5)}, sadakat +2">Ödüllendir</button><button class="btn small ghost ${S.ap >= 1 ? "" : "off"}" data-a="cdChg" data-r="${R.id}">Değiştir</button></div></div>`; }).join("")}</div>
  <button class="btn ghost wide" data-a="handover" style="margin-top:10px">${icon("crown", 16)} Genel başkanlığı devret</button></div>`;
  return h;
}
function partyClick(a, b) {
  if (a === "cdRew") { rewardCadre(b.dataset.r); return true; }
  if (a === "cdChg") { if (S.ap < 1) { toast("Eylem puanın kalmadı.", "bad"); SFX.bad(); return true; } openCadreModal(b.dataset.r); return true; }
  if (a === "handover") { openSuccession("istek"); return true; }
  if (a === "hqCadre") { const el = document.getElementById("cd-" + b.dataset.r); if (el) { SFX.click(); el.scrollIntoView({ block: "center", behavior: "smooth" }); el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); } return true; }
  if (a === "hqLead") { SFX.click(); const el = document.querySelector(".leader-card"); if (el) el.scrollIntoView({ block: "center", behavior: "smooth" }); return true; }
  if (a === "songStudio") { openSongStudio(); return true; }
  if (a === "songPlay") { if (MUSIC.playing) stopSong(); else if (!SFX.on) toast("Ses kapalı. Menüden açabilirsin.", "bad"); else playSong(PL().song, { vol: 0.45 }); return true; }
  return false;
}

/* ---------- Olaylar ---------- */
EVENTS.push(
  {
    id: "kadro_kriz", chain: true, w: 0, cond: (d) => !!(S.cadres && S.cadres[d.role]), make: () => ({}),
    view: (d) => { const c = S.cadres[d.role], R = cadreRole(d.role); return { icon: "users", title: `${R.name} istifanın eşiğinde`, text: `${c.name}, parti yönetiminin gidişatından rahatsız. Yakın çevresine "Ya yetkim artar ya giderim" dediği konuşuluyor.`,
      choices: [{ t: "Yetki ve makam ver", sub: `-${fmtTL(2)}, sadakat ++, hırsı büyür` }, { t: "Gitmesine izin ver", sub: "Yerine yeni biri gelir, kısa süreli huzursuzluk" }, { t: "Görevden al, otoriteni göster", sub: "Marka +, parti içi huzur -" }] }; },
    apply: (d, i) => {
      const c = S.cadres[d.role];
      if (i === 0) { if (S.money >= TL(2)) S.money -= TL(2); c.loy = Math.min(10, c.loy + 3.5); c.amb = Math.min(10, c.amb + 1); S.dissent = Math.max(0, S.dissent - 3); return `${c.name} yeni yetkileriyle görevine devam ediyor.`; }
      S.cadres[d.role] = makeCadre(d.role, i === 1 ? "orta" : "zayif");
      if (i === 1) {
        S.dissent = clamp(S.dissent + 4, 0, 100); gainBrand(-0.008);
        if (c.amb >= 6) { const to = pick(S, S.parties.filter((x) => x.ai)); to.brand = clamp(to.brand + 0.01, 0.15, 1.8); addNews(`${ek(PL().short, "dan")} istifa eden ${c.name}, ${ek(to.short, "a")} katıldı.`, "parti"); return `${c.name} istifa etti ve ${ek(to.short, "a")} geçti.`; }
        return `${c.name} sessizce görevi bıraktı.`;
      }
      S.dissent = clamp(S.dissent + (c.amb >= 6 ? 10 : 4), 0, 100); gainBrand(0.006);
      return `${c.name} görevden alındı. Partide kimin sözünün geçtiği bir kez daha anlaşıldı.`;
    },
  },
  {
    id: "kurultay_cagri", chain: true, w: 0, cond: (d) => !!(S.cadres && S.cadres[d.role]), make: () => ({}),
    view: (d) => { const c = S.cadres[d.role]; return { icon: "users", title: "Olağanüstü kurultay çağrısı", text: `${c.name} (${cadreRole(d.role).name}) delegelerden imza topluyor: "Parti bu yönetimle iktidara yürüyemez." İmzalar çoğunluğa ulaşmak üzere.`,
      choices: [{ t: "Meydan okumayı kabul et", sub: "Bir iki ay içinde kurultay toplanır" }, { t: "Uzlaş: yönetime ortak et", sub: `-${fmtTL(3)}, huzur ++, ama sorun kökten çözülmez` }, { t: "Partiden ihraç et", sub: "Kumar: ya muhalefet söner ya vekiller ayrılır" }] }; },
    apply: (d, i) => {
      const c = S.cadres[d.role];
      if (i === 0) { schedule("kurultay", { role: d.role, regular: false }, 1, 2); return "Kurultay tarihi belirlendi. Delegelerin kalbini kazanmak için hazırlan."; }
      if (i === 1) { if (S.money >= TL(3)) S.money -= TL(3); c.loy = Math.min(10, c.loy + 3); S.dissent = Math.max(0, S.dissent - 22); gainBrand(-0.008); return `${c.name} yönetimde daha çok söz sahibi oldu. Kriz şimdilik atlatıldı.`; }
      S.cadres[d.role] = makeCadre(d.role, "sadik");
      if (chance(0.5)) { S.dissent = Math.max(0, S.dissent - 25); gainBrand(-0.01); addNews(`${PL().short}, ${ek(c.name, "i")} ihraç etti.`, "parti"); return "İhraç kararı muhalefeti dağıttı."; }
      const out = Math.max(0, Math.round((S.parliament.p || 0) * 0.18));
      const to = S.parties.filter((x) => x.ai).sort((a, b) => ideoGap(a) - ideoGap(b))[0];
      if (out) { S.parliament.p -= out; S.parliament[to.id] = (S.parliament[to.id] || 0) + out; }
      S.dissent = clamp(S.dissent + 6, 0, 100); gainBrand(-0.03);
      addNews(`${ek(PL().short, "da")} deprem: ihraç edilen ${c.name} ile birlikte ${out} milletvekili istifa etti.`, "parti");
      return out ? `${out} milletvekili ${c.name} ile birlikte partiden ayrıldı.` : `${c.name} ihraç edildi ama tabanda tepki büyük.`;
    },
  },
  {
    id: "kurultay", chain: true, w: 0, cond: (d) => (d.prov ? !!mayorRival(d) : !!(S.cadres && S.cadres[d.role])), make: () => ({}),
    view: (d) => ({ icon: "users", title: d.regular ? "Olağan kurultay: rakibin var" : "Olağanüstü kurultay günü", text: `${(d.prov ? mayorRival(d) : S.cadres[d.role]).name} genel başkanlığa aday. Salon tıklım tıklım; delegeler oy vermek için sıraya giriyor.`,
      choices: [{ t: "Kurultay salonuna gir", sub: "Son hamlelerini yap ve oylamayı izle" }] }),
    apply: (d) => { S.kurNow = d; return "Delegeler salonu doldurdu."; },
  },
  {
    id: "lider_saglik", chain: true, w: 0, cond: () => PL().leader.hp < 75, make: () => ({}),
    view: () => { const L = PL().leader; return { icon: "cross", title: L.real ? "Yoğun tempo" : "Genel başkanın sağlığı", text: L.real ? `Aylardır süren miting ve toplantı temposu ${L.name} için yorucu olmaya başladı. Ekibi programın bir süre hafifletilmesini öneriyor; basın takvimdeki boşlukları soruyor.` : `${L.name} (${L.age}) yoğun program sonrası hastaneye kaldırıldı. Doktorlar bir süre dinlenmesini öneriyor; basın sağlık durumunu sorguluyor.`,
      choices: [{ t: "Bir süre dinlen", sub: "Bu ay 2 eylem puanı eksik, sağlık +" }, { t: "Çalışmaya devam", sub: "Kararlılık mesajı, sağlık -" }, { t: "Halefini belirle", sub: "Genel başkanlığı bir kadrona devret" }] }; },
    apply: (d, i) => {
      const L = PL().leader;
      if (i === 0) { S.ap = Math.max(0, S.ap - 2); L.hp = Math.min(100, L.hp + 14); return L.real ? "Birkaç hafta programı hafiflettin; enerjin yerine geldi." : "Birkaç hafta dinlendin; doktorlar memnun."; }
      if (i === 1) { L.hp = Math.max(0, L.hp - 6); gainBrand(0.006); return "Ertesi gün mitingdeydin. Taraftarların coştu."; }
      S.successionNow = "istek"; return "Halefini belirlemek için kadronla görüşüyorsun.";
    },
  },
  {
    id: "lider_veda", chain: true, w: 0, cond: () => true, make: () => ({}),
    view: () => { const L = PL().leader; return { icon: "cross", title: "Veda zamanı", text: L.real ? `Uzun ve yorucu yılların ardından ${L.name}, genel başkanlığı devretme vaktinin geldiğini düşünüyor. Parti yeni bir genel başkan bekliyor.` : `Doktorlar ${L.name} için kesin konuştu: görevi sürdürmesi artık mümkün değil. Parti yeni bir genel başkan bekliyor.`,
      choices: S.lastStand ? [{ t: "Halefini belirle", sub: "Oyuna seçtiğin kişiyle devam edersin" }] : [{ t: "Halefini belirle", sub: "Oyuna seçtiğin kişiyle devam edersin" }, { t: "Son bir dönem daha", sub: "Bir kez ertelenebilir; sağlık biraz toparlanır" }] }; },
    apply: (d, i) => {
      if (i === 1 && !S.lastStand) { S.lastStand = 1; PL().leader.hp = 35; return "Son bir kez sahadasın. Ama vakit daralıyor."; }
      S.successionNow = "saglik"; return "Parti meclisi toplandı.";
    },
  },
  {
    id: "kadro_tv", w: 0.5, cond: () => !!S.cadres && Object.values(S.cadres).some((c) => c.skill >= 6),
    make: () => ({ role: pick(S, Object.values(S.cadres).filter((c) => c.skill >= 6)).role }),
    view: (d) => { const c = S.cadres[d.role]; return { icon: "tv", title: "Kadronun yükselen yıldızı", text: `${cadreRole(d.role).name} ${c.name}, katıldığı canlı yayında rakiplerini köşeye sıkıştırdı. Sosyal medyada adı gündem oldu.`,
      choices: [{ t: "Önünü aç, daha çok ekrana çıksın", sub: "Marka +, hırsı ve yeteneği artar" }, { t: "Ekibin başarısı de", sub: "Sadakat +" }] }; },
    apply: (d, i) => {
      const c = S.cadres[d.role];
      if (i === 0) { gainBrand(0.014); c.amb = Math.min(10, c.amb + 2); c.skill = Math.min(10, c.skill + 1); return `${c.name} artık partinin vitrin yüzlerinden.`; }
      c.loy = Math.min(10, c.loy + 1); gainBrand(0.004); return "Takım ruhu güçlendi.";
    },
  },
  {
    id: "il_baskani", w: 0.55, cond: () => PLATES.filter((id) => S.prov[id].off > 0 && id !== PL().hq).length >= 3,
    make: () => ({ id: pick(S, PLATES.filter((id) => S.prov[id].off > 0 && id !== PL().hq)) }),
    view: (d) => ({ icon: "office", title: `${PN(d.id)} il başkanı istifa etti`, text: `${PN(d.id)} il başkanı, genel merkezin aday belirleme yöntemine tepki göstererek ekibiyle birlikte istifa etti. Yerel teşkilat ikiye bölündü.`,
      choices: [{ t: "İle git, küskünleri barıştır", sub: "1 eylem puanı, teşkilat korunur" }, { t: "Yeni il başkanı ata", sub: "Teşkilat biraz zayıflar" }, { t: "Ön seçim sözü ver", sub: "Parti içi huzur +, genel merkez yetkisi azalır" }] }),
    apply: (d, i) => {
      const ps = S.prov[d.id];
      if (i === 0) { if (!evAP()) { ps.orgB = Math.max(0, ps.orgB - 0.04); return "Programın el vermedi; teşkilat zayıfladı."; } ps.gw.p += 0.06; return "Küskünler barıştı, ekip yeniden sahada."; }
      if (i === 1) { ps.orgB = Math.max(0, ps.orgB - 0.05); if (ps.off > 1 && chance(0.4)) ps.off--; return "Yeni il başkanı atandı; teşkilatın toparlanması zaman alacak."; }
      S.dissent = Math.max(0, S.dissent - 6); gainBrand(0.006); return "Ön seçim sözü tabanda olumlu karşılandı.";
    },
  },
);

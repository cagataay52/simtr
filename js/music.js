/* SANDIK — seçim şarkısı stüdyosu: Web Audio ile tarz, tempo ve tona göre üretilen kısa bir parti şarkısı */

const SONG_STYLES = [
  { id: "mars", name: "Marş", desc: "Trampet ve bando, coşkulu", bpm: 112, scale: [0, 2, 4, 5, 7, 9, 11], bar: 8, roots: [0, 7, 0, 7, 5, 0, 7, 0] },
  { id: "halay", name: "Halay", desc: "Davul zurna, herkes halaya", bpm: 126, scale: [0, 1, 4, 5, 7, 8, 10], bar: 8, roots: [0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "pop", name: "Pop", desc: "Akılda kalan nakarat", bpm: 116, scale: [0, 2, 4, 7, 9], bar: 8, roots: [0, 7, 9, 5, 0, 7, 9, 5] },
  { id: "turku", name: "Türkü", desc: "Bağlama ve aksak ritim", bpm: 138, scale: [0, 1, 3, 5, 7, 8, 10], bar: 9, roots: [0, 0, 10, 0, 0, 0, 10, 0] },
];
const SONG_RHYTHMS = {
  mars: [[2, 1, 1, 2, 2], [1, 1, 2, 2, 2], [3, 1, 2, 2], [2, 2, 2, 2], [1, 1, 1, 1, 2, 2]],
  halay: [[1, 1, 2, 1, 1, 2], [2, 1, 1, 2, 2], [1, 1, 1, 1, 2, 2], [3, 1, 3, 1]],
  pop: [[2, 2, 1, 1, 2], [1, 2, 1, 2, 2], [3, 3, 2], [1, 1, 2, 4], [2, 1, 1, 4]],
  turku: [[2, 2, 2, 3], [1, 1, 2, 2, 3], [2, 1, 1, 2, 3], [2, 2, 1, 1, 3]],
};
const KEY_NAMES = ["Do", "Do♯", "Re", "Mi♭", "Mi", "Fa", "Fa♯", "Sol", "La♭", "La", "Si♭", "Si"];
const MUSIC = { master: null, timers: [], playing: false, noise: null };

const songStyle = (id) => SONG_STYLES.find((s) => s.id === id) || SONG_STYLES[0];
function defaultSong(P) { return { style: "mars", bpm: 112, key: 2, seed: 1 + Math.floor(Math.random() * 1e6), lyric: P.slogan || `${P.short}, ${P.short}, Türkiye seninle!` }; }

/* ---------- Beste ---------- */
function genBar(r, st, start, cadence) {
  const pool = SONG_RHYTHMS[st.id], rh = pool[Math.floor(r() * pool.length)];
  const out = []; let s = 0, deg = start;
  rh.forEach((d, i) => {
    if (cadence && i === rh.length - 1) deg = r() < 0.6 ? 0 : st.scale.length;
    else deg = clamp(deg + [-2, -1, -1, 0, 1, 1, 2, 3][Math.floor(r() * 8)], -2, st.scale.length + 3);
    out.push({ s, d, deg }); s += d;
  });
  return { notes: out, end: deg };
}
function composeSong(song) {
  const st = songStyle(song.style), r = mulberry(song.seed);
  const A = genBar(r, st, 2, false), A2 = genBar(r, st, A.end, false), B = genBar(r, st, A2.end + 2, false), C = genBar(r, st, B.end, true);
  const D = genBar(r, st, st.scale.length - 1, false), E = genBar(r, st, D.end, false), G = genBar(r, st, E.end, true);
  return [A, A2, B, C, D, E, D, G].map((b) => b.notes);
}
function degSemi(st, deg) { const L = st.scale.length, o = Math.floor(deg / L); return st.scale[((deg % L) + L) % L] + 12 * o; }
const hz = (semi) => 261.63 * Math.pow(2, semi / 12);

/* ---------- Sentez ---------- */
function noiseBuf(ctx) {
  if (MUSIC.noise) return MUSIC.noise;
  const b = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return (MUSIC.noise = b);
}
function mTone(ctx, out, t, dur, f, type, vol, o = {}) {
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type === "pluck" ? "triangle" : type;
  osc.frequency.setValueAtTime(f, t);
  let node = osc;
  if (o.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.8; lg.gain.value = f * 0.012; l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + dur + 0.1); }
  if (o.lp || o.bp) { const fl = ctx.createBiquadFilter(); fl.type = o.bp ? "bandpass" : "lowpass"; fl.frequency.value = o.bp || o.lp; fl.Q.value = o.q || 0.8; node.connect(fl); node = fl; }
  node.connect(g); g.connect(out);
  const pl = type === "pluck";
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + (pl ? 0.005 : 0.02));
  if (pl) g.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(dur, 0.45) + 0.05);
  else { g.gain.setValueAtTime(vol * 0.8, t + Math.max(0.03, dur * 0.7)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.06); }
  osc.start(t); osc.stop(t + dur + 0.12);
}
function mHit(ctx, out, t, kind, vol) {
  if (kind === "kick" || kind === "dum") {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(kind === "dum" ? 110 : 140, t); o.frequency.exponentialRampToValueAtTime(kind === "dum" ? 48 : 42, t + 0.16);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === "dum" ? 0.32 : 0.2));
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.35);
    if (kind === "kick") return;
  }
  const n = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  n.buffer = noiseBuf(ctx);
  f.type = kind === "hat" ? "highpass" : "bandpass";
  f.frequency.value = kind === "hat" ? 7000 : kind === "tek" ? 2400 : kind === "def" ? 900 : kind === "dum" ? 300 : 1800;
  const d = kind === "hat" ? 0.04 : kind === "snare" ? 0.14 : kind === "dum" ? 0.08 : 0.09;
  g.gain.setValueAtTime(vol * (kind === "dum" ? 0.5 : 1), t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  n.connect(f); f.connect(g); g.connect(out); n.start(t); n.stop(t + d + 0.02);
}

/* ---------- Çalma ---------- */
function stopSong() {
  MUSIC.timers.forEach(clearTimeout); MUSIC.timers = [];
  if (MUSIC.master) { const m = MUSIC.master, c = SFX.ctx; try { m.gain.setTargetAtTime(0.0001, c.currentTime, 0.04); } catch (e) {} setTimeout(() => { try { m.disconnect(); } catch (e) {} }, 300); }
  MUSIC.master = null; MUSIC.playing = false;
}
/* opt: { from: başlangıç ölçüsü, bars: kaç ölçü, vol, onStep(bar, frac), onEnd } */
function playSong(song, opt = {}) {
  stopSong();
  if (!SFX.on) return 0;
  SFX.init(); const ctx = SFX.ctx; if (!ctx) return 0;
  try { if (ctx.state === "suspended") ctx.resume(); } catch (e) {}
  const st = songStyle(song.style), bars = composeSong(song);
  const from = opt.from || 0, n = Math.min(opt.bars || 8, 8 - from);
  const master = ctx.createGain(); master.gain.value = opt.vol || 0.42; master.connect(ctx.destination); MUSIC.master = master;
  const sd = 60 / song.bpm / 2, t0 = ctx.currentTime + 0.06, k = song.key - 2;
  for (let bi = 0; bi < n; bi++) {
    const b = from + bi, tb = t0 + bi * st.bar * sd, root = st.roots[b] + k;
    // ezgi
    for (const x of bars[b]) {
      const f = hz(degSemi(st, x.deg) + k), t = tb + x.s * sd, d = x.d * sd * 0.92;
      if (st.id === "mars") mTone(ctx, master, t, d, f, "square", 0.08, { lp: 2200 });
      else if (st.id === "halay") mTone(ctx, master, t, d, f * 2, "sawtooth", 0.07, { bp: 1500, q: 1.1, vib: true });
      else if (st.id === "pop") { mTone(ctx, master, t, d, f * 2, "triangle", 0.12); mTone(ctx, master, t, d, f * 4, "square", 0.012, { lp: 3000 }); }
      else { mTone(ctx, master, t, d, f * 2, "pluck", 0.16); mTone(ctx, master, t + 0.012, d, f * 4, "pluck", 0.03); }
    }
    // bas ve davul
    const B = (s, semi, d, v = 0.13, type = "triangle") => mTone(ctx, master, tb + s * sd, d * sd, hz(semi - 24), type, v);
    const H = (s, kind, v) => mHit(ctx, master, tb + s * sd, kind, v);
    if (st.id === "mars") { B(0, root, 1.6); B(2, root + 7, 1.6); B(4, root, 1.6); B(6, root + 7, 1.6); H(0, "kick", 0.5); H(4, "kick", 0.5); H(2, "snare", 0.22); H(6, "snare", 0.22); if (b % 4 === 3) { H(6.5, "snare", 0.14); H(7, "snare", 0.18); H(7.5, "snare", 0.2); } }
    else if (st.id === "halay") { B(0, root, 8, 0.06, "sawtooth"); [0, 3, 4].forEach((s) => H(s, "dum", 0.55)); [2, 6, 7].forEach((s) => H(s, "tek", 0.2)); }
    else if (st.id === "pop") { [0, 3, 4, 6].forEach((s) => B(s, root, 1.2)); H(0, "kick", 0.5); H(4, "kick", 0.5); H(3, "kick", 0.25); H(2, "snare", 0.24); H(6, "snare", 0.24); for (let s = 0; s < 8; s++) H(s, "hat", s % 2 ? 0.05 : 0.08); mTone(ctx, master, tb, st.bar * sd, hz(root - 12), "triangle", 0.035); mTone(ctx, master, tb, st.bar * sd, hz(root - 5), "triangle", 0.03); }
    else { B(0, root, 2, 0.14, "pluck"); B(6, root, 2, 0.12, "pluck"); H(0, "dum", 0.45); H(2, "def", 0.2); H(4, "def", 0.2); H(6, "dum", 0.4); H(8, "def", 0.16); }
    if (opt.onStep) MUSIC.timers.push(setTimeout(() => opt.onStep(b, bi / n), (tb - ctx.currentTime) * 1000));
  }
  const total = n * st.bar * sd;
  MUSIC.playing = true;
  MUSIC.timers.push(setTimeout(() => { MUSIC.playing = false; MUSIC.master = null; opt.onEnd && opt.onEnd(); }, (total + 0.1) * 1000));
  return total;
}
/* Mitingde kısa nakarat, zaferde tam nakarat */
function playJingle() { const s = S && PL().song; if (s && !MUSIC.playing) playSong(s, { from: 4, bars: 2, vol: 0.28 }); }
function celebrate() { const s = S && PL().song; if (s && SFX.on) playSong(s, { from: 4, bars: 4, vol: 0.45 }); else SFX.fanfare(); }

/* ---------- Stüdyo ---------- */
function songCardHTML() {
  const P = PL(), s = P.song;
  return `<div class="card"><h3>${icon("music")} Seçim şarkısı</h3>${s ? `<div class="song-row"><button class="iconbtn" data-a="songPlay" aria-label="Çal">${icon("play", 18)}</button><div><b>${esc(s.lyric)}</b><small class="muted">${songStyle(s.style).name} · ${s.bpm} BPM · ${KEY_NAMES[s.key]}</small></div></div><p class="muted" style="font-size:max(14px,var(--fm));margin:8px 0">Mitinglerde nakaratın çalar; mitingler %4 daha etkili.</p>` : `<p class="muted" style="font-size:max(14px,var(--fm));margin:0 0 10px">Kendi seçim şarkını besteleyip kaydet. Mitinglerde çalar ve kalabalığı coşturur.</p>`}<button class="btn ${s ? "ghost" : "primary"} wide" data-a="songStudio">${icon("music", 16)} Şarkı stüdyosu</button></div>`;
}
function openSongStudio() {
  const P = PL(), song = { ...(P.song || defaultSong(P)) };
  const first = !P.song, cost = TL(first ? 1.5 : 0.5);
  const words = () => song.lyric.split(/\s+/).filter(Boolean);
  const body = () => `<div class="song-styles">${SONG_STYLES.map((s) => `<button class="choice ${song.style === s.id ? "on" : ""}" data-st="${s.id}"><b>${s.name}</b><small>${s.desc}</small></button>`).join("")}</div>
    <div class="song-ctl"><div class="field"><label for="sgBpm">Tempo: <span id="sgBpmV">${song.bpm}</span> BPM</label><input type="range" id="sgBpm" min="84" max="160" value="${song.bpm}"></div>
    <div class="field"><span class="lab">Ton</span><div class="song-key"><button class="iconbtn sm" data-key="-1" aria-label="Tonu indir">${icon("minus", 16)}</button><b id="sgKey">${KEY_NAMES[song.key]}</b><button class="iconbtn sm" data-key="1" aria-label="Tonu yükselt">${icon("plus", 16)}</button><button class="btn small ghost" data-new>${icon("dice", 16)} Yeni ezgi</button></div></div></div>
    <div class="field"><label for="sgLyric">Nakarat</label><input class="inp" id="sgLyric" maxlength="60" value="${esc(song.lyric)}" autocomplete="off"></div>
    <div class="song-stage"><div class="viz">${Array.from({ length: 24 }, () => "<i></i>").join("")}</div><p class="lyric" id="sgLy">${words().map((w) => `<span>${esc(w)}</span>`).join(" ")}</p><button class="btn primary" data-play>${icon("play", 16)} Dinle</button></div>`;
  openModal(`<div class="modal-hero"><div class="mi">${icon("music", 34)}</div><div><small>${esc(P.name)}</small><h2>Seçim şarkısı stüdyosu</h2></div></div>
  <div class="modal-body" id="sgBody">${body()}</div>
  <div class="modal-foot"><button class="btn" data-close>Vazgeç</button><button class="btn primary" data-save>${first ? `Kaydet ve yayınla · ${fmtMoney(cost)}` : `Yeni versiyonu kaydet · ${fmtMoney(cost)}`}</button></div>`, (root) => {
    const close = () => { stopSong(); closeModal(); };
    const stage = () => root.querySelector(".song-stage");
    const setPlaying = (on) => { const st = stage(); st.classList.toggle("on", on); st.querySelector("[data-play]").innerHTML = on ? `${icon("close", 16)} Durdur` : `${icon("play", 16)} Dinle`; if (!on) root.querySelectorAll("#sgLy span").forEach((x) => x.classList.remove("hl")); };
    const play = () => {
      if (MUSIC.playing) { stopSong(); setPlaying(false); return; }
      if (!SFX.on) { toast("Ses kapalı. Menüden açabilirsin.", "bad"); return; }
      const ws = root.querySelectorAll("#sgLy span");
      const dur = playSong(song, { onStep: (b) => { if (b >= 4) { const i = Math.min(ws.length - 1, Math.floor(((b - 4) / 4) * ws.length)); ws.forEach((x, j) => x.classList.toggle("hl", j <= i)); } }, onEnd: () => setPlaying(false) });
      if (dur) setPlaying(true);
    };
    const bind = () => {
      root.querySelectorAll("[data-st]").forEach((b) => b.addEventListener("click", () => { const s = songStyle(b.dataset.st); song.style = s.id; song.bpm = s.bpm; redraw(); SFX.click(); }));
      root.querySelector("#sgBpm").addEventListener("input", (e) => { song.bpm = +e.target.value; root.querySelector("#sgBpmV").textContent = song.bpm; });
      root.querySelectorAll("[data-key]").forEach((b) => b.addEventListener("click", () => { song.key = (song.key + +b.dataset.key + 12) % 12; root.querySelector("#sgKey").textContent = KEY_NAMES[song.key]; if (MUSIC.playing) { stopSong(); play(); } }));
      root.querySelector("[data-new]").addEventListener("click", () => { song.seed = 1 + Math.floor(Math.random() * 1e6); if (MUSIC.playing) stopSong(); play(); });
      root.querySelector("#sgLyric").addEventListener("input", (e) => { song.lyric = e.target.value.trim() || P.short; root.querySelector("#sgLy").innerHTML = words().map((w) => `<span>${esc(w)}</span>`).join(" "); });
      root.querySelector("[data-play]").addEventListener("click", play);
    };
    const redraw = () => { const was = MUSIC.playing; stopSong(); root.querySelector("#sgBody").innerHTML = body(); bind(); if (was) play(); };
    bind();
    root.querySelector("[data-close]").addEventListener("click", close);
    root.querySelector("[data-save]").addEventListener("click", () => {
      if (S.money < cost) { toast("Hazinede yeterli para yok.", "bad"); SFX.bad(); return; }
      S.money -= cost; P.song = { ...song, lyric: song.lyric.slice(0, 60) };
      if (first) { gainBrand(0.012); addNews(`${P.short} seçim şarkısını yayınladı: “${P.song.lyric}”`, "medya"); }
      stopSong(); closeModal(); toast(first ? "Şarkın yayında! Mitinglerde çalacak." : "Yeni versiyon kaydedildi.", "ok"); SFX.coin(); renderAll(); saveGame();
    });
  });
  // kapatılırsa müziği durdur
  const back = document.querySelector(".modal-back"); if (back) back.addEventListener("click", (e) => { if (e.target === back) stopSong(); });
}

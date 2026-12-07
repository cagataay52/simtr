/* SANDIK — açılış, başlık ekranı, kayıt yükleme */

const TITLE = { map: null, timer: null };

function ballotMark(size = 64) {
  return `<svg class="brand-mark" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">
  <defs><linearGradient id="bmA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9e2e8"/></linearGradient></defs>
  <path d="M22,4 L44,4 L44,28 L22,28 Z" fill="#fff" transform="rotate(-8 33 16)"/>
  <path d="M27,14 L31,19 L39,9" stroke="#e30a17" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="rotate(-8 33 16)"/>
  <path d="M8,26 L56,26 L52,60 L12,60 Z" fill="url(#bmA)"/>
  <path d="M8,26 L56,26 L55,33 L9,33 Z" fill="#b8c6cf"/>
  <rect x="20" y="28" width="24" height="3.4" rx="1.7" fill="#0b2a3c"/>
  <path d="M24,44 L40,44" stroke="#e30a17" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}

function showTitle() {
  closeModal();
  showScreen("scr-title");
  $("#title-mark").innerHTML = ballotMark(64);
  const cont = $("#btnContinue");
  const save = loadGame();
  cont.classList.toggle("hidden", !save);
  if (save) cont.querySelector("small").textContent = `${save.parties[0].short} · ${fmtDate(save.date.y, save.date.m)}`;
  if (!TITLE.map) TITLE.map = createMap($("#title-map"), { interactive: false, labels: "none" });
  const cols = AI_PARTIES.map((p) => p.color).concat(["#C8102E", "#0B4F9C"]);
  const fills = {};
  PLATES.forEach((id) => (fills[id] = mix("#efe8da", cols[(id * 7) % cols.length], 0.25 + ((id * 13) % 10) / 20)));
  TITLE.map.setFills(fills);
  clearInterval(TITLE.timer);
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) TITLE.timer = setInterval(() => {
    if ($("#scr-title").classList.contains("hidden")) { clearInterval(TITLE.timer); return; }
    for (let i = 0; i < 6; i++) {
      const id = PLATES[Math.floor(Math.random() * PLATES.length)];
      fills[id] = mix("#efe8da", cols[Math.floor(Math.random() * cols.length)], 0.35 + Math.random() * 0.6);
    }
    TITLE.map.setFills(fills);
  }, 900);
}

function continueGame() {
  const d = loadGame();
  if (!d) { toast("Kayıt bulunamadı.", "bad"); return; }
  S = d;
  startGameUI();
}

function boot(hotData) {
  const ld = document.getElementById("boot"); if (ld) ld.remove();
  $("#btnNew").addEventListener("click", () => { SFX.init(); SFX.click(); openCreator(); });
  $("#btnContinue").addEventListener("click", () => { SFX.init(); SFX.click(); continueGame(); });
  $("#btnHelp").addEventListener("click", () => { SFX.init(); openHelp(); });
  try { window.claude && window.claude.hot && window.claude.hot.snapshot && window.claude.hot.snapshot(() => (S ? { S } : {})); } catch (e) {}
  if (hotData && hotData.S && hotData.S.v === 1) { S = hotData.S; startGameUI(); return; }
  showTitle();
}

{
  const h = window.claude && window.claude.hot;
  if (h && h.ready) h.ready(boot);
  else boot((h && h.data) || {});
}

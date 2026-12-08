/* SANDIK — katmanlı SVG lider portresi.
   look: { gender, skin, face, hair, hairC, brow, eyes, eyeC, nose, mouth, fhair, glasses, outfit, suit, shirt, tie, scarfC, age }
   Koordinatlar 200x230'luk tuval üzerinde; baş merkezi x=100. */

const FACE_GEOM = {
  oval: { hw: 41, jw: 33, cy: 160, cw: 11 },
  yuvarlak: { hw: 44, jw: 39, cy: 156, cw: 16 },
  kare: { hw: 43, jw: 41, cy: 158, cw: 20 },
  uzun: { hw: 38, jw: 31, cy: 166, cw: 10 },
};

function defaultLook(gender = "e") {
  return gender === "k"
    ? { gender: "k", skin: 1, face: "oval", hair: "bob", hairC: 1, brow: 0, eyes: "normal", eyeC: 1, nose: 0, mouth: "gulumseme", fhair: "yok", glasses: "yok", outfit: "blazer", suit: 0, shirt: 0, tie: "#C8102E", scarfC: "#7A2E3A", age: 45 }
    : { gender: "e", skin: 1, face: "oval", hair: "yan", hairC: 1, brow: 1, eyes: "normal", eyeC: 0, nose: 0, mouth: "kendinden", fhair: "yok", glasses: "yok", outfit: "takim", suit: 0, shirt: 0, tie: "#C8102E", scarfC: "#7A2E3A", age: 45 };
}

function facePath(g) {
  const T = 40, { hw, jw, cy, cw } = g;
  const R = (x) => 100 + x, L = (x) => 100 - x;
  return `M100,${T} C${R(hw * 0.62)},${T} ${R(hw)},${T + 24} ${R(hw)},98 C${R(hw)},116 ${R(jw + 3)},128 ${R(jw)},138 C${R(jw - 2)},150 ${R(cw + 9)},${cy - 3} ${R(cw)},${cy - 4} Q${R(cw * 0.5)},${cy + 1} 100,${cy} Q${L(cw * 0.5)},${cy + 1} ${L(cw)},${cy - 4} C${L(cw + 9)},${cy - 3} ${L(jw - 2)},150 ${L(jw)},138 C${L(jw + 3)},128 ${L(hw)},116 ${L(hw)},98 C${L(hw)},${T + 24} ${L(hw * 0.62)},${T} 100,${T} Z`;
}

function beardPath(g, kind) {
  const { hw, jw, cy, cw } = g;
  const R = (x) => 100 + x, L = (x) => 100 - x;
  if (kind === "keci") {
    return `M91,147 C96,144 104,144 109,147 C110,155 105,${cy + 3} 100,${cy + 4} C95,${cy + 3} 90,155 91,147 Z`;
  }
  const top = kind === "kisasakal" ? 120 : 112;
  return `M${L(hw - 1)},${top} C${L(jw + 1)},140 ${L(cw + 13)},${cy + 7} 100,${cy + 9} C${R(cw + 13)},${cy + 7} ${R(jw + 1)},140 ${R(hw - 1)},${top} C${R(jw - 6)},128 118,140 113,147 C108,143 92,143 87,147 C82,140 ${L(jw - 6)},128 ${L(hw - 1)},${top} Z`;
}

const MUSTACHE = "M83,135 C89,128 96,129 100,131.5 C104,129 111,128 117,135 C111,137.5 105,136 100,135 C95,136 89,137.5 83,135 Z";

/* Saç katmanları: [arka, ön] — hw=42 kafa için çizilip yatayda ölçeklenir */
function hairLayers(style, S) {
  switch (style) {
    case "kisa":
      return ["", `M57,102 C53,68 66,36 100,33 C134,36 147,68 143,102 L139,102 C138,85 134,75 127,70 C114,63 86,63 73,70 C66,75 62,85 61,102 Z`];
    case "yan":
      return ["", `M57,102 C51,64 70,32 103,32 C137,34 149,66 143,102 L139,101 C138,82 132,70 121,65 C108,60 92,61 81,58 C72,65 66,73 63,82 C61,88 61,95 61,102 Z`];
    case "geri":
      return ["", `M58,98 C54,64 70,33 100,32 C130,33 146,64 142,98 L138,92 C134,73 123,60 100,58 C77,60 66,73 62,92 Z`];
    case "dalgali":
      return [`M50,118 C42,84 56,30 100,28 C144,30 158,84 150,118 Z`, `M51,114 C44,80 58,30 100,29 C142,30 156,80 149,114 C146,99 142,87 136,80 C130,70 119,67 112,70 C104,63 92,65 86,70 C78,67 68,73 64,81 C58,89 54,100 51,114 Z`];
    case "kivircik": {
      let c = "";
      for (let i = 0; i <= 16; i++) {
        const a = Math.PI * (1.05 + (0.9 * i) / 16);
        const x = 100 + Math.cos(a) * 47, y = 84 + Math.sin(a) * 50;
        c += `M${(x + 11).toFixed(1)},${y.toFixed(1)} a11,11 0 1 1 -22,0 a11,11 0 1 1 22,0 Z`;
      }
      return [`M54,110 C46,70 64,30 100,30 C136,30 154,70 146,110 Z`, c + `M60,92 C60,60 78,42 100,42 C122,42 140,60 140,92 C130,74 116,66 100,66 C84,66 70,74 60,92 Z`];
    }
    case "kelyan":
      return ["", `M56,106 C54,93 55,83 61,75 L66,77 C63,86 62,95 62,106 Z M144,106 C146,93 145,83 139,75 L134,77 C137,86 138,95 138,106 Z`];
    case "kel":
      return ["", ""];
    case "bob":
      return [`M49,152 C38,110 42,36 100,31 C158,36 162,110 151,152 C141,158 133,156 128,150 L72,150 C67,156 59,158 49,152 Z`, `M57,108 C52,70 69,36 100,34 C129,36 146,62 145,98 C137,80 124,66 107,63 C91,69 75,77 63,92 C60,97 58,102 57,108 Z`];
    case "uzun":
      return [`M45,206 C33,150 37,42 100,31 C163,42 167,150 155,206 C147,211 137,209 131,201 L69,201 C63,209 53,211 45,206 Z`, `M57,114 C53,72 69,37 100,35 C131,37 147,72 143,114 C139,88 128,66 102,59 L100,62 C76,67 62,88 57,114 Z`];
    case "topuz":
      return [`M100,10 a19,17 0 1 0 0.1,0 Z`, `M58,100 C54,66 70,35 100,33 C130,35 146,66 142,100 L138,93 C134,74 124,60 100,57 C76,60 66,74 62,93 Z`];
    case "pixie":
      return ["", `M56,103 C51,66 70,34 102,33 C135,35 149,62 144,99 L140,94 C136,78 128,70 116,67 C104,72 86,80 66,83 C62,89 60,96 60,103 Z`];
    default:
      return ["", ""];
  }
}

/* listelerdeki küçük portreler: SVG bir kez resme çevrilip önbelleğe alınır;
   sayfada ~100 SVG öğesi yerine tek bir <img>/<image> öğesi kalır */
const AV_URL = new Map();
function avatarURL(look, opts) {
  const o = { crop: opts.crop, w: opts.w, h: opts.h, bg: opts.bg, mood: opts.mood || undefined };
  const key = JSON.stringify([look, o]);
  let u = AV_URL.get(key);
  if (!u) {
    u = "data:image/svg+xml," + encodeURIComponent(renderAvatar(look, o));
    if (AV_URL.size > 300) AV_URL.clear();
    AV_URL.set(key, u);
  }
  return u;
}
function renderAvatar(look, opts = {}) {
  if (opts.img) return `<img class="avatar" src="${avatarURL(look, opts)}" width="${opts.w || 200}" height="${opts.h || 230}" alt="" decoding="async" draggable="false">`;
  if (opts.svgImg) return `<image href="${avatarURL(look, opts)}" width="${opts.w || 200}" height="${opts.h || 230}"/>`;
  const L = Object.assign(defaultLook(look && look.gender), look || {});
  const id = uid("av");
  const g = FACE_GEOM[L.face] || FACE_GEOM.oval;
  const skin = SKIN_TONES[L.skin] || SKIN_TONES[1];
  const skinD = shade(skin, -0.16), skinDD = shade(skin, -0.3), skinL = shade(skin, 0.18);
  /* gray: yaşla ağaran saç (0–1) */
  const hair0 = HAIR_COLORS[L.hairC] ?? HAIR_COLORS[1];
  const hairC = L.gray ? mix(hair0, L.gray > 0.6 ? "#e2ded6" : "#a9a6a0", Math.min(1, L.gray * 1.1)) : hair0;
  const hairL = shade(hairC, 0.22), hairD = shade(hairC, -0.35);
  const browC = L.hairC >= 6 || L.gray > 0.5 ? shade(hairC, -0.25) : shade(hairC, -0.15);
  const eyeC = EYE_COLORS[L.eyeC] ?? EYE_COLORS[0];
  const suit = SUIT_COLORS[L.suit] ?? SUIT_COLORS[0];
  const suitL = shade(suit, 0.14), suitD = shade(suit, -0.28);
  const shirt = SHIRT_COLORS[L.shirt] ?? SHIRT_COLORS[0];
  const tie = L.tie || "#C8102E";
  const scarf = L.scarfC || "#7A2E3A";
  const sx = (g.hw / 42).toFixed(3);
  const hairT = `translate(100 0) scale(${sx} 1) translate(-100 0)`;
  const scarfOn = L.hair === "basortusu";
  const [hairBack, hairFront] = scarfOn ? ["", ""] : hairLayers(L.hair);
  const age = L.age || 45;
  const lip = mix(skin, "#9b3b3b", 0.45);

  const w = opts.w || 200, h = opts.h || 230;
  const view = opts.crop === "head" ? "30 28 140 140" : "0 0 200 230";

  let s = `<svg class="avatar" viewBox="${view}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Lider portresi"><defs>
  <radialGradient id="${id}f" cx="42%" cy="36%" r="70%"><stop offset="0" stop-color="${skinL}"/><stop offset=".62" stop-color="${skin}"/><stop offset="1" stop-color="${skinD}"/></radialGradient>
  <linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hairL}"/><stop offset=".55" stop-color="${hairC}"/><stop offset="1" stop-color="${hairD}"/></linearGradient>
  <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${suitL}"/><stop offset="1" stop-color="${suitD}"/></linearGradient>
  <linearGradient id="${id}sc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(scarf, 0.18)}"/><stop offset="1" stop-color="${shade(scarf, -0.25)}"/></linearGradient>
  <linearGradient id="${id}n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skinDD}"/><stop offset=".45" stop-color="${skinD}"/></linearGradient>
  <clipPath id="${id}fc"><path d="${facePath(g)}"/></clipPath>`;
  if (opts.bg) {
    s += `<radialGradient id="${id}bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="${shade(opts.bg, 0.25)}"/><stop offset="1" stop-color="${shade(opts.bg, -0.45)}"/></radialGradient>`;
  }
  s += `</defs>`;
  if (opts.bg) s += `<rect x="-20" y="-20" width="240" height="270" fill="url(#${id}bg)"/>`;

  // başörtüsü arka katman
  if (scarfOn) s += `<path d="M42,124 C36,60 62,24 100,24 C138,24 164,60 158,124 C158,156 156,182 150,206 L50,206 C44,182 42,156 42,124 Z" fill="url(#${id}sc)"/>`;
  if (hairBack) s += `<g transform="${hairT}"><path d="${hairBack}" fill="${hairD}"/></g>`;

  // gövde
  s += bodyLayer(L, id, { suit, suitL, suitD, shirt, tie, skin, skinD, scarf, scarfOn });

  // boyun
  s += `<path d="M82,128 L82,176 C88,186 112,186 118,176 L118,128 Z" fill="url(#${id}n)"/>`;
  if (L.outfit === "balikci" && !scarfOn) s += `<path d="M80,166 C86,160 114,160 120,166 L122,192 C112,198 88,198 78,192 Z" fill="${shirt === "#F7F7F5" ? "#2a2a2e" : shade(shirt, -0.2)}"/><path d="M80,172 C90,168 110,168 120,172" stroke="${shade(shirt, -0.4)}" stroke-width="1" fill="none" opacity=".5"/>`;

  // kulaklar
  if (!scarfOn) {
    for (const sgn of [-1, 1]) {
      const ex = 100 + sgn * (g.hw - 1);
      s += `<ellipse cx="${ex}" cy="108" rx="7.5" ry="12.5" fill="${skinD}"/><ellipse cx="${ex + sgn * 0.8}" cy="108" rx="4" ry="8" fill="${skinDD}" opacity=".45"/>`;
    }
  }

  // yüz
  s += `<path d="${facePath(g)}" fill="url(#${id}f)"/>`;
  s += `<g clip-path="url(#${id}fc)">`;
  // çene altı gölgesi ve yanak
  s += `<ellipse cx="100" cy="${g.cy + 14}" rx="${g.jw + 4}" ry="16" fill="${skinDD}" opacity=".18"/>`;
  s += `<ellipse cx="77" cy="128" rx="9" ry="6" fill="#e0707a" opacity=".13"/><ellipse cx="123" cy="128" rx="9" ry="6" fill="#e0707a" opacity=".13"/>`;
  if (age >= 55) {
    s += `<g stroke="${skinDD}" stroke-width="1" fill="none" opacity=".35" stroke-linecap="round"><path d="M84,70 C94,67 106,67 116,70"/><path d="M87,76 C95,74 105,74 113,76"/><path d="M88,127 C85,133 85,138 88,143"/><path d="M112,127 C115,133 115,138 112,143"/><path d="M70,110 l-4,-2M70,113 l-4,1M130,110 l4,-2M130,113 l4,1"/></g>`;
  } else if (age >= 42) {
    s += `<g stroke="${skinDD}" stroke-width="1" fill="none" opacity=".22" stroke-linecap="round"><path d="M86,72 C95,70 105,70 114,72"/><path d="M89,128 C86,133 86,137 88,141"/><path d="M111,128 C114,133 114,137 112,141"/></g>`;
  }
  // sakal
  if (L.fhair && L.fhair !== "yok" && L.fhair !== "biyik") {
    const op = L.fhair === "kirli" ? 0.32 : L.fhair === "kisasakal" ? 0.78 : 1;
    s += `<path d="${beardPath(g, L.fhair)}" fill="${L.fhair === "kirli" ? hairD : `url(#${id}h)`}" opacity="${op}"/>`;
  }
  s += `</g>`;

  // gözler
  const eyeH = L.eyes === "dar" ? 0.62 : L.eyes === "iri" ? 1.25 : 1;
  for (const ex of [83, 117]) {
    const ey = 108, cid = `${id}e${ex}`;
    const top = ey - 5.5 * eyeH, bot = ey + 4.2 * eyeH;
    const eyePath = `M${ex - 9},${ey} C${ex - 5},${top} ${ex + 5},${top} ${ex + 9},${ey} C${ex + 5},${bot} ${ex - 5},${bot} ${ex - 9},${ey} Z`;
    s += `<clipPath id="${cid}"><path d="${eyePath}"/></clipPath>`;
    s += `<path d="${eyePath}" fill="#fbf8f3"/>`;
    s += `<g clip-path="url(#${cid})"><circle cx="${ex}" cy="${ey - 0.3}" r="${3.9 * Math.max(0.85, eyeH)}" fill="${eyeC}"/><circle cx="${ex}" cy="${ey - 0.3}" r="1.9" fill="#0b0b0b"/><circle cx="${ex + 1.3}" cy="${ey - 1.6}" r="1" fill="#fff"/><rect x="${ex - 10}" y="${top - 2}" width="20" height="3.2" fill="${skinDD}" opacity=".25"/></g>`;
    s += `<path d="M${ex - 9.6},${ey - 0.4} C${ex - 5},${top - 0.8} ${ex + 5},${top - 0.8} ${ex + 9.6},${ey - 0.4}" stroke="#2a1d17" stroke-width="1.7" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M${ex - 7},${top - 3.2} C${ex - 3},${top - 5} ${ex + 3},${top - 5} ${ex + 7},${top - 3.2}" stroke="${skinDD}" stroke-width=".9" fill="none" opacity=".45"/>`;
  }
  // yorgunluk: göz altı torbaları
  if (L.tired) {
    const op = (0.25 + L.tired * 0.35).toFixed(2);
    for (const ex of [83, 117]) s += `<ellipse cx="${ex}" cy="116.5" rx="8" ry="3.2" fill="#6a4656" opacity="${(L.tired * 0.16).toFixed(2)}"/><path d="M${ex - 8},113.5 C${ex - 4},118.5 ${ex + 4},118.5 ${ex + 8},113.5" stroke="${skinDD}" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="${op}"/>`;
  }
  // kaşlar
  const bw = [2.1, 3, 4.3][L.brow ?? 1], mood = opts.mood;
  const BROWS = { mutlu: "M73,93 C77,88 85,87 92,90.5", uzgun: "M73,97.5 C78,96 86,92.5 92,89.5", kizgin: "M73,91.5 C79,92 86,94.5 92,98.5", saskin: "M73,91 C77,85.5 85,84.5 92,88", dusunceli: "M73,95 C77,93 85,93.5 92,96" };
  const brL = BROWS[mood] || `M73,${L.mouth === "ciddi" ? 97 : 96} C77,92 85,91 92,94`;
  const brR = brL.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (q, x, y) => `${(200 - +x).toFixed(1)},${y}`);
  s += `<g stroke="${browC}" stroke-width="${bw}" fill="none" stroke-linecap="round"><path d="${brL}"/><path d="${brR}"/></g>`;

  // burun
  const noses = [
    `M100,110 C99.5,118 96,123 94.5,126 C97,128.5 103,128.5 105.5,126`,
    `M101,107 C104,115 106,121 106.5,126 C103,128.5 97.5,128.5 94.5,126`,
    `M100,111 C99,118 94,122 92,126 C95,129 105,129 108,126 C106,122 101,118 100,111`,
  ];
  s += `<path d="${noses[L.nose ?? 0]}" stroke="${skinDD}" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>`;
  s += `<ellipse cx="104" cy="121" rx="3" ry="6" fill="${skinL}" opacity=".35"/>`;

  // ağız
  const m = mood === "mutlu" ? "genis" : L.mouth;
  if (mood === "uzgun" || mood === "kizgin" || mood === "saskin" || mood === "dusunceli") {
    if (mood === "saskin") s += `<ellipse cx="100" cy="143" rx="5.2" ry="6.4" fill="#5e1c25" stroke="${shade(lip, -0.2)}" stroke-width="1.6"/>`;
    else {
      const mp = { uzgun: "M89.5,146 C95,139.5 105,139.5 110.5,146", kizgin: "M90,144 C95,141.8 105,141.8 110,144", dusunceli: "M91,143 C96,143.6 101,143.2 108,140.8" }[mood];
      s += `<path d="${mp}" stroke="${shade(lip, -0.2)}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    }
  } else if (m === "genis") {
    s += `<path d="M87,139 C93,151 107,151 113,139 C106,141.5 94,141.5 87,139 Z" fill="#7d2630"/><path d="M89.5,140.2 C95,142 105,142 110.5,140.2 L109.5,143 C104,144.2 96,144.2 90.5,143 Z" fill="#fff"/><path d="M87,139 C94,138 106,138 113,139" stroke="${lip}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  } else {
    const mp = { gulumseme: "M88.5,140.5 C95,146 105,146 111.5,140.5", ciddi: "M90,142.5 C96,143.3 104,143.3 110,142.5", kendinden: "M89.5,142.5 C96,144.5 104,144 111.5,139" }[m] || "M88.5,140.5 C95,146 105,146 111.5,140.5";
    s += `<path d="${mp}" stroke="${shade(lip, -0.2)}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M93,147.5 C97,149.5 103,149.5 107,147.5" stroke="${lip}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".55"/>`;
  }
  // bıyık
  if (L.fhair === "biyik" || L.fhair === "sakal" || L.fhair === "keci" || L.fhair === "kisasakal") {
    s += `<path d="${MUSTACHE}" fill="url(#${id}h)" opacity="${L.fhair === "kisasakal" ? 0.8 : 1}"/>`;
  }

  // saç ön
  if (L.hair === "kel" || L.hair === "kelyan") {
    s += `<ellipse cx="88" cy="56" rx="16" ry="8" fill="#fff" opacity=".13" transform="rotate(-18 88 56)"/>`;
  }
  if (hairFront) {
    s += `<g transform="${hairT}"><path d="${hairFront}" fill="url(#${id}h)"/>`;
    if (L.hair === "yan") s += `<path d="M81,58 C84,46 92,38 104,35" stroke="${hairD}" stroke-width="1.4" fill="none" opacity=".7"/>`;
    if (L.hair === "geri") s += `<g stroke="${hairL}" stroke-width="1" fill="none" opacity=".45"><path d="M80,60 C82,48 90,40 100,38"/><path d="M100,58 C100,48 102,42 108,38"/><path d="M118,60 C118,50 114,44 110,40"/></g>`;
    if (L.hair === "kivircik") {
      let k = "";
      for (let r = 0; r < 2; r++) for (let i = 0; i <= 9 - r * 3; i++) {
        const a = Math.PI * (1.12 + (0.76 * i) / (9 - r * 3)), x = 100 + Math.cos(a) * (40 - r * 16), y = 84 + Math.sin(a) * (44 - r * 14);
        k += `M${(x - 4).toFixed(1)},${(y + 1).toFixed(1)} a4.5,4.5 0 1 1 8,1`;
      }
      s += `<path d="${k}" stroke="${hairD}" stroke-width="1.3" fill="none" opacity=".55" stroke-linecap="round"/><path d="${k}" transform="translate(-1 -1.5)" stroke="${hairL}" stroke-width="1" fill="none" opacity=".3" stroke-linecap="round"/>`;
    }
    if (L.hair !== "kelyan" && L.hair !== "kivircik") s += `<path d="M74,48 C84,38 98,36 110,38" stroke="${hairL}" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/>`;
    s += `</g>`;
  }
  // başörtüsü ön
  if (scarfOn) {
    s += `<path d="M56,96 C55,58 76,40 100,40 C124,40 145,58 144,96 C136,70 120,58 100,58 C80,58 64,70 56,96 Z" fill="url(#${id}sc)"/>`;
    s += `<path d="M58,120 C60,150 78,${g.cy + 10} 100,${g.cy + 12} C122,${g.cy + 10} 140,150 142,120 L156,200 L44,200 Z" fill="url(#${id}sc)"/>`;
    s += `<path d="M60,98 C62,68 80,56 100,56 C120,56 138,68 140,98" stroke="${shade(scarf, 0.3)}" stroke-width="1.2" fill="none" opacity=".6"/>`;
    s += `<path d="M78,184 C90,192 110,192 122,184" stroke="${shade(scarf, -0.35)}" stroke-width="1.2" fill="none" opacity=".6"/>`;
  }

  // gözlük
  s += glassesLayer(L.glasses);

  // cumhurbaşkanlığı rozeti: altın çerçeveli al rozet, ay yıldız
  if (L.badge === "cb" && L.outfit !== "gomlek") {
    s += `<g transform="translate(64 204)"><circle r="7.2" fill="#d9a93a" stroke="#fff3c4" stroke-width=".8"/><circle r="5.6" fill="#c8102e"/><circle cx="-.6" r="3.4" fill="#fff"/><circle cx=".5" r="2.75" fill="#c8102e"/><path d="M3 -1.2 l.45 1 1.1 .1 -.85 .7 .3 1.05 -1-.55 -.95 .55 .25 -1.05 -.85 -.7 1.1 -.1z" fill="#fff"/></g>`;
  }
  // rozet
  if (opts.pin && L.outfit !== "gomlek") {
    s += `<g transform="translate(136 204)"><circle r="6.2" fill="${opts.pin.c1}" stroke="#fff" stroke-width="1.3"/>${opts.pin.emblem && opts.pin.emblem !== "yok" ? `<g transform="translate(-4 -4) scale(.08)">${emblemSVG(opts.pin.emblem, opts.pin.c2 || "#fff")}</g>` : ""}</g>`;
  }
  s += `</svg>`;
  return s;
}

function bodyLayer(L, id, c) {
  let s = "";
  const jacket = `M8,232 C10,206 30,190 58,184 L82,174 L100,228 L118,174 L142,184 C170,190 190,206 192,232 Z`;
  const shoulderSeam = `<path d="M44,190 C50,202 52,216 50,232 M156,190 C150,202 148,216 150,232" stroke="${c.suitD}" stroke-width="1.2" fill="none" opacity=".55"/>`;
  if (L.outfit === "gomlek") {
    s += `<path d="M8,232 C10,206 30,190 58,184 L82,172 L118,172 L142,184 C170,190 190,206 192,232 Z" fill="${c.shirt}"/>`;
    s += `<path d="M8,232 C10,206 30,190 58,184 L82,172 L118,172 L142,184 C170,190 190,206 192,232 Z" fill="#000" opacity=".06"/>`;
    s += `<path d="M82,170 L100,200 L118,170 L100,186 Z" fill="${c.skin}"/><path d="M80,168 L100,198 L88,204 Z" fill="${shade(c.shirt, -0.08)}"/><path d="M120,168 L100,198 L112,204 Z" fill="${shade(c.shirt, -0.08)}"/>`;
    s += `<path d="M100,200 L100,232" stroke="${shade(c.shirt, -0.2)}" stroke-width="1"/><circle cx="102.5" cy="212" r="1.2" fill="${shade(c.shirt, -0.3)}"/><circle cx="102.5" cy="225" r="1.2" fill="${shade(c.shirt, -0.3)}"/>`;
    return s;
  }
  s += `<path d="${jacket}" fill="url(#${id}s)"/>` + shoulderSeam;
  if (L.outfit === "takim" || L.outfit === "acikyaka") {
    s += `<path d="M80,172 L100,230 L120,172 Z" fill="${c.shirt}"/>`;
    if (L.outfit === "takim") {
      s += `<path d="M82,171 L100,186 L89,197 Z" fill="${shade(c.shirt, -0.06)}"/><path d="M118,171 L100,186 L111,197 Z" fill="${shade(c.shirt, -0.06)}"/>`;
      s += `<path d="M95,186 L105,186 L103.5,195 L96.5,195 Z" fill="${shade(c.tie, -0.12)}"/><path d="M96.5,195 L103.5,195 L108,222 L100,231 L92,222 Z" fill="${c.tie}"/><path d="M98,200 L102,200 L104,216" stroke="${shade(c.tie, 0.25)}" stroke-width="1" fill="none" opacity=".5"/>`;
    } else {
      s += `<path d="M84,172 L100,198 L116,172 L100,186 Z" fill="${c.skin}"/><path d="M80,170 L100,198 L88,203 Z" fill="${shade(c.shirt, -0.07)}"/><path d="M120,170 L100,198 L112,203 Z" fill="${shade(c.shirt, -0.07)}"/>`;
    }
  } else if (L.outfit === "blazer") {
    s += `<path d="M80,172 L100,230 L120,172 Z" fill="${c.shirt}"/>`;
    s += `<path d="M84,172 C88,190 112,190 116,172 Z" fill="${c.skin}"/>`;
    s += `<path d="M86,182 C92,192 108,192 114,182" stroke="#efe6d8" stroke-width="2.2" fill="none" stroke-dasharray="0.1 4.2" stroke-linecap="round"/>`;
  } else if (L.outfit === "balikci") {
    s += `<path d="M80,172 L100,230 L120,172 Z" fill="${c.shirt === "#F7F7F5" ? "#2a2a2e" : shade(c.shirt, -0.2)}"/>`;
  }
  // yakalar
  s += `<path d="M80,172 L64,198 L74,203 L68,212 L100,230 Z" fill="${c.suitL}"/><path d="M120,172 L136,198 L126,203 L132,212 L100,230 Z" fill="${c.suitL}"/>`;
  s += `<path d="M80,172 L64,198 L74,203 L68,212 L100,230" stroke="${c.suitD}" stroke-width="1" fill="none" opacity=".6"/><path d="M120,172 L136,198 L126,203 L132,212 L100,230" stroke="${c.suitD}" stroke-width="1" fill="none" opacity=".6"/>`;
  return s;
}

function glassesLayer(kind) {
  if (!kind || kind === "yok") return "";
  const lens = `fill="#dfefff" fill-opacity=".14"`;
  if (kind === "ince") return `<g stroke="#8b8f96" stroke-width="1.3" ${lens}><rect x="71" y="100" width="24" height="15" rx="5"/><rect x="105" y="100" width="24" height="15" rx="5"/><path d="M95,105 C98,103 102,103 105,105" fill="none"/><path d="M71,104 L59,102M129,104 L141,102" fill="none"/></g>`;
  if (kind === "dikdortgen") return `<g stroke="#17161a" stroke-width="3" ${lens}><rect x="70" y="99" width="26" height="16" rx="2.5"/><rect x="104" y="99" width="26" height="16" rx="2.5"/><path d="M96,104 L104,104" fill="none"/><path d="M70,103 L59,101M130,103 L141,101" fill="none"/></g>`;
  if (kind === "yuvarlak") return `<g stroke="#5a4632" stroke-width="1.9" ${lens}><circle cx="83" cy="108" r="10.5"/><circle cx="117" cy="108" r="10.5"/><path d="M93.5,106 C97,103.5 103,103.5 106.5,106" fill="none"/><path d="M72.5,106 L59,103M127.5,106 L141,103" fill="none"/></g>`;
  if (kind === "yarim") return `<g ${lens}><path d="M71,101 L95,101 L94,110 C92,115 74,115 72,110 Z M105,101 L129,101 L128,110 C126,115 108,115 106,110 Z" stroke="#7b8088" stroke-width=".9"/><path d="M71,101 L95,101 M105,101 L129,101" stroke="#1d1d22" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M95,103 L105,103M71,102 L59,101M129,102 L141,101" stroke="#1d1d22" stroke-width="1.6" fill="none"/></g>`;
  return "";
}

/* Rastgele görünüm (rakip ve yeni oyun için) */
function randomLook(gender, rand = Math.random) {
  const r = (n) => Math.floor(rand() * n);
  const L = defaultLook(gender);
  L.skin = r(5);
  L.face = FACE_SHAPES[r(FACE_SHAPES.length)][0];
  const mHair = ["kisa", "yan", "geri", "dalgali", "kivircik", "kelyan", "kel"];
  const fHair = ["bob", "uzun", "topuz", "pixie", "dalgali", "basortusu"];
  L.hair = (gender === "k" ? fHair : mHair)[r(gender === "k" ? fHair.length : mHair.length)];
  L.hairC = r(8);
  L.brow = r(3);
  L.eyes = EYE_SHAPES[r(3)][0];
  L.eyeC = r(5);
  L.nose = r(3);
  L.mouth = MOUTHS[r(4)][0];
  L.fhair = gender === "k" ? "yok" : FACIAL_HAIR[r(FACIAL_HAIR.length)][0];
  L.glasses = rand() < 0.35 ? GLASSES[1 + r(4)][0] : "yok";
  L.outfit = gender === "k" ? (rand() < 0.7 ? "blazer" : "balikci") : ["takim", "takim", "acikyaka", "balikci"][r(4)];
  L.suit = r(6);
  L.shirt = r(3);
  L.age = 38 + r(28);
  return L;
}

/* liderin o anki görünüşü: yaş ilerledikçe saçlar ağarır; cumhurbaşkanıyken koyu resmî takım ve
   ay yıldızlı rozet; oyuncunun lideri kriz aylarında (anket düşüşü, borç, parti içi huzursuzluk) yorgun görünür */
function leaderLook(P) {
  const L = P && P.leader, base = (L && L.look) || {};
  if (!L || typeof S === "undefined" || !S || !S.parties) return base;
  const age = L.age || base.age || 45, out = { ...base, age };
  if ((base.hairC ?? 1) < 6 && age > 52) out.gray = Math.round(clamp((age - 52) / 24, 0, 0.9) * 20) / 20;
  if (S.president === P.id) { out.badge = "cb"; if (out.outfit !== "gomlek") { out.suit = 1; out.shirt = 0; } }
  if (P.id === "p") { const t = leaderStrain(); if (t) out.tired = t; }
  return out;
}
function leaderStrain() {
  const ps = S.polls || [], n = ps.length;
  const dp = n > 1 ? (ps[n - 1].s.p - ps[n - 2].s.p) * 100 : 0;
  let t = 0;
  if (dp <= -0.4) t += Math.min(0.6, -dp * 0.4);
  if (S.money < 0) t += 0.4;
  if ((S.dissent || 0) > 55) t += (S.dissent - 55) / 60;
  return t >= 0.3 ? Math.round(Math.min(1, t) * 10) / 10 : 0;
}

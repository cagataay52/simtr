/* Ülkelerin birinci düzey idari bölgeleri (eyalet, il, oblast, bölge…).
   Veri tools/build_regions.js ile Natural Earth'ten üretilir: js/bolge-index.js oyunla birlikte gelir
   (bölge sayısı, ana tür, kutu), her ülkenin sınırları js/bolge/<ID>.js dosyasındadır ve harita o ülkeye
   yaklaşınca yüklenir. Bölge kaydı: [ad, tür sırası, etiket x, etiket y, yol, alan km², kod]. */
const BOLGE = {};
const bolgeWait = {}, bolgeFail = {};
const bolgeIdx = (cid) => (typeof BOLGE_INDEX !== "undefined" && BOLGE_INDEX[cid]) || null;

/* yükleme dosyası bu işlevi çağırır */
function BOLGE_YUKLE(cid, d) {
  d.bb = d.r.map((r) => pathBox(r[4]));
  d.p2 = [];
  BOLGE[cid] = d;
  const w = bolgeWait[cid] || []; delete bolgeWait[cid];
  w.forEach((f) => f(cid));
}
const BOLGE_V = ((document.currentScript && document.currentScript.src.match(/\?v=\d+/)) || [""])[0]; // sayfanın sürüm numarası
/* script etiketiyle yükler (file:// üzerinde de çalışır); başarısız olursa bir dakika denemez */
function bolgeLoad(cid, cb) {
  if (BOLGE[cid]) { if (cb) cb(cid); return true; }
  if (!bolgeIdx(cid) || (bolgeFail[cid] && Date.now() - bolgeFail[cid] < 60000)) return false;
  if (bolgeWait[cid]) { if (cb) bolgeWait[cid].push(cb); return false; }
  bolgeWait[cid] = cb ? [cb] : [];
  const s = document.createElement("script");
  s.src = `js/bolge/${cid}.js${BOLGE_V}`; s.async = true;
  s.onload = () => s.remove();
  s.onerror = () => { delete bolgeWait[cid]; bolgeFail[cid] = Date.now(); s.remove(); };
  document.head.append(s);
  return false;
}
/* göreli SVG yolunun (M x y l dx dy … z) kutusu */
function pathBox(d) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, x = 0, y = 0, abs = true, i = 0;
  const re = /([MlLz])|(-?\d*\.?\d+(?:e-?\d+)?)/g;
  let m, want = 0, nx = 0;
  while ((m = re.exec(d))) {
    if (m[1]) { abs = m[1] === "M" || m[1] === "L"; want = m[1] === "z" ? -1 : 0; continue; }
    const v = +m[2];
    if (want === 0) { nx = v; want = 1; continue; }
    if (abs) { x = nx; y = v; abs = false; } else { x += nx; y += v; }
    want = 0; i++;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return i ? [x0, y0, x1, y1] : [0, 0, 0, 0];
}
/* nokta hangi bölgede (harita biriminde); bulunamazsa en yakın etiket */
let bolgeCtx = null;
function bolgeAt(cid, x, y) {
  const d = BOLGE[cid]; if (!d) return -1;
  if (!bolgeCtx && typeof Path2D !== "undefined") bolgeCtx = document.createElement("canvas").getContext("2d");
  let best = -1, bd = Infinity;
  for (let i = 0; i < d.r.length; i++) {
    const b = d.bb[i];
    if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
    if (bolgeCtx) {
      const p = d.p2[i] || (d.p2[i] = new Path2D(d.r[i][4]));
      if (bolgeCtx.isPointInPath(p, x, y, "evenodd")) return i;
    }
    const dd = Math.hypot(d.r[i][2] - x, d.r[i][3] - y);
    if (dd < bd) { bd = dd; best = i; }
  }
  return best;
}
const bolgeOf = (cid, i) => (BOLGE[cid] && BOLGE[cid].r[i]) || null;
const bolgeType = (cid, i) => { const d = BOLGE[cid]; return d ? d.t[d.r[i][1]] : ""; };
const bolgeFind = (cid, code) => { const d = BOLGE[cid]; return d ? d.r.findIndex((r) => r[6] === code || r[0] === code) : -1; };
/* "50 eyalet", "83 federal özne" gibi kısa yazım (sayıdan sonra Türkçede çoğul eki gelmez) */
function bolgeSummary(cid) {
  const b = bolgeIdx(cid); if (!b) return "";
  const t = cid === "RUS" ? "federal özne" : b[1].toLocaleLowerCase("tr");
  return `${b[0]} ${t}`;
}

#!/usr/bin/env python3
"""Builds js/dunya-geo.js: projected SVG paths for the world's countries
(Natural Earth I projection, centred near Turkey, Antarctica left out).

Input (downloaded once, not committed):
  ne110.geojson   Natural Earth 1:110m admin-0 countries
                  (github.com/nvkelso/natural-earth-vector, geojson/ne_110m_admin_0_countries.geojson)

usage: python3 tools/build_world.py ne110.geojson js/dunya-geo.js
"""
import json, math, sys
from shapely.geometry import shape, box, Polygon, MultiPolygon, Point
import warnings
from shapely.ops import transform
warnings.filterwarnings("ignore", category=DeprecationWarning)
from shapely.validation import make_valid

W = 1000.0
LON0 = 12.0          # haritanın orta boylamı: Türkiye ortaya yakın, Amerika ile Asya ikisi de görünsün
LAT_MIN, LAT_MAX = -56.0, 83.7
SKIP = {"ATA", "ATF"}  # Antarktika ve güney adaları
# kısa ve oyunda alışılmış adlar (Natural Earth'ün NAME_TR'si uzun ya da resmî kaldığında)
SHORT = {
    "USA": "ABD", "GBR": "Birleşik Krallık", "CHN": "Çin", "TWN": "Tayvan", "CZE": "Çekya", "ZAF": "Güney Afrika",
    "COD": "Kongo DC", "COG": "Kongo", "CAF": "Orta Afrika C.", "ARE": "BAE", "DOM": "Dominik C.", "CYN": "KKTC",
    "CYP": "Güney Kıbrıs", "PNG": "Papua Yeni Gine", "BIH": "Bosna-Hersek", "SAH": "Batı Sahra", "FLK": "Falkland Adaları",
    "SDS": "Güney Sudan", "GNQ": "Ekvator Ginesi", "TTO": "Trinidad ve Tobago", "SLB": "Solomon Adaları", "BLR": "Belarus",
    "PSX": "Filistin", "KOS": "Kosova", "SOL": "Somaliland", "MKD": "Kuzey Makedonya",
}


def ne1(lon, lat):
    """Natural Earth I izdüşümü (radyan girdi)."""
    p2 = lat * lat
    p4 = p2 * p2
    x = lon * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)))
    y = lat * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)))
    return x, y


def wrap(lon):
    l = lon - LON0
    while l < -180: l += 360
    while l > 180: l -= 360
    return l


def main(src, out_path):
    d = json.load(open(src, encoding="utf-8"))
    xmin, xmax = ne1(-math.pi, 0)[0], ne1(math.pi, 0)[0]
    ytop, ybot = ne1(0, math.radians(LAT_MAX))[1], ne1(0, math.radians(LAT_MIN))[1]
    k = W / (xmax - xmin)
    H = (ytop - ybot) * k

    def proj(lon, lat):
        x, y = ne1(math.radians(lon), math.radians(max(LAT_MIN, min(LAT_MAX, lat))))
        return (x - xmin) * k, (ytop - y) * k

    seam = LON0 - 180  # kesilecek boylam (orijinal koordinatta; LON0 >= 0 varsayılır)

    def split_seam(g):
        """dikişi (LON0-180) geçen parçaları iki yana ayırır: dikişin batısındakiler haritanın doğu kenarına taşınır."""
        parts = []
        for bx, add in ((box(-180, -90, seam, 90), 360 - LON0), (box(seam, -90, 180, 90), -LON0)):
            part = g.intersection(bx)
            if part.is_empty: continue
            def f(xs, ys, zs=None, add=add):
                return tuple(zip(*[proj(min(179.999, max(-179.999, x + add)), y) for x, y in zip(xs, ys)]))
            parts.append(transform(f, part))
        return parts

    def ring_d(coords):
        pts = list(coords)
        if len(pts) > 1 and pts[0] == pts[-1]: pts = pts[:-1]
        out, last = [], None
        for x, y in pts:
            p = (round(x, 1), round(y, 1))
            if p != last: out.append(p); last = p
        if len(out) < 3: return ""
        return "M" + "L".join(f"{x:g} {y:g}" for x, y in out) + "Z"

    def polys_of(g):
        if isinstance(g, Polygon): return [g]
        return [q for x in getattr(g, "geoms", []) for q in polys_of(x)]

    def geom_d(gs):
        polys = [q for g in gs for q in polys_of(g)]
        s = []
        for p in polys:
            if p.is_empty or p.area < 0.15: continue
            s.append(ring_d(p.exterior.coords))
            for r in p.interiors: s.append(ring_d(r.coords))
        return "".join(s)

    out = {"w": round(W), "h": round(H, 1), "lon0": LON0, "countries": []}
    for f in d["features"]:
        pr = f["properties"]
        a3 = pr["ADM0_A3"]
        if a3 in SKIP: continue
        g = make_valid(shape(f["geometry"]))
        g = g.intersection(box(-180, LAT_MIN, 180, LAT_MAX))
        if g.is_empty: continue
        pg = split_seam(g)
        if not pg: continue
        dd = geom_d(pg)
        if not dd: continue
        lx, ly = pr.get("LABEL_X"), pr.get("LABEL_Y")
        if lx is None:
            c = g.representative_point(); lx, ly = c.x, c.y
        px, py = proj(wrap(lx), ly)
        name = SHORT.get(a3) or pr.get("NAME_TR") or pr["NAME"]
        out["countries"].append({
            "id": a3, "n": name, "d": dd, "x": round(px, 1), "y": round(py, 1),
            "c": pr.get("CONTINENT", ""), "pop": int(pr.get("POP_EST") or 0), "r": int(pr.get("LABELRANK") or 9),
        })
    out["countries"].sort(key=lambda c: c["id"])
    # enlem-boylam ağı (her 30°)
    grat = []
    for lon in range(-180, 181, 30):
        pts = [proj(min(179.999, max(-179.999, lon)), lat) for lat in range(int(LAT_MIN), int(LAT_MAX) + 1, 4)]
        grat.append("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts))
    for lat in range(-30, 81, 30):
        pts = [proj(lon, lat) for lon in range(-180, 181, 6)]
        grat.append("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts))
    edge = [proj(-179.999, lat) for lat in range(int(LAT_MIN), int(LAT_MAX) + 1, 2)] + [proj(179.999, lat) for lat in range(int(LAT_MAX), int(LAT_MIN) - 1, -2)]
    out["grat"] = "".join(grat)
    out["edge"] = "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in edge) + "Z"
    js = "/* generated by tools/build_world.py — do not edit by hand */\nwindow.WORLD_GEO=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
    open(out_path, "w", encoding="utf-8").write(js)
    print("wrote", out_path, len(js), "bytes; H=", round(H, 1), "countries", len(out["countries"]))


if __name__ == "__main__":
    main(*sys.argv[1:3])

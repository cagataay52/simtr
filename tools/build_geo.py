#!/usr/bin/env python3
"""Builds js/geo.js: projected SVG paths for Turkey's 81 provinces,
neighbouring countries and major lakes.

Inputs (downloaded once, not committed):
  tr-cities.json       github.com/cihadturhan/tr-geojson  (geo/tr-cities-utf8.json)
  countries.geojson    Natural Earth 1:50m admin-0 countries
  lakes.geojson        Natural Earth 1:10m lakes

usage: python3 tools/build_geo.py tr-cities.json countries.geojson lakes.geojson js/geo.js
"""
import json, math, sys
from shapely.geometry import shape, box, mapping, Polygon, MultiPolygon
from shapely.ops import unary_union, transform
from shapely.validation import make_valid

PLATES = ["Adana","Adıyaman","Afyonkarahisar","Ağrı","Amasya","Ankara","Antalya","Artvin","Aydın","Balıkesir",
"Bilecik","Bingöl","Bitlis","Bolu","Burdur","Bursa","Çanakkale","Çankırı","Çorum","Denizli","Diyarbakır","Edirne",
"Elazığ","Erzincan","Erzurum","Eskişehir","Gaziantep","Giresun","Gümüşhane","Hakkari","Hatay","Isparta","Mersin",
"İstanbul","İzmir","Kars","Kastamonu","Kayseri","Kırklareli","Kırşehir","Kocaeli","Konya","Kütahya","Malatya",
"Manisa","Kahramanmaraş","Mardin","Muğla","Muş","Nevşehir","Niğde","Ordu","Rize","Sakarya","Samsun","Siirt","Sinop",
"Sivas","Tekirdağ","Tokat","Trabzon","Tunceli","Şanlıurfa","Uşak","Van","Yozgat","Zonguldak","Aksaray","Bayburt",
"Karaman","Kırıkkale","Batman","Şırnak","Bartın","Ardahan","Iğdır","Yalova","Karabük","Kilis","Osmaniye","Düzce"]
ALIAS = {"Afyon": "Afyonkarahisar"}

W = 1000.0
PAD = 0.06  # fraction of width added around Turkey


def merc_y(lat):
    return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))


# tools/build_world.js izdüşümü: d3 geoWinkel3().rotate([-10, 0]).fitWidth(1000, küre), dikeyde kara payına göre kaydırılmış
WK_LON0, WK_S, WK_TX, WK_TY = 10.0, 194.49226482417137, 500.0, 305.50773517582866 - 10.877


def winkel(lon, lat):
    lam, phi = math.radians(lon - WK_LON0), math.radians(lat)
    al = math.acos(math.cos(phi) * math.cos(lam / 2))
    si = al / math.sin(al) if al else 1.0
    x = (2 * math.cos(phi) * math.sin(lam / 2) * si + lam / (math.pi / 2)) / 2
    y = (math.sin(phi) * si + phi) / 2
    return WK_S * x + WK_TX, -WK_S * y + WK_TY


def main(tr_path, ne_path, lakes_path, out_path):
    tr = json.load(open(tr_path, encoding="utf-8"))
    provs = []
    for f in tr["features"]:
        name = ALIAS.get(f["properties"]["name"], f["properties"]["name"])
        plate = PLATES.index(name) + 1
        g = make_valid(shape(f["geometry"]))
        provs.append((plate, name, g))
    provs.sort()
    assert len(provs) == 81

    allg = unary_union([g for _, _, g in provs])
    minx, miny, maxx, maxy = allg.bounds
    # Dünya haritasıyla aynı izdüşüm (Winkel tripel, tools/build_world.js): iller dünya haritasının içine
    # tam oturur. Yerel çerçeve dünya biriminin yalnız ölçeklenip kaydırılmış hâlidir (dönme, eğme yok).
    wb = transform(lambda xs, ys, zs=None: tuple(zip(*[winkel(x, y) for x, y in zip(xs, ys)])), allg).bounds
    ox = W * PAD
    oy = W * PAD * 0.55
    k = (W - 2 * ox) / (wb[2] - wb[0])
    H = (wb[3] - wb[1]) * k + 2 * oy

    def proj(lon, lat, z=None):
        wx, wy = winkel(lon, lat)
        return ((wx - wb[0]) * k + ox, (wy - wb[1]) * k + oy)

    def proj_geom(g):
        return transform(lambda xs, ys, zs=None: tuple(zip(*[proj(x, y) for x, y in zip(xs, ys)])), g)

    def ring_d(coords):
        pts = list(coords)
        if len(pts) > 1 and pts[0] == pts[-1]:
            pts = pts[:-1]
        out, last = [], None
        for x, y in pts:
            p = (round(x, 1), round(y, 1))
            if p != last:
                out.append(p)
                last = p
        if len(out) < 3:
            return ""
        s = "M" + "L".join(f"{x:g} {y:g}" for x, y in out) + "Z"
        return s

    def geom_d(g):
        polys = [g] if isinstance(g, Polygon) else list(getattr(g, "geoms", []))
        parts = []
        for p in polys:
            if not isinstance(p, Polygon) or p.is_empty:
                continue
            parts.append(ring_d(p.exterior.coords))
            for r in p.interiors:
                parts.append(ring_d(r.coords))
        return "".join(x for x in parts if x)

    def label_point(g):
        polys = [g] if isinstance(g, Polygon) else [p for p in g.geoms if isinstance(p, Polygon)]
        big = max(polys, key=lambda p: p.area)
        c = big.centroid
        # pick point of inaccessibility on a grid for odd shapes
        best, bd = c, big.exterior.distance(c) if big.contains(c) else -1
        bx0, by0, bx1, by1 = big.bounds
        n = 24
        for i in range(n + 1):
            for j in range(n + 1):
                from shapely.geometry import Point
                pt = Point(bx0 + (bx1 - bx0) * i / n, by0 + (by1 - by0) * j / n)
                if big.contains(pt):
                    d = big.exterior.distance(pt)
                    # prefer close to centroid
                    score = d - 0.15 * pt.distance(c)
                    if score > bd:
                        best, bd = pt, score
        return best

    # wm: yerel birimden dünya haritası birimine: dünya = yerel * wm[0] + (wm[1], wm[2])
    out = {"w": round(W), "h": round(H, 1), "wm": [round(1 / k, 8), round(wb[0] - ox / k, 5), round(wb[1] - oy / k, 5)],
           "provinces": [], "neighbors": [], "lakes": [], "outline": ""}
    projected = {}
    for plate, name, g in provs:
        pg = proj_geom(g)
        projected[plate] = pg
        lp = label_point(pg)
        out["provinces"].append({
            "id": plate, "name": name, "d": geom_d(pg),
            "x": round(lp.x, 1), "y": round(lp.y, 1),
            "a": round(pg.area, 1),
        })

    # adjacency
    buf = {p: g.buffer(0.8) for p, g in projected.items()}
    adj = {p: [] for p in projected}
    keys = sorted(projected)
    for i, a in enumerate(keys):
        for b in keys[i + 1:]:
            if buf[a].intersects(projected[b]):
                adj[a].append(b)
                adj[b].append(a)
    for pr in out["provinces"]:
        pr["n"] = sorted(adj[pr["id"]])

    land = proj_geom(allg).buffer(0)
    out["outline"] = geom_d(land.simplify(0.15))

    # view box in lon/lat for clipping context
    lon_min = minx - (maxx - minx) * 0.25
    lon_max = maxx + (maxx - minx) * 0.25
    lat_min = miny - 3.5
    lat_max = maxy + 3.5
    clip = box(lon_min, lat_min, lon_max, lat_max)

    ne = json.load(open(ne_path, encoding="utf-8"))
    for f in ne["features"]:
        iso = f["properties"].get("ADM0_A3") or f["properties"].get("ISO_A3")
        if iso == "TUR":
            continue
        g = make_valid(shape(f["geometry"]))
        if not g.intersects(clip):
            continue
        g = g.intersection(clip)
        pg = proj_geom(g).difference(land.buffer(0.6))
        pg = pg.simplify(0.25)
        d = geom_d(pg)
        if d:
            nm = f["properties"].get("NAME_TR") or f["properties"].get("NAME")
            c = proj_geom(g.intersection(clip)).representative_point()
            out["neighbors"].append({"name": nm, "d": d, "x": round(c.x, 1), "y": round(c.y, 1)})

    lakes = json.load(open(lakes_path, encoding="utf-8"))
    tclip = box(minx, miny, maxx, maxy)
    for f in lakes["features"]:
        g = make_valid(shape(f["geometry"]))
        if not g.intersects(tclip):
            continue
        g = g.intersection(allg)
        if g.is_empty:
            continue
        pg = proj_geom(g)
        if pg.area < 6:
            continue
        out["lakes"].append({"name": f["properties"].get("name"), "d": geom_d(pg.simplify(0.2))})

    js = "/* generated by tools/build_geo.py — do not edit by hand */\nwindow.TR_GEO=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
    open(out_path, "w", encoding="utf-8").write(js)
    print("wrote", out_path, len(js), "bytes; H=", H, "neighbors", len(out["neighbors"]), "lakes", len(out["lakes"]))


if __name__ == "__main__":
    main(*sys.argv[1:5])

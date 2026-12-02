#!/usr/bin/env python3
"""Vectorise assets/blackswan-logo.jpg into a 10x10 mm, DFM-thickened polygon set.

usage: python3 scripts/logo/make_logo.py [in.jpg] [out.json] [out.svg]
deps : opencv-python-headless numpy shapely   (venv, see scripts/logo/README.md)

The image is treated as data only. Pipeline (raster level, 100 px/mm):
  1. grayscale -> crop to the ink bounding box -> scale so the longest side is 10 mm (INTER_AREA)
  2. threshold (ink = dark), drop specks < 0.02 mm2 (ink and holes)
  3. iterate: close gaps narrower than MIN mm (fill), thicken ink features narrower than MIN mm
     (opening residue is dilated 1 px at a time) until none are left
  4. cv2.findContours (RETR_CCOMP, outer + holes) -> shapely polygons (simplified 0.004 mm)
Output: polygons in mm, centred on (0,0), y UP, as seen when looking at the artwork (not mirrored).
MIN = 0.15 mm = JLCPCB minimum silkscreen line/gap width (also >= copper/mask minimum 0.12 mm).
"""
import sys, json
import cv2, numpy as np
from shapely.geometry import Polygon
from shapely.ops import unary_union

SRC = sys.argv[1] if len(sys.argv) > 1 else "assets/blackswan-logo.jpg"
OUT = sys.argv[2] if len(sys.argv) > 2 else "assets/logo-silk.json"
SVG = sys.argv[3] if len(sys.argv) > 3 else "assets/logo.svg"
SIZE = 10.0   # mm, longest side
PPM = 100     # px per mm
MIN = 0.15    # mm, minimum line width AND gap
KD = int(round(MIN * PPM)) | 1          # odd kernel diameter in px (15)
disk = lambda d: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (d, d))

g = cv2.imread(SRC, cv2.IMREAD_GRAYSCALE)
g[:5, :] = g[-5:, :] = 255; g[:, :5] = g[:, -5:] = 255   # JPEG has a 1 px dark edge row
ys, xs = np.where(g < 128)
g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
h, w = g.shape
s = SIZE * PPM / max(h, w)
g = cv2.resize(g, (round(w * s), round(h * s)), interpolation=cv2.INTER_AREA)
ink = (g < 128).astype(np.uint8)
H, W = ink.shape
print(f"logo {W / PPM:.2f} x {H / PPM:.2f} mm")

def despeckle(m, min_area_mm2=0.02):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    out = m.copy()
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] / PPM**2 < min_area_mm2: out[lab == i] = 0
    return out
ink = despeckle(ink); ink = 1 - despeckle(1 - ink)

for it in range(6):
    ink = cv2.morphologyEx(ink, cv2.MORPH_CLOSE, disk(KD))          # fill gaps < MIN
    for _ in range(40):                                              # thicken lines < MIN
        thin = ink & (1 - cv2.morphologyEx(ink, cv2.MORPH_OPEN, disk(KD)))
        thin = despeckle(thin, 0.004)
        if not thin.any(): break
        ink = ink | cv2.dilate(thin, disk(3))
    ink = despeckle(ink); ink = 1 - despeckle(1 - ink)
    print(f"iter {it}: ink area {ink.sum() / PPM**2:.2f} mm2")

cs, hier = cv2.findContours(ink, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
def pts(c):  # px -> mm, centred, y up
    return [((x + .5) / PPM - W / PPM / 2, -((y + .5) / PPM - H / PPM / 2)) for x, y in c[:, 0, :]]
polys = []
for i, c in enumerate(cs):
    if hier[0][i][3] != -1 or len(c) < 4: continue
    holes = []
    j = hier[0][i][2]
    while j != -1:
        if len(cs[j]) >= 4: holes.append(pts(cs[j]))
        j = hier[0][j][0]
    p = Polygon(pts(c), holes).buffer(0)
    if not p.is_empty: polys.append(p)
logo = unary_union(polys).simplify(0.004)
geoms = list(getattr(logo, "geoms", [logo]))
res = [{"outer": [[round(x, 4), round(y, 4)] for x, y in p.exterior.coords[:-1]],
        "holes": [[[round(x, 4), round(y, 4)] for x, y in r.coords[:-1]] for r in p.interiors]} for p in geoms]
minx, miny, maxx, maxy = logo.bounds
json.dump({"unit": "mm", "yUp": True, "bounds": [minx, miny, maxx, maxy], "minFeature": MIN, "polygons": res}, open(OUT, "w"))
d = ""
for p in res:
    for r in [p["outer"]] + p["holes"]:
        d += "M" + " L".join(f"{x:.4f},{-y:.4f}" for x, y in r) + "Z "
open(SVG, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{minx:.3f} {-maxy:.3f} {maxx-minx:.3f} {maxy-miny:.3f}"><rect x="{minx}" y="{-maxy}" width="{maxx-minx}" height="{maxy-miny}" fill="#fff"/><path d="{d}" fill="#000" fill-rule="evenodd"/></svg>')
# verification at vector level
r = MIN / 2 - 0.002
thin = logo.difference(logo.buffer(-r).buffer(r))
gap = logo.buffer(r).buffer(-r).difference(logo)
print(f"polygons {len(geoms)}, bounds {minx:.2f}..{maxx:.2f} x {miny:.2f}..{maxy:.2f}")
print(f"residual features <{MIN} mm: ink {thin.area:.4f} mm2, gaps {gap.area:.4f} mm2 (corner roundings)")

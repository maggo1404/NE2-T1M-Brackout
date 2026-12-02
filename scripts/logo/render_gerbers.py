#!/usr/bin/env python3
"""Render the final gerbers (fab/*.zip) to PNGs for visual verification (not part of `npm run fab`).
deps: gerbonara shapely matplotlib.  usage: python3 scripts/logo/render_gerbers.py [fab/NE2-T1M-Breakout-gerbers.zip] [docs/img]
writes logo-top-silk.png, logo-bottom.png (viewed from below, i.e. mirrored), gerber-top.png, gerber-bottom.png, gerber-j2.png, gerber-jumpers.png
"""
import sys, zipfile, tempfile, os
import json, math, itertools
from gerbonara import GerberFile, ExcellonFile
import gerbonara.graphic_primitives as gp
from shapely.geometry import Point, LineString, Polygon, box, MultiPolygon
from shapely import affinity
from shapely.ops import unary_union
from shapely.strtree import STRtree
def arcpts(p0,p1,c,cw,n=24):
    a0=math.atan2(p0[1]-c[1],p0[0]-c[0]); a1=math.atan2(p1[1]-c[1],p1[0]-c[0]); r=math.hypot(p0[0]-c[0],p0[1]-c[1])
    if cw:
        while a1>=a0: a1-=2*math.pi
    else:
        while a1<=a0: a1+=2*math.pi
    if abs(a1-a0)<1e-9: a1 = a0 + (-2*math.pi if cw else 2*math.pi)
    return [(c[0]+r*math.cos(a0+(a1-a0)*i/n), c[1]+r*math.sin(a0+(a1-a0)*i/n)) for i in range(1,n+1)]
def prim2geom(p):
    if isinstance(p,gp.Circle): return Point(p.x,p.y).buffer(p.r,32)
    if isinstance(p,gp.Line): return LineString([(p.x1,p.y1),(p.x2,p.y2)]).buffer(p.width/2,16) if (p.x1,p.y1)!=(p.x2,p.y2) else Point(p.x1,p.y1).buffer(p.width/2,16)
    if isinstance(p,gp.Rectangle):
        b=box(p.x-p.w/2,p.y-p.h/2,p.x+p.w/2,p.y+p.h/2); return affinity.rotate(b,p.rotation,origin=(p.x,p.y),use_radians=True) if p.rotation else b
    if isinstance(p,gp.Arc):
        pts=[(p.x1,p.y1)]+arcpts((p.x1,p.y1),(p.x2,p.y2),(p.cx,p.cy),p.clockwise); return LineString(pts).buffer(p.width/2,16)
    if isinstance(p,gp.ArcPoly):
        out=list(p.outline); pts=[]
        ac=p.arc_centers or [None]*len(out)
        for i in range(len(out)):
            a=out[i]; b=out[(i+1)%len(out)]
            pts.append(a)
            c = ac[i] if i < len(ac) else None
            if c is not None:
                cw,cen=c; pts+=arcpts(a,b,cen,cw)[:-1]
        poly=Polygon(pts)
        return poly if poly.is_valid else poly.buffer(0)
    raise Exception(type(p))
def layer(fn,G):
    g=GerberFile.open(f"{G}/{fn}")
    geom=Polygon(); dark=[]
    for obj in g.objects:
        for p in obj.to_primitives(unit=g.unit if False else None) if False else obj.to_primitives():
            s=prim2geom(p)
            if p.polarity_dark: dark.append(s)
            else:
                if dark: geom=unary_union([geom]+dark); dark=[]
                geom=geom.difference(s)
    if dark: geom=unary_union([geom]+dark)
    return geom

import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from shapely.plotting import plot_polygon
ZIP = sys.argv[1] if len(sys.argv) > 1 else "fab/NE2-T1M-Breakout-gerbers.zip"
OUT = sys.argv[2] if len(sys.argv) > 2 else "docs/img"
D = tempfile.mkdtemp(); zipfile.ZipFile(ZIP).extractall(D)
L = {n: layer(f"{n}.gbr", D) for n in ["F_Cu", "B_Cu", "F_Mask", "B_Mask", "F_SilkScreen", "B_SilkScreen", "Edge_Cuts"]}
def draw(ax, g, color, alpha=1):
    for p in getattr(g, "geoms", [g]):
        if p.geom_type == "Polygon" and not p.is_empty: plot_polygon(p, ax=ax, add_points=False, facecolor=color, edgecolor="none", alpha=alpha)
def fig(name, win, size, bottom=False):
    f, ax = plt.subplots(figsize=size); ax.set_facecolor("#0b2a14")
    if bottom:   # bright = exposed copper (mask opening), green = mask-covered copper
        draw(ax, L["B_Cu"], "#2f6b3a"); draw(ax, L["B_Cu"].intersection(L["B_Mask"]), "#d8d8d8"); draw(ax, L["B_SilkScreen"], "#ffffff")
    else:
        draw(ax, L["F_Cu"], "#c83"); draw(ax, L["F_Mask"], "#00cc66", 0.35); draw(ax, L["F_SilkScreen"], "#ffffff")
    draw(ax, L["Edge_Cuts"], "#888")
    ax.set_xlim(win[0], win[2]); ax.set_ylim(win[1], win[3]); ax.set_aspect("equal")
    if bottom: ax.invert_xaxis()
    f.savefig(os.path.join(OUT, name), dpi=200, bbox_inches="tight"); plt.close(f)
fig("logo-top-silk.png", (8.5, 3, 20.5, 17), (8, 8))
fig("logo-bottom.png", (8.5, 0, 20.5, 17), (8, 10), bottom=True)
fig("gerber-top.png", (-20.5, -28, 20.5, 28), (8, 11))
fig("gerber-bottom.png", (-20.5, -28, 20.5, 28), (8, 11), bottom=True)
fig("gerber-j2.png", (-17, -11, -8, 15.5), (5, 12))
fig("gerber-jumpers.png", (-15, -22, -8, -13), (7, 8))
print("render_gerbers: wrote PNGs to", OUT)

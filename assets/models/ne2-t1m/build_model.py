import cadquery as cq, numpy as np, trimesh, sys
OUT=sys.argv[1]
X0,X1,Y0,Y1,H=-8.3,8.3,-12.97,19.53,14.0
def box(x0,x1,y0,y1,z0,z1):
    return cq.Workplane("XY").box(x1-x0,y1-y0,z1-z0,centered=False).translate((x0,y0,z0))
parts={}  # name -> (solid, rgba)
# shield
shield=box(X0,X1,Y0,Y1,0.0,H)
CX0,CX1,CZ0,CZ1=-7.45,7.45,2.5,13.7   # front cavity in the shield
DEPTH=17.0
shield=shield.cut(box(CX0,CX1,Y1-DEPTH,Y1+1,CZ0,CZ1))
parts['shield']=(shield,(0.80,0.81,0.83,1))
# black plastic insert filling the cavity, with RJ45 pocket and latch notch
ins=box(CX0+0.05,CX1-0.05,Y1-DEPTH,Y1-0.3,CZ0+0.05,CZ1-0.05)
ins=ins.cut(box(-6.8,6.8,Y1-DEPTH+4,Y1+1,3.3,10.7))       # RJ45 pocket
ins=ins.cut(box(-2.6,2.6,Y1-DEPTH+4,Y1+1,10.6,12.8))      # latch notch
ins=ins.cut(box(-7.15,-5.25,Y1-DEPTH+4,Y1,11.2,12.9)).cut(box(5.25,7.15,Y1-DEPTH+4,Y1,11.2,12.9))
parts['plastic']=(ins,(0.13,0.13,0.15,1))
# contacts: 8 gold blades hanging from pocket ceiling
c=None
for i in range(8):
    x=-3.57+i*1.02
    b=box(x-0.16,x+0.16,Y1-DEPTH+5,Y1-1.5,9.5,10.65)
    c=b if c is None else c.union(b)
parts['contacts']=(c,(0.85,0.68,0.2,1))
# LED lenses, flush in front windows (yellow left, green right seen from the front => x-/x+)
yl=box(5.25,7.15,Y1-DEPTH+4,Y1-0.3,11.2,12.9)
gr=box(-7.15,-5.25,Y1-DEPTH+4,Y1-0.3,11.2,12.9)
parts['led_yellow']=(yl,(0.95,0.85,0.1,1))
parts['led_green']=(gr,(0.1,0.7,0.2,1))
# pins
sig=[(-5.025,-6.79),(-3.015,-6.79),(-1.005,-6.79),(1.005,-6.79),(3.015,-6.79),(5.025,-6.79),
     (-6.15,-9.33),(-4.14,-9.33),(-2.13,-9.33),(2.13,-9.33),(4.14,-9.33),(6.15,-9.33)]
led=[(-5.9,-11.79),(-3.2,-11.79),(3.2,-11.79),(5.9,-11.79)]
p=None
for x,y in sig:
    b=box(x-0.25,x+0.25,y-0.15,y+0.15,-3.5,0.5); p=b if p is None else p.union(b)
for x,y in led:
    b=cq.Workplane("XY").circle(0.25).extrude(4.0).translate((x,y,-3.5)); p=p.union(b)
parts['pins']=(p,(0.88,0.72,0.35,1))
# shield tabs
t=None
for sx in (-1,1):
    x=sx*8.15
    b=box(x-0.15,x+0.15,11.79-1.0,11.79+1.0,-3.5,0.5); t=b if t is None else t.union(b)
parts['tabs']=(t,(0.75,0.77,0.8,1))
# locating posts
po=None
for sx in (-1,1):
    b=cq.Workplane("XY").circle(1.7).extrude(2.0).translate((sx*6.3,9.0,-1.5)).union(cq.Workplane("XY").circle(1.7).extrude(0.5).translate((sx*6.3,9.0,0)))
    po=b if po is None else po.union(b)
parts['posts']=(po,(0.05,0.05,0.06,1))
# export STEP
asm=cq.Assembly(name="NE2-T1M")
for n,(s,col) in parts.items():
    asm.add(s,name=n,color=cq.Color(*col))
asm.save(OUT+"/NE2-T1M.step")
# meshes
scene=trimesh.Scene()
for n,(s,col) in parts.items():
    v,f=s.val().tessellate(0.02,0.2)
    m=trimesh.Trimesh(np.array([[a.x,a.y,a.z] for a in v]),np.array(f),process=True)
    # real PBR material (vertex colours alone are dropped by tscircuit's GLB export)
    metal=n in ('shield','contacts','pins','tabs')
    mat=trimesh.visual.material.PBRMaterial(name=n,baseColorFactor=[int(c*255) for c in col],metallicFactor=0.6 if metal else 0.0,roughnessFactor=0.4 if metal else 0.7)
    m.visual=trimesh.visual.TextureVisuals(material=mat)
    scene.add_geometry(m,node_name=n,geom_name=n)
scene.export(OUT+"/NE2-T1M.glb")
mesh=trimesh.util.concatenate([g for g in scene.geometry.values()])
print(mesh.bounds)

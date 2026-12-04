import trimesh, numpy as np
from PIL import Image
import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
sc=trimesh.load("/home/user/NE2-T1M-Brackout/assets/3d/NE2-T1M.glb")
T=[];C=[];N=[]
for g in sc.geometry.values():
    T.append(g.vertices[g.faces]);C.append(g.visual.face_colors[:,:3]/255);N.append(g.face_normals)
T=np.concatenate(T);C=np.concatenate(C);N=np.concatenate(N)
def raster(elev,azim,W=1000,Hh=800,s=None,center=(0,3,5),flip=False):
    az,el=np.radians(azim),np.radians(elev)
    fwd=-np.array([np.cos(el)*np.cos(az),np.cos(el)*np.sin(az),np.sin(el)])  # camera looks along fwd
    up0=np.array([0,0,1.]) if abs(elev)<89 else np.array([0,1.,0])
    right=np.cross(fwd,up0);right/=np.linalg.norm(right);up=np.cross(right,fwd)
    P=T-np.array(center)
    xs=P@right;ys=P@up;zs=P@(-fwd)   # zs bigger = nearer camera
    s=s or 14
    px=W/2+xs*s*W/ (24*s/ s) /1.0*0+ xs*s*1.0*(W/ (24*s)) *s if False else W/2+xs*s*1.8
    py=Hh/2-ys*s*1.8
    img=np.ones((Hh,W,3));zb=np.full((Hh,W),-1e9)
    light=(-fwd*0.7+np.array([0.3,-0.4,0.6]));light/=np.linalg.norm(light)
    for i in range(len(T)):
        a=np.stack([px[i],py[i]],1);z=zs[i]
        x0,x1=int(max(a[:,0].min(),0)),int(min(a[:,0].max()+1,W-1));y0,y1=int(max(a[:,1].min(),0)),int(min(a[:,1].max()+1,Hh-1))
        if x1<=x0 or y1<=y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5)
        d=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
        if abs(d)<1e-9:continue
        l1=((a[1,1]-a[2,1])*(X-a[2,0])+(a[2,0]-a[1,0])*(Y-a[2,1]))/d
        l2=((a[2,1]-a[0,1])*(X-a[2,0])+(a[0,0]-a[2,0])*(Y-a[2,1]))/d
        l3=1-l1-l2;m=(l1>=-1e-6)&(l2>=-1e-6)&(l3>=-1e-6)
        zz=l1*z[0]+l2*z[1]+l3*z[2]
        sub=zb[y0:y1+1,x0:x1+1];ok=m&(zz>sub)
        sh=0.4+0.6*abs(N[i]@light)
        sub[ok]=zz[ok];img[y0:y1+1,x0:x1+1][ok]=np.clip(C[i]*sh,0,1)
    return img,(px,py,right,up,center,s)
d="/home/user/NE2-T1M-Brackout/assets/3d/"
for name,el,az in [("preview_front",22,60),("preview_back",25,-125),("preview_front_face",5,90),("preview_bottom",-60,70)]:
    im,_=raster(el,az);Image.fromarray((im*255).astype(np.uint8)).save(d+name+".png")
# top with overlay
W,Hh=700,1100
import sys
EL=float(sys.argv[1]) if len(sys.argv)>1 else 90
im,(px,py,right,up,center,s)=raster(EL,-90,W,Hh,center=(0,3.3,5))
pads=[(-5.025,-6.79),(-3.015,-6.79),(-1.005,-6.79),(1.005,-6.79),(3.015,-6.79),(5.025,-6.79),(-6.15,-9.33),(-4.14,-9.33),(-2.13,-9.33),(2.13,-9.33),(4.14,-9.33),(6.15,-9.33),(-5.9,-11.79),(-3.2,-11.79),(3.2,-11.79),(5.9,-11.79),(-8.3,11.79),(8.3,11.79)]
fig=plt.figure(figsize=(W/100,Hh/100),dpi=100);ax=fig.add_axes([0,0,1,1]);ax.imshow(im);ax.axis('off')
def tp(x,y):
    p=np.array([x,y,0])-np.array(center);return W/2+p@right*s*1.8,Hh/2-p@up*s*1.8
print(right,up)
for x,y in pads:
    u,v=tp(x,y);ax.plot(u,v,'r+',ms=12,mew=2)
for x in(-6.3,6.3):
    u,v=tp(x,9.0);ax.add_patch(plt.Circle((u,v),1.7*s*1.8,fill=False,ec='cyan',lw=2))
fig.savefig(d+("preview_top_pads.png" if EL>0 else "preview_bottom_pads.png"));

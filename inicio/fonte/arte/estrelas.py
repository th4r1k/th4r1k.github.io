"""Estrelas (catálogo XHIP via d3-celestial) e Via Láctea (contornos da mesma biblioteca, com grão e faixas de poeira)"""
from onde import CASA, SITE
import json, numpy as np, cv2, struct
from PIL import Image
from papel import Ruido
D=CASA + 'web/node_modules/d3-celestial/data/'; O=CASA + 'web/pub/ceu/'
E=json.load(open(D+'stars.6.json'))['features']; r=[]
for f in E:
    ra,de=f['geometry']['coordinates']; m=f['properties']['mag']; bv=float(f['properties']['bv'] or .5); r.append((m,ra%360,de,bv))
r.sort(); b=b''.join(struct.pack('<HhbB',int(ra/360*65535),int(de/90*32767),int(np.clip(m*18,-127,127)),int(np.clip((bv+.4)*100,0,255))) for m,ra,de,bv in r)
open(O+'estrelas.bin','wb').write(b); print(len(r),'estrelas',len(b)//1024,'KB', r[:3])
W,H=2048,1024; M=json.load(open(D+'mw.json'))['features']; som=np.zeros((H,W),np.float32)
for k,f in enumerate(M):
    im=np.zeros((H,W*3),np.uint8); g=f['geometry']; polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    aneis=[a for p in polys for a in p]
    for a in aneis:
        a=np.array(a,float); x=np.unwrap(np.radians(a[:,0]))/(2*np.pi)*W; y=(.5-a[:,1]/180)*H
        if abs(x[-1]-x[0])>W*.5:   # anel que dá a volta no céu: fecha pelo polo
            s=-1 if a[:,1].mean()<0 else 1
            x=np.r_[x,x[-1],x[0]]; y=np.r_[y,H*1.0 if s<0 else 0,H*1.0 if s<0 else 0]
        t=np.zeros_like(im)
        for d in (-W,0,W,2*W): cv2.fillPoly(t,[np.c_[x+d,y].astype(np.int32)],1)
        im^=t
    m=im[:,W:2*W].astype(np.float32)
    if m.mean()>.6: m=1-m
    som+=cv2.GaussianBlur(np.hstack([m]*3),(0,0),16-2.2*k)[:,W:2*W]*[.16,.18,.2,.22,.24][k]; print(f['id'],round(float(m.mean()),3))
rd=Ruido(5); u=(np.arange(W)+.5)/W*2*np.pi; v=np.pi/2-(np.arange(H)+.5)/H*np.pi; U,Vv=np.meshgrid(u,v); X=np.cos(Vv)*np.cos(U); Y=np.cos(Vv)*np.sin(U); Z=np.sin(Vv)
def f3(k,o,s): return (rd.fbm(X*k+s,Y*k+Z*k*.7,o)+rd.fbm(Y*k-s,Z*k+X*k*.6,o)+rd.fbm(Z*k+s*2,X*k-Y*k*.5,o))/1.9
n=f3(6,6,3.1); fino=f3(19,5,7.7); po=f3(4.4,6,11.3)
# plano galáctico: latitude galáctica para a faixa de poeira
gp=np.radians([192.85948,27.12825]); ng=np.array([np.cos(gp[1])*np.cos(gp[0]),np.cos(gp[1])*np.sin(gp[0]),np.sin(gp[1])]); gc=np.radians([266.405,-28.936]); c=np.array([np.cos(gc[1])*np.cos(gc[0]),np.cos(gc[1])*np.sin(gc[0]),np.sin(gc[1])])
lat=np.arcsin(X*ng[0]+Y*ng[1]+Z*ng[2]); cc=X*c[0]+Y*c[1]+Z*c[2]
bojo=np.exp(-(lat/.16)**2)*np.exp(-((1-cc)/.16))
L=som*(.62+.55*n+.30*fino)+bojo*.55*(1+.4*fino); poeira=np.exp(-((lat+.035*np.sin(cc*5)+.05*po)/.055)**2)*np.clip(.55+1.5*po+.35*cc,0,1); L=np.clip(L,0,None)*(1-.78*poeira); L=np.clip(L/1.15,0,1)
q=np.clip(cc*.5+.5,0,1); cor=np.stack([.86+.22*q,.90+.04*q,1.06-.24*q],-1); im=np.clip(np.sqrt(L[...,None]*cor*.80),0,1); im=cv2.GaussianBlur(im.astype(np.float32),(0,0),.8)
Image.fromarray((np.roll(im,W//2,1)*255).astype(np.uint8)).resize((1536,768),Image.LANCZOS).save(O+'via.webp',quality=74,method=6)
import os; print('via',os.path.getsize(O+'via.webp')//1024,'KB'); Image.fromarray((np.roll(im,W//2,1)**1.0*255).astype(np.uint8)).resize((1200,600)).save(CASA + 'ref/via.png')

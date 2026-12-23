"""Céu do anoitecer: paradas de cor pintadas à mão sobre o que a física dá (faixa rosa do lado oposto ao Sol, sombra da Terra)."""
from onde import CASA, SITE
import numpy as np, json
def lin(h, k=1.):
    h=h.lstrip('#'); c=np.array([int(h[i:i+2],16)/255 for i in (0,2,4)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)*k
EL=[0,2,5,9,14,22,35,58,90]
# (lado do Sol, lado oposto) para cada momento
TEMPOS={
 'tarde':([('#ff8a45',1.30),('#ff9d5a',1.22),('#ffb27c',1.08),('#f9b79d',.95),('#dba6b6',.82),('#a294c8',.70),('#6877bd',.58),('#3d55a6',.46),('#2b4394',.40)],
          [('#5a74aa',.62),('#7180b4',.64),('#a98fbd',.70),('#d09cb9',.72),('#b494c2',.66),('#7f86c2',.58),('#5269b4',.50),('#3850a0',.44),('#2b4394',.40)]),
 'azul':([('#f2703a',1.02),('#f58a58',.92),('#e79a80',.78),('#bd8ea2',.62),('#8880b3',.50),('#5b6bb0',.40),('#3a519c',.31),('#223a82',.23),('#182c6c',.18)],
         [('#35508f',.42),('#3f5a9a',.42),('#5566a4',.42),('#6a6fae',.40),('#5f6cae',.37),('#475ea6',.33),('#334c96',.28),('#223a82',.22),('#182c6c',.18)]),
 'noite':([('#3f6d9c',.40),('#386396',.34),('#2f568c',.28),('#27497f',.23),('#1f3c70',.19),('#182f60',.15),('#122450',.12),('#0d1a40',.095),('#0a1434',.08)],
          [('#23436f',.24),('#213f6b',.22),('#1e3a66',.20),('#1b355f',.18),('#182f58',.16),('#14284f',.14),('#102146',.115),('#0c1a3e',.095),('#0a1434',.08)]),
 'aurora':([('#ffb07a',1.10),('#ffc090',1.06),('#ffcaa8',1.0),('#f4c3bb',.92),('#d3b3cc',.82),('#a3a4d2',.70),('#7690ca',.58),('#5577ba',.47),('#4668ae',.42)],
          [('#6d8bb8',.60),('#7d93bf',.62),('#a59cc4',.66),('#c0a4c4',.67),('#aca0c8',.63),('#8898ca',.57),('#6a86c4',.51),('#5275ba',.45),('#4668ae',.42)]),
}
ORDEM=['tarde','azul','noite','aurora']
def tabela(nome):
    a,b=TEMPOS[nome]; return np.array([lin(*x) for x in a]),np.array([lin(*x) for x in b])
def ceu(d,t,sol=(0,1)):
    """d (...,3) com z para cima; t em unidades de ORDEM (0 a 3, interpola)"""
    d=np.asarray(d,float); el=np.degrees(np.arcsin(np.clip(d[...,2],-1,1))); e=np.clip(el,0,90)
    h=np.hypot(d[...,0],d[...,1])+1e-9; ca=(d[...,0]*sol[0]+d[...,1]*sol[1])/h
    w=.5+.5*ca; w=w*w*(3-2*w); w=w**1.25
    i=min(int(t),len(ORDEM)-2) if t<len(ORDEM)-1 else len(ORDEM)-2; f=t-i
    r=0
    for n,p in ((ORDEM[i],1-f),(ORDEM[i+1],f)):
        A,B=tabela(n)
        # interpolação suave entre paradas
        k=np.clip(np.searchsorted(EL,e,side='right')-1,0,len(EL)-2); x0=np.array(EL)[k]; x1=np.array(EL)[k+1]; q=(e-x0)/(x1-x0)
        ca_=A[k]*(1-q)[...,None]+A[k+1]*q[...,None]; cb=B[k]*(1-q)[...,None]+B[k+1]*q[...,None]
        r=r+p*(cb*(1-w)[...,None]+ca_*w[...,None])
    return r
def equirect(t,W=512,H=256,sol=(0,1),chao=None):
    """imagem equiretangular na convenção do Blender (centro da imagem = -y? ver mapa em luz.py)"""
    u=(np.arange(W)+.5)/W; v=(np.arange(H)+.5)/H
    U,V=np.meshgrid(u,v); el=(0.5-V)*np.pi; az=(U-.5)*2*np.pi
    # Blender: u=0.5 aponta para +x... direção = (cos(el)cos(-az)...) conferido em luz.py por amostragem direta
    d=np.stack([np.cos(el)*np.cos(-az),np.cos(el)*np.sin(-az),np.sin(el)],-1)
    im=ceu(d,t,sol)
    if chao is not None:
        ab=d[...,2]<0; im[ab]=np.array(chao)
    return im
if __name__=='__main__':
    import cv2
    lin_=[]
    for t in (0,.5,1,1.5,2,2.5,3):
        im=equirect(t,768,384,(0,1))[:192]; im=np.roll(im,192,1)
        x=np.clip(im,0,None); x=np.where(x<.7,x,.7+.3*(1-np.exp(-(x-.7)/.3))); s=np.where(x<=.0031308,x*12.92,1.055*np.clip(x,1e-6,1)**(1/2.4)-.055)
        lin_.append((s[...,::-1]*255).astype(np.uint8))
    cv2.imwrite(CASA + 'ref/ceu.png',np.vstack(lin_)[::1,::1])

# Nuvem da capa do livro Nuvens (python3 com numpy e Pillow):
#   gcc -O3 -march=native -ffast-math nuvem.c -o nuvem -lm -lpthread; python3 forma.py forma.txt 8
#   ./nuvem 1900 1300 5 h.raw 0.1 1.9 9 forma.txt -1.25 0.62 && python3 cor.py
import numpy as np,os
from PIL import Image
W,H=1900,1300;n=np.fromfile('h.raw',np.float32).reshape(H,W,3);s,a,al=n[...,:1],n[...,1:2],n[...,2:];d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','nuvens');os.makedirs(d,exist_ok=True)
ys,xs=np.where(al[...,0]>.02);y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max();print(x0,x1,y0,y1)
for nome,S,A,e in(('nuvem',[1.12,1.04,.93],[.16,.215,.30],1.95),('nuvem-noite',[1.15,.62,.38],[.07,.085,.17],2.0)):
    c=s*np.array(S)+a*np.array(A);c=np.where(c<.7,c,.7+.3*(1-np.exp(-(c-.7)/.3)));c=np.clip(c,0,1)**(1/e)
    im=Image.fromarray((np.concatenate([c,al],-1)*255).astype(np.uint8),'RGBA').crop((x0,y0,x1+1,y1+1));im=im.resize((1400,round(im.height*1400/im.width)),3);im.save(f'{d}/{nome}.webp',quality=72,method=6,alpha_quality=70);print(im.size,os.path.getsize(f'{d}/{nome}.webp'))
    im.resize((760,round(im.height*760/1400)),3).save(f'{d}/{nome}-p.webp',quality=72,method=6,alpha_quality=70)


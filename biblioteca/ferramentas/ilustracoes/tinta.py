# amostras de madeira e de pintura simuladas: cor, relevo e brilho calculados ponto a ponto, com luz de lado
import numpy as np, cv2, re, math, sys, os
from scipy.spatial import cKDTree
S=4; OUT='/home/claude/flora/tin/'; B={}
def cena(f): B[f.__name__]=f; return f
def cor(h): h=h.lstrip('#'); h=h if len(h)==6 else ''.join(x*2 for x in h); return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],np.float32)
def bl(a,x,y=None): return cv2.GaussianBlur(a.astype(np.float32),(0,0),max(.01,x),sigmaY=max(.01,y if y is not None else x))
def rui(h,w,x,y=None,s=0,p=0):
    """ruído suave entre 0 e 1, com escala x e y em pontos"""
    y=x if y is None else y; k=max(1,int(min(x,y)/3)); kx,ky=max(1,int(x/3)),max(1,int(y/3)); a=np.random.default_rng(s).normal(size=(h//ky+12,w//kx+12)).astype(np.float32); a=bl(a,max(x/kx,.6),max(y/ky,.6))[4:-4,4:-4]; a=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC); a=(a-a.mean())/(a.std()+1e-6); return np.clip(.5+a*.22,0,1) if not p else a
def pas(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def cam(s,n=20):
    T=re.findall(r'[A-Za-z]|-?\d*\.?\d+',s); i=0; P=[]; c=''; sub=[]
    while i<len(T):
        if T[i].isalpha(): c=T[i]; i+=1
        if c in 'Zz': continue
        r=c.islower(); u=P[-1] if P else (0,0); C=c.upper(); g=lambda k:(float(T[i+k])+(u[0] if r else 0),float(T[i+k+1])+(u[1] if r else 0))
        if C in 'ML': P.append(g(0)); i+=2; c={'M':'L','m':'l'}.get(c,c)
        elif C=='H': P.append((float(T[i])+(u[0] if r else 0),u[1])); i+=1
        elif C=='V': P.append((u[0],float(T[i])+(u[1] if r else 0))); i+=1
        elif C in 'CSQ':
            if C=='C': q=[u,g(0),g(2),g(4)]; i+=6
            elif C=='S': q=[u,(2*u[0]-lc[0],2*u[1]-lc[1]),g(0),g(2)]; i+=4
            else: a,b=g(0),g(2); q=[u,(u[0]+2/3*(a[0]-u[0]),u[1]+2/3*(a[1]-u[1])),(b[0]+2/3*(a[0]-b[0]),b[1]+2/3*(a[1]-b[1])),b]; i+=4
            lc=q[2]
            for t in np.linspace(0,1,n+1)[1:]: P.append(tuple((1-t)**3*q[0][j]+3*(1-t)**2*t*q[1][j]+3*(1-t)*t*t*q[2][j]+t**3*q[3][j] for j in (0,1)))
    return P
def poli(h,w,*P,s=S):
    m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.round(np.array(cam(q) if isinstance(q,str) else q)*s*16).astype(np.int32) for q in P],255,cv2.LINE_AA,4); return m.astype(np.float32)/255
def ret(x,y,w,h): return [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]
def lenha(h,w,c1='#e9c795',c2='#a86a34',s=1,larg=26,veio=.55,nos=(),cat=.0,poros=1):
    """madeira cortada ao longo do veio (na horizontal): cor e relevo"""
    y,x=np.mgrid[0:h,0:w].astype(np.float32); yy=y+rui(h,w,w*.35,h*.35,s,1)*h*.045+rui(h,w,w*.09,h*.10,s+1,1)*h*.010; yy=yy+cat*h*((x/w-.45)**2)*3*np.sign(y-h*.5)*np.exp(-((y-h*.5)/(h*.5))**2)*-1
    K=np.zeros((h,w),np.float32)
    for cx,cy,a,b in nos:
        dx,dy=(x-cx)/a,(y-cy)/b; r2=dx*dx+dy*dy; yy=np.where(r2>1,yy-(y-cy)*(1/np.maximum(r2,1))*.96,yy); K=np.maximum(K,pas(1.25,.8,np.sqrt(r2)))
    f=yy/larg+rui(h,8,9999,h*.12,s+9,1)[:,:1]*.6; t=f-np.floor(f); t=np.where(t<.82,(t/.82)**2.2,(1-t)/.18); amp=.55+.45*rui(h,w,w*.5,larg*1.4,s+2); fi=rui(h,w,150,1.3,s+3,1); fi2=rui(h,w,46,.9,s+4,1); man=rui(h,w,w*.25,h*.3,s+5,1)
    k=np.clip(.12+veio*t*amp+.055*fi+.045*fi2+.05*man,0,1)[...,None]; C=cor(c1)*(1-k)+cor(c2)*k; Z=-.55*t*amp*.5+.10*fi+.08*fi2
    if poros: po=(rui(h,w,11,.8,s+6,1)>2.05).astype(np.float32); po=bl(po,1.2,.5); C=C*(1-.38*po[...,None]); Z-=.45*po
    if nos:
        for cx,cy,a,b in nos:
            r=np.sqrt(((x-cx)/a)**2+((y-cy)/b)**2)+rui(h,w,16,16,s+8,1)*.018; m=pas(1.0,.9,r)[...,None]; an=(r*7)%1; q=np.clip(.35+.5*an+.12*fi2,0,1)[...,None]; q=q*(1-pas(.35,0,r)[...,None])+pas(.35,0,r)[...,None]; C=C*(1-m)+(cor('#8a4f24')*(1-q)+cor('#3e200c')*q)*m; b_=np.exp(-((r-.98)/.05)**2)[...,None]*.6; C=C*(1-b_)+cor('#3a1d0a')*b_; Z=Z*(1-m[...,0])+m[...,0]*.12*an
    return np.clip(C,0,1).astype(np.float32),Z.astype(np.float32)
class Tela:
    def __init__(t,w=240,h=120,c='#f5f2ea',lenha_=None,papel=.10,s=S):
        t.s=s; t.w,t.h=int(w*s),int(h*s)
        if lenha_ is not None: t.C,t.Z=lenha(t.h,t.w,**lenha_); t.G=np.full((t.h,t.w),.12,np.float32)
        else: t.C=np.ones((t.h,t.w,3),np.float32)*cor(c); t.Z=rui(t.h,t.w,2.2,2.2,77,1)*papel+rui(t.h,t.w,9,9,78,1)*papel; t.G=np.full((t.h,t.w),.12,np.float32)
        t.y,t.x=np.mgrid[0:t.h,0:t.w].astype(np.float32)
    def bota(t,a,c,z=0,g=None,op=1.,mult=0,cobre=.0):
        """camada: a=onde pega, c=cor (hex ou mapa), z=relevo somado, op=opacidade, mult=1 transparente que multiplica"""
        c=cor(c) if isinstance(c,str) else c; A=(np.clip(a,0,1)*op)[...,None]; t.C=t.C*(1-A)+(t.C*c if mult else c*np.ones_like(t.C))*A; b=np.clip(a,0,1); t.Z=t.Z*(1-cobre*b)+z*b
        if g is not None: t.G=t.G*(1-b)+g*b
    def linha(t,P):
        P=np.array(cam(P) if isinstance(P,str) else P,float)*t.s; P=np.array([(1-k)**2*P[0]+2*k*(1-k)*(2*P[1]-(P[0]+P[2])/2)+k*k*P[2] for k in np.linspace(0,1,24)]) if len(P)==3 else P; d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; n=max(8,int(d[-1]/1.5)); q=np.linspace(0,d[-1],n); X=np.interp(q,d,P[:,0]); Y=np.interp(q,d,P[:,1]); T_=np.gradient(np.c_[X,Y],axis=0); T_/=np.linalg.norm(T_,axis=1)[:,None]+1e-9; return X,Y,q,T_,d[-1]
    def pinc(t,P,larg,c,s=1,cerdas=26,seca=.0,z=1.,op=1.,g=.45,var=.10,borda=.05,c2=None,rampa=None,mult=0,fim=.35,cobre=.6):
        """pincelada ao longo de P (em unidades do desenho); larg pode ser função de 0 a 1; seca = quanto a tinta falha"""
        X,Y,q,T_,L=t.linha(P); lm=(larg if not callable(larg) else max(larg(k) for k in np.linspace(0,1,40)))*t.s; x0,x1=int(max(0,X.min()-lm)),int(min(t.w,X.max()+lm+1)); y0,y1=int(max(0,Y.min()-lm)),int(min(t.h,Y.max()+lm+1))
        if x1<=x0 or y1<=y0: return
        gy,gx=np.mgrid[y0:y1,x0:x1]; d,i=cKDTree(np.c_[X,Y]).query(np.c_[gx.ravel(),gy.ravel()],distance_upper_bound=lm*.75+3); ok=np.isfinite(d); i=np.where(ok,i,0); dx=gx.ravel()-X[i]; dy=gy.ravel()-Y[i]; lat=(-T_[i,1]*dx+T_[i,0]*dy); al=T_[i,0]*dx+T_[i,1]*dy; k=q[i]/L; W=(np.array([larg(v) for v in np.linspace(0,1,200)])[np.clip((k*199).astype(int),0,199)]*t.s if callable(larg) else np.full(len(k),larg*t.s))/2+1e-3
        N=400; M=int(L/6)+8; r=np.random.default_rng(s); T1=rui(N,M,M*.5+4,N/cerdas/2.6,s,1); T2=rui(N,M,9,N/cerdas/5,s+1,1); u=np.clip(lat/W,-1.2,1.2); iu=np.clip(((u*.42+.5)*N).astype(int),0,N-1); im=np.clip((q[i]/6+al/6).astype(int)+2,0,M-1); ce=T1[iu,im]*.8+T2[iu,im]*.45; bo=T2[(iu*0+7),im]*borda*(np.sign(u)*.3+1)
        a=pas(1.0+1.6/W.clip(4),1.0-1.6/W.clip(4),np.abs(lat/W)-bo*.7+borda*.5); pt=pas(-1.5,1.5,q[i]+al*1.0+ce*3*t.s*.25)*pas(-1.5,1.5,L-q[i]-al+ce*4*t.s*.25); a=a*np.where((k<=1e-3)|(k>=.999),pt*(np.abs(al)<3+abs(3*t.s)),1)
        se=seca+fim*np.clip((k-.55)/.45,0,1)**2 if not callable(seca) else np.array([seca(v) for v in np.linspace(0,1,200)])[np.clip((k*199).astype(int),0,199)]; zz=t.Z[y0:y1,x0:x1].ravel(); a=a*pas(-.25,.25,ce*.75+(zz-zz.mean())/(zz.std()+1e-6)*.30+1.9-se*3.6); a=np.where(ok,a,0)
        rel=z*(.30+.30*ce+.55*np.exp(-((np.abs(u)-.90)/.09)**2))*np.where(np.abs(u)<1,1,.3); co=cor(c) if isinstance(c,str) else c
        if c2 is not None: m=np.clip(.5+u*.62+ce*.10,0,1)[:,None]; m=m*m*(3-2*m); co=cor(c)*(1-m)+cor(c2)*m
        if rampa: v=np.clip(k,0,1); R=np.array([cor(h) for _,h in rampa]); ps=[p_ for p_,_ in rampa]; co=np.stack([np.interp(v,ps,R[:,j]) for j in range(3)],1)
        co=np.clip(co*(1+var*ce[:,None]*.5),0,1); sh=(y1-y0,x1-x0); a=a.reshape(sh).astype(np.float32); sl=(slice(y0,y1),slice(x0,x1)); A=(a*op)[...,None]; co=np.broadcast_to(co,(len(k),3)).reshape(*sh,3); t.C[sl]=t.C[sl]*(1-A)+(t.C[sl]*co if mult else co)*A; t.Z[sl]=t.Z[sl]*(1-cobre*a)+rel.reshape(sh)*a; t.G[sl]=t.G[sl]*(1-a)+g*a
    def ponto(t,x,y,r,c,z=2.4,g=.7,op=1.):
        s=t.s; R=r*s; x0,x1=int(max(0,x*s-R-3)),int(min(t.w,x*s+R+4)); y0,y1=int(max(0,y*s-R-3)),int(min(t.h,y*s+R+4)); gx,gy=t.x[y0:y1,x0:x1],t.y[y0:y1,x0:x1]; d=np.hypot(gx-x*s,gy-y*s)/R; a=pas(1+1/R,1-1/R,d)*op; h=np.sqrt(np.clip(1-d*d,0,1))**.8*z*min(1.6,R/14); sl=(slice(y0,y1),slice(x0,x1)); t.C[sl]=t.C[sl]*(1-a[...,None])+cor(c)*a[...,None]; t.Z[sl]=t.Z[sl]*(1-.8*a)+h*a; t.G[sl]=t.G[sl]*(1-a)+g*a
    def batida(t,m,c,n,r,s=1,z=.8,op=1.,var=.15,g=.3):
        """batidinhas de pincel duro ou esponja dentro da máscara m: borrifos irregulares"""
        a=np.zeros((t.h,t.w),np.float32); q=np.random.default_rng(s); ys,xs=np.nonzero(m[::4,::4]>.5); V=np.ones_like(a)
        for i in q.integers(0,len(xs),n):
            x,y=xs[i]*4+q.uniform(-3,3),ys[i]*4+q.uniform(-3,3); R=r*t.s*q.uniform(.55,1.25)
            for _ in range(int(q.integers(5,11))): b=q.uniform(0,6.28); e=R*math.sqrt(q.random()); cv2.ellipse(a,(int((x+e*math.cos(b))*8),int((y+e*math.sin(b))*8)),(int(R*q.uniform(.10,.30)*8),int(R*q.uniform(.08,.2)*8)),q.uniform(0,180),0,360,float(q.uniform(.65,1)),-1,cv2.LINE_AA,3)
        a=a*pas(.0,.35,m); co=np.clip(cor(c)*(1+var*rui(t.h,t.w,12,12,s,1)[...,None]*.6),0,1); t.bota(a,co,z*bl(a,1.0)+0*a,g,op,cobre=.3)
    def luz(t,rel=1.,esp=1.,amb=.30,sombra=1.,quina=0):
        Z=bl(t.Z,.7)*rel*1.55; gx=cv2.Sobel(Z,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(Z,cv2.CV_32F,0,1,ksize=3)/8; n=np.sqrt(gx*gx+gy*gy+1); L=np.array([-.52,-.60,.61]); L/=np.linalg.norm(L); d=np.clip((-gx*L[0]-gy*L[1]+L[2])/n,0,2)/L[2]; H=L+np.array([0,0,1]); H/=np.linalg.norm(H); nh=np.clip((-gx*H[0]-gy*H[1]+H[2])/n,0,1); e=t.G[...,None]*esp*(.55*nh**60+.25*nh**14-.10*H[2]**14)[...,None]
        so=np.zeros_like(Z)
        for k in (1,2,3,5,7,10,14): M=np.float32([[1,0,k*.65],[0,1,k*.75]]); so=np.maximum(so,cv2.warpAffine(Z,M,(t.w,t.h),borderMode=cv2.BORDER_REPLICATE)-Z-k*.55)
        so=np.clip(bl(so,.8)*.30,0,.5)*sombra; oc=np.clip((bl(Z,7)-Z)*.05,-.05,.18); lin=np.power(np.clip(t.C,0,1),2.2)*((amb+(1-amb)*np.clip(d,0,1.9))*(1-so)*(1-oc))[...,None]+np.clip(e,-.02,1)*.55; return np.clip(np.power(np.clip(lin,0,1),1/2.2),0,1)
    def salva(t,nome,raio=8,q=None,mask=None,**k):
        I=t.luz(**k); a=np.ones((t.h,t.w),np.float32)
        if raio: r=int(raio*t.s); m=np.zeros((t.h,t.w),np.uint8); cv2.rectangle(m,(r,0),(t.w-r-1,t.h),255,-1); cv2.rectangle(m,(0,r),(t.w,t.h-r-1),255,-1); [cv2.circle(m,c,r,255,-1,cv2.LINE_AA) for c in ((r,r),(t.w-r-1,r),(r,t.h-r-1),(t.w-r-1,t.h-r-1))]; a=m.astype(np.float32)/255
        if mask is not None: a=a*mask
        cv2.imwrite(f'{OUT}{nome}.png',(np.dstack([I[...,::-1],a])*255+.5).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,1])
CL=dict(c1='#ecc999',c2='#b0763e'); ES=dict(c1='#8a4e2c',c2='#4a2413'); AZ='#2a3b9f'; PAP='#f3eee4'
def solto(m,c,t,s=1,g=.35,op=1.,z=.9,ang=0,cer=2.0,var=.06,mult=0):
    """demão lisa com marca de cerda na direção ang"""
    h=max(t.h,t.w)*2; f=rui(h,h,220,cer,s,1)*.7+rui(h,h,60,cer*.6,s+1,1)*.5; f=cv2.warpAffine(f,cv2.getRotationMatrix2D((h/2,h/2),ang,1),(h,h),flags=cv2.INTER_LINEAR)[(h-t.h)//2:(h-t.h)//2+t.h,(h-t.w)//2:(h-t.w)//2+t.w]; c=cor(c) if isinstance(c,str) else c; t.bota(m,np.clip(c*(1+var*f[...,None]),0,1),z*(.25*f)+.5*z,g,op,mult,cobre=.7); return f
def pasta(t,s=1,ang=0,alto=1.,fino=1.):
    """relevo de massa passada com espátula: cristas largas, arrastos e rebarbas"""
    h,w=t.h,t.w; H=max(h,w)*2; wy=rui(H,H,150,60,s,1)*16; R=lambda x,y,k:1-np.abs(rui(H,H,x,y,s+k,1))/1.5; y,x=np.mgrid[0:H,0:H].astype(np.float32); Z=6.5*np.clip(R(130,24,1),0,1)**2.2+3.2*np.clip(R(70,11,2),0,1)**2.5+1.0*rui(H,H,160,3.0,s+3,1)*fino+.5*rui(H,H,60,1.6,s+4,1)*fino; Z=cv2.remap(Z.astype(np.float32),x+rui(H,H,80,80,s+7,1)*10,y+wy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); Z=cv2.warpAffine(Z,cv2.getRotationMatrix2D((H/2,H/2),ang,1),(H,H),borderMode=cv2.BORDER_REFLECT); return Z[(H-h)//2:(H-h)//2+h,(H-w)//2:(H-w)//2+w]*alto
# ------------------------------------------------------------------ madeiras
@cena
def m_mdf():
    t=Tela(240,110,'#c9a677',papel=.0); h,w=t.h,t.w; q=84*S; n=rui(h,w,1.6,1.1,1,1); n2=rui(h,w,5,3,2,1); t.C=np.clip(cor('#cba97b')*(1+.045*n[...,None]+.04*n2[...,None]),0,1); fi=np.zeros((h,w),np.float32); r=np.random.default_rng(3)
    for _ in range(2600): x,y=r.uniform(0,w),r.uniform(0,h); a=r.uniform(0,3.14); l=r.uniform(4,15); cv2.line(fi,(int(x),int(y)),(int(x+l*math.cos(a)),int(y+l*math.sin(a))),float(r.uniform(-.5,.5)),1,cv2.LINE_AA)
    t.C=np.clip(t.C*(1+.16*fi[...,None]),0,1); t.Z=.10*n+.12*fi; m=(t.y>=q).astype(np.float32); p=rui(h,w,5,2.6,5,1); e=rui(h,w,2.0,1.3,6,1); t.bota(m,np.clip(cor('#a47a50')*(1+.13*p[...,None]+.12*e[...,None]),0,1),.9*p+.7*e-1.2*(p<-1.1),.02); t.C[q-2:q+3]*=1.10; t.C[q+3:q+12]*=.86; t.salva('m_mdf')
@cena
def m_fibra():
    t=Tela(240,110,'#7a5231',papel=.02); h,w=t.h,t.w; n=rui(h,w,30,20,1,1); t.C=np.clip(cor('#7c5432')*(1+.05*n[...,None]),0,1); t.C*= (1.25-.55*(t.x/w*.5+t.y/h*.9))[...,None]; b=np.exp(-(((t.x-t.y*1.05)/w-.20)/.05)**2)[...,None]; t.C=np.clip(t.C+b*.10,0,1); t.G[:]=.5; m=(t.y>=68*S).astype(np.float32); u=((t.x+t.y)/(5.2*S))%1; v=((t.x-t.y)/(5.2*S))%1; g=np.minimum(np.abs(u-.5),np.abs(v-.5))*2; e=rui(h,w,2,2,4,1); t.bota(m,np.clip(cor('#6b4527')*(.62+.62*pas(0,.55,g)[...,None]+.06*e[...,None]),0,1),2.6*pas(0,.6,g)+.2*e,.05); k=((t.y>=62*S)&(t.y<68*S)).astype(np.float32); t.bota(k,'#3a2615',-1.2,.02); t.salva('m_fibra')
@cena
def m_compensado():
    t=Tela(240,110,lenha_=dict(c1='#edcfa0',c2='#bd8449',s=11,larg=70,cat=.5))
    for i in range(6):
        y0=80*S+i*5*S; h=min(5*S,t.h-y0); 
        if i%2==0: C,Z=lenha(h,t.w,'#e8c795','#b98450',s=20+i,larg=9)
        else: n=rui(h,t.w,3,1.4,30+i,1); C=np.clip(cor('#9a6836')*(1+.16*n[...,None]),0,1); Z=.7*n
        t.C[y0:y0+h]=C; t.Z[y0:y0+h]=Z*.8-.6; t.C[y0:y0+2]*=.45; t.Z[y0:y0+2]-=1.5
    t.C[80*S-3:80*S]*=1.08; t.salva('m_compensado')
@cena
def m_pinus():
    t=Tela(240,110,lenha_=dict(c1='#f2d6a4',c2='#c07f3c',s=5,larg=50,veio=.75,nos=[(150*S,58*S,26*S,16*S)])); t.ponto(182,68,4.6,'#d98a1c',5,1.6); t.ponto(187.5,74,2.4,'#dc9426',4,1.6); m=poli(t.h,t.w,'M179 71C181 80 184 88 184 95C184 98 180 98 180 95C180 86 178 78 177 71Z'); t.bota(bl(m,2),'#d08a24',1.6*bl(m,5),1.5,.75); t.salva('m_pinus')
@cena
def m_tanino():
    t=Tela(240,110,lenha_=dict(s=8,larg=24,veio=.8,**ES)); m=(t.x>=120*S).astype(np.float32); m=pas(-3,3,t.x-120*S+rui(t.h,t.w,3,14,4,1)*3); solto(m,'#f3eee2',t,3,.25,z=1.1); n=rui(t.h,t.w,150,20,6,1); v=rui(t.h,t.w,220,9,7,1); a=bl(np.clip(pas(.1,1.6,v*.8+n*.6),0,1),5,3)*m; t.C=t.C*(1-(a*.62)[...,None])+cor('#b98a35')*(a*.62)[...,None]; e=np.exp(-((a-.32)/.09)**2)*m*.25; t.C*=1-e[...,None]*np.array([.2,.5,1.]); t.salva('m_tanino')
def fatia(t,cx,cy,R,casca,s=1,rach=None,an=13):
    x,y=t.x-cx*S,t.y-cy*S; th=np.arctan2(y,x); h,w=t.h,t.w; q=np.random.default_rng(s); f=sum(q.uniform(-1,1)/k*np.cos(k*th+q.uniform(0,6)) for k in range(2,8)); r=np.hypot(x,y)/S; b=R*(1+.018*f); u=r/b; e=rui(h,w,2.2,2.2,s+3,1); ab=(np.cos(th*140+rui(h,w,30,30,s,1)*2)*.5+rui(h,w,3,3,s+1,1)*.4)
    v=(u*an+.25*rui(h,w,60,60,s+5,1)+.0*th); a=v-np.floor(v); a=np.where(a<.8,(a/.8)**2,(1-a)/.2); k=np.clip(.10+.52*a+.05*ab+.07*e+.12*pas(.7,.2,u),0,1)[...,None]; C=cor('#edcb98')*(1-k)+cor('#a5682f')*k; m=pas(1.0,.99,u); ci=1-casca/R; mc_=pas(ci-.004,ci+.004,u); n=rui(h,w,6,6,s+7,1)+np.cos(th*47+rui(h,w,12,12,s,1)*2.4)*.9; C=C*(1-mc_[...,None])+np.clip(cor('#4d331f')*(1+.30*n[...,None]),0,1)*mc_[...,None]; Z=-.5*a+.25*ab+.2*e; Z=Z*(1-mc_)+mc_*(1.6*n-1.0*pas(ci+.02,1,u)*3); C*=1-(np.exp(-((u-ci)/.008)**2)*.5)[...,None]
    t.C,t.Z=C.astype(np.float32),Z.astype(np.float32); t.C=np.clip(t.C,0,1); t.bota(pas(.03,.015,u),'#6a3d1c',-.4)
    if rach: p=poli(h,w,rach); p=np.clip(p,0,1); t.bota(p,'#241307',-7*bl(p,3),0)
    return m
@cena
def m_fatia(): t=Tela(240,110); a=fatia(t,120,55,53,6,2,'M119 56L128 44L146 27L153 19L158 24L150 32L133 47Z'); t.salva('m_fatia',0,mask=a)
@cena
def m_pallet():
    t=Tela(240,110,lenha_=dict(c1='#b3ada1',c2='#6f6a60',s=14,larg=20,veio=.8)); C,Z=lenha(56*S,t.w,'#a8a295','#625d54',s=31,larg=15,veio=.85); t.C[54*S:]=C; t.Z[54*S:]=Z*1.0; t.Z*=2.0; h,w=t.h,t.w; k=np.exp(-((t.y-55*S)/4.)**2); t.C*=1-.85*k[...,None]; t.Z-=6*k
    for p_,c in (('M16 9H86L78 35H21Z','#4f8a86'),('M158 69H224L217 93H165Z','#ddd4c2')): m=poli(h,w,p_); m=bl(m,2)+rui(h,w,9,5,3,1)*.13+rui(h,w,60,2,5,1)*.10; m=pas(.5,.62,m-.10*(t.Z<np.percentile(t.Z,22))*3); t.bota(m,np.clip(cor(c)*(1+.06*rui(h,w,30,3,8,1)[...,None]),0,1),1.3,.25)
    for x,y in ((12,84),(228,28)): t.bota(np.exp(-(np.hypot(t.x-x*S,(t.y-y*S)*1.6)/(11*S))**2),'#6b3d20',0,None,.35); t.ponto(x,y,4.8,'#4a4540',3.5,.9); t.bota(np.exp(-(np.hypot(t.x-x*S,t.y-y*S)/(3*S))**2),'#7a4a2a',0,None,.35)
    q=np.zeros((h,w),np.uint8); cv2.rectangle(q,(40*S,64*S),(120*S,102*S),255,2*S,cv2.LINE_AA); 
    for s_,x,y,e,g in (('BR-0000',80,80,.50,2),('HT',80,97,.62,3)): (a,b),_=cv2.getTextSize(s_,cv2.FONT_HERSHEY_DUPLEX,e*S*.55,g*2); cv2.putText(q,s_,(int(x*S-a/2),y*S),cv2.FONT_HERSHEY_DUPLEX,e*S*.55,255,g*2,cv2.LINE_AA)
    q=q.astype(np.float32)/255*pas(-2.3,-1.2,rui(h,w,3,2,9,1)+.5*rui(h,w,40,2,10,1)+.3); t.bota(q,'#1f1a16',0,.05,.88); t.salva('m_pallet')
@cena
def m_painel():
    t=Tela(240,110,lenha_=dict(s=3,larg=30,**CL)); t.C*=(1-.35*pas(74*S,110*S,t.y))[...,None]; m=(t.y<74*S).astype(np.float32); solto(m,'#f4f0e6',t,4,.12,z=1.0,ang=4,cer=3); t.Z+=m*rui(t.h,t.w,2.4,2.4,5,1)*.35; t.C[74*S:74*S+6]*=.62; t.C[74*S-4:74*S]=.99; t.salva('m_painel')
@cena
def m_autoclave():
    t=Tela(240,110,lenha_=dict(c1='#c3c08a',c2='#6f7d44',s=17,larg=28,veio=.7)); h,w=t.h,t.w; m=np.zeros((h,w),np.float32); r=np.random.default_rng(2)
    for j in range(5):
        for i in range(-1,9): x=14+30*i+(15 if j%2 else 0)+r.uniform(-1,1); y=18+22*j+r.uniform(-.6,.6); cv2.line(m,(int(x*S),int(y*S)),(int((x+9)*S),int(y*S)),1.,7,cv2.LINE_AA)
    m=bl(m,1.2); t.bota(bl(m,9),'#3f5a30',0,None,.55); t.bota(m,'#2a3318',-4.0*m,.0,.82); t.salva('m_autoclave')
# ------------------------------------------------------------------ técnicas
@cena
def t_demaos():
    t=Tela(lenha_=dict(s=5,larg=34,**CL)); v='#2b7566'
    for i in range(7): t.pinc([(80-3+(i*37%7),9+17*i),(164,9+17*i+(i%3-1))],19,v,10+i,30,.40,.8,fim=.1)
    for i in range(7): t.pinc([(158,9+17*i),(246,9+17*i+(i%3-1)*.6)],20,v,30+i,34,.0,.7,fim=0)
    for i in range(7): t.pinc([(159,17*i),(246,17*i+1)],20,v,50+i,34,.0,.45,fim=0)
    k=((t.y//(5*S))%2==0)
    for x in (80,160): t.C=np.where(((np.abs(t.x-x*S)<3)&k)[...,None],np.float32(.97),t.C)
    t.salva('t_demaos')
@cena
def t_flutuar():
    t=Tela(c=PAP); u=lambda y0,h:(t.y/S-y0)/h; a=poli(t.h,t.w,ret(16,14,208,42)); f=solto(a,'#efbb42',t,2,.4); g=np.clip(1-u(14,30),0,1)**1.3; t.bota(a,'#873712',0,.4,1) if 0 else None; q=(a*g*np.clip(1+.12*f,0,1.2))[...,None]; t.C=t.C*(1-q)+cor('#83340f')*q; a=poli(t.h,t.w,ret(16,66,208,42)); f=solto(a,'#7fa8cb',t,3,.4); g=np.exp(-((u(66,42)-.5)/.21)**2); q=(a*g*np.clip(1+.10*f,0,1.2)*.95)[...,None]; t.C=t.C*(1-np.clip(q,0,1))+cor('#fff8e6')*np.clip(q,0,1); t.salva('t_flutuar')
fo=lambda a,p_=1.:lambda k:a*max(.02,math.sin(math.pi*min(1,k**.75)))**p_
@cena
def t_duascores():
    t=Tela(c=PAP); t.pinc('M20 93C52 66 100 46 152 45',fo(34),'#eadb5e',1,30,.0,1.2,c2='#185038',fim=.1); t.pinc('M118 105C152 84 192 74 230 73',fo(25),'#e6d556',2,26,.0,1.2,c2='#1c5a3e',fim=.1); t.pinc('M150 21C174 22 200 24 226 35',fo(18),'#b3182a',3,22,.0,1.1,c2='#fbe4de',fim=.1)
    for p_ in ('M24 92C56 70 100 54 146 47','M123 104C154 88 190 79 224 74'): t.pinc(p_,1.3,'#1a4a34',4,4,.0,.4,.55)
    t.salva('t_duascores')
def cheia(t,P,c,s=1,z=3.4,g=.75,ang=60,n=.5):
    """forma cheia de tinta, gorda, com relevo arredondado"""
    m=poli(t.h,t.w,*([P] if isinstance(P,str) else P)); d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5); h=np.sqrt(np.clip(d/(5.0*S),0,1)); f=rui(t.h*2,t.w*2,60,2.2,s,1); f=cv2.warpAffine(f,cv2.getRotationMatrix2D((t.w,t.h),ang,1),(t.w*2,t.h*2))[t.h//2:t.h//2+t.h,t.w//2:t.w//2+t.w]; t.bota(m,np.clip(cor(c)*(1+.07*f[...,None]),0,1),z*h+n*f*np.clip(d/6,0,1),g,cobre=.85); return m
@cena
def t_basicas():
    t=Tela(c=PAP); t.pinc('M34 40C36 60 50 80 66 99',lambda k:23*(1-k)**.8+1.0,AZ,1,24,.0,1.5,fim=.25,g=.6); t.ponto(34,40,11.6,AZ,3,.6); t.pinc('M97 22C116 26 122 42 109 58C97 72 100 90 123 98',lambda k:1.5+13*math.sin(math.pi*k)**.8,AZ,3,22,.0,1.5,fim=.15,g=.6); cheia(t,'M156 22C166 46 174 66 168 82C164 94 146 94 144 82C140 66 148 46 156 22Z',AZ,4,3.6,ang=80); t.pinc('M222 24C200 32 192 54 199 72C204 86 214 94 226 98',lambda k:1.2+11*math.sin(math.pi*k)**.8,AZ,5,22,.0,1.5,fim=.15,g=.6); t.salva('t_basicas')
@cena
def t_seco():
    t=Tela(lenha_=dict(c1='#4a3426',c2='#22160f',s=9,larg=14,veio=.9)); t.Z*=2.6; r=np.random.default_rng(1)
    for i in range(22): y=r.uniform(24,96); a=r.uniform(8,40); t.pinc([(a,y),(r.uniform(190,232),y+r.uniform(-2,2))],r.uniform(9,16),'#f0e3c6',i,34,r.uniform(.60,.74),.35,.9,g=.05,fim=.12,cobre=0)
    t.salva('t_seco')
@cena
def t_aguada():
    t=Tela(lenha_=dict(s=5,larg=34,**CL)); m=poli(t.h,t.w,'M24 30C70 16 170 18 214 34C226 58 220 86 196 98C140 108 80 106 34 94C18 74 16 48 24 30Z'); n=rui(t.h,t.w,26,26,3,1)*.10+rui(t.h,t.w,7,7,4,1)*.035; b=bl(m,9)+n; a=pas(.46,.54,b); e=np.exp(-((b-.53)/.035)**2); po=.52+.10*rui(t.h,t.w,70,50,6,1)+.05*rui(t.h,t.w,3,2,7,1); t.bota(a,'#5468c8',0,.22,1,1) if 0 else None; q=np.clip(a*po+e*.34,0,.92)[...,None]; t.C=t.C*(1-q)+t.C*cor('#3a55d0')*q+cor('#2f45b0')*q*.13; t.salva('t_aguada')
@cena
def t_velatura():
    t=Tela(c=PAP); 
    for i,(x,y,w,h,c,z) in enumerate(((16,14,130,92,'#f2bf24',.8),(94,14,130,92,'#4f9fdc',.6),(56,64,128,42,'#e04a74',.6))):
        m=poli(t.h,t.w,ret(x,y,w,h)); f=solto(m,c,t,5+i,.8,1,z,0,mult=1 if i else 0,cer=2.4)
        if i: t.C=np.clip(t.C+(m*.03)[...,None],0,1)
    t.salva('t_velatura')
@cena
def t_pontilhado():
    t=Tela(c=PAP); e=lambda cx,cy,a,b:(((t.x/S-cx)/a)**2+((t.y/S-cy)/b)**2<1+.22*rui(t.h,t.w,34,34,3,1)).astype(np.float32); t.batida(e(120,64,96,46),'#1c4632',420,5.4,1,1.3); t.batida(e(114,58,80,37),'#3a7a44',260,4.6,2,1.5); t.batida(e(102,48,60,27),'#8fbb48',130,4.0,3,1.7); t.batida(e(94,42,44,18),'#d3e27a',50,3.4,4,1.9); t.salva('t_pontilhado')
@cena
def t_esfregaco():
    t=Tela(c='#232c56',papel=.45); h,w=t.h,t.w; solto(np.ones((h,w),np.float32),'#232c56',t,1,.3,z=1.4,ang=12,cer=4); gr=(t.Z-t.Z.mean())/t.Z.std(); H=w; y,x=np.mgrid[0:h,0:w].astype(np.float32); st=rui(H,H,34,3.2,3,1); st=cv2.remap(st,(x+rui(h,w,70,70,4,1)*30)%(H-1),(y+rui(h,w,60,60,5,1)*46+60)%(H-1),cv2.INTER_LINEAR); nu=rui(h,w,95,62,17,1); a=pas(.1,1.9,nu*.85+.42*st+.36*gr+.28*rui(h,w,2,2,6,1)); t.bota(a,'#d6e0f0',.25,.05,.93); t.salva('t_esfregaco')

@cena
def t_degrade():
    t=Tela(c='#fff'); R=[(0,'#3a1c62'),(.28,'#8a1f4c'),(.48,'#c8222c'),(.72,'#ea7420'),(1,'#f6bd28')]; f=rui(t.h,t.w,170,3.0,3,1)*.7+rui(t.h,t.w,50,1.8,4,1)*.4; k=np.clip(t.x/t.w+.022*f,0,1); A=np.array([cor(c) for _,c in R]); t.C=np.stack([np.interp(k,[a for a,_ in R],A[:,j]) for j in range(3)],2).astype(np.float32)*(1+.04*f[...,None]); t.Z=.6*f; t.G[:]=.4; t.salva('t_degrade')
@cena
def t_camadas():
    t=Tela(c=PAP)
    for i,x in enumerate((16,58,100,142,184)): m=poli(t.h,t.w,ret(x,18,224-x,84)); f=rui(t.h,t.w,130,3,i,1); e=np.exp(-((t.x/S-x-.5)/.5)**2)*m; q=np.clip(m*(.24+.03*f)+e*.09,0,1)[...,None]; t.C=t.C*(1-q)+t.C*cor('#3348c0')*q+cor('#2a3b9f')*q*.10; t.Z+=m*(.45+.12*f); t.G=np.maximum(t.G,m*.5)
    t.salva('t_camadas')
def fina(t,P,w,c=AZ,s=1,z=1.7): t.pinc(P,lambda k:w*(.45+.75*math.sin(math.pi*min(1,k*1.02))**.5),c,s,6,.0,z,g=.8,var=.05,borda=.02,fim=0)
@cena
def t_liner():
    t=Tela(c=PAP)
    for i,(p_,w) in enumerate((('M14 96C50 92 70 60 104 58S160 82 196 50',3.6),('M104 58c-6-12 4-22 14-16c6 4 2 12-4 10',2.6),('M160 66c4 10 16 12 20 4c3-6-4-10-8-6',2.6),('M60 82c-2-14 10-24 22-18',2.6),('M196 50c8-10 22-10 28 0',2.8))): fina(t,p_,w,s=i)
    [t.ponto(x,y,r*1.25,AZ,3,.8) for x,y,r in ((132,96,2.4),(144,100,2),(154,103,1.6))]; t.salva('t_liner')
# ------------------------------------------------------------------ efeitos
@cena
def f_esponja():
    t=Tela(c='#efe3cc',papel=.2); solto(np.ones((t.h,t.w),np.float32),'#efe3cc',t,1,.15,z=.6); r=np.random.default_rng(3)
    for c,th,s,z in (('#bd6540',.25,11,1.2),('#dfa640',.75,23,1.3),('#f6ead2',1.25,37,1.1)): n=rui(t.h,t.w,13,13,s,1)*.75+rui(t.h,t.w,4.5,4.5,s+1,1)*.65+rui(t.h,t.w,2,2,s+2,1)*.28; a=pas(th,th+.18,n); t.bota(a,np.clip(cor(c)*(1+.08*rui(t.h,t.w,18,18,s+4,1)[...,None]),0,1),z*(.5+.3*rui(t.h,t.w,3,3,s+5,1)),.25,.94,cobre=.3)
    t.salva('f_esponja')
EST='M120 10 132 46H170L139 68 151 104 120 82 89 104 101 68 70 46H108Z'
@cena
def f_estencil():
    t=Tela(lenha_=dict(s=5,larg=34,**CL)); m=poli(t.h,t.w,EST); g=m*(.55+.12*rui(t.h,t.w,5,5,3,1)); t.bota(g,'#c22431',.5*m,.2); t.batida(m,'#b01a28',420,4.2,4,1.1); t.batida(m,'#7c0f1a',120,3.6,6,1.2); d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5); t.Z+=1.4*np.exp(-((d-5)/4)**2)*m; t.salva('f_estencil')
@cena
def f_fita():
    t=Tela(c='#fff'); 
    for P,c,a,s in (('M0 0H120L0 120Z',AZ,45,1),('M120 0H240V120Z','#de4327',-45,2),('M0 120 120 0 240 120Z','#efab0a',0,3)): m=poli(t.h,t.w,P); solto(m,c,t,s,.4,z=1.0,ang=a,cer=3); d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5); t.Z+=1.6*np.exp(-((d-3)/2.6)**2)*(m>.5)
    q=[(114,44)]+[(x,44) for x in (257,)]+[(258-3*(i%2),44+16*i/11) for i in range(12)]+[(114,60)]+[(114+3*(i%2),60-16*i/11) for i in range(12)]; r=math.radians(45); q=[(186+(x-186)*math.cos(r)-(y-52)*math.sin(r),52+(x-186)*math.sin(r)+(y-52)*math.cos(r)) for x,y in q]; m=poli(t.h,t.w,q); sh=bl(cv2.warpAffine(m,np.float32([[1,0,6],[0,1,8]]),(t.w,t.h)),5)*(1-m); t.C*=1-.42*sh[...,None]; u=((t.x+t.y)/S/1.414); n=np.sin(u*5.2+rui(t.h,t.w,20,20,3,1)*1.2)*.5+rui(t.h,t.w,2.2,2.2,4,1)*.4; t.bota(m,np.clip(cor('#e8d6a4')*(1+.05*n[...,None]),0,1),.55*n+2.2,.10,.95,cobre=.75); t.salva('f_fita')
@cena
def f_craquele():
    from scipy.spatial import Voronoi
    t=Tela(c='#a01c26'); solto(np.ones((t.h,t.w),np.float32),'#a01c26',t,1,.5,z=.5); r=np.random.default_rng(6); P=np.array([(x+r.uniform(-7,7),y+r.uniform(-6,6)) for x in np.arange(-20,270,17) for y in np.arange(-20,150,15)]); wx=rui(t.h,t.w,22,22,3,1)*1.2+rui(t.h,t.w,6,6,4,1)*.45; wy=rui(t.h,t.w,22,22,5,1)*1.2+rui(t.h,t.w,6,6,6,1)*.45; q=np.c_[(t.x/S+wx).ravel(),(t.y/S+wy).ravel()]; d,i=cKDTree(P).query(q,k=2); A,B_=P[i[:,0]],P[i[:,1]]; e=(((A+B_)/2-q)*(B_-A)).sum(1)/np.linalg.norm(B_-A,axis=1); e=e.reshape(t.h,t.w); lg=.55+.75*rui(t.h,t.w,60,60,8); m=pas(lg,lg+.28,e); f=rui(t.h,t.w,140,3,9,1); cu=np.exp(-((e-lg-.6)/.8)**2); t.bota(m,np.clip(cor('#efe5cf')*(1+.035*f[...,None]),0,1),3.0+.35*f+1.5*cu,.25); t.salva('f_craquele')
@cena
def f_desgaste():
    t=Tela(lenha_=dict(s=5,larg=30,**CL)); h,w=t.h,t.w; b=np.minimum(np.minimum(t.x,w-t.x),np.minimum(t.y,h-t.y))/S; q=np.minimum.reduce([np.hypot(t.x-a*w,t.y-c*h)/S*.62 for a in (0,1) for c in (0,1)]); n=rui(h,w,60,5,3,1)*3+rui(h,w,14,4,4,1)*2.4+rui(h,w,4,2,5,1)*1.2; r=rui(h,w,90,2.2,6,1); g=np.minimum(b*1.5,q)+n; m=pas(3.2,4.4,g+.6*r); solto(m,'#35271c',t,3,.25,z=.9); m2=pas(8.5,9.6,g+1.3*r)*(1-pas(2.35,2.6,r)*.95); f=solto(m2,'#94bdb8',t,7,.2,z=1.0,cer=3); t.salva('f_desgaste')
@cena
def f_patina():
    t=Tela(c='#e9dcbf'); h,w=t.h,t.w; f=solto(np.ones((h,w),np.float32),'#eadfc4',t,2,.2,z=1.5,ang=3,cer=4); b=np.minimum(np.minimum(t.x,w-t.x),np.minimum(t.y,h-t.y))/S; a=np.exp(-b/13)*.95+.24*rui(h,w,70,50,4)*np.exp(-b/50)+np.clip(-f,0,2)*.13; a=np.clip(a*(1+.25*rui(h,w,12,12,5,1)),0,.92)[...,None]; t.C=t.C*(1-a)+cor('#5a3516')*a; t.salva('f_patina')
@cena
def f_caiado():
    t=Tela(lenha_=dict(s=5,larg=26,veio=.8,**CL)); z=(t.Z-t.Z.mean())/t.Z.std(); f=rui(t.h,t.w,160,2.6,3,1); a=np.clip(.62-.30*z+.16*f+.10*rui(t.h,t.w,90,60,6,1),.12,.95); t.bota(a,'#f7f4ec',.2,.1); t.salva('f_caiado')
@cena
def f_mandala():
    t=Tela(c='#1b2140',papel=.12); solto(np.ones((t.h,t.w),np.float32),'#1b2140',t,1,.3,z=.15)
    for R,n,r,c in ((14,8,3.3,'#e6561d'),(26,12,2.8,'#f6f3ec'),(38,16,3.9,'#569fd8'),(50,20,2.6,'#eda90a')): [t.ponto(120+R*math.cos(2*math.pi*i/n),60+R*math.sin(2*math.pi*i/n),r,c,4.2,.9) for i in range(n)]
    t.ponto(120,60,6.4,'#eda90a',4.5,.9); [t.ponto(x,60,r*1.05,'#f6f3ec',4.2,.9) for x,r in ((28,5),(16,3.4),(7,2.2),(212,5),(224,3.4),(233,2.2))]; t.salva('f_mandala')
def ouro(t,m,s): n=rui(t.h,t.w,70,55,s,1)*.6+rui(t.h,t.w,18,14,s+1,1)*.35; k=np.clip(.5+.32*n,0,1)[...,None]; ru=np.abs(rui(t.h,t.w,34,26,s+3,1)); ru=np.exp(-(ru/.05)**2); C=cor('#8e5f12')*(1-k)+cor('#fbd971')*k; t.bota(m,np.clip(C,0,1),1.0+.9*ru+.35*n,1.5,cobre=.5)
@cena
def f_folhaouro():
    t=Tela(c='#74200f'); solto(np.ones((t.h,t.w),np.float32),'#7a2414',t,1,.35,z=.5)
    for i,(x,y,w,h) in enumerate(((12,10,72,66),(82,12,74,64),(152,8,78,70),(8,76,76,36),(86,78,70,32),(154,78,74,34))): e=poli(t.h,t.w,ret(x,y,w,h)); e=bl(e,3)+rui(t.h,t.w,16,16,i,1)*.09+rui(t.h,t.w,4,4,i+9,1)*.05; m=pas(.46,.52,e)*pas(2.5,2.3,rui(t.h,t.w,9,9,i+20,1)+.4*rui(t.h,t.w,60,3,i+30,1)); ouro(t,m,40+i*5)
    t.salva('f_folhaouro',esp=1.2)
@cena
def f_transferencia():
    t=Tela(lenha_=dict(s=5,larg=34,**CL)); h,w=t.h,t.w; m=poli(h,w,'M40 98V60H120V98Z','M36 61L80 34L124 61Z',ret(20,96,200,3),ret(166,70,8,28)); q=(np.hypot(t.x/S-170,t.y/S-52)+rui(h,w,9,9,3,1)*2.2<25).astype(np.float32); d=np.clip(m*.86+bl(q,1.2)*(.72+.16*rui(h,w,6,6,4,1)),0,1)
    for P in (ret(52,68,14,14),ret(94,68,14,14),ret(73,74,14,22)): d*=1-.72*poli(h,w,P)
    for k in range(5): d*=1-.3*poli(h,w,[(40+6*k*0,40+5*k),(120,40+5*k),(120,40.7+5*k),(40,40.7+5*k)])*(t.y<61*S)
    ht=((np.sin(t.x*1.05)+np.sin(t.y*1.05))*.5>.15); d=d*np.where(ht,1.,.80); f=pas(-2.6,-1.5,rui(h,w,5,3,7,1)+.5*rui(h,w,40,3,8,1)); d*=.25+.75*f; t.bota(d,'#33241a',0,.08,.9); t.bota(pas(1.2,2,rui(h,w,30,20,9,1)),'#fff',0,None,.25); t.salva('f_transferencia')
@cena
def f_relevo():
    t=Tela(c='#b5654a'); t.Z=pasta(t,5,8); z=t.Z-bl(t.Z,12); t.C=np.clip(t.C*(1+.05*z[...,None]),0,1).astype(np.float32); a=pas(.9,3.0,z)*pas(-.9,.5,rui(t.h,t.w,26,4,7,1)); t.bota(a,'#f6e0b6',0,.12,.8); t.salva('f_relevo',rel=.62)

@cena
def f_fluida():
    t=Tela(c='#1a3b68',papel=0); t.Z[:]=0; h,w=t.h,t.w; wx=rui(h,w,60,60,1,1)*5+rui(h,w,22,22,2,1)*2; v=t.y/S+7*np.sin(t.x/S/38+.6)+wx; 
    for a,b,c in ((34,38,'#8fb4d4'),(37,70,'#f3eee2'),(64,68,'#c9824a'),(67,86,'#dfa034'),(85,89,'#f3eee2'),(17,20,'#2f6aa6'),(99,103,'#3b7ab4')): t.bota(pas(a-.5,a+.5,v)*pas(b+.5,b-.5,v),c)
    r=np.random.default_rng(3)
    for i in range(46): x,y=r.uniform(4,236),r.uniform(36,92); R=r.uniform(1.6,8.5)*(1 if i<16 else .45); d=np.hypot(t.x/S-x,(t.y/S-y)*1.12)+rui(h,w,14,14,i%6,1)*R*.05; t.bota(pas(R+.3,R-.3,d),'#1a3b68',0,None,.96); t.bota(pas(R*.80,R*.72,d),['#f3eee2','#e7b04c','#5f9ac8'][i%3]); t.bota(pas(R*.36,R*.28,d),'#1a3b68') if R>3 else None
    t.C=np.stack([bl(t.C[...,j],.8) for j in range(3)],2); t.G[:]=1.0; t.Z=rui(h,w,90,60,9,1)*1.1; b=np.exp(-(((t.x-t.y*.5)/w-.30)/.05)**2)*.16; t.C=np.clip(t.C+b[...,None],0,1); t.salva('f_fluida')
FOL='M40 92C70 40 150 22 206 30C188 70 120 98 40 92Z'
@cena
def f_pirografia():
    t=Tela(lenha_=dict(s=5,larg=34,**CL)); h,w=t.h,t.w; m=poli(h,w,FOL); q=(bl(m,1)*np.clip(.62+.12*rui(h,w,30,20,3,1),0,1))[...,None]; t.C=t.C*(1-q)+t.C*cor('#6fae4a')*q+cor('#4f8a3f')*q*.12; L=np.zeros((h,w),np.float32)
    for p_,e in ((FOL,2.8),('M40 92C90 70 150 48 206 30',2.3),('M90 70 84 54',1.7),('M120 60 118 42',1.7),('M150 50 152 34',1.7),('M110 66 120 78',1.7),('M140 56 152 68',1.7),('M170 44 182 54',1.7)): cv2.polylines(L,[np.round(np.array(cam(p_))*S*16).astype(np.int32)],False,1.,int(e*S),cv2.LINE_AA,4)
    t.bota(bl(L,9),'#6b3a14',0,None,.75); t.bota(bl(L,3.5),'#4a240c',0,None,.7); t.bota(L*np.clip(.9+.1*rui(h,w,4,4,5,1),0,1),'#1c0d05',-4.0*bl(L,2),.02); t.salva('f_pirografia')
@cena
def f_guardanapo():
    t=Tela(c='#f7f3ea'); h,w=t.h,t.w; solto(np.ones((h,w),np.float32),'#f7f3ea',t,1,.5,z=.12,var=.015)
    ru=np.zeros((h,w),np.float32)
    for p_ in ('M20 30C60 34 100 26 130 30','M110 104C150 100 190 106 224 100','M30 96C44 80 48 70 60 66','M196 20C190 40 200 52 214 60','M96 14C100 24 98 34 108 40'): cv2.polylines(ru,[np.round(np.array(cam(p_))*S*16).astype(np.int32)],False,1.,5,cv2.LINE_AA,4)
    def flor(cx,cy,e,c1,c2,s):
        for i in range(5):
            a=math.radians(72*i); P=[(cx+e*(8.6*math.cos(u)*math.cos(a)-(-13+12.5*math.sin(u))*math.sin(a)),cy+e*(8.6*math.cos(u)*math.sin(a)+(-13+12.5*math.sin(u))*math.cos(a))) for u in np.linspace(0,6.28,40)]; m=poli(h,w,P); d=np.hypot(t.x/S-cx,t.y/S-cy)/(25*e); k=np.clip(d+.05*rui(h,w,6,6,s+i,1),0,1)[...,None]; th=np.arctan2(t.y/S-cy,t.x/S-cx); ve=.5+.5*np.cos(th*46); t.bota(m,np.clip((cor(c1)*(1-k)+cor(c2)*k)*(1-.07*ve[...,None]),0,1),0,.5,.95); ed=cv2.morphologyEx(m,cv2.MORPH_GRADIENT,np.ones((3,3))); t.bota(bl(ed,1.0),'#a82a48',0,None,.45)
        for i in range(14): t.bota(pas(1.1*e,.6*e,np.hypot(t.x/S-cx-5.4*e*math.cos(i*2.4)*math.sqrt(i/14),t.y/S-cy-5.4*e*math.sin(i*2.4)*math.sqrt(i/14))),'#f2b21a' if i%3 else '#c87c0c')
    for x,y,a,b,r in ((96,78,19,7.5,-30),(146,44,17,6.5,25)):
        r=math.radians(r); u=((t.x/S-x)*math.cos(r)+(t.y/S-y)*math.sin(r))/a; v=(-(t.x/S-x)*math.sin(r)+(t.y/S-y)*math.cos(r))/b; m=pas(1.03,.97,np.abs(v)/np.maximum(.02,(1-u*u).clip(0))**.8*1.0)*(np.abs(u)<1); ve=np.exp(-(v/.09)**2)+.5*np.exp(-(((np.abs(v)*.9-u*2.2)*2.0%1-.5)/.12)**2)*(np.abs(v)<.9); t.bota(m,np.clip(cor('#5f9f5c')*(1-.18*u[...,None])+.10*ve[...,None],0,1),0,.5,.94)
    flor(70,52,1.0,'#a31f45','#ef8ca0',1); flor(172,74,.85,'#a31f45','#ef8ca0',2); t.Z+=2.6*bl(ru,2.2)+rui(h,w,50,40,8,1)*.5; t.G[:]=.55; t.salva('f_guardanapo')
@cena
def f_secoouro():
    t=Tela(c='#1c1612'); t.Z=pasta(t,11,-10); z=t.Z-bl(t.Z,12); a=pas(.7,2.6,z)*pas(-1.0,.4,rui(t.h,t.w,30,4,7,1)); k=np.clip(.6+.2*rui(t.h,t.w,40,20,9,1),0,1)[...,None]; t.bota(a,cor('#94641a')*(1-k)+cor('#ffdf7c')*k,0,1.2,.96); t.salva('f_secoouro',rel=.6)

# ------------------------------------------------------------------ cor e verniz
@cena
def c_teste():
    t=Tela(360,128,'#fbf9f4'); solto(poli(t.h,t.w,ret(0,50,360,34)),'#161514',t,1,.4,z=.8)
    for i,(c,o) in enumerate((('#f3f1ea',.955),('#dc4026',.93),('#bd8628',.92),('#2a3b9f',.35),('#b02a6b',.28),('#123f78',.18))):
        x=12+58*i; y,x_=t.y,t.x; m=np.zeros((t.h,t.w),np.float32); pre=(t.C.mean(2)<.3); C0=t.C.copy(); Z0=t.Z.copy()
        for k in range(3): t.pinc([(x+8+15*k,13),(x+8+15*k+.4,121)],17.5,c,10*i+k,24,.0,.9,g=.5,fim=0,var=.05,cobre=.6)
        d=np.abs(t.C-C0).max(2)>.02; t.C=np.where((pre&d)[...,None],t.C*o+C0*(1-o)+cor(c)*.06*(1-o),t.C)
    t.salva('c_teste',6)
@cena
def c_roda():
    t=Tela(260,260,'#ffffff',papel=.1); cs='f6d10f f6a313 ee6c1b e2421f c8202c 9b1f5e 5b2a86 3a3f9e 1f55a5 0f7f88 2b8a3e 8fbf2f'.split(); x,y=t.x/S-130,t.y/S-130; r=np.hypot(x,y); th=(np.degrees(np.arctan2(x,-y))+15)%360; n=rui(t.h,t.w,3,3,1,1); i=(th//30).astype(int)%12; C=np.array([cor(c) for c in cs])[i]; f=rui(720,520,3,90,2,1)[(th*2).astype(int)%720,np.clip((r*2).astype(int),0,519)]*0+rui(520,1440,90*0+3.5,60,5,1)[np.clip((r*3).astype(int),0,519),(th*4).astype(int)%1440]; k=np.clip(np.clip(1-(r-16)/105,0,1)**1.25+.05*f,0,1)[...,None]; C=C*(1-k)+cor('#857f76')*k; m=pas(125.6+.9*n*.6,124.6+.9*n*.6,r); s_=np.abs((th%30)-15); e=np.exp(-((15-s_)*np.maximum(r,8)*.01745/.7)**2); t.C=np.clip(C*(1+.05*f[...,None]),0,1).astype(np.float32); t.Z=(.55*f+1.0*e*pas(30,70,r)).astype(np.float32); t.G[:]=.5; t.salva('c_roda',0,mask=m)
@cena
def c_esfera():
    t=Tela(172,172,'#ffffff',papel=0); x,y=(t.x/S-86)/80,(t.y/S-86)/80; r=np.hypot(x,y); z=np.sqrt(np.clip(1-r*r,0,1)); L=np.array([-.50,-.55,.67]); L/=np.linalg.norm(L); d=x*L[0]+y*L[1]+z*L[2]; f=rui(t.h,t.w,60,3,2,1)*.6+rui(t.h,t.w,3,3,3,1)*.3; d=d+f*.012; k=pas(-.12,.95,d); R=[(0,'#4a2208'),(.14,'#6e3710'),(.38,'#b56c1c'),(.66,'#e39a2c'),(.9,'#f7c65a'),(1,'#fbd886')]; A=np.array([cor(c) for _,c in R]); C=np.stack([np.interp(k,[a for a,_ in R],A[:,j]) for j in range(3)],2)
    re=np.clip(x*.80+y*.55,0,1)*pas(.62,.97,r)*pas(.25,-.15,d); C=C*(1-.62*re[...,None])+cor('#d08a48')*.62*re[...,None]; b=np.clip(x*0+y,0,1)*pas(.8,1,r)*pas(.95,1.0,y); C*=1-.4*b[...,None]; H=L+np.array([0,0,1]); H/=np.linalg.norm(H); e=np.clip(x*H[0]+y*H[1]+z*H[2],0,1); C=C+(.75*e**220+.18*e**30)[...,None]; t.C=np.clip(C,0,1).astype(np.float32); t.Z=(f*.35).astype(np.float32); t.G[:]=.05; t.salva('c_esfera',0,mask=pas(1.0,.985,r),sombra=0)
@cena
def v_fosco():
    t=Tela(320,86,'#1f2a5c'); f=solto(np.ones((t.h,t.w),np.float32),'#1d2858',t,3,.05,z=.8,cer=3); b=(t.x>160*S).astype(np.float32); n=rui(t.h,t.w,60,40,5,1)*.6+rui(t.h,t.w,18,12,6,1)*.4+.3*f; a=np.clip(.36+.13*n,.05,.8)*b; t.C=t.C*(1-a[...,None])+cor('#dfe3ee')*a[...,None]; t.Z=np.where(b>0,t.Z*.4+n*.7,t.Z); g=((t.x>=150*S)&(t.x<170*S)); t.G=np.where(b>0,.2,.1).astype(np.float32); I=t.luz(); r=4*S; al=np.zeros((t.h,t.w),np.uint8)
    for x in (0,170): x0,x1=x*S,(x+150)*S-1; cv2.rectangle(al,(x0+r,0),(x1-r,t.h),255,-1); cv2.rectangle(al,(x0,r),(x1,t.h-r-1),255,-1); [cv2.circle(al,c,r,255,-1,cv2.LINE_AA) for c in ((x0+r,r),(x1-r,r),(x0+r,t.h-r-1),(x1-r,t.h-r-1))]
    cv2.imwrite(OUT+'v_fosco.png',np.dstack([(I[...,::-1]*255).astype(np.uint8),al]))
@cena
def p_gesso():
    for i in range(2):
        t=Tela(72,72,'#f7f4ed'); [t.pinc([(-6,4+9*k),(78,4+9*k+(k%2)*.6)] if i==0 else [(4+9*k,-6),(4+9*k+(k%2)*.6,78)],10.5,'#f6f2e9',k+20*i,16,.0,2.2,g=.1,var=.03,fim=0) for k in range(9)]; t.salva(f'p_gesso{i}',2,rel=.42)
@cena
def p_lixar():
    t=Tela(340,116,lenha_=dict(s=5,larg=30,**CL)); h,w=t.h,t.w; r=np.random.default_rng(3); L=np.zeros((h,w),np.float32); M=L.copy()
    for _ in range(120): x,y=r.uniform(6,150),r.uniform(20,96); cv2.line(L,(int(x*S),int(y*S)),(int((x+r.uniform(20,60))*S),int((y+r.uniform(-.4,.4))*S)),float(r.uniform(.2,.5)),1,cv2.LINE_AA)
    for _ in range(150): x,y=r.uniform(258,324),r.uniform(18,50); l=r.uniform(34,62); cv2.line(M,(int(x*S),int(y*S)),(int((x-3)*S),int((y+l)*S)),float(r.uniform(.4,1)),int(r.integers(1,4)),cv2.LINE_AA)
    t.C=np.clip(t.C*(1+.05*L[...,None]),0,1); t.Z-=.3*L; t.bota(M,'#6b401c',-3.4*M,.0,.55); t.salva('p_lixar',4)
@cena
def m_secao(): t=Tela(260,260); a=fatia(t,130,130,116,8,4,None,17); t.salva('m_secao',0,mask=a)
def folhap(t,P,c,s=1,so=.5,d=(5,8),b=7,z=2.): m=poli(t.h,t.w,P); q=bl(cv2.warpAffine(m,np.float32([[1,0,d[0]],[0,1,d[1]]]),(t.w,t.h)),b)*(1-m); t.C*=1-so*q[...,None]; t.bota(m,np.clip(cor(c)*(1+.012*rui(t.h,t.w,2.5,2.5,s,1)[...,None]),0,1),z,.1,cobre=1); return m
def rot(P,a,c): a=math.radians(a); return [(c[0]+(x-c[0])*math.cos(a)-(y-c[1])*math.sin(a),c[1]+(x-c[0])*math.sin(a)+(y-c[1])*math.cos(a)) for x,y in P]
def traco(t,ps,e,c,op=1.,fal=.4,tr=None):
    L=np.zeros((t.h,t.w),np.float32)
    for q in ps:
        A=np.array(cam(q))
        if tr: d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(A,axis=0),axis=1))]; [cv2.polylines(L,[np.round(np.c_[np.interp(np.linspace(k,k+tr[0],6),d,A[:,0]),np.interp(np.linspace(k,k+tr[0],6),d,A[:,1])]*S*16).astype(np.int32)],False,1.,max(1,int(e*S)),cv2.LINE_AA,4) for k in np.arange(0,d[-1]-tr[0],sum(tr))]
        else: cv2.polylines(L,[np.round(A*S*16).astype(np.int32)],False,1.,max(1,int(e*S)),cv2.LINE_AA,4)
    t.bota(L*pas(-1.6,.2,rui(t.h,t.w,2,2,5,1)+(1-fal)*1.5),c,0,None,op)
def base57(so_papel=0):
    t=Tela(200,150,'#ffffff'); a=np.zeros((t.h,t.w),np.float32); return t,a
FD='M62 96C72 66 112 48 150 54C140 86 100 106 62 96'; FD2='M62 96C92 84 120 68 150 54'
FE='M50 112C60 82 100 64 138 70C128 102 88 122 50 112'; FE2='M50 112C80 100 108 84 138 70'
def quadro_(t,P,C,Z): m=poli(t.h,t.w,P); t.C=t.C*(1-m[...,None])+C*m[...,None]; t.Z=t.Z*(1-m)+Z*m; return m
@cena
def d_1():
    t=Tela(200,150,'#fff'); C,Z=lenha(t.h,t.w,s=5,larg=34,**CL); A=quadro_(t,ret(14,40,172,100),C,Z); m=folhap(t,rot(ret(28,30,148,96),-2,(102,78)),'#5c5955',2); A=np.maximum(A,m); A=np.maximum(A,folhap(t,ret(38,22,128,96),'#fdfcf8',3,.45)); traco(t,[FD,FD2],1.7,'#3d3a38',.9)
    for x,y,a in ((42,21,-30),(162,21,30),(42,117,30),(162,117,-30)): m=folhap(t,rot(ret(x-13,y-5.5,26,11),a,(x,y)),'#ead9a8',4,.25,(2,3),3,1.4); A=np.maximum(A,m); t.Z+=m*.5*np.sin((t.x+t.y)/S*3.4)
    t.salva('d_1',0,mask=A)
@cena
def d_2():
    t=Tela(200,150,'#fff'); A=folhap(t,ret(14,20,172,120),'#fdfcf8',3,0); traco(t,[FE,FE2],1.5,'#a09c97',.9,tr=(4,3)); traco(t,['M50 112C60 82 100 64 138 70'],2.3,AZ,1.,.2); t.Z-=1.6*bl(poli(t.h,t.w,'M50 112C60 82 100 64 138 70C100 65 61 83 51 112Z'),1.5); t.salva('d_2',3,mask=A)
@cena
def d_3():
    t=Tela(200,150,'#fff'); C,Z=lenha(t.h,t.w,s=5,larg=34,**CL); A=quadro_(t,ret(14,20,172,120),C,Z); traco(t,[FE,FE2],1.4,'#5a544e',.85,.6); t.salva('d_3',0,mask=A)
# ------------------------------------------------------------------ marcas dos pincéis (o pincel vem por cima, em 3D)
def marca(nome,f): B['x_'+nome]=lambda:(lambda t:(f(t),t.salva('x_'+nome,0)))(Tela(c='#f1ece2'))
def _leque(t):
    for i,p_ in enumerate('M24 114Q28 92 34 74|M38 114Q40 92 48 70|M52 114Q50 94 44 78|M70 114Q74 90 82 72|M86 114Q86 94 94 76|M104 114Q100 92 92 80|M120 114Q124 92 132 70|M136 114Q138 94 146 78|M152 114Q148 94 142 80|M170 114Q174 90 182 74|M188 114Q190 94 198 76|M206 114Q202 92 196 80'.split('|')):
        for k in range(3): t.pinc([(x+(k-1)*2.0*(1+.02*(114-y)),y+k) for x,y in cam(p_)],lambda q:2.2*(1-q)+.5,AZ,i*3+k,5,.1,1.0,g=.5,fim=.2)
marca('chato',lambda t:t.pinc('M18 87C80 84 160 90 222 86',25,AZ,1,30,.0,1.5,fim=.55)); marca('curto',lambda t:[t.pinc([(x,y),(x+31,y+d)],25,AZ,i,26,.0,1.5,fim=.3) for i,(x,y,d) in enumerate(((21,85,0),(70,87,-3),(118,85,0),(166,86,3)))])
marca('redondo',lambda t:t.pinc('M18 98C58 66 90 66 118 89C149 112 184 109 222 72',lambda k:1.2+7.5*math.sin(math.pi*k)**.9,AZ,1,18,.0,1.6,fim=.1)); marca('gato',lambda t:[t.pinc([(x-24*math.cos(a),88-24*math.sin(a)),(x+24*math.cos(a),88+24*math.sin(a))],lambda k:22*math.sin(math.pi*min(1,max(0,k*.94+.03)))**.55,AZ,i,24,.0,1.5,fim=.1) for i,(x,a) in enumerate(((60,-.35),(120,0),(180,.35)))])
marca('chanfrado',lambda t:(t.pinc('M24 105C62 72 178 72 216 105',lambda k:3+20*math.sin(math.pi*k),AZ,1,28,lambda k:.0,1.3,c2='#cdd3ee',fim=0))); marca('adaga',lambda t:(t.pinc('M18 104C76 70 140 64 222 72',lambda k:1.2+13*math.sin(math.pi*k**.8)**.9,AZ,1,24,.0,1.5,fim=.1),t.pinc('M40 113C92 92 150 87 214 92',lambda k:1.+9*math.sin(math.pi*k**.8)**.9,'#5a69bd',2,20,.05,1.2,fim=.2)))
marca('liner',lambda t:[fina(t,p_,w,s=i) for i,(p_,w) in enumerate((('M16 96C50 66 76 106 108 82S170 62 224 90',3.4),('M108 82c-4-12 8-20 16-12c4 5-1 10-5 7',2.5),('M176 72c2 10 14 12 18 4c2-5-3-8-7-5',2.5)))]); marca('leque',_leque)
EL=lambda t,cx,cy,a,b:(((t.x/S-cx)/a)**2+((t.y/S-cy)/b)**2<1+.2*rui(t.h,t.w,30,30,3,1)).astype(np.float32)
marca('veado',lambda t:(t.batida(EL(t,120,88,98,25),AZ,300,4.6,1,1.2),t.batida(EL(t,112,82,70,16),'#7488e6',90,3.8,2,1.4)))
def _mop(t): d=((t.x/S-120)/100)**2+((t.y/S-88)/28)**2; a=np.clip(np.exp(-d*2.3)*1.02+.05*rui(t.h,t.w,3,3,2,1)*np.exp(-d),0,1)*pas(1.3,.8,d); t.bota(a,AZ,.0,.2,.95)
marca('mop',_mop)
def _est(t): m=np.clip(poli(t.h,t.w,'M120 62 127 80H146L131 91L136 110L120 99L104 110L109 91L94 80H113Z')+(np.hypot(t.x/S-56,t.y/S-88)<15)+(np.hypot(t.x/S-184,t.y/S-88)<15),0,1).astype(np.float32); t.bota(m*(.5+.1*rui(t.h,t.w,4,4,2,1)),'#5463b6',.4,.2); t.batida(m,AZ,300,3.4,3,1.1)
marca('estencil',_est); marca('trincha',lambda t:t.pinc([(14,86),(228,86.5)],41,AZ,1,54,.02,1.7,fim=.4)); marca('espuma',lambda t:(lambda m:solto(m,AZ,t,2,.55,z=.35,cer=9))(poli(t.h,t.w,ret(16,68,208,36))))
def _rolo(t): m=poli(t.h,t.w,ret(16,66,208,40)); n=rui(t.h,t.w,3.4,3.4,4,1); m=pas(.45,.6,bl(m,2)+n*.05); t.bota(m,np.clip(cor(AZ)*(1+.09*n[...,None]),0,1),1.4+.95*n,.5)
marca('rolo',_rolo); marca('boleador',lambda t:[t.ponto(x,88,r,AZ,4.6,.9) for x,r in ((30,10),(62,8.4),(90,7),(114,5.8),(135,4.8),(153,4),(169,3.3),(183,2.7),(195,2.2),(205,1.8))])
def _esp(t):
    m=poli(t.h,t.w,'M20 108C40 78 90 70 140 74C180 78 210 70 224 62V92C190 104 120 108 20 108Z'); b=bl(m,5)+rui(t.h,t.w,26,7,3,1)*.09+rui(t.h,t.w,8,4,4,1)*.05; a=pas(.46,.52,b); d=np.clip((b-.46)/.25,0,1)**.6; z=pasta(t,21,7); t.bota(a,np.clip(cor(AZ)*(1+.05*(z-z.mean())[...,None]),0,1),5.5*d+z*.8*d,.85,cobre=1)

marca('espatula',_esp)
def dab(c): 
    def f(): t=Tela(120,44,'#f3efe6',papel=0,s=6); r=int(c[1:],16)%97; t.Z[:]=0; t.C[:]=cor(c); 
    return f
DABS='2a3b9f 8f3e20 f6f5f0 c41f2b 0f5f54 4a3325 b02a6b 1c1b1a 123f78 f0ae0a 3e2066 c28a2e e0452a 2c58ad e95d22'.split()
@cena
def dabs():
    for k,c in enumerate(DABS):
        t=Tela(120,44,'#ffffff',papel=0,s=5); t.C[:]=cor('#'+c); t.Z[:]=0; M=np.zeros((t.h,t.w),np.float32)
        for j,(y0,y1,l) in enumerate(((13,12,17),(22,21.5,19),(31,31,16))):
            C0=t.C.copy(); t.C[:]=0; t.pinc([(5+2*j,y0),(60,y0-1.5),(115-3*abs(j-1),y1)],l,np.ones(3,np.float32),k*7+j,22,.0,2.3,fim=.55,var=0,g=.55); M=np.maximum(M,t.C[...,0]); t.C=C0
        f=t.Z; t.C=np.clip(cor('#e6e3d8' if c=='f6f5f0' else '#'+c)*(1+(.10 if c=='f6f5f0' else .05)*(f-f.mean())[...,None]),0,1)*np.ones_like(t.C); t.salva('dab-'+c,0,mask=np.clip(M,0,1))
if __name__=='__main__':
    from multiprocessing import Pool
    cv2.setNumThreads(1); L=sys.argv[1:] or list(B)
    def r(n):
        try: B[n](); return n
        except Exception: import traceback; return 'ERRO '+n+traceback.format_exc()[-500:]
    with Pool(2) as p: [print(x) for x in p.imap_unordered(r,L) if x.startswith('ERRO')]

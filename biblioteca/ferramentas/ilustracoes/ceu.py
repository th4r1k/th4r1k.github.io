# céu do sul: posições calculadas (J2000) para o norte do Paraná; Via Láctea pela latitude galáctica; vistas pela ocular e Lua simuladas
# dados/ não vai no repositório (72 MB): lroc8k.jpg (NASA CGI Moon Kit), ldem16.img (LOLA, NASA PDS) e stars8.json (d3-celestial, Olaf Frohn, BSD)
import numpy as np, cv2, math, json, sys
from tinta import rui, bl, pas, cor
O='/home/claude/flora/ceu/'; LAT,LON=-23.3,-51.2; rad=math.radians
E={}
for l in '''Betelgeuse 5.919 7.407 .5 1.85|Rigel 5.242 -8.202 .13 -.03|Bellatrix 5.419 6.350 1.64 -.2|Mintaka 5.533 -.299 2.23 -.2|Alnilam 5.604 -1.202 1.69 -.2|Alnitak 5.679 -1.943 1.77 -.2|Saiph 5.796 -9.670 2.06 -.2|Hatysa 5.591 -5.910 2.77 -.2|Meissa 5.585 9.934 3.4 -.2|Theta 5.589 -5.39 4.0 0|Arneb 5.545 -17.822 2.58 .2|Nihal 5.471 -20.759 2.84 .8|Sirius 6.752 -16.716 -1.46 0|Mirzam 6.378 -17.956 1.98 -.2|Wezen 7.140 -26.393 1.84 .68|Adhara 6.977 -28.972 1.5 -.2|Aludra 7.402 -29.303 2.45 -.1|Furud 6.338 -30.063 3 -.2|Procyon 7.655 5.225 .34 .42|Gomeisa 7.453 8.289 2.9 -.1|Aldebaran 4.599 16.509 .85 1.54|Elnath 5.438 28.608 1.65 -.1|ZTau 5.627 21.143 3 -.2|Hy1 4.330 15.628 3.65 1|Hy2 4.382 17.543 3.77 1|Hy3 4.477 19.180 3.53 1|Hy4 4.478 15.871 3.4 .2|Alcyone 3.791 24.105 2.87 -.1|Atlas 3.819 24.053 3.6 -.1|Electra 3.748 24.113 3.7 -.1|Maia 3.763 24.368 3.87 -.1|Merope 3.772 23.948 4.2 -.1|Taygeta 3.753 24.467 4.3 -.1|Castor 7.577 31.888 1.58 0|Pollux 7.755 28.026 1.14 1|Alhena 6.629 16.399 1.93 0|Capella 5.278 45.998 .08 .8|Canopus 6.399 -52.696 -.74 .15|Avior 8.375 -59.509 1.86 1.2|Aspidiske 9.285 -59.275 2.25 .2|Miaplacidus 9.220 -69.717 1.68 0|ThCar 10.716 -64.394 2.76 -.2|Regor 8.159 -47.337 1.8 -.2|Alsephina 8.745 -54.709 1.96 0|Markeb 9.368 -55.011 2.5 -.2|Suhail 9.133 -43.433 2.2 1.6|Naos 8.060 -40.003 2.25 -.2|PiPup 7.286 -37.097 2.7 1.6|TauPup 6.832 -50.615 2.9 1.2|Phact 5.661 -34.074 2.65 -.1|Wazn 5.849 -35.768 3.1 1.1|Achernar 1.629 -57.237 .46 -.2|Cursa 5.131 -5.086 2.8 .1|Acamar 2.971 -40.305 2.9 .1|Acrux 12.443 -63.099 .77 -.24|Mimosa 12.795 -59.689 1.25 -.23|Gacrux 12.519 -57.113 1.63 1.6|Imai 12.252 -58.749 2.79 -.2|Intrometida 12.356 -60.401 3.59 1.4|AlfaCen 14.660 -60.834 -.27 .71|Hadar 14.064 -60.373 .61 -.23|Menkent 14.111 -36.370 2.06 1|GCen 12.692 -48.960 2.17 0|ECen 13.665 -53.466 2.3 -.2|ZCen 13.926 -47.288 2.55 -.2|EtaCen 14.592 -42.158 2.3 -.2|DCen 12.139 -50.722 2.6 -.1|ICen 13.343 -36.712 2.75 0|MuCen 13.827 -42.474 3 -.2|NuCen 13.825 -41.688 3.4 -.2|ALup 14.699 -47.388 2.3 -.2|BLup 14.975 -43.134 2.68 -.2|GLup 15.586 -41.167 2.78 -.2|Atria 16.811 -69.028 1.92 1.44|BTrA 15.919 -63.430 2.85 .3|GTrA 15.315 -68.679 2.89 0|AMus 12.620 -69.136 2.69 -.2|BMus 12.771 -68.108 3.05 -.2|GCrv 12.263 -17.542 2.59 -.1|BCrv 12.573 -23.397 2.65 .9|DCrv 12.498 -16.515 2.95 0|ECrv 12.169 -22.620 3 1.3|Spica 13.420 -11.161 1 -.23|Antares 16.490 -26.432 .96 1.83|Graffias 16.091 -19.805 2.6 -.1|Dschubba 16.006 -22.622 2.3 -.1|PiSco 15.981 -26.114 2.9 -.2|SigSco 16.353 -25.593 2.9 .1|TauSco 16.598 -28.216 2.8 -.2|EpsSco 16.836 -34.293 2.29 1.15|MuSco 16.864 -38.047 3 -.2|ZetSco 16.910 -42.361 3.6 1.4|EtaSco 17.203 -43.239 3.3 .4|TheSco 17.622 -42.998 1.87 .4|IotSco 17.793 -40.127 3 .5|KapSco 17.708 -39.030 2.4 -.2|Shaula 17.560 -37.104 1.63 -.2|Lesath 17.513 -37.296 2.7 -.2|KausAus 18.403 -34.385 1.85 0|KausMed 18.350 -29.828 2.7 1.4|KausBor 18.466 -25.421 2.8 1|Nunki 18.921 -26.297 2.05 -.2|Ascella 19.044 -29.880 2.6 .1|PhiSgr 18.761 -26.991 3.17 -.1|TauSgr 19.116 -27.670 3.3 1.2|Alnasl 18.097 -30.424 2.98 1|BAra 17.422 -55.530 2.85 1.5|AAra 17.531 -49.876 2.95 -.2|BLib 15.281 -9.383 2.6 -.1|ALib 14.848 -16.042 2.75 .1|EtaOph 17.173 -15.725 2.4 .1|TheOph 17.367 -24.999 3.3 -.2|Vega 18.616 38.784 .03 0|Arcturus 14.261 19.182 -.05 1.2|Fomalhaut 22.961 -29.622 1.16 .1|Alnair 22.137 -46.961 1.74 -.1|BGru 22.711 -46.885 2.1 1.6|GGru 21.899 -37.365 3 -.1|EGru 22.809 -51.317 3.5 .1|DGru 22.488 -43.495 4 1|Pavao 20.427 -56.735 1.94 -.2|Ankaa 0.438 -42.306 2.4 1.1|BPhe 1.101 -46.719 3.3 .9|GPhe 1.473 -43.318 3.4 1.5|BHyi 0.429 -77.254 2.8 .6|AHyi 1.980 -61.570 2.9 .3|GHyi 3.787 -74.239 3.2 1.6|ATuc 22.308 -60.260 2.9 1.4'''.split('|'): n,a,d,m,c=l.split(); E[n]=(float(a)*15,float(d),float(m),float(c))
def bv(c):
    P=[(-.3,(.68,.79,1)),(0,(.86,.91,1)),(.4,(1,.98,.93)),(.7,(1,.93,.78)),(1.1,(1,.82,.60)),(1.6,(1,.69,.42)),(1.9,(1,.60,.34))]; return np.array([np.interp(c,[p[0] for p in P],[p[1][j] for p in P]) for j in range(3)],np.float32)
def lst(dia):  # dias desde J2000 às 0h UT (21h de Brasília do dia anterior)
    return (6.697375+0.0657098242*dia+0)%24*15+LON
def dias(a,m,d): return sum([366 if y%4==0 else 365 for y in range(2000,a)])+[0,31,59,90,120,151,181,212,243,273,304,334][m-1]+d-1.5+(1 if a%4==0 and m>2 else 0)
def altaz(ra,de,L):
    H=np.radians(L-ra); d=np.radians(de); f=rad(LAT); s=np.sin(d)*np.sin(f)+np.cos(d)*np.cos(f)*np.cos(H); a=np.arcsin(np.clip(s,-1,1)); z=np.arctan2(-np.cos(d)*np.sin(H),np.sin(d)*np.cos(f)-np.cos(d)*np.cos(H)*np.sin(f)); return np.degrees(a),np.degrees(z)%360
def radec(al,az,L):
    a,z=np.radians(al),np.radians(az); f=rad(LAT); s=np.sin(a)*np.sin(f)+np.cos(a)*np.cos(f)*np.cos(z); d=np.arcsin(np.clip(s,-1,1)); H=np.arctan2(-np.cos(a)*np.sin(z),np.sin(a)*np.cos(f)-np.cos(a)*np.cos(z)*np.sin(f)); return (L-np.degrees(H))%360,np.degrees(d)
def gal(ra,de): r,d=np.radians(ra-192.859),np.radians(de); g=rad(27.128); b=np.arcsin(np.clip(np.sin(d)*np.sin(g)+np.cos(d)*np.cos(g)*np.cos(r),-1,1)); l=122.932-np.degrees(np.arctan2(np.cos(d)*np.sin(r),np.sin(d)*np.cos(g)-np.cos(d)*np.sin(g)*np.cos(r))); return (l+180)%360-180,np.degrees(b)
NW=(1400,2900); _n=None
def tabela():
    global _n
    if _n is None: _n=[rui(700,2880,26,13,1,1),rui(700,2880,60,30,2,1),rui(700,2880,9,6,3,1),rui(700,2880,130,40,4,1)]
    return _n
def leitoso(ra,de):
    """brilho da Via Láctea e das Nuvens de Magalhães em cada direção"""
    l,b=gal(ra,de); N=tabela(); mx=((l+180)*8).astype(np.float32); my=np.clip((b+43)*8,0,699).astype(np.float32); g=lambda k:cv2.remap(N[k],mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP); n0,n1,n2,n3=(g(k) for k in range(4)); bo=np.exp(-(l/24.)**2); lg=5.2+6.5*bo; I=np.exp(-(np.abs(b+.6)/lg)**1.35)*(.42+.95*bo+.33*np.exp(-((l+73)/16)**2)+.12*np.exp(-((l+40)/30)**2)-.16*np.exp(-((np.abs(l)-175)/50)**2)); I=I*(1+.22*n0+.20*n1+.08*n2)
    fe=np.exp(-((b-1.2-1.4*n3)/(1.5+1.6*bo+.5*n1))**2)*pas(75,25,np.abs(l)); fe=np.clip(fe*(.75+.45*n0+.25*n2),0,1); I*=1-.80*fe
    s=lambda a,d,x,y,t:(lambda u,v:np.exp(-(((u*math.cos(t)+v*math.sin(t))/x)**2+((-u*math.sin(t)+v*math.cos(t))/y)**2)**1.2))((((ra-a+180)%360)-180)*np.cos(np.radians(d)),de-d); I*=1-.86*s(12.52*15,-62.9,3.4,2.4,.4)*(1+.15*n2).clip(.6,1.1); I=np.maximum(I,0); nu=.62*s(5.35*15,-69.4,3.4,2.0,.5)*(1+.3*n2+.25*n0)+.38*s(.88*15,-72.8,1.6,1.0,.9)*(1+.2*n2); quente=.35+.5*bo; return I+np.maximum(nu,0),quente
def carimba(I,x,y,m,c,e=1.,halo=1.,piso=1.):
    """estrela: núcleo e halo pela magnitude"""
    f=10**(-.4*(m-1.0)); R=int(3+26*e*min(1.6,f**.33)); h,w=I.shape[:2]; x0,x1,y0,y1=int(max(0,x-R)),int(min(w,x+R+1)),int(max(0,y-R)),int(min(h,y+R+1))
    if x1<=x0 or y1<=y0: return
    gx=np.arange(x0,x1)-x; gy=(np.arange(y0,y1)-y)[:,None]; r2=gx*gx+gy*gy; s=(.85+.75*min(2.0,f**.30))*e; k=np.exp(-r2/(2*s*s))*min(6,1.1*f**.5+.35*piso); k=k+halo*np.exp(-np.sqrt(r2)/(3.4*s))*min(1.0,.20*f**.55); q=bv(c); I[y0:y1,x0:x1]+=k[...,None]*(q*.85+.15)
def fracas(I,n,s,e,op=lambda x,y:1.,dens=None):
    r=np.random.default_rng(s); h,w=I.shape[:2]
    for _ in range(n):
        x,y=r.uniform(0,w),r.uniform(0,h)
        if dens is not None and r.random()>dens[int(y),int(x)]: continue
        m=6.6-abs(r.exponential(.85)); carimba(I,x,y,max(m,4.3)+(-2.5*math.log10(max(.05,op(x,y)))),r.normal(.4,.5),e,.0)
def tom(I): return np.clip(1-np.exp(-I*1.25),0,1)
def salva(n,I,a=None,q=None): B=(np.clip(I,0,1)**(1/1.0)*255+.5).astype(np.uint8)[...,::-1]; cv2.imwrite(O+n+'.png',B if a is None else np.dstack([B,(np.clip(a,0,1)*255).astype(np.uint8)]))
def arau(m,x,y,h,s=0):
    """silhueta de araucária"""
    r=np.random.default_rng(s); cv2.line(m,(int(x),int(y)),(int(x+h*.01),int(y-h*.93)),1.,max(2,int(h*.035)),cv2.LINE_AA)
    for k in range(7):
        t=.62+.052*k; L=h*(.34-.030*k)*r.uniform(.85,1.1)
        for sg in (-1,1):
            P=np.array([(x,y-h*t),(x+sg*L*.5,y-h*(t-.01)),(x+sg*L*.95,y-h*(t+.09))]); q=np.array([(1-u)**2*P[0]+2*u*(1-u)*P[1]+u*u*P[2] for u in np.linspace(0,1,14)]); cv2.polylines(m,[q.astype(np.int32)],False,1.,max(1,int(h*.012)),cv2.LINE_AA)
            for _ in range(16): cv2.ellipse(m,(int(q[-1][0]+r.normal(0,h*.030)),int(q[-1][1]+r.normal(0,h*.012))),(int(h*.026),int(h*.014)),0,0,360,1.,-1,cv2.LINE_AA)
W,H=1440,960
def cena(nome,data,az0,al0,campo,linhas,rot,solo=0,sem=1):
    L=lst(dias(*data)); f=W/2/(2*math.tan(rad(campo/4)))/1.0
    def proj(ra,de):
        a,z=altaz(np.array(ra),np.array(de),L); a,z=np.radians(a),np.radians(z-az0); c=rad(al0); k=2/(1+np.sin(c)*np.sin(a)+np.cos(c)*np.cos(a)*np.cos(z)); return W/2+f*k*np.cos(a)*np.sin(z),YC-f*k*(np.cos(c)*np.sin(a)-np.sin(c)*np.cos(a)*np.cos(z))
    YC=H*.47; gy,gx=np.mgrid[0:H,0:W].astype(np.float64); u,v=(gx-W/2)/f,(YC-gy)/f; ro=np.hypot(u,v)+1e-9; cc=2*np.arctan(ro/2); c=rad(al0); al=np.degrees(np.arcsin(np.clip(np.cos(cc)*np.sin(c)+v*np.sin(cc)*np.cos(c)/ro,-1,1))); az=az0+np.degrees(np.arctan2(u*np.sin(cc),ro*np.cos(c)*np.cos(cc)-v*np.sin(c)*np.sin(cc))); ra,de=radec(al,az%360,L); I,q=leitoso(ra,de); ex=np.clip(1-np.exp(-np.clip(al,0,90)/7.5),0,1)
    C=np.zeros((H,W,3),np.float32); g=np.clip(1-al/75,0,1)[...,None]; C+=np.array([.026,.045,.115])*(1-.35*g)+np.array([.10,.13,.20])*(np.clip(np.exp(-al/11),0,1.2)[...,None]*.62)+np.array([.16,.10,.05])*(np.clip(np.exp(-al/4.5),0,1.2)[...,None]*.30); fr=(rui(H,W,1.4,1.4,sem+40,1)>1.75)*rui(H,W,60,60,8); lei=(I*ex)[...,None].astype(np.float32); co=np.array([.78,.86,1.])*(1-q[...,None])+np.array([1,.90,.76])*q[...,None]; C+=lei*co*.30; C+=(np.clip(rui(H,W,1.1,1.1,sem+3,1)-.6,0,3)*(I*ex))[...,None]*.115; dn=np.clip(.30+I*1.1,0,1)*ex
    for r_,d,m,b in catalogo():
        a,_=altaz(r_,d,L)
        if a>-1:
            x,y=proj(r_,d); x,y=float(x),float(y)
            if -20<x<W+20 and -20<y<H: carimba(C,x,y,m+.28/max(.06,math.sin(rad(max(a,3))))*.4-.25-.35*(m>5),b,1.55 if m<3.6 else 1.15 if m<5 else .95,1.,1. if m<4.5 else max(.10,1-(m-4.5)*.36))
    S=np.zeros((H,W),np.float32); yh=proj_h=YC+0; hz=np.array([(x,YC-f*2/(1+math.sin(c)*0+math.cos(c)*math.cos(rad(z-az0)))*(-math.sin(c)*math.cos(rad(z-az0)))) for x,z in ((W/2+f*2/(1+math.cos(c)*math.cos(rad(z-az0)))*math.sin(rad(z-az0)),z) for z in np.linspace(az0-88,az0+88,200))]); xs=np.arange(W); yb=np.interp(xs,hz[:,0],hz[:,1]); r=np.random.default_rng(sem); mo=rui(8,W,180,99,sem+20,1)[0]*13+rui(8,W,45,99,sem+21,1)[0]*3; topo=np.minimum(yb,H*.90)-16-mo; S[gy>topo[None]]=1
    for x,h,s in solo_[solo]: arau(S,x,topo[int(np.clip(x,0,W-1))]+6,h,s)
    if solo==0: observador(S,1130,topo[1130]+4,1.15)
    S=np.clip(S,0,1)[...,None]; T=tom(C); T=T*(1-S)+np.array([.012,.018,.040])*S; salva(nome,T.astype(np.float32))
    k=720/W; P=lambda n:tuple(round(float(t)*k,1) for t in proj(*E[n][:2])); J={'l':[[P(a) for a in q.split()] for q in linhas],'r':[]}
    for t,alvo,dx,dy,an,cl in rot: x,y=P(alvo) if isinstance(alvo,str) else tuple(float(t_)*k for t_ in proj(*alvo)); J['r'].append((t,round(x+dx,1),round(y+dy,1),an,cl))
    json.dump(J,open(O+nome+'.json','w'),ensure_ascii=False); print(nome,{n:P(n) for n in ('Sirius','Canopus','Rigel','Acrux','AlfaCen','Antares') if altaz(*E[n][:2],L)[0]>0})
def observador(S,x,y,e):
    p=lambda *q:cv2.fillPoly(S,[np.array([(x+a*e,y+b*e) for a,b in q]).astype(np.int32)],1.,cv2.LINE_AA); l=lambda a,b,c,d,g:cv2.line(S,(int(x+a*e),int(y+b*e)),(int(x+c*e),int(y+d*e)),1.,int(g*e),cv2.LINE_AA); l(-30,-52,46,-104,17); l(-2,-68,-24,0,4); l(2,-68,28,0,4); l(2,-70,4,0,4); l(-26,-58,-34,-66,6)
    cv2.circle(S,(int(x-52*e),int(y-78*e)),int(9*e),1.,-1,cv2.LINE_AA); p((-64,-68),(-44,-68),(-42,-34),(-46,0),(-53,0),(-54,-30),(-57,0),(-65,0),(-64,-34)); l(-52,-62,-34,-58,6); l(-45,-76,-34,-68,4)
solo_={0:((210,260,1),(330,170,2),(1330,210,3)),1:((84,220,4),(1330,250,5),(1405,170,6)),3:((150,250,14),(1180,300,15),(1300,190,16)),2:((180,190,7),(1180,290,8),(1300,200,9),(60,250,3))}
def panoramas():
    cena('ceu-verao',(2026,12,16),88,36,112,['Betelgeuse Alnitak Saiph Rigel Mintaka Bellatrix Betelgeuse','Mintaka Alnilam Alnitak','Bellatrix Meissa Betelgeuse','Hy4 Aldebaran ZTau','Hy1 Hy2 Hy3 Elnath','Hy4 Hy1','Mirzam Sirius Wezen Aludra','Wezen Adhara'],
     [('Três Marias','Alnilam',0,-15,'middle','n'),('Órion','Bellatrix',-38,-40,'middle','c'),('Betelgeuse','Betelgeuse',-12,24,'end','s'),('Rigel','Rigel',14,-8,'start','n'),('Sírius','Sirius',14,-12,'start','n'),('Canopus','Canopus',-14,5,'end','n'),('Aldebarã','Aldebaran',-12,20,'end','n'),('Plêiades','Alcyone',0,-16,'middle','n'),('Leste',(0,0),0,0,'middle','x')],0,1)
    cena('ceu-outono',(2026,5,16),180,40,104,['Gacrux Acrux','Imai Mimosa','AlfaCen Hadar ECen ZCen EtaCen','ECen GCen DCen','ZCen MuCen NuCen Menkent','Avior Aspidiske','Alsephina Markeb','Atria BTrA GTrA Atria'],
     [('Cruzeiro do Sul','Gacrux',16,-4,'start','c'),('Alfa Centauri','AlfaCen',-14,18,'end','n'),('Beta Centauri','Hadar',-6,-16,'end','n'),('Falso Cruzeiro','Aspidiske',16,30,'start','s'),('Saco de Carvão',(12.60*15,-63.6),6,32,'start','s'),('Canopus','Canopus',-14,5,'end','n'),('Nebulosa de Eta Carinae',(10.75*15,-59.7),16,-6,'start','s'),('Triângulo Austral','BTrA',-16,14,'end','s'),('Grande Nuvem',(5.35*15,-69.4),0,32,'middle','s'),('Sul',(0,0),0,0,'middle','x')],1,2)
    cena('ceu-inverno',(2026,6,16),112,44,104,['Graffias Dschubba PiSco','Dschubba SigSco Antares TauSco EpsSco MuSco ZetSco EtaSco TheSco IotSco KapSco Shaula','Alnasl KausMed KausAus Alnasl','KausMed KausBor PhiSgr KausMed','PhiSgr Ascella KausAus','PhiSgr Nunki TauSgr Ascella','AlfaCen Hadar'],
     [('Antares','Antares',-13,-10,'end','n'),('Escorpião','MuSco',26,-34,'start','c'),('Ferrão','Shaula',-14,16,'end','s'),('Sagitário, o Bule','PhiSgr',-26,26,'end','n'),('Centro da Via Láctea',(17.76*15,-29.0),-16,-10,'end','s'),('Alfa Centauri','AlfaCen',-14,-2,'end','n'),('Beta Centauri','Hadar',12,-10,'start','s'),('Leste',(0,0),0,0,'middle','x')],2,3)
    cena('ceu-primavera',(2026,10,17),180,51,118,['GGru DGru BGru','DGru Alnair','BGru EGru','Ankaa BPhe GPhe Ankaa','BHyi AHyi GHyi BHyi'],
     [('Fomalhaut','Fomalhaut',14,14,'start','n'),('Grou','BGru',-16,-10,'end','c'),('Achernar','Achernar',-14,-8,'end','n'),('Pequena Nuvem',(.88*15,-72.8),24,14,'start','n'),('Grande Nuvem',(5.35*15,-69.4),26,4,'start','n'),('Canopus','Canopus',14,16,'start','n'),('Pavão','Pavao',14,5,'start','s'),('Sul',(0,0),0,0,'middle','x')],3,4)
def carta():
    n=1104; s=n/460; gy,gx=np.mgrid[0:n,0:n]; x,y=gx/s-230,gy/s-230; r=np.hypot(x,y); de=-90+2*np.degrees(np.arctan(r/579)); ra=(12.5*15+np.degrees(np.arctan2(-x,-y)))%360; I,q=leitoso(ra,de); C=np.zeros((n,n,3),np.float32)+np.array([.042,.066,.165]); co=np.array([.78,.86,1.])*(1-q[...,None])+np.array([1,.90,.76])*q[...,None]; C+=(I[...,None]*co*.26).astype(np.float32); C+=(np.clip(rui(n,n,1.0,1.0,3,1)-.6,0,3)*I)[...,None]*.10; [carimba(C,(230+579*math.tan(rad((d+90)/2))*-math.sin(rad(r_-187.5)))*s,(230-579*math.tan(rad((d+90)/2))*math.cos(rad(r_-187.5)))*s,m-.2,b,1.0,.6,1. if m<4.5 else max(.10,1-(m-4.5)*.36)) for r_,d,m,b in catalogo() if d<-49 and m>3.3]; a=pas(206.6,205.6,r); T=tom(C)*(1-.25*pas(120,206,r)[...,None]); salva('carta',T,a)
_cat=None
def catalogo():
    global _cat
    if _cat is None: _cat=np.array([(f['geometry']['coordinates'][0]%360,f['geometry']['coordinates'][1],f['properties']['mag'],float(f['properties'].get('bv') or .4)) for f in json.load(open('dados/stars8.json'))['features']])
    return _cat
def campo_real(P,ra0,de0,raio,dm,m0=8.2):
    k=catalogo(); dx=((k[:,0]-ra0+180)%360-180)*math.cos(rad(de0)); dy=k[:,1]-de0
    for x_,y_,m,b in zip(dx,dy,k[:,2],k[:,3]):
        if x_*x_+y_*y_<(raio*.95)**2: P(x_/raio,y_/raio,m-dm,b,1.15)
# ------------------------------------------------------------ pela ocular
N=560
def ocular(nome,f,campo=1.0):
    gy,gx=np.mgrid[0:N,0:N]; x,y=(gx-N/2)/(N/2),(gy-N/2)/(N/2); r=np.hypot(x,y); C=np.zeros((N,N,3),np.float32)+np.array([.020,.025,.045]); P=lambda px,py,m,c=.2,e=.95,h=1.:carimba(C,N/2+px*N/2,N/2+py*N/2,m-.55,c,e*1.12,h); f(C,x,y,P); T=tom(C)*pas(.985,.955,r)[...,None]; T+=np.array([.05,.06,.09])*(np.exp(-((r-.972)/.008)**2)[...,None]); salva('oc-'+nome,T,pas(1.0,.99,r))
CZ=np.array([.80,.92,.90],np.float32)
def campo_(P,n,s,m0=6.4,m1=3.0,rk=1.): 
    r=np.random.default_rng(s)
    for _ in range(n): a,q=r.uniform(0,6.28),math.sqrt(r.random())*.95*rk; P(q*math.cos(a),q*math.sin(a),m0-abs(r.exponential(.9))*(m0-m1)/3,r.normal(.35,.4),.9,.3)
def globular(s,rc,rt,n,br,res=1.):
    def f(C,x,y,P):
        campo_(P,46,s+50); d=np.hypot(x,y); k=(1/np.sqrt(1+(d/rc)**2)-1/math.sqrt(1+(rt/rc)**2)).clip(0)**2; g=rui(N,N,1.6,1.6,s,1); C+=(br*k*(1+.38*np.clip(g,-1.5,3)*pas(0,.12,d)*res))[...,None]*np.array([1,.96,.86],np.float32); r=np.random.default_rng(s); c=0
        while c<n:
            a=r.uniform(0,6.28); q=rt*r.random()**.8*1.0; w=(1/math.sqrt(1+(q/rc)**2)-1/math.sqrt(1+(rt/rc)**2))**1.1*q*6
            if r.random()<w: P(q*math.cos(a),q*math.sin(a),r.uniform(4.6,6.6),r.choice([.1,.3,1.2]),.82,.25); c+=1
    return f
def m42(C,x,y,P):
    n1,n2,n3=rui(N,N,70,70,1,1),rui(N,N,24,24,2,1),rui(N,N,8,8,3,1); X,Y=x+.018*n1+.008*n2,y+.018*n2; d=np.hypot(X,Y); I=1.5*np.exp(-(d/.115)**1.25)
    leq=np.exp(-((np.hypot(X,Y-.60)-.60)/.16)**2)*pas(.75,.30,Y)*(Y>-.2); I=I+.62*np.exp(-(np.hypot(X*.95,(Y-.17)*1.05)/.27)**2)
    for sg,L in ((-1,.95),(1,.80)):
        u=np.clip(sg*X,0,None); yc=.02+.95*u**1.55*sg**2-.07; w=.050+.16*u; k=(Y-yc)/w; I=I+(.80*np.exp(-np.where(k<0,(k*1.9)**2,(k*.75)**2))*np.exp(-(u/(.52*L))**1.7)*pas(-.02,.07,sg*X))
    baia=np.exp(-((X+.03)/.045)**2-((Y+.155)/.10)**2)+.6*np.exp(-((X-.05-.6*(Y+.2))/.06)**2-((Y+.27)/.09)**2); I=I*(1+.16*n2+.09*n3+.10*n1)*(1-.88*np.clip(baia,0,1)); C+=np.maximum(I,0)[...,None]*CZ*.58
    nd=np.exp(-(np.hypot(x-.10,y+.36)/.10)**1.7); C+=(nd*.42*(1+.22*n2))[...,None]*CZ
    for px,py,m in ((-.024,-.020,2.6),(.014,-.028,2.3),(.032,.006,1.8),(-.004,.018,1.6)): P(px,py,m+.5,-.1,.60,.3)
    for px,py,m in ((.10,-.36,3.4),(-.17,.10,2.4),(-.24,.13,3.2),(-.30,.15,3.8),(.04,.66,.9),(-.02,.72,3.0),(.42,.62,3.8)): P(px,py,m,-.1)
    campo_(P,50,4,6.6,3.6)
def pleiades(C,x,y,P):
    campo_real(P,56.75,24.1,1.0,2.4)
    campo_(P,60,9,7.0,5); C+=(np.exp(-(np.hypot(x-.15,y+.10)/.16)**2)*.03)[...,None]*np.array([.7,.85,1.],np.float32)
def aberto(L,n,s,m0,raio,neb=None):
    def f(C,x,y,P):
        for px,py,m,c in L: P(px,py,m,c,.95)
        r=np.random.default_rng(s)
        for _ in range(n): a,q=r.uniform(0,6.28),raio*r.random()**.75; P(q*math.cos(a),q*math.sin(a),m0-abs(r.exponential(.55)),r.normal(0,.25),.88,.35)
        campo_(P,60,s+5)
        if neb: neb(C,x,y)
    return f
def carina(C,x,y,P):
    n1,n2,n3=rui(N,N,90,90,11,1),rui(N,N,30,30,12,1),rui(N,N,9,9,13,1); d=np.hypot(x*.92,y); I=np.exp(-(d/.62)**2)*(.62+.24*n1+.22*n2+.07*n3); v=np.exp(-((y-.42*x-.16+.07*n1)/.055)**2)*pas(-.55,-.1,x)*pas(.95,.5,x)+np.exp(-((x+.55*y+.16+.06*n2)/.07)**2)*pas(.0,.25,-y); fe=np.exp(-((np.hypot((x-.02)*1.35,(y+.03)*.95)-.0)/.085)**2)+.9*np.exp(-(np.hypot((x-.02)*1.5,(y-.12)*.9)/.075)**2); I=np.maximum(I*(1-.85*np.clip(v,0,1))*(1-.8*np.clip(fe,0,1)),0); C+=I[...,None]*CZ*.72; P(.115,-.045,2.1,1.5,.95); P(.15,-.02,4.6,.3); campo_(P,130,14,6.6,3.2)
def lagoa(C,x,y,P):
    n1,n2,n3=rui(N,N,80,80,21,1),rui(N,N,28,28,22,1),rui(N,N,9,9,23,1); I=np.exp(-((x/.62)**2+(y/.40)**2)**1.0)*(.56+.2*n1+.18*n2+.05*n3)+.55*np.exp(-(np.hypot(x+.20,y+.02)/.10)**2); v=np.exp(-((y-.75*x-.02+.05*n2)/.060)**2)*pas(.5,.1,np.abs(x)); C+=np.maximum(I*(1-.82*v),0)[...,None]*CZ*.62; r=np.random.default_rng(3)
    for _ in range(26): P(.26+r.normal(0,.075),.02+r.normal(0,.075),r.uniform(3.6,5.6),-.1,.9,.4)
    P(-.20,.0,3.3,-.2); P(-.33,-.05,2.9,-.2); campo_(P,150,24,6.5,3.6)
def helice(C,x,y,P):
    n=rui(N,N,26,26,31,1); X,Y=x*.92+y*.25,y-x*.2; d=np.hypot(X/1.12,Y); I=np.exp(-((d-.27)/.105)**2)*(1+.18*n+.25*np.cos(2*np.arctan2(Y,X)))+.33*pas(.30,.1,d); C+=np.maximum(I,0)[...,None]*CZ*.165; campo_(P,55,32,6.6,3.4)
def escultor(C,x,y,P):
    a=rad(-38); u,v=x*math.cos(a)+y*math.sin(a),-x*math.sin(a)+y*math.cos(a); n2,n3=rui(N,N,14,8,42,1),rui(N,N,6,6,43,1); d=np.hypot(u/.60,v/.115); I=np.exp(-d**1.25*1.4)*(1+.22*n2+.12*n3)+.35*np.exp(-np.hypot(u/.07,v/.03)**1.2); C+=np.maximum(I,0)[...,None]*np.array([.95,.95,.92],np.float32)*.42; campo_(P,70,44,6.5,3.2); P(-.42,-.28,2.7,.3); P(.36,-.40,3.6,.6)
def andromeda(C,x,y,P):
    a=rad(-52); u,v=x*math.cos(a)+y*math.sin(a),-x*math.sin(a)+y*math.cos(a); d=np.hypot(u,v*3.4); I=.95*np.exp(-np.hypot(u/.055,v/.040)**1.0)+.38*np.exp(-(d/.42)**1.05)+.10*np.exp(-(d/.95)**1.6); po=np.exp(-((v-.085-.02*np.cos(u*3))/.022)**2)*pas(.7,.3,np.abs(u)); C+=(I*(1-.42*po))[...,None]*np.array([1,.96,.88],np.float32)*.62; k=np.hypot(x-.10,y-.34); C+=(.45*np.exp(-(k/.035)**1.1))[...,None]*np.array([1,.96,.9],np.float32); k=np.hypot((x+.42)*1.0,(y+.40)*1.5); C+=(.14*np.exp(-(k/.09)**1.2))[...,None]; campo_(P,85,52,6.5,3.0)
def tarantula(C,x,y,P):
    n1,n2,n3=rui(N,N,120,120,61,1),rui(N,N,34,34,62,1),rui(N,N,10,10,63,1); C+=(np.clip(.085+.018*n1+.010*n2,0,1))[...,None]*np.array([.95,.95,1.],np.float32); X,Y=x+.030*n2+.012*n3,y+.030*rui(N,N,34,34,65,1); d=np.hypot(X,Y); I=1.0*np.exp(-(d/.06)**1.2)+.34*np.exp(-(d/.20)**1.5)
    for cx,cy,r_,a0,ab in ((.13,-.08,.13,.6,2.3),(-.12,-.10,.12,2.6,2.2),(.02,.15,.14,4.4,2.4),(-.17,.09,.11,3.6,2.0),(.18,.10,.11,5.6,2.0),(.0,-.22,.10,1.5,1.9)):
        a=np.arctan2(-(Y-cy),X-cx); I=I+.40*(.55+.45*n2).clip(.05,1.4)*np.exp(-np.abs((np.hypot(X-cx,Y-cy)-r_)/.030)**1.4)*pas(ab,ab*.35,np.abs(np.angle(np.exp(1j*(a-a0)))))
    C+=np.maximum(I*(1+.16*n3),0)[...,None]*CZ*.60; r=np.random.default_rng(6)
    for cx,cy,s_ in ((-.56,.34,.05),(.50,-.46,.04),(.58,.38,.05),(-.38,-.58,.035)):
        C+=(.13*np.exp(-(np.hypot(x-cx,y-cy)/(s_*1.5))**2))[...,None]
        for _ in range(16): P(cx+r.normal(0,s_),cy+r.normal(0,s_),r.uniform(4.4,6.0),0,.85,.3)
    campo_(P,190,64,6.5,4.2)
JOI=[(-.30,.10,2.6,-.2),(.02,-.02,2.3,1.9),(.26,-.14,2.5,-.2),(.20,.22,2.8,-.2),(-.05,.03,3.3,-.2),(.09,.02,3.5,-.2),(.05,-.09,3.9,-.2),(-.14,.12,4.0,-.2),(.14,.10,4.2,-.2)]
M7=[(-.02,.04,1.9,.8),(.16,-.10,2.3,-.1),(-.18,-.12,2.4,-.1),(.08,.22,2.5,-.1),(-.24,.18,2.6,-.1),(.30,.06,2.7,-.1),(-.06,-.28,2.6,-.1),(.22,-.34,2.9,-.1),(-.40,.02,3.0,-.1),(.04,-.13,3.1,-.1),(-.10,.36,3.0,-.1),(.42,.28,3.2,-.1),(-.34,-.34,3.3,-.1),(.12,.46,3.4,-.1),(.50,-.16,3.3,-.1)]
def oculares():
    ocular('orion',m42); ocular('pleiades',pleiades); ocular('tarantula',tarantula); ocular('tucanae',globular(3,.040,.62,420,2.6)); ocular('carina',carina); ocular('joias',aberto(JOI,60,71,5.8,.34)); ocular('omega',globular(7,.17,.80,900,.92)); ocular('m7',lambda C,x,y,P:(campo_real(P,268.45,-34.8,.75,2.9),campo_(P,120,73,6.8,4.4))); ocular('lagoa',lagoa); ocular('m22',globular(11,.13,.46,300,.62)); ocular('m4',globular(13,.17,.40,150,.30)); ocular('helice',helice); ocular('escultor',escultor); ocular('andromeda',andromeda)
    def airy(C,px,py,m,c,e=1.):
        gy,gx=np.mgrid[0:N,0:N]; d=np.hypot((gx-N/2)/(N/2)-px,(gy-N/2)/(N/2)-py)*16/e; f=min(3.2,1.9*10**(-.4*(m-1)*.75)); q=bv(c); I=f*np.exp(-(d/.80)**2)+f*.16*np.exp(-((d-1.72)/.26)**2)+f*.055*np.exp(-((d-2.75)/.28)**2)+f*.05*np.exp(-d/2.6); C+=I[...,None].astype(np.float32)*(q*1.0)
    def dup(n,L,s): ocular('d-'+n,lambda C,x,y,P:([airy(C,*q) for q in L],campo_(P,9,s,6.6,5)))
    dup('alfa',[(-.13,.05,.3,.85),(.14,-.06,1.3,1.35)],1); dup('acrux',[(-.085,.02,.7,-.28),(.085,-.03,1.1,-.28)],2); dup('beta-mon',[(-.17,.03,1.6,-.15),(.09,-.03,1.9,-.15),(.17,.035,2.1,-.15)],3); dup('rigel',[(-.03,0,-.2,-.12),(.20,.10,3.9,-.1)],4); dup('albireo',[(-.22,.05,1.0,1.25),(.22,-.05,2.4,-.35)],5); dup('antares',[(.0,0,.2,1.9),(-.135,.0,3.2,-.1)],6)
# ------------------------------------------------------------ Lua de verdade: cor da câmera LROC e relevo do altímetro LOLA (NASA, domínio público)
def mapas_lua():
    c=cv2.cvtColor(cv2.imread('dados/lroc8k.jpg'),cv2.COLOR_BGR2RGB).astype(np.float32)/255; h=np.fromfile('dados/ldem16.img','<i2').reshape(2880,5760).astype(np.float32)*.5/1737400; return c,h
def pega(M,lon,lat,l0):
    H_,W_=M.shape[:2]; return cv2.remap(M,(((lon-l0)%360)/360*W_-.5).astype(np.float32),((90-lat)/180*H_-.5).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
def lua(Mp,fase,n,jan=(-1.0,1.0,-1.0,1.0),exag=1.):
    """fase: ângulo do Sol (0 = cheia, 90 = quarto crescente); jan: janela x0,x1,y0,y1 em raios lunares, já com o sul para cima"""
    cor_,alt=Mp; xs=np.linspace(jan[0],jan[1],n,dtype=np.float32); ys=np.linspace(jan[2],jan[3],n,dtype=np.float32); X,Y=np.meshgrid(xs,ys); X,Y=-X,Y; r2=X*X+Y*Y; Z=np.sqrt(np.clip(1-r2,0,1)); lon,lat=np.degrees(np.arctan2(X,Z)),np.degrees(np.arcsin(np.clip(Y,-1,1))); A=pega(cor_,lon,lat,-180); hh=pega(alt,lon,lat,0)*exag; Q=np.dstack([X,Y,Z])*(1+hh)[...,None]; gx=cv2.Sobel(Q,cv2.CV_32F,1,0,ksize=3); gy=cv2.Sobel(Q,cv2.CV_32F,0,1,ksize=3); N_=np.cross(gx,gy); N_/=np.linalg.norm(N_,axis=2,keepdims=True)+1e-12; N_*=np.sign((N_*Q).sum(2))[...,None]
    f=rad(fase); L=np.array([math.sin(f),.0,math.cos(f)],np.float32); mu=np.clip((N_*L).sum(2),0,1); so=np.ones((n,n),np.float32)
    if fase:
        for t in np.geomspace(.0016,.16,46):
            q=Q+L*t; r=np.linalg.norm(q,axis=2); lo,la=np.degrees(np.arctan2(q[...,0],q[...,2])),np.degrees(np.arcsin(np.clip(q[...,1]/r,-1,1))); d=(r-1)-pega(alt,lo,la,0)*exag; so=np.minimum(so,np.clip(d/(t*.012)+.5,0,1))
        I=mu*so/(mu+np.clip(Z,0,1)*.42+.05)*1.30
    else: I=.90+.10*Z
    A=np.clip(A,0,1)**(1.12 if fase else 1.22); return np.clip(A*I[...,None]*(1.42 if fase else 1.34),0,1.3),1-pas(1-2.4/n*2/(jan[1]-jan[0])*1.0,1.0,np.sqrt(r2))
def luas():
    Mp=mapas_lua()
    for nm,f in (('quarto',87),('cheia',0)):
        C,a=lua(Mp,f,1000,(-1.01,1.01,-1.01,1.01)); C=np.clip(C,0,1)**(.80 if f else .92)
        if f: C=C+np.array([.020,.025,.038])*(1-np.clip(C.max(2)*6,0,1))[...,None]
        salva('lua-'+nm,np.clip(C,0,1),a)
    C,a=lua(Mp,87,900,(-.36,.24,-.94,-.34)); y,x=np.mgrid[0:900,0:900]; r=np.hypot(x-450,y-450)/450; salva('lua-terminador',(np.clip(C,0,1)**.78+.012)*pas(.985,.955,r)[...,None],pas(1,.992,r))
if __name__=='__main__':
    A=sys.argv[1:] or ['panoramas','carta','oculares','luas']; [globals()[k]() for k in A]

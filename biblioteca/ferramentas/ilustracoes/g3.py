from g2 import *
C.clear()
V=Vector
def eixo(P,r=.013,ma=None): tubo(P,r,ma or talo())
MI=lambda:materia('#f2c230','#ffe685',rug=.8,nome='mi')
# ------------- inflorescências
def fl1(cor=('#d9478a','#f6b4d2'),f='obovada',**k): return petala(cor,f,**k)
def sep(): return folha(FORMA('lanceolada'),None,nome='sep',curva=.5,rede=0,grade=8)
def cacho(tipo):
    eixo([(0,0,-.08),(.01,0,.5),(0,0,1.0)],[.02,.016,.006]); p=fl1(); m=MI(); g=talo('#6fa040','#a8cc68'); N=22
    for i in range(N):
        t=i/N;z=.16+.8*t;a=i*2.39996;d=V((math.cos(a),math.sin(a)*.8-.15,.35)).normalized();b=V((0,0,z));l=(.2*(1-.62*t)) if tipo=='racemo' else .02;e=.13*(1-t*.45)
        if l>.05: tubo([b,b+d*l*.6+V((0,0,.01)),b+d*l],.0045,g)
        q=b+d*l
        if t<.62: flor(q,d-V((0,.55,0)),e,p,5,1.05,m,gira=a,base=g)
        else: bola(q,.034*(1-t*.55),materia('#c94f86','#e99abf',nome='bt') ,(1,1,1.25),seg=12)
    S(.48,1.2)
C['i_racemo']=lambda:cacho('racemo')
@cena
def i_espiga():
    eixo([(0,0,-.08),(.01,0,.5),(0,0,1.02)],[.018,.015,.008]); f=folha(FORMA('lanceolada'),'paralela',n=7,rede=0,nome='t',curva=.9); 
    for a in range(7): d=a*.9; poe(f,(0,0,-.07),(math.cos(d)*.9,math.sin(d)*.5-.1,.6),(-math.cos(d)*.5,-.8,.7),.42)
    g=materia('#7a8a3a','#a8b455',rug=.8); w=materia('#f3ecd0','#ffffff'); rn=np.random.default_rng(1)
    for i in range(170):
        t=i/170;a=i*2.39996;z=.42+.56*t;r=.04*math.sin(math.pi*(.12+.8*t))**.5;p=V((r*math.cos(a),r*math.sin(a),z));bola(p,.0165,g,(1,1,1.2),seg=8)
        if .25<t<.62 and math.sin(a)<.6: d=V((math.cos(a),math.sin(a),.1));q=p+d*.05;tubo([p,q],.0014,w,lados=1);bola(q,.008,w,(1.4,1,1),seg=6)
    S(.48,1.2)
def umbela(topo_plano):
    c=V((0,0,.3)); g=talo('#5f9a3c','#9ac860'); eixo([(0,0,-.1),(0,0,.3 if not topo_plano else .74)],[.017,.014]); p=fl1(('#5a62c8','#c6cdf6') if not topo_plano else ('#e79ab4','#fbdde7'),larg=None); m=MI() if not topo_plano else materia('#c94a5a','#e78a90'); c=c if not topo_plano else V((0,0,.2))
    N=26
    for i in range(N):
        k=(i+.5)/N;th=(1.42 if not topo_plano else 0)*math.sqrt(k);a=i*2.39996
        if topo_plano: x=.44*math.sqrt(k)*math.cos(a);y=.3*math.sqrt(k)*math.sin(a);b=V((0,0,.2+.42*(1-math.sqrt(k))));q=V((x,y,.82+.05*(1-k)));tubo([b,b*.4+q*.6+V((x*.18,y*.18,-.09)),q],.005,g);flor(q,(x*.5,-.75,.85),.115,p,5,1.2,m,gira=a)
        else: d=V((math.sin(th)*math.cos(a),math.sin(th)*math.sin(a),math.cos(th)));q=c+d*.44;tubo([c,c+d*.22+V((0,0,.02)),q],.0045,g);flor(q,d-V((0,.5,0)),.13,p,6,.75,m,gira=a,base=g)
    if not topo_plano:
        f=folha(FORMA('lanceolada'),None,nome='br',curva=.6,rede=0)
        for a in range(5): poe(f,c,(math.cos(a*1.26),math.sin(a*1.26),-.25),(0,-.5,1),.13)
    S(.36 if not topo_plano else .42,1.2)
C['i_umbela']=lambda:umbela(0); C['i_corimbo']=lambda:umbela(1)
def girassol(c,ax,e,N=34):
    p=petala(('#f0a200','#ffd83a'),FORMA('lanceolada'),curva=.35,luz=.35,nerv='#d98a00'); c=V(c);ax=V(ax).normalized()
    flor(c-ax*.02*e,ax,e,p,N//2,1.42);flor(c,ax,e*.92,p,N//2,1.3,gira=.18); ma=[materia('#3a1f10','#6b3d1c',rug=.8,nome='d1'),materia('#8a5418','#d9942a',rug=.8,nome='d2'),materia('#5f7a24','#9ab63c',rug=.7,nome='d3')]; u=ax.orthogonal().normalized();v=ax.cross(u); bola(c-ax*.05*e,.42*e,ma[0],(1,1,.25),q=ax.to_track_quat('Z','Y'))
    for i in range(420): k=i/420;r=.43*e*math.sqrt(k);a=i*2.39996;m=ma[2] if k<.12 else ma[0] if k<.6 else ma[1];bola(c+(u*math.cos(a)+v*math.sin(a))*r+ax*(.05*e*(1-k)+.012*e),(.0135 if k<.6 else .0165)*e,m,(1,1,1.5),seg=6,q=ax.to_track_quat('Z','Y'))
@cena
def i_capitulo():
    girassol((0,0,.62),(.05,-1,.12),.46); eixo([(0,.2,-.1),(.0,.16,.3),(0,.06,.6)],[.028,.026,.03]); f=folha(FORMA('cordada'),n=6,nome='gf',curva=.6,cor=('#2a6a24','#6fae40'),onda=.02); poe(f,(.02,.12,.12),(.9,-.2,.25),(0,-1,.4),.42);poe(f,(-.02,.12,.02),(-.9,-.2,.35),(0,-1,.4),.44); S(.5,1.24)
@cena
def i_panicula():
    eixo([(0,0,-.1),(.01,0,.4),(.02,0,1.06)],[.014,.01,.003]); g=talo('#a8a83c','#d6cc72'); s=materia('#d9b04a','#f3da8c',rug=.5,esc=20); rn=np.random.default_rng(3); f=folha(perfil(lambda y:min(1,(1-y)*2)**.8*min(1,.6+y*3),.035),'paralela',n=5,rede=0,nome='c',curva=1.3); poe(f,(0,0,.08),(-.7,-.1,.8),(.4,-1,.5),.6); poe(f,(0,0,-.02),(.7,-.1,.9),(-.4,-1,.5),.62)
    for i in range(15):
        t=i/15;a=i*2.39996;b=V((.01,0,.4+.6*t));L=.42*(1-.7*t);d=V((math.cos(a),math.sin(a)*.6-.1,.75)).normalized();P=[b+d*L*k-V((0,0,.55*L*k*k)) for k in (0,.35,.7,1)];tubo(P,[.004,.003,.002,.001],g,lados=2)
        for j in range(int(5+9*(1-t))): k=rn.uniform(.35,1);q=b+d*L*k-V((0,0,.55*L*k*k));w=V((rn.uniform(-.03,.03),rn.uniform(-.02,.02),-.02));tubo([q,q+w],.0012,g,lados=1);bola(q+w*1.4,.0135,s,(.8,.8,1.9),seg=10)
    S(.5,1.24)
@cena
def i_espadice():
    m=folha(suaviza(sim([(0,.13),(.1,.015),(.27,.0),(.43,.13),(.45,.36),(.33,.62),(.14,.87),(.03,.985),(0,1)])),'pena',n=6,ang=62,rede=.25,cor=('#a80c18','#e02a2c'),nerv='#d8363a',brilho=.08,luz=.12,relevo=1.8,curva=.35,dobra=.1,nome='esp',avesso=0); poe(m,(.0,.05,.32),(-.12,-.18,1),(.1,-1,.3),.78); eixo([(.06,.2,-.12),(.05,.14,.15),(.01,.06,.42)],[.014,.013,.012]); e=materia('#f2d27a','#fbf0c4',rug=.6)
    P=[V((-.005,-.0,.44)),V((.02,-.13,.58)),V((.05,-.17,.8))];tubo(P,[.024,.024,.014],e,lados=6)
    for i in range(210): t=i/210;p=(P[0]*(1-t)**2+P[1]*2*t*(1-t)+P[2]*t*t);a=i*2.4;r=.0235*(1-.35*t);bola(p+V((math.cos(a)*r,math.sin(a)*r*.8,math.sin(a)*r*.4)),.0052,e,seg=6)
    f=folha(FORMA('cordada'),n=6,nome='gf',curva=.6,cor=('#0f4a20','#2f8a34'),brilho=.2); poe(f,(.08,.22,.0),(.75,-.1,.35),(-.2,-1,.4),.44); poe(f,(-.02,.24,-.04),(-.8,-.1,.2),(.2,-1,.4),.42); S(.46,1.24)
@cena
def i_cimeira():
    g=talo(); p=fl1(('#e8a020','#ffe08a')); m=materia('#b84a1a','#e08a3a'); bt=materia('#d8a84a','#f0d48a'); eixo([(0,0,-.1),(0,0,.86)],[.018,.01]); flor((0,-.02,.9),(0,-.8,.6),.17,p,5,1.15,m,base=g); f=folha(FORMA('lanceolada'),n=8,nome='l',curva=.6)
    for z,L,e in ((.34,.46,.105),(.56,.3,.09)):
        for s in (-1,1):
            b=V((0,0,z));q=b+V((s*L*.72,-.03,L*.85));tubo([b,b+V((s*L*.55,-.01,L*.3)),q],[.011,.009,.006],g);flor(q+V((0,-.01,.02)),(s*.2,-.8,.6),e*1.25,p,5,1.05,m,base=g);poe(f,b,(s*.95,-.15,.1),(0,-1,.6),.2)
            c=b+V((s*L*.52,-.01,L*.42))
            for k in (-1,1): r=c+V((s*L*.12+k*.09,-.03,.13));tubo([c,r],.005,g);bola(r,.026,bt,(1,1,1.3),seg=14)
    S(.44,1.2)
# ------------- ovário e simetria
def meiaflor(infero):
    g=talo('#6ba03c','#a6cf66'); p=petala(('#d9478a','#f8bcd6'),curva=.6); pol=materia('#e9a81e','#ffd76a',rug=.7); vd='#8fbf52'; zo=.42 if not infero else .16; hr=.13; hh=.17
    ov=[(hr*math.sin(math.pi*t)**.75*(1-.18*(t-.5)),zo-hh+2*hh*t) for t in np.linspace(0,1,24)]; torno(ov,talo('#5f9a34','#94c456'),meia=1); placa(sim(ov),materia('#a9d070','#c8e596',rug=.7,sss=.1),y=0); cam=[(x*.62,zo+(z-zo)*.68) for x,z in ov]; placa(sim(cam),materia('#d7ecae','#eef8d6',rug=.7),y=-.006); ow=materia('#fdfbe8','#ffffff',rug=.5)
    tubo([(0,-.012,zo-hh*.66),(0,-.012,zo+hh*.66)],.011,g)
    for i in range(4):
        for s in (-1,1): z=zo-hh*.42+.055*i;tubo([(0,-.014,z),(s*.045,-.016,z+.004)],.003,g,lados=1);bola((s*.052,-.018,z+.005),.019,ow,(1.2,.8,.9),seg=14)
    topo=zo+hh; base=(zo-hh+.01) if not infero else topo-.01; tubo([(0,0,topo-.02),(0,0,topo+.28)],[.014,.011],g); bola((0,-.0,topo+.29),.026,g,(1.3,1.3,.8),seg=16); tubo([(0,0,-.16),(0,0,zo-hh+.02)],.02,g)
    for a in np.linspace(.15,math.pi-.15,5): d=V((math.cos(a),abs(math.sin(a))*.8,0));poe(p,(0,.02,base),d*.95+V((0,0,.62)),(-d.x*.6,-1,.5) if abs(d.x)<.6 else (-d.x,-.7,.9),.5)
    s_=sep(); [poe(s_,(0,.01,base),V((math.cos(a),abs(math.sin(a))*.6,-.1)),(0,-1,.8),.24) for a in (.1,1.1,2.0,3.04)]
    for s in (-1,-.55,.55,1): q=V((s*.24,.0 if abs(s)<1 else .02,base+.42));tubo([(s*.05,.0,base+.01),(s*.2,.0,base+.24),q],.0065,materia('#f3e6a8','#fff6d4'));bola(q,.026,pol,(.75,.75,1.7),seg=14)
    S(.36,1.2)
C['o_supero']=lambda:meiaflor(0); C['o_infero']=lambda:meiaflor(1)
@cena
def s_radial(): hibisco((0,.0,.5),(.0,-1,.06),.5,cor=('#e0457c','#f9a8c6')); f=folha(FORMA('ovada'),n=7,nome='a',curva=.4); [poe(f,(0,.12,.5),(math.cos(a),0,math.sin(a)),(0,-1,.1),.5) for a in (.9,2.4,4.2,5.4)]; S(.5,1.16)
@cena
def s_bilateral():
    c=V((0,0,.52)); f=dict(luz=.35,rede=0); st=petala(('#c050b8','#f3c2ee'),FORMA('lanceolada'),curva=.25,nerv='#a83ca0',nome='st'); pt=petala(('#c85ac0','#f6cdf2'),perfil(lambda y:(y**.6*(1-y)**.5)/.55,.36),curva=.3,onda=.04,nome='pt'); 
    for a in (90,212,328): poe(st,c,(math.cos(rad(a)),-.08,math.sin(rad(a))),(0,-1,.05),.52,)
    for s in (-1,1): poe(pt,c+V((0,-.02,0)),(s*.95,-.12,.3),(0,-1,0),.55)
    def pin(A,M,x,y,V_,bd,rn): k=np.exp(-((y-.35)/.2)**2-(x/.14)**2)[...,None];return A*(1-k)+lin('#ffd23a')*k,M
    lb=folha(suaviza(sim([(0,0),(.12,.05),(.3,.2),(.24,.42),(.42,.62),(.42,.85),(.22,1.0),(.05,.92),(0,.94)])),'leque',cor=('#8a0f6a','#d83aa8'),nerv='#6a0a50',n=31,ang=34,rede=0,curva=.8,onda=.06,nond=2,dobra=.55,brilho=.5,luz=.3,pinta=pin,nome='lb'); poe(lb,c+V((0,-.05,.0)),(0,-.42,-1),(0,-1,.35),.42)
    tubo([c+V((0,-.02,.0)),c+V((0,-.13,.03)),c+V((0,-.16,-.05))],[.03,.036,.022],materia('#f6d8f0','#ffffff')); bola(c+V((0,-.175,-.065)),.02,materia('#f2c230','#ffe685')); tubo([c,(0,.15,.3),(0.05,.2,-.2)],[.012,.012,.014],talo()); S(.5,1.16)
# ------------- frutos
def disco(P,ma,y,**k): return placa([(math.cos(a)*P,math.sin(a)*P) for a in np.linspace(0,2*math.pi,72,endpoint=False)],ma,y,**k)
Q=lambda cz=0,t=1.2:S(cz,t)
@cena
def f_caju():
    ma=materia('#d8301c','#f6a02a',rug=.22,esc=2.2,sss=.2,relevo=.1); torno([(0,.32),(.1,.33),(.17,.27),(.2,.1),(.24,-.08),(.22,-.22),(.1,-.3),(.03,-.32),(0,-.32)],ma); c=materia('#6e6250','#a3957c',rug=.6,esc=8,relevo=.5); tubo([(-.09,-.0,-.28),(-.12,-.0,-.37),(-.03,-.0,-.45),(.08,-.0,-.42),(.1,0,-.32)],[.045,.062,.07,.062,.035],c,lados=8); tubo([(0,0,.3),(.02,.02,.42),(.08,.05,.52)],[.018,.015,.018],materia('#7a6a3a','#a8985a')); f=folha(FORMA('obovada'),n=9,nome='a',curva=.4); poe(f,(.07,.05,.48),(.9,-.1,.1),(0,-1,.4),.4); poe(f,(.05,.05,.48),(-.9,-.1,.25),(0,-1,.4),.42); Q(.03,1.2)
def maca_perf(e=1.): return [(0,.24),(.05,.27),(.16,.32),(.3,.27),(.36,.08),(.33,-.13),(.22,-.29),(.1,-.325),(.04,-.3),(0,-.27)]
@cena
def f_maca():
    torno(maca_perf(),materia('#a3141c','#e8543a',rug=.2,esc=3,estica=(3,3,.5)),meia=1); from scipy.interpolate import PchipInterpolator as PI; R=np.array(maca_perf());s=np.linspace(0,1,len(R));t=np.linspace(0,1,60);P=np.stack([PI(s,R[:,0])(t),PI(s,R[:,1])(t)],1); placa(sim(P*.985),materia('#f6e7b4','#fdf6da',rug=.45,esc=5,sss=.25),0); m2=materia('#efdca0','#f7eac0',rug=.5); 
    mi=[(.0,.17),(.07,.13),(.14,.02),(.12,-.08),(.05,-.17),(0,-.19)]; placa(suaviza(sim(mi)),m2,-.006); ca=materia('#cdb070','#e3cd92',rug=.4); se=materia('#3a1c0e','#6b3a1e',rug=.25)
    for q in (-1,1): placa(suaviza([(q*.018,.07),(q*.07,.05),(q*.085,-.03),(q*.045,-.11),(q*.012,-.08)]),ca,-.012); o=bola((q*.045,-.022,-.02),.032,se,(.62,.5,1.25),seg=18); o.rotation_euler=(0,q*.25,0)
    tubo([(0,.02,.22),(.015,.02,.34),(.05,.0,.45)],[.012,.01,.016],materia('#5a3a1e','#8a6236')); f=folha(FORMA('ovada'),n=8,nome='a',curva=.5); poe(f,(.03,.02,.36),(.9,-.1,.45),(-.3,-1,.3),.3); Q(.04,1.0)
@cena
def f_morango(): morango((0,0,.34),.72); f=folha(FORMA('lanceolada'),n=5,nome='s',curva=1.1,rede=0); [poe(f,(0,0,.33),(math.cos(a),math.sin(a),.12),(0,-.3,1),.34) for a in np.linspace(0,6.28,12)[:-1]]; tubo([(0,0,.33),(.02,.0,.45),(.07,.02,.56)],.012,talo()); Q(.06,1.12)
def tomatinho(c,r,ma,sepl=1):
    c=V(c); solido(lambda u,v:(c.x+r*1.08*math.sin(math.pi*v)*math.cos(u)*(1+.02*math.cos(5*u)*math.sin(math.pi*v)),c.y+r*1.08*math.sin(math.pi*v)*math.sin(u),c.z+r*(.92*math.cos(math.pi*v)-.16*math.exp(-(v/.12)**2))),ma)
@cena
def f_baga():
    ma=materia('#c2160f','#e8372a',rug=.12,esc=3,sss=.25); tomatinho((-.17,.12,.02),.3,ma); f=folha(FORMA('lanceolada'),None,nome='s',curva=.8,rede=0); [poe(f,(-.17,.12,.26),(math.cos(a),math.sin(a),.05),(0,-.3,1),.2) for a in np.linspace(0,6.28,7)[:-1]]; tubo([(-.17,.12,.24),(-.16,.1,.36),(-.1,.1,.42)],.014,talo())
    c=(.2,-.12); disco(.29,ma,-.1,c=c,esp=.03,chanfro=.02); disco(.275,materia('#e8503a','#f58a6a',rug=.35,sss=.3),-.15,c=c); gel=materia('#d8341c','#f07a2a',rug=.1,sss=.3); se=materia('#f3dc9a','#fff2c8',rug=.3)
    for k in range(5):
        a=k*1.2566+.3; P=suaviza([(c[0]+rr*math.cos(a+da),c[1]+rr*math.sin(a+da)) for rr,da in ((.09,-.3),(.21,-.48),(.235,0),(.21,.48),(.09,.3),(.07,0))]); placa(P,gel,-.158)
        for j in range(7): b=a+(-.36+.12*j);rr=.15+.055*(j%2);bola((c[0]+rr*math.cos(b),-.17,c[1]+rr*math.sin(b)),.0165,se,(1.1,.5,.8),seg=10)
    Q(-.03,1.14)
def pessego(meia=1,c=(0,0),e=1.):
    P=[(e*.38*math.sin(a)*(1-.05*math.cos(a)),e*(.36*math.cos(a)-.05*math.exp(-(a/.3)**2))) for a in np.linspace(0,math.pi,40)]; ma=materia('#d8452a','#f6b04a',rug=.75,esc=2.4); tr=lambda P,k:[(c[0]+x*k,c[1]+z*k) for x,z in P]; o=torno([(x,z) for x,z in P],ma,meia=1); o.location=(c[0],0,c[1]); placa(sim([(x,z) for x,z in P]),materia('#f7b23c','#fdd37a',rug=.4,esc=4,sss=.3),0,c=c,e=.985); placa(sim(P),materia('#e8783a','#f5a052',rug=.4),-.004,c=c,e=.56); 
    solido(lambda u,v:(c[0]+e*(.155+.006*math.sin(u*9+v*14))*math.sin(math.pi*v)*math.cos(u),-.0+e*.09*math.sin(math.pi*v)*math.sin(u),c[1]+e*.21*math.cos(math.pi*v)),materia('#7a4322','#b87a48',rug=.8,esc=10,relevo=1.5)); placa([(e*.075*math.sin(a),e*.12*math.cos(a)) for a in np.linspace(0,6.28,40)[:-1]],materia('#5a2c14','#74401f'),-.088*e,c=c); bola((c[0],-.092*e,c[1]),.062*e,materia('#e9cf9a','#fbeccb',rug=.5),(.95,.35,1.55))
@cena
def f_drupa(): pessego(); tubo([(0,.02,.3),(.02,.02,.42)],[.014,.018],materia('#6a4a26','#94703f')); f=folha(FORMA('lanceolada'),n=13,nome='a',curva=.5); poe(f,(.01,.02,.36),(.9,-.1,.5),(-.3,-1,.3),.5); Q(.03,1.0)
@cena
def f_pomo(): solido(lambda u,v:(lambda R,z:(R*math.cos(u),R*math.sin(u),z))(*(lambda q:(float(np.interp(v,np.linspace(0,1,60),q[:,0])),float(np.interp(v,np.linspace(0,1,60),q[:,1]))))(MP)),materia('#a8121a','#eb5a34',rug=.14,esc=3,estica=(3,3,.6)),96,60); tubo([(0,-.0,.22),(.015,.0,.36),(.05,.0,.46)],[.012,.01,.016],materia('#5a3a1e','#8a6236')); f=folha(FORMA('ovada'),n=8,nome='a',curva=.5); poe(f,(.03,.0,.36),(.9,-.1,.45),(-.3,-1,.3),.32); Q(.05,1.0)
from scipy.interpolate import PchipInterpolator as _PI
_R=np.array(maca_perf());_s=np.linspace(0,1,len(_R));_t=np.linspace(0,1,60);MP=np.stack([_PI(_s,_R[:,0])(_t),_PI(_s,_R[:,1])(_t)],1)
@cena
def f_hesperidio():
    ma=materia('#e87a0a','#f8a72a',rug=.35,esc=40,relevo=.5,sss=.15); bola((-.16,.16,.06),.31,ma,seg=48); c=(.13,-.1); disco(.335,ma,-.08,c=c,esp=.03,chanfro=.02); disco(.325,materia('#fbefcf','#fffaf0',rug=.7),-.132,c=c); go=materia('#f08a10','#fcbf4a',rug=.12,esc=16,estica=(1,1,1),relevo=.5,sss=.4)
    for k in range(10): a=k*.6283;P=suaviza([(c[0]+r*math.cos(a+d),c[1]+r*math.sin(a+d)) for r,d in ((.045,0),(.17,-.225),(.272,-.255),(.288,0),(.272,.255),(.17,.225))]);placa(P,go,-.142,chanfro=.008)
    f=folha(FORMA('ovada'),n=8,nome='a',curva=.5,cor=('#124a1e','#3b8a30'),brilho=.2); poe(f,(-.16,.1,.35),(-.75,-.2,.5),(.2,-1,.3),.34); Q(.02,1.1)
@cena
def f_peponio():
    v=materia('#1d5a22','#5fa83e',rug=.25,esc=5,estica=(5,5,.4)); A=np.linspace(math.pi,2*math.pi,48); o=lambda r:[(r*math.cos(a),r*math.sin(a)+.18) for a in A]; placa(o(.5),v,0,esp=.07,chanfro=.012); placa(o(.475),materia('#e6f0c4','#f7fae2',rug=.5),-.078); placa(o(.44),materia('#d8202a','#f0545a',rug=.3,esc=9,sss=.4,relevo=.3),-.086); s=materia('#1a0f0a','#3a2214',rug=.15)
    for r,n in ((.35,9),(.24,6),(.13,3)):
        for i in range(n): a=math.pi+(i+.5)*math.pi/n;q=bola((r*math.cos(a),-.102,r*math.sin(a)+.18),.021,s,(.7,.45,1.2),seg=14);q.rotation_euler=(0,-(a+math.pi/2),0)
    Q(-.05,1.12)
@cena
def f_legume():
    P=lambda t:V((-.48+.96*t,0,.12*math.sin(math.pi*t)-.04)); ma=talo('#4f9a34','#8fcb58'); 
    def f(u,v): t=v;w=.1*math.sin(math.pi*min(1,.03+.97*t))**.4;p=P(t);return (p.x,p.y+.05*math.sin(u*.5+0)*w*10*.5+.02,p.z+w*1.15*math.cos(u*.5+math.pi*0)) 
    solido(lambda u,v:(P(v).x,.06*math.sin(math.pi*min(1,.03+.97*v))**.4*abs(math.sin(u)),P(v).z+.115*math.sin(math.pi*min(1,.03+.97*v))**.4*math.cos(u)),ma,60,50); N=[(P(t).x,P(t).z+q*.112*math.sin(math.pi*min(1,.03+.97*t))**.4) for q,T in ((1,np.linspace(0,1,40)),(-1,np.linspace(1,0,40))) for t in T]; placa(N,materia('#b9dd84','#d8efb0',rug=.4,sss=.2),.005,chanfro=.006); e=materia('#4a9a2a','#8fce4e',rug=.25,sss=.15); g=talo()
    for i in range(7): t=.14+.12*i;p=P(t);bola((p.x,-.03,p.z-.012),.058*(1-.35*abs(t-.5)),e,seg=32);tubo([(p.x,-.0,p.z+.1),(p.x,-.02,p.z+.04)],.006,g)
    tubo([(-.47,0,-.03),(-.56,.0,.03)],[.016,.012],talo()); s_=sep(); [poe(s_,(-.47,-.01,-.03),(.8,-.3,q),(0,-1,.2),.13) for q in (-.6,.0,.6)]; mola((-.5,0,.02),(-.2,-.1,1),.03,3,.2,talo('#7ab04a','#b5d870'),.004); Q(.03,1.2)
@cena
def f_capsula():
    ma=materia('#a89a62','#d6c892',rug=.6,esc=6,relevo=.3,estica=(5,5,.6)); torno([(0,-.27),(.07,-.26),(.2,-.16),(.25,.0),(.21,.15),(.12,.22),(.1,.23)],ma); solido(lambda u,v:((.21*math.sin(math.pi*.5*(1-v))*(1+.1*math.cos(10*u)))*math.cos(u),(.21*math.sin(math.pi*.5*(1-v))*(1+.1*math.cos(10*u)))*math.sin(u),.29+.05*v),ma,100,14); tubo([(0,0,.2),(0,0,.31)],.09,ma,lados=10); es=materia('#3a2e1c','#5a4a2e')
    for k in range(10): a=k*.6283+.3; bola((.115*math.cos(a),.115*math.sin(a),.25),.02,es,(1,1,.9),seg=10)
    for k in range(10): a=k*.6283; tubo([(0,0,.345),(.1*math.cos(a),.1*math.sin(a),.34),(.2*math.cos(a),.2*math.sin(a),.3)],.007,materia('#7a6a3c','#a08e58'),lados=2)
    tubo([(0,0,-.26),(.01,0,-.32),(.0,.0,-.6)],[.02,.013,.013],ma); rn=np.random.default_rng(4); s=materia('#22262e','#4a5260',rug=.6)
    for i in range(34): bola((.2+rn.normal()*.09+.0,-.05,-.02-abs(rn.normal())*.24-.12),.0095,s,(1.2,1,1),seg=8)
    Q(-.08,1.1)
def aq(c,L,w,rot=0,meia=0):
    ma=bpy.data.materials.new('aq'); im=np.zeros((8,256,3),np.float32); x=np.arange(256)/256*2*math.pi; k=(np.sin(x*9)>-.15)[None,:,None]; im[:]=np.where(k,.055,.9); ma.use_nodes=True; N=ma.node_tree.nodes; t=N.new('ShaderNodeTexImage'); t.image=imagem('aq',im); ma.node_tree.links.new(t.outputs[0],N['Principled BSDF'].inputs[0]); N['Principled BSDF'].inputs['Roughness'].default_value=.45
    nu,nv=72,30; o=solido(lambda u,v:(w*math.sin(math.pi*v**1.35)**.72*math.cos(u),w*.55*math.sin(math.pi*v**1.35)**.72*math.sin(u),L*(.5-v)),ma,nu,nv); uv=o.data.uv_layers.new(); 
    for l in o.data.loops: q=o.data.vertices[l.vertex_index].co; uv.data[l.index].uv=((math.atan2(q.y/.55,q.x)/(2*math.pi))%1,.5)
    o.location=c; o.rotation_euler=(0,rot,0)
@cena
def f_aquenio(): aq((-.17,.02,.02),.78,.19,-.12); aq((.2,-.05,-.06),.7,.17,.3); Q(0,1.1)
@cena
def f_cariopse():
    ma=materia('#e8920c','#fbc23a',rug=.18,esc=3,sss=.3); 
    for x,z,r,e in ((-.18,.03,-.15,1.),(.2,-.04,.22,.92)):
        o=solido(lambda u,v:(e*.25*(v**.55*(1-v**5)**.4*1.0)*math.cos(u)*(1-.08*math.cos(2*u)),e*.14*(v**.5*(1-v**5)**.4)*math.sin(u),e*(-.36+.68*v+.03*math.cos(u)**2*v)),ma,64,44); o.location=(x,0,z); o.rotation_euler=(0,r,0); g=bola((x+math.sin(r)*-.07,-.105*e,z-.07),.1*e,materia('#f8e6ae','#fff6d8',rug=.4),(.62,.35,1.5)); g.rotation_euler=(0,r,0); k=bola((x-math.sin(r)*.33*e,0,z-.34*e),.045*e,materia('#e9d9a8','#f8efcf',rug=.7),(1,.8,1)); 
    Q(0,1.1)
@cena
def f_samara():
    f=folha(suaviza([(-.03,0),(-.05,.2),(-.03,.5),(.02,.85),(.12,1.0),(.25,.93),(.29,.7),(.22,.4),(.1,.17),(.05,0)]),'leque',n=33,ang=30,rede=0,cor=('#b98a4a','#e6c58a'),nerv='#8a5f2c',curva=.3,luz=.5,dobra=.0,onda=.01,nome='asa'); m=materia('#8a5a2c','#c08a4a',rug=.5,relevo=.4)
    for q in (-1,1): o=poe(f,(q*.05,0,.17),(q*.95,-.05,-.42),(0,-1,.1),.62,esp=-q); bola((q*.075,-.0,.16),.082,m,(1.1,.6,.85))
    tubo([(0,0,.18),(0,0,.42)],[.012,.009],talo('#7a6a30','#a8984a')); Q(.05,1.2)
@cena
def f_agregado():
    ma=materia('#b8103a','#e8476a',rug=.16,esc=4,sss=.35); h=materia('#d8b06a','#f0d8a0')
    for j in range(11):
        t=j/10.5;R=.27*math.sin(math.pi*(.16+.8*t))**.75;z=.22-.5*t;n=max(3,int(2*math.pi*R/.092))
        for i in range(n):
            a=2*math.pi*(i+.5*(j%2))/n;p=V((R*math.cos(a),R*math.sin(a),z));bola(p,.056,ma,seg=18)
            if math.sin(a)<.3: tubo([p+V((math.cos(a),math.sin(a),0))*.05,p+V((math.cos(a)*.075,math.sin(a)*.075,.03))],.0018,h,lados=1)
    f=folha(FORMA('lanceolada'),n=5,nome='s',curva=.9,rede=0); [poe(f,(0,0,.27),(math.cos(a),math.sin(a),.3),(0,-.3,1),.3) for a in np.linspace(.3,6.58,6)[:-1]]; tubo([(0,0,.25),(.02,0,.45),(.06,.0,.55)],.012,talo()); Q(.06,1.1)
@cena
def f_multiplo():
    ma=materia('#b8660f','#eda52c',rug=.45,esc=9,relevo=.4,sss=.1); e_=materia('#6a4a1a','#8f7a2e',rug=.7); f=folha(perfil(lambda y:(1-y)**.7,.1,dentes('serra',14,.012),n=700),'paralela',n=7,rede=0,nome='c',cor=('#3f7a4a','#8fb86a'),curva=.9,dobra=.6)
    for j in range(12):
        t=j/11.;R=.21*math.sin(math.pi*(.17+.68*t))**.6;z=-.43+.56*t;n=11
        for i in range(n):
            a=2*math.pi*(i+.5*(j%2))/n
            if math.sin(a)>.45: continue
            p=V((R*math.cos(a),R*math.sin(a),z));w=V((math.cos(a),math.sin(a),0));bola(p,.064,ma,(1,1,.88),seg=14);tubo([p+w*.055,p+w*.085+V((0,0,.02))],[.014,.002],e_,lados=2)
    for i in range(30): k=i/30;a=i*2.4;th=.12+1.1*(1-k);poe(f,(0,0,.13+.05*k),(math.sin(th)*math.cos(a),math.sin(th)*math.sin(a),math.cos(th)),(-math.cos(a),-math.sin(a)-.2,.7),.3+.12*k)
    Q(.08,1.24)
# ------------- dispersão
@cena
def d_paraquedas():
    b=materia('#c9b88a','#e6d9b4'); w=materia('#a9a898','#c9c8ba',rug=.7); ac=materia('#6a5230','#98794a',rug=.7,relevo=.5); eixo([(-.22,.1,-.62),(-.23,.1,-.3),(-.2,.1,-.08)],.013); c0=V((-.2,.1,-.05)); bola(c0,.042,b)
    def pq(p,d,L,e,n=22):
        p=V(p);d=V(d).normalized();u=d.orthogonal().normalized();v=d.cross(u);q=p+d*L;tubo([p,q],.0022,w,lados=1);bola(p-d*.02,.012,ac,(.7,.7,2.3),seg=8,q=d.to_track_quat('Z','Y'))
        for i in range(n): a=i*2*math.pi/n;r=u*math.cos(a)+v*math.sin(a);k=q+r*e+d*e*.42;tubo([q,q+r*e*.6+d*e*.16,k],[.0024,.002,.0013],w,lados=1)
    for i in range(46):
        k=(i+.5)/46;ph=math.acos(1-1.75*k);a=i*2.39996;d=V((math.sin(ph)*math.cos(a),math.sin(ph)*math.sin(a),math.cos(ph)))
        if d.x>.35 and d.z>.0: continue
        pq(c0+d*.045,d,.15,.06,14)
    for p,d,L in (((.17,-.05,.12),(.12,-.05,1),.22),((.42,-.02,.42),(-.1,0,1),.2),((.3,.05,-.18),(.25,0,1),.18)): pq(p,d,L,.135,30)
    S(-.03,1.24)
@cena
def d_asas():
    def pin(A,M,x,y,V_,bd,rn): return A,M*np.clip(.55+.5*np.random.default_rng(1).random(M.shape)*0+.25*(1-bd),0,1)
    f=folha(suaviza([(0,0),(.12,.04),(.26,.22),(.36,.5),(.3,.8),(.12,.95),(-.05,.8),(-.1,.45),(-.08,.12)]),'leque',n=39,ang=42,rede=0,cor=('#bd9f68','#e2cf9f'),nerv='#8f7040',curva=.25,luz=.35,pinta=pin,nome='ap'); m=materia('#a87a3e','#d9ae6a',rug=.5,relevo=.3)
    for x,y,z,r,e in ((-.12,0,.2,.15,.52),(.2,-.1,-.22,-.35,.42)):
        for q in (-1,1): poe(f,(x+q*.05,y,z),(q*math.cos(r),-.05,math.sin(r)*q+.12),(0,-1,.1),e,esp=-q)
        o=bola((x,y-.01,z+.02),.095*e/.5,m,(1.25,.35,.95)); o.rotation_euler=(0,-r,0)
    S(0,1.24)
@cena
def d_animais():
    # sabiá-laranjeira
    co=materia('#6a5c4a','#8f7e66',rug=.85,esc=30,relevo=.5); pe=materia('#c8641c','#e8903a',rug=.85,esc=30,relevo=.5); cl=materia('#b8a88a','#d8cab0',rug=.85,esc=30,relevo=.4); bi=materia('#d8a020','#f0c850',rug=.3); pt=materia('#0c0a08','#1a1410',rug=.05); ol=materia('#e08a1a','#f0a83a')
    def elip(c,r,q,m): o=bola(c,1,m,r,seg=40); o.rotation_euler=(0,q,0); return o
    elip((0,0,.0),(.3,.19,.2),.35,co); elip((-.045,-.035,-.045),(.25,.17,.165),.45,pe); elip((-.2,-.01,.17),(.15,.13,.135),0,co); elip((-.235,-.04,.1),(.1,.1,.09),.4,cl)
    for q in (.012,-.02): solido(lambda u,v:(-.33-.15*v,-.02+.03*(1-v)*math.sin(u),.165+q-.03*v+.022*(1-v)*math.cos(u)),bi,20,8)
    bola((-.245,-.118,.2),.03,ol,(1,.5,1)); bola((-.247,-.13,.2),.021,pt); 
    fa=folha(FORMA('espatulada'),'paralela',n=9,rede=0,nome='pena',cor=('#4f4436','#7a6a54'),nerv='#a08e74',luz=.05,curva=.2,brilho=.8)
    for i in range(9): poe(fa,(-.08+.03*i,-.175+.006*i,.09-.008*i),(1,.02,-.42-.05*i),(.0,-1,.15),.3+.012*i)
    for i in range(5): poe(fa,(.2,.0+.01*i,-.05),(1,.0,-.38+.05*i),(0,-1,.3),.36)
    pn=materia('#a8784a','#c89a68'); tubo([(-.5,.05,-.28),(0,.0,-.3),(.55,.05,-.27)],[.03,.028,.024],materia('#5a4432','#8a6c4e',relevo=1.2))
    for x in (-.03,.05): tubo([(x,-.03,-.13),(x+.01,-.03,-.27)],.009,pn); [tubo([(x+.01,-.03,-.265),(x+.01+d,-.055,-.28)],.007,pn) for d in (-.05,-.02,.04)]
    r=materia('#7a0c2a','#c0244a',rug=.15,sss=.2); bola((-.5,-.02,.145),.032,r); g=talo()
    for x,z in ((.36,-.4),(.42,-.46),(.33,-.48),(.4,-.54),(.46,-.4),(.47,-.52)): bola((x,.0,z),.036,r,seg=20)
    tubo([(.42,.03,-.28),(.41,.03,-.38),(.4,.02,-.5)],.007,g); f=folha(FORMA('eliptica'),n=8,nome='a',curva=.5); poe(f,(.3,.04,-.28),(.5,-.2,.8),(0,-1,.3),.3); poe(f,(-.42,.04,-.28),(-.4,-.2,-.8),(0,-1,.3),.26); S(-.08,1.2)
@cena
def d_ganchos():
    m=materia('#7a5a2c','#b08a4c',rug=.6); e=materia('#a8803e','#d9b670',rug=.5)
    def bola_(c,r,n):
        c=V(c); bola(c,r*.55,m,(1,1,1.15))
        for i in range(n): k=(i+.5)/n;ph=math.acos(1-2*k);a=i*2.39996;d=V((math.sin(ph)*math.cos(a),math.sin(ph)*math.sin(a),math.cos(ph)));o=d.orthogonal().normalized();q=c+d*r;tubo([c+d*r*.5,q,q+d*r*.1+o*r*.05,q+d*r*.07+o*r*.13,q-d*r*.0+o*r*.13],[.0062,.0036,.003,.0024,.0012],e,lados=2)
    bola_((-.15,0,.1),.32,150); bola_((.27,-.08,-.24),.2,100); S(0,1.1)
def agua(z,larg=1.2,h=.3,cor=('#2a7fae','#5fb4d6'),alfa=.62):
    vs=[];nx,ny=60,20
    ma=bpy.data.materials.new('agua');ma.use_nodes=True;P=ma.node_tree.nodes['Principled BSDF'];P.inputs['Base Color'].default_value=rgba(cor[0]);P.inputs['Roughness'].default_value=.08;P.inputs['Alpha'].default_value=alfa;P.inputs['Specular IOR Level'].default_value=.7
    on=lambda x,y:z+.012*math.sin(x*14+y*9)+.007*math.sin(x*31-y*12)
    for j in range(ny+1):
        for i in range(nx+1): x=-larg/2+larg*i/nx;y=-.12+.6*j/ny;vs.append((x,y,on(x,y)))
    fs=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)];n=len(vs)
    for i in range(nx+1): vs.append((-larg/2+larg*i/nx,-.12,z-h))
    fs+=[(i,n+i,n+i+1,i+1) for i in range(nx)]; me=bpy.data.meshes.new('agua');me.from_pydata(vs,[],fs);me.shade_smooth();me.materials.append(ma);o=bpy.data.objects.new('agua',me);bpy.context.scene.collection.objects.link(o)
@cena
def d_agua():
    ma=materia('#6a4a28','#a87e4c',rug=.8,esc=4,relevo=1.2,estica=(7,7,1)); 
    o=solido(lambda u,v:((.31*math.sin(math.pi*v)**.85*(1+.06*math.cos(3*u)))*math.cos(u),(.29*math.sin(math.pi*v)**.85*(1+.06*math.cos(3*u)))*math.sin(u),.37*math.cos(math.pi*v)),ma); o.rotation_euler=(0,1.25,0); o.location=(-.05,.18,.06); f=folha(FORMA('linear'),'paralela',n=5,rede=0,nome='l',curva=.6); [poe(f,(.27,.15,.14),(q*.6+.35,-.1,1),(-.3,-1,.3),.5) for q in (-.6,-.1,.5)]; agua(-.02); S(.0,1.24)
@cena
def d_explosao():
    ma=materia('#a8803e','#d6b26c',rug=.5,esc=5,estica=(1,1,1)); s=materia('#3a2412','#6a4524',rug=.2); eixo([(-.52,.05,-.42),(-.4,.04,-.2),(-.3,.02,-.06)],[.015,.013,.013]); f=folha(FORMA('lanceolada'),'paralela',n=9,rede=0,nome='v',cor=('#8f9a3c','#d2c76a'),torce=5.5,curva=.7,dobra=.1,grade=40,luz=.15); poe(f,(-.3,.02,-.06),(.25,-.1,1),(.3,-1,.0),.62); poe(f,(-.3,.02,-.06),(1,-.1,-.1),(.1,-1,.4),.62)
    for i,(x,z) in enumerate(((-.05,.12),(.1,.24),(.24,.34),(.36,.3),(.18,.06),(.34,.1),(.47,.2),(.05,.4),(.5,.02))): o=bola((x,-.05,z),.031,s,(1.35,.7,1)); o.rotation_euler=(0,i,0); d=V((x+.25,0,z+.05)).normalized(); tubo([V((x,-.04,z))-d*.055,V((x,-.04,z))-d*.12],[.003,.0008],materia('#c9b48a','#dccba6'),lados=1)
    S(-.02,1.2)
# ------------- falta de nutrientes
def nut(nome,g,**k):
    uma(nome,lambda:el(),**{**kw,**k,'pinta':g})
def _mix(A,k,c): k=np.clip(k,0,1)[...,None]; return A*(1-k)+lin(c)*k
nut('k_ok',None)
nut('k_amarela',lambda A,M,x,y,V_,bd,rn:(_mix(A*1.0,np.full(M.shape,.82),'#e3cf3a'),M),nerv='#e9e48a')
nut('k_entre',lambda A,M,x,y,V_,bd,rn:(_mix(A,.88*(1-np.clip(gaussian_filter(V_,5)*3.2,0,1)),'#e8d63c'),M),nerv='#2f7a2a',rede=0,cor=('#1d5a24','#2f7a2a'))
def _borda(A,M,x,y,V_,bd,rn):
    d=distance_transform_edt(M>.5)/PX;r=gaussian_filter(rn.normal(size=M.shape),9);r/=abs(r).max();k=1-np.clip((d-.028-.02*r)/.02,0,1);A=_mix(A,.7*np.clip(1-(d-.05)/.05,0,1),'#d9c23a');return _mix(A,k,'#6e3f1a'),M
nut('k_borda',_borda)
nut('k_roxa',lambda A,M,x,y,V_,bd,rn:(_mix(A*.72,.85*np.clip((lambda r:.45+1.6*r)(gaussian_filter(rn.normal(size=M.shape),34)*34*1.7),0,1)+.35*(1-bd),'#5a2352'),M),cor=('#123c22','#2c6a34'))
def _ponta(A,M,x,y,V_,bd,rn): r=gaussian_filter(rn.normal(size=M.shape),14);r/=abs(r).max();k=np.clip((y-.72+.12*r)/.05,0,1);A=_mix(A,.7*np.clip((y-.45)/.25,0,1),'#cfcf58');return _mix(A,k,'#4a2a16'),M
uma('k_ponta',lambda:suaviza([(0,0),(.12,.08),(.24,.26),(.17,.42),(.24,.55),(.13,.72),(.16,.86),(.04,.97),(-.07,.84),(-.1,.7),(-.22,.6),(-.15,.44),(-.24,.3),(-.12,.1)]),n=6,cor=('#5c9a3a','#a8cc5a'),onda=.06,nond=2.6,torce=.6,curva=.9,relevo=2,pinta=_ponta)
# ------------- poda e sensitiva
def poda(cort):
    f=folha(FORMA('ovada'),n=7,nome='a',curva=.6)
    if not cort: haste(1.02,.017); [viradas(f,.08+.105*i,(0 if i%2 else math.pi)+.2*(i%3-1),.31-.018*i,.5,.04) for i in range(9)]; broto((0,0,1.02),f,5,.15); [bola((.018*(1 if i%2 else -1),-.005,.1+.105*i),.013,talo('#8fbf52','#c8e08a'),(1,1,1.5),seg=10) for i in range(8)]
    else:
        tubo([(0,0,-.05),(0,0,.52)],[.02,.017],talo()); tubo([(0,0,.515),(0,0,.527)],.0165,materia('#e2d6a4','#f4ecc8'),suave=0)
        for i in range(6):
            s=1 if i%2 else -1;z=.1+.075*i;L=.3+.03*i;d=V((s*.62,-.1 if i%3 else .1,.85)).normalized();b=V((0,0,z));P=[b,b+d*L*.5+V((s*.03,0,-.01)),b+d*L+V((0,0,.05))];tubo(P,[.011,.009,.006],talo())
            for j in range(4): t=.3+.2*j;p=P[0]*(1-t)**2+P[1]*2*t*(1-t)+P[2]*t*t;a=(0 if (i+j)%2 else math.pi);e=V((math.cos(a)*.9,-.2,.45));poe(f,p,e,(0,-.9,.6),.21)
            broto(P[2],f,4,.12)
    S(.48,1.2)
C['p_gema']=lambda:poda(0); C['p_poda']=lambda:poda(1)
def sensitiva(fecha):
    f=folha(perfil(lambda y:math.sin(math.pi*y)**.4,.15),None,nome='s',curva=.2,rede=0,cor=('#2c7a2c','#76b84a'),grade=5); m=materia('#8a4a3a','#b8786a'); tubo([(-.1,.03,-.12),(-.06,.02,.3),(-.12,.02,.9)],[.016,.014,.008],m)
    for (x,z),s,L in (((-.075,.22),1,.34),((-.075,.5),1,.3),((-.09,.68),-1,.24),((-.075,.34),-1,.24)):
        b=V((x,0,z));d=V((s,-.1,.5 if not fecha else -.75)).normalized();q=b+d*L*.62;tubo([b,b+d*L*.3,q],[.009,.007,.006],m);bola(b+d*.012,.014,m,seg=10)
        for a in (-.62,-.2,.2,.62):
            a=a*(1 if not fecha else .32);w=V((d.x*math.cos(a)-d.z*math.sin(a),-.12,d.x*math.sin(a)+d.z*math.cos(a))).normalized();N=15;n=V((0,-1,.25));sd=w.cross(n).normalized();LL=L*1.02;tubo([q,q+w*LL],[.004,.002],m,lados=2)
            for j in range(1,N): 
                for k in (-1,1): poe(f,q+w*LL*j/N,(sd*k+w*.15) if not fecha else (sd*k*.16+w+V((0,-.35,0))),n if not fecha else sd*k,.1*L/.34*(1-.3*j/N))
    fi=materia('#d87ab8','#f6c6e6'); c=V((-.13,-.03,.98))
    for i in range(120): k=(i+.5)/120;ph=math.acos(1-2*k);a=i*2.4;d=V((math.sin(ph)*math.cos(a),math.sin(ph)*math.sin(a),math.cos(ph)));tubo([c,c+d*.075],.0013,fi,lados=1);bola(c+d*.077,.0032,materia('#fff3d0'),seg=5) if i%4==0 else 0
    S(.46,1.2)
C['p_aberta']=lambda:sensitiva(0); C['p_fechada']=lambda:sensitiva(1)
# ------------- carnívoras
@cena
def x_dioneia():
    def pin(A,M,x,y,V_,bd,rn): return _mix(A,np.clip(1.15-np.hypot(x*1.3,(y-.5))*2.6,0,1)**.7,'#c41a34'),M
    lb=folha(suaviza([(0,0),(.22,.02),(.42,.2),(.5,.5),(.42,.8),(.22,.98),(0,1.),(-.02,.5)]),'leque',n=21,ang=60,rede=0,cor=('#7fae3a','#c0da70'),nerv='#a0b850',dobra=0,curva=.0,brilho=.35,luz=.3,pinta=pin,nome='lob'); d=talo('#9ac04a','#d6e68a'); pc=folha(suaviza(sim([(0,0),(.05,.05),(.1,.3),(.2,.75),(.14,.95),(0,1.)])),'pena',n=7,nome='pc',cor=('#3f8a2c','#8fc84a'),curva=.7,rede=.3)
    def arm(b,ang,L,ab,e):
        b=V(b);w=V((math.sin(ang),-.25,math.cos(ang))).normalized();n=V((-math.sin(ang)*.3,-1,.55)).normalized();o=poe(pc,b,w,n,L);q=b+w*L*.94-n*.28*L*L
        ax=w; s=ax.cross(n).normalized(); nn=s.cross(ax).normalized()
        for k in (-1,1):
            sd=(s*k*math.sin(ab)+nn*math.cos(ab)).normalized(); face=(nn*math.sin(ab)-s*k*math.cos(ab)).normalized(); M=Matrix((sd*1,ax,sd.cross(ax) if k>0 else ax.cross(sd))).transposed().to_4x4(); M.translation=q; c=bpy.data.objects.new('l',lb.data); c.matrix_world=M@Matrix.Scale(e,4); bpy.context.scene.collection.objects.link(c)
            for i in range(15): a=-1.25+2.5*i/14;p=q+ax*e*(.5+.5*math.sin(a))+sd*e*(.5*math.cos(a));tubo([p,p+(sd*.8+face*.5+ax*math.sin(a)*.4)*e*.26],[.0055*e/.3,.001],d,lados=2)
            for i in range(3): p=q+ax*e*(.35+.15*i)+sd*e*(.2+.06*(i%2));tubo([p,p+face*.05*e/.3],.0014,materia('#6a0a1a'),lados=1)
    terra(1.0,.13,pedras=3,cor=('#3a2f1f','#6a5a3a')); arm((0,.03,0),0,.5,.62,.34); arm((-.03,.0,0),-.85,.42,.8,.28); arm((.03,.0,0),.85,.44,.45,.28); arm((0,-.03,0),-1.35,.3,.95,.2); arm((0,-.03,0),1.4,.3,.9,.2)
    S(.34,1.16)
@cena
def x_nepentes():
    ma=materia('#a82a22','#a8bb4c',rug=.35,esc=3.2,sss=.1); pr=materia('#7a1418','#c03a30',rug=.12,esc=20,estica=(1,1,1)); torno([(.02,-.5),(.1,-.46),(.17,-.34),(.18,-.18),(.13,.0),(.125,.14),(.15,.24)],ma); torno([(.145,.24),(.12,.1),(.12,-.1),(.0,-.2)],materia('#5a1a14','#7a3a24')); disc=torno([(0,-.17),(.08,-.17),(.125,-.171)],materia('#8fae5a','#a8c070',rug=.05)) 
    for i in range(70): a=2*math.pi*i/70;w=V((math.cos(a),math.sin(a),0));c=V((0,0,.24))+w*.155;tubo([c+w*-.03,c+V((0,0,.028))-w*.01,c+w*.03+V((0,0,.01)),c+w*.034-V((0,0,.02))],.0082,pr,lados=2)
    t=folha(FORMA('ovada'),'pena',n=5,ang=40,rede=.4,nome='tp',cor=('#8a9a34','#c25a3a'),curva=-.6,dobra=-.2,luz=.3); poe(t,(0,.15,.25),(.1,-.75,.55),(0,.45,1),.34); g=talo('#7a9a3a','#a8c060'); tubo([(0,.02,-.5),(.12,.06,-.6),(.26,.08,-.42),(.28,.08,.0),(.33,.06,.32),(.285,.03,.535)],[.015,.011,.009,.008,.008,.009],g); f=folha(FORMA('lanceolada'),'paralela',n=7,rede=.3,nome='l',cor=('#2c752a','#74b045'),curva=-.35); poe(f,(-.56,.12,.64),(1,-.12,-.18),(.15,-1,.55),.88); S(.06,1.36)
@cena
def x_drosera():
    g=materia('#b8c04a','#d86a4a',rug=.4,esc=6); vg=materia('#7fa838','#b9cc58',rug=.4,esc=6); v=materia('#d81a3a','#f0566a',rug=.35); go=bpy.data.materials.new('go');go.use_nodes=True;P=go.node_tree.nodes['Principled BSDF'];P.inputs['Base Color'].default_value=(1,.55,.6,1);P.inputs['Roughness'].default_value=.02;P.inputs['Transmission Weight'].default_value=.7;P.inputs['IOR'].default_value=1.33
    terra(1.0,.1,pedras=2,cor=('#3a2f1f','#6a5a3a'))
    for a,L,e in ((-1.2,.42,.1),(-.62,.52,.13),(.0,.56,.15),(.62,.52,.13),(1.2,.42,.1),(-.3,.3,.09),(.34,.28,.09)):
        d=V((math.sin(a),-.3,math.cos(a)+.05)).normalized();b=V((0,.03,0));q=b+d*L;tubo([b,b+d*L*.5+V((0,0,.02)),q],[.012,.01,.011],g);n=V((math.sin(a)*.25,-1,.45)).normalized();u=d;s=u.cross(n).normalized();n=s.cross(u).normalized();c=q+u*e*.8;bola(c,e,vg,(1,1,.2),q=n.to_track_quat('Z','Y'))
        for i in range(74): k=(i+.5)/74;r=e*math.sqrt(k);t=i*2.39996;w=u*math.cos(t)+s*math.sin(t);p=c+w*r+n*.18*e*math.sqrt(1-k);h=e*(.25+.75*k**2);z=p+(n*(1.05-k)+w*k*1.25)*h;tubo([p,p*.5+z*.5+n*.006,z],[.0028,.0022,.0018],v,lados=1);bola(z,.0082*e/.13,go,seg=10)
    S(.36,1.14)
@cena
def x_utricularia():
    agua(.34,1.14,.86,cor=('#4fa8cc','#a8d8e8'),alfa=.24); g=talo('#5f9a3a','#9ac85c'); tubo([(-.52,.05,.1),(-.1,.0,.02),(.5,.05,-.06)],[.01,.011,.009],g); tubo([(-.05,.02,.01),(-.04,.02,.3),(-.03,.02,.62)],[.01,.009,.007],g); pt=petala(('#f0b400','#ffe050'),perfil(lambda y:(y**.6*(1-y)**.45)/.6,.55),curva=.4)
    for x,z in ((-.03,.6),(.02,.5)): poe(pt,(x,-.02,z),(0,-.35,-1),(0,-1,.2),.15);poe(pt,(x,-.01,z),(0,-.2,1),(0,-1,.1),.12)
    ma=bpy.data.materials.new('u');ma.use_nodes=True;P=ma.node_tree.nodes['Principled BSDF'];P.inputs['Base Color'].default_value=rgba('#a9c25a');P.inputs['Roughness'].default_value=.15;P.inputs['Alpha'].default_value=.72;P.inputs['Subsurface Weight'].default_value=.2; rn=np.random.default_rng(3); bo=materia('#7a2a34','#b0505a')
    for i in range(24):
        t=i/23;x=-.5+1.0*t;z=.1-.16*t;s=1 if i%2 else -1;q=V((x+rn.uniform(-.03,.03),rn.uniform(-.06,.04),z+s*rn.uniform(.12,.24)));tubo([(x,.03,z),q*.5+V((x,.03,z))*.5+V((.02,0,0)),q],[.004,.003,.0018],g,lados=2)
        for k in range(5): w=V((rn.uniform(-.09,.09),rn.uniform(-.03,.03),s*rn.uniform(.0,.09)));tubo([q*.6+V((x,.03,z))*.4,q*.75+V((x,.03,z))*.25+w],[.002,.001],g,lados=1)
        if i%2==0 or i%5==0: r=.045 if i%4 else .06;b=q+V((.02,-.05,-.02*s));bola(b,r,ma,(1.15,.8,1),seg=24);[tubo([b+V((-r,-.0,.01*k)),b+V((-r*1.9,-.01,.035*k))],[.002,.0007],bo,lados=1) for k in (-1,0,1)];bola(b+V((-r*.95,-.01,0)),r*.3,bo,(.4,.8,1),seg=10)
    S(.13,1.26)
# ------------- propagação
def vidro(r,z0,z1,x=0):
    ma=bpy.data.materials.new('vd');ma.use_nodes=True;P=ma.node_tree.nodes['Principled BSDF'];P.inputs['Base Color'].default_value=(.85,.95,1,1);P.inputs['Roughness'].default_value=.03;P.inputs['Alpha'].default_value=.1;P.inputs['Specular IOR Level'].default_value=1;o=torno([(0,z0),(r*.9,z0),(r*.94,z0+.02),(r,z1),(r*.965,z1),(r*.9,z0+.035),(0,z0+.035)],ma);return o
@cena
def m_estaca():
    vidro(.21,-.1,.5); w=bpy.data.materials.new('w');w.use_nodes=True;P=w.node_tree.nodes['Principled BSDF'];P.inputs['Base Color'].default_value=rgba('#8fcbe6');P.inputs['Alpha'].default_value=.16;P.inputs['Roughness'].default_value=.04;torno([(0,-.062),(.185,-.062),(.196,.36),(0,.362)],w)
    tubo([(.02,.0,.02),(-.01,.0,.4),(.04,.0,.9)],[.017,.016,.011],talo('#5f8f3a','#93bf5c')); rn=np.random.default_rng(2)
    for i in range(16): z=.03+.012*i;s=1 if i%2 else -1;tubo([(.018,0,z),(.018+s*rn.uniform(.04,.09),-.02,z-.03),(.018+s*rn.uniform(.06,.15),rn.uniform(-.06,.04),z-rn.uniform(.06,.1)-.0)],[.004,.003,.001],RZ(),lados=2)
    f=folha(FORMA('cordada'),n=6,ang=60,nome='j',curva=.6,cor=('#2a7a2a','#8cc84b'),brilho=.22); [viradas(f,z,a,e,.5,.07) for z,a,e in ((.52,.1,.34),(.62,math.pi-.1,.34),(.76,.5,.28),(.82,math.pi-.6,.26))]; poe(f,(.04,0,.88),(.2,-.1,1),(0,-1,.2),.26); S(.5,1.3)
@cena
def m_alporquia():
    ca=materia('#6a5038','#a0805c',rug=.85,relevo=1,esc=9); tubo([(-.62,.1,-.02),(-.1,.03,.14),(.5,.0,.44)],[.036,.031,.018],ca); mu=materia('#5a4a22','#8f8038',rug=1,esc=16,relevo=2.6); c=V((-.04,.03,.165)); q=V((.6,-.02,.27)).normalized().to_track_quat('Z','Y'); bola(c,.13,mu,(1,1,1.6),q=q,seg=40); pl=bpy.data.materials.new('pl');pl.use_nodes=True;P=pl.node_tree.nodes['Principled BSDF'];P.inputs['Base Color'].default_value=(.9,.95,1,1);P.inputs['Alpha'].default_value=.05;P.inputs['Roughness'].default_value=.1;bola(c,.145,pl,(1,1,1.62),q=q,seg=40); d=V((.6,-.02,.27)).normalized();u=d.orthogonal().normalized();v=d.cross(u);b=materia('#c9b27a','#e6d4a4')
    for k in (-.2,.215): p=c+d*k;tubo([p+(u*math.cos(a)+v*math.sin(a))*.047 for a in np.linspace(0,6.6,24)],.0075,b); 
    rn=np.random.default_rng(8)
    for i in range(16): a=i*2.4;w=u*math.cos(a)+v*math.sin(a);k=rn.uniform(-.13,.13);tubo([c+d*k+w*.1,c+d*(k+.04)+w*.128,c+d*(k+.07)+w*.13],[.0035,.003,.0012],RZ(),lados=2)
    f=folha(FORMA('eliptica'),n=9,nome='a',curva=.6,cor=('#124a1e','#3b8a30'),brilho=.25)
    for (x,z),(a,b_) in (((.28,.32),(.3,1)),((.34,.35),(.6,-.8)),((.42,.4),(.1,1)),((.48,.42),(1,.3)),((.48,.42),(.8,-.5)),((.5,.44),(.7,1))): poe(f,(x,.01,z),(a,-.15,b_),(0,-1,.35),.34)
    S(.22,1.3)
@cena
def m_enxertia():
    ca=materia('#7a6248','#a88a66',rug=.85,relevo=.9,esc=9); cb=talo('#6a8a44','#94b466'); tubo([(0,.02,-.12),(0,.02,.32)],[.05,.046],ca,suave=0,lados=8); tubo([(0,.02,.36),(.0,.02,.6),(.03,.02,.95)],[.034,.03,.02],cb); solido(lambda u,v:(.05*(1-v)*math.cos(u)*1.0+.034*v*math.cos(u),.02+(.05*(1-v)+.034*v)*math.sin(u),.31+.06*v),materia('#cfe08a','#e8f0b8')); fi=materia('#e9e4d2','#ffffff',rug=.5)
    for i in range(13): z=.255+.0135*i;r=.054-.0012*i;tubo([(r*math.cos(a),.02+r*math.sin(a),z+.012*math.sin(a+i)) for a in np.linspace(0,6.29,22)],.0072,fi,lados=2)
    f=folha(FORMA('ovada'),n=8,nome='a',curva=.6,cor=('#1a5a24','#4f9a36'),brilho=.25); [viradas(f,z,a,e,.5,.04) for z,a,e in ((.62,.1,.32),(.7,math.pi-.1,.32),(.82,.5,.28),(.88,math.pi-.6,.26))]; broto((.03,.02,.93),f,4,.18); tubo([(.03,.02,.05),(.14,-.02,.1),(.17,-.02,.13)],[.02,.016,.014],ca); tubo([(.17,-.02,.13),(.176,-.02,.136)],.0135,materia('#e2d0a0','#f0e4c0'),suave=0); S(.44,1.24)
@cena
def m_divisao():
    for x,s in ((-.27,-1),(.27,1)):
        f=folha(perfil(lambda y:min(1,(1-y)*2.2)**.8*min(1,.6+y*2),.055),'paralela',n=7,rede=0,nome='es',cor=('#1f5e34','#7da95a'),nerv='#c8cf7a',curva=.35,dobra=.4,onda=.01); rn=np.random.default_rng(5+s)
        for i in range(8): a=(i/7-.5)*1.1+s*.1;poe(f,(x+a*.05,.03-.01*(i%3),.02),(a,-.1,1.1),(rn.uniform(-.4,.4),-1,.15),rn.uniform(.5,.78))
        bola((x,.03,-.0),.075,materia('#a8905a','#d0bc84',rug=.8,relevo=.5),(1.2,.9,.8)); o=terra_bola=bola((x,.05,-.12),.13,materia('#4a2f1c','#7d5a3a',rug=1,esc=9,relevo=2.4),(1.15,.8,.95),seg=40); raizes((x,-.05,-.06),18,.36,.95,.005,RZ(),y=-.07,ram=1,sem=9+s)
    S(.2,1.3)
# ------------- biomas (deitados, 4:3)
def arv(p,h,cop,ma,tr,esp=.03,torto=0,sem=1,n=26,ch=1.):
    x,y,z=p;rn=np.random.default_rng(sem);P=[(x,y,z-.02),(x+torto*.4*h,y,z+h*.35),(x-torto*.2*h,y,z+h*.65)];tubo(P,[esp*h*1.4,esp*h,esp*h*.8],tr)
    t=V(P[2])
    for k in range(5): a=k*1.256+sem;q=t+V((math.cos(a)*cop*.7,math.sin(a)*cop*.4,h*.2*rn.uniform(.6,1.2)));tubo([t,t*.5+q*.5+V((0,0,-.02*h)),q],[esp*h*.6,esp*h*.4,esp*h*.2],tr,lados=3)
    for i in range(n): a=i*2.4;r=cop*math.sqrt((i+.5)/n);c=t+V((r*math.cos(a),r*.55*math.sin(a),h*.3*ch*(1-.75*(r/cop)**2)+rn.uniform(-.02,.03)*h));o=bola(c,cop*rn.uniform(.26,.36),ma,(1,.9,.72),seg=16)
def copa(a,b): return materia(a,b,rug=.9,esc=16,relevo=2.8,esc2=26,nome='copa')
B=lambda cz=.3,t=1.35:estudio(600,400,44,centro=(0,0,cz),tam=t)
def folhagem(ma_ob,f,n,e,rn): pass
@cena
def b_amazonia():
    terra(1.5,.16,frente=-.05,fundo=.9,cor=('#4a2f1c','#7a5a3a'),pedras=0); tr=materia('#7a6a58','#b0a08a',rug=.9,relevo=1,esc=8); rn=np.random.default_rng(3)
    for x,y,h,c,k in ((-.52,.6,.74,.17,('#1c5a24','#4f9a34')),(-.2,.7,.94,.22,('#17491e','#3f8a2e')),(.2,.65,.76,.18,('#246a28','#5fa83a')),(.5,.6,.86,.18,('#1a5222','#47902f')),(-.38,.35,.5,.14,('#2f7a2c','#74b843')),(.02,.4,.54,.15,('#1f5f26','#58a038')),(.38,.35,.5,.14,('#2c752a','#6db03f'))): arv((x,y,0),h,c,copa(*k),tr,.028,0,int(abs(x)*50),24,.7)
    coqueiro((-.6,.12,0),.34,.012,14,.22,.03,('#2a6f2a','#79b847')); coqueiro((.6,.12,0),.38,.012,14,.22,-.03,('#2a6f2a','#79b847')); f=folha(FORMA('cordada'),n=6,nome='j',curva=.8,cor=('#2a7a2a','#8cc84b'))
    for i in range(34): x=rn.uniform(-.7,.7);a=rn.uniform(-.8,.8);poe(f,(x,rn.uniform(-.02,.2),0),(a,-.2,.9),(-a*.3,-1,.7),rn.uniform(.1,.17))
    B(.42,1.5)
@cena
def b_cerrado():
    terra(1.5,.2,frente=-.05,fundo=.9,cor=('#8a3f1e','#c8743c'),pedras=8); tr=materia('#4f3d2c','#8f7458',rug=1,relevo=2.4,esc=7); arv((-.36,.35,0),.56,.24,copa('#4f7a2a','#9ab84a'),tr,.05,.32,3,17,.6); arv((.46,.5,0),.46,.19,copa('#5a7f2c','#a8bc50'),tr,.05,-.35,7,14,.6); arv((.08,.75,0),.4,.16,copa('#d89a08','#ffd83a'),tr,.04,.2,9,18,.7)
    for i in range(26): x=-.7+.056*i; capim((x,-.02+.3*((i*7)%5)/5,-.01),13,.2,.5,cor=('#a88a3a','#e6cc7a'),sem=i,l=.022)
    B(.27,1.5)
@cena
def b_atlantica():
    terra(1.5,.16,frente=-.05,fundo=1.1,cor=('#4a2f1c','#7a5a3a'),pedras=0,nivel=lambda x:.05*math.cos(x*3)); araucaria((-.32,.6,.03),.74,2,.5); araucaria((.36,.75,.03),.62,4,.4); tr=materia('#6a5a48','#a08e76',rug=.9,relevo=1,esc=8); arv((.05,.6,.03),.44,.17,copa('#1f5f26','#58a038'),tr); arv((.64,.5,.0),.42,.16,copa('#8a2a8a','#d878d0'),tr,sem=3); arv((-.64,.5,.0),.4,.16,copa('#e0a010','#ffe050'),tr,sem=4); f=folha(pinula(),'pena',n=13,ang=70,rede=0,nome='pin',cor=('#1f6a22','#6db53e'),curva=.35,grade=6)
    for x in (-.5,.12,.52):
        for a in (-1.1,-.5,.1,.7,1.2): fronde((x,.0,.04),(math.sin(a)*.8,-.12,math.cos(a)*.7+.3),(-math.sin(a)*.4,-1,.5),.2,f,N=11,e=.22)
    B(.33,1.5)
def cacto(p,h,r,ma,es):
    x,y,z=p
    def col(b,h,r):
        solido(lambda u,v:(b[0]+r*(1+.16*math.cos(8*u))*min(1,math.sqrt(max(0,1-max(0,(v-.92)/.08)**2)))*math.cos(u),b[1]+r*(1+.16*math.cos(8*u))*min(1,math.sqrt(max(0,1-max(0,(v-.92)/.08)**2)))*math.sin(u),b[2]+h*v),ma,96,40)
        for k in range(8):
            for j in range(int(h/.045)): a=k*math.pi/4;q=V((b[0]+r*1.16*math.cos(a),b[1]+r*1.16*math.sin(a),b[2]+.03+j*.045));[tubo([q,q+V((math.cos(a)*.022,math.sin(a)*.022,w))],[.0013,.0004],es,lados=1) for w in (-.012,.012)] if q.z<b[2]+h*.93 else 0
    col((x,y,z-.02),h,r)
    for s,zz,hh in ((-1,.34,.42),(1,.46,.36)): tubo([(x,y,z+h*zz),(x+s*r*2.4,y,z+h*zz-.01),(x+s*r*3.2,y,z+h*(zz+.1))],r*.72,ma,lados=8);col((x+s*r*3.2,y,z+h*(zz+.07)),h*hh,r*.72)
@cena
def b_caatinga():
    terra(1.5,.2,frente=-.05,fundo=.9,cor=('#a87a4c','#e0bb8a'),pedras=26); ma=materia('#3f7046','#7fa868',rug=.6,esc=6); es=materia('#e6dcc0','#fffaf0'); cacto((-.34,.25,0),.62,.036,ma,es); cacto((.5,.55,0),.5,.03,ma,es); tr=materia('#8a7a68','#c0b09a',rug=.9,relevo=.8); rn=np.random.default_rng(6)
    def seca(p,d,L,r,n):
        q=p+d*L;tubo([p,p*.5+q*.5+V((rn.uniform(-.02,.02),0,.01)),q],[r,r*.8,r*.6],tr,lados=3)
        if n: [seca(q,(d+V((rn.uniform(-.9,.9),rn.uniform(-.5,.5),rn.uniform(-.1,.6)))).normalized(),L*.72,r*.6,n-1) for _ in range(3)]
    seca(V((.12,.35,-.02)),V((.05,0,1)),.17,.018,4); f=folha(perfil(lambda y:(1-y)**.7,.1,dentes('serra',12,.015),n=500),'paralela',n=5,rede=0,nome='mc',cor=('#5a8a4a','#c87a5a'),curva=.8,dobra=.7)
    for x,y in ((-.05,.0),(.62,.05),(-.62,.02)): [poe(f,(x,y,0),(math.sin(t)*math.cos(a),math.sin(t)*math.sin(a),math.cos(t)),(-math.cos(a),-math.sin(a)-.2,.7),.17) for a,t in ((i*2.4,.25+1.1*i/20) for i in range(20))]
    B(.27,1.5)
@cena
def b_pampa():
    terra(1.5,.2,frente=-.05,fundo=1.4,cor=('#4f3a22','#86683e'),pedras=4,nivel=lambda x:.05*math.sin(x*3.2+.6)); n=lambda x:.05*math.sin(x*3.2+.6); rn=np.random.default_rng(2)
    f=folha(perfil(lambda y:min(1,(1-y)*2)**.8*min(1,.6+y*3),.028),'paralela',n=5,rede=0,nome='capim',cor=('#5a9a2c','#b4d25a'),curva=1.1,grade=10)
    for i in range(150): x=rn.uniform(-.73,.73);y=rn.uniform(-.04,1.2);capim((x,y,n(x)),9,.1,.6,f=f,sem=i)
    s=materia('#e9dcc0','#fff8ea',rug=.9); g=talo('#a8a050','#d6cc80')
    for i in range(26): x=rn.uniform(-.7,.7);y=rn.uniform(0,.5);h=rn.uniform(.2,.32);tubo([(x,y,n(x)),(x+.01,y,n(x)+h*.6),(x+.04,y,n(x)+h)],[.003,.0025,.002],g,lados=1);o=bola((x+.045,y,n(x)+h+.02),.012,s,(1,1,3.2),seg=10);o.rotation_euler=(0,.5,0)
    coqueiro((.44,.7,.0),.34,.026,16,.26,.02,('#5a8a7a','#a8c8a8')); p=petala(('#c03a9a','#f0a0dc')); m=MI()
    for i in range(12): x=rn.uniform(-.68,.68);y=rn.uniform(-.03,.15);z=n(x)+rn.uniform(.08,.14);tubo([(x,y,n(x)),(x,y,z)],.002,g,lados=1);flor((x,y,z),(0,-.7,.7),.034,p,6,1.2,m)
    B(.18,1.5)
@cena
def b_pantanal():
    terra(1.5,.14,frente=-.0,fundo=1.2,topo=-.1,cor=('#4a3a26','#7a6444'),pedras=0); agua(-.0,1.5,.16,cor=('#3a86a0','#6ab0c4')); tr=materia('#7a6a58','#b0a08a',rug=.9,relevo=1,esc=8); arv((-.46,.55,-.02),.56,.22,copa('#c03a8a','#f39ad0'),tr,.03,.05,2,24,.7); coqueiro((.42,.5,-.02),.5,.02,18,.26,.04); coqueiro((.62,.6,-.02),.38,.018,16,.22,-.03); arv((.08,.75,-.02),.4,.17,copa('#2f7a2c','#74b843'),tr,sem=5)
    al=folha(suaviza([(.5*math.sin(a),.5-.5*math.cos(a)) for a in np.linspace(.12,2*math.pi-.12,22)]+[(0,.45)]),'palma',centro=(0,.5),pontas=[(.46*math.sin(a),.5-.46*math.cos(a)) for a in np.linspace(.5,5.8,9)],n=3,nome='vr',cor=('#2f7a34','#82c258'),dobra=.0,curva=0); 
    for x,y,e in ((-.5,.0,.2),(-.28,.12,.16),(-.1,-.04,.22),(.16,.06,.18),(.38,-.03,.2),(.58,.1,.15)): poe(al,(x-e/2,y,.018),(1,.25,.0),(0,-.25,1),e)
    p=petala(('#e77ab0','#ffe6f2'),FORMA('lanceolada'),curva=-.3); [ (flor((x,y,.04),(0,-.25,1),.09,p,9,1.0,MI()),flor((x,y,.05),(0,-.25,1),.07,p,7,.55)) for x,y in ((-.09,-.06),(.4,-.05))]; f=folha(FORMA('orbicular'),n=5,nome='ag',cor=('#2f8a2c','#8fd04a'),curva=.3)
    for i in range(16): x=-.68+.02*i+(.95 if i>8 else 0);poe(f,(x,-.03+.01*(i%4),.0),(((i%5)-2)*.25,-.1,1),(0,-1,.4),.08)
    B(.25,1.5)
# ------------- pranchas grandes, com pontos para as legendas
def grava(n,larg,alt,cz,t,cx=0):
    import json; json.dump(dict(w=larg,h=alt,p={k:[round(((q[0]-cx)/t+.5)*larg if larg>=alt else ((q[0]-cx)/t*max(larg,alt)+larg/2),1),round((alt/2-(q[2]-cz)/t*max(larg,alt)),1)] for k,v in ANC.items() for q in v[:1]}),open(f'{AQ}/cru/{n}.json','w')); ANC.clear()
@cena
def P_hero():
    terra(1.0,.62,cor=('#5a3a22','#9a7248')); m=RZ(); tubo([(0,.02,.03),(.01,.02,-.18),(-.012,.02,-.38),(.008,.02,-.56)],[.03,.026,.014,.003],m); rn=np.random.default_rng(4)
    for i in range(20): z=-.05-.021*i;s=1 if i%2 else -1;L=.4*(1-i/27);tubo([(0,.02,z),(s*L*.45,.02,z-.03-rn.uniform(0,.03)),(s*L,.025,z-.1-rn.uniform(0,.05))],[.0075,.004,.0012],m,lados=2)
    haste(1.16,.02); f=folha(FORMA('ovada'),n=7,nome='a',curva=.55,cor=('#1f6426','#5dab3c')); 
    for z,a,e in ((.2,.05,.42),(.2,math.pi-.05,.42),(.46,.1,.4),(.46,math.pi-.1,.4),(.72,.15,.32),(.72,math.pi-.15,.32),(.96,.3,.22),(.96,math.pi-.3,.22)): viradas(f,z,a,e,.55,.07)
    broto((0,0,1.16),f,5,.13); hibisco((-.33,-.05,1.02),(-.35,-1,.25),.23); tubo([(0,0,.72),(-.16,.02,.9),(-.3,.02,1.0)],[.01,.009,.011],talo())
    tubo([(0,0,.6),(.14,-.05,.64),(.2,-.06,.58)],[.008,.007,.007],talo()); tomatinho((.2,-.06,.5),.075,materia('#c2160f','#e8372a',rug=.12,esc=3,sss=.25)); s_=sep(); [poe(s_,(.2,-.06,.57),(math.cos(a),math.sin(a),.05),(0,-.3,1),.075) for a in np.linspace(0,6.28,6)[:-1]]
    bola((-.026,-.012,.49),.016,talo('#8fbf52','#c8e08a'),(1,1,1.5),seg=12); L_=V((math.cos(.1),0,.55)).normalized()
    for n,p in dict(gema=(0,0,1.26),flor=(-.33,0,1.02),folha=(.3,0,.87),fruto=(.27,0,.5),no=(-.0,0,.46),gemaax=(-.03,0,.495),pec=(.05,0,.485),limbo=(-.3,0,.31),caule=(.01,0,.34),rp=(.0,0,-.3),rl=(.24,0,-.2),coifa=(.006,0,-.55)).items(): marca(n,*p)
    estudio(900,1240,64,centro=(0,0,.36),tam=2.0); grava('P_hero',900,1240,.36,2.0)
@cena
def P_folha():
    tubo([(-.52,.03,-.42),(-.5,.02,.1),(-.52,.03,.72)],[.03,.028,.024],talo()); f=folha(FORMA('ovada'),n=8,nome='a',curva=.25,cor=('#1a5c24','#58a53a'),dobra=.18,onda=.012,relevo=1.3); d=V((.9,-.08,.42)).normalized();b=V((-.5,.0,-.12)); q=b+d*.2; tubo([b,b+d*.05,q],[.026,.016,.013],talo()); poe(f,q-d*.0,d,(-.1,-1,.25),1.0); s_=folha(FORMA('lanceolada'),None,nome='es',curva=.4,rede=0,cor=('#4f9a35','#a8d068')); poe(s_,(-.485,-.03,-.13),(.35,-.3,1),(0,-1,0),.0001); poe(s_,(-.47,-.03,-.15),(.8,-.25,-.55),(0,-1,.3),.16); poe(s_,(-.52,-.03,-.13),(-.85,-.25,-.1),(0,-1,.3),.16); bola((-.455,-.02,-.035),.026,talo('#8fbf52','#c8e08a'),(1,1,1.6),seg=16)
    P=lambda t,w=0:tuple(q+d*t+V((-d.z,0,d.x))*w)
    for n,p in dict(apice=P(.99),margem=P(.62,.2),npri=P(.5),nsec=P(.4,.12),limbo=P(.45,-.13),pec=P(-.09),bainha=tuple(b+d*.03),gema=(-.455,0,-.02),estip=(-.38,0,-.21)).items(): marca(n,*p)
    estudio(1000,860,56,centro=(0,0,.15),tam=1.36); grava('P_folha',1000,860,.15,1.36)
@cena
def P_flor():
    g=talo('#5f9a3c','#9ac860'); p=petala(('#d8357a','#f7a9c8'),perfil(lambda y:(y**.55*(1-y)**.42)/.62,.36),curva=-.35,onda=.03,nerv='#c02a68',luz=.35); pol=materia('#e08a14','#f9c43a',rug=.7,esc=30,relevo=.6); zo=.12; hr=.15; hh=.2
    tubo([(0,.02,-.62),(0,.02,-.3)],[.03,.032],g); torno([(.03,-.32),(.1,-.27),(.17,-.18),(.16,-.12),(0,-.11)],talo('#6fa044','#a5cc6c'),meia=1); placa(sim([(0,-.33),(.035,-.32),(.1,-.27),(.165,-.18),(.155,-.13),(0,-.12)]),materia('#b8d884','#d6eaae',rug=.6),0)
    ov=[(hr*math.sin(math.pi*min(1,.03+.97*t))**.7*(1-.35*(t-.4)),zo-.24+2*hh*t) for t in np.linspace(0,1,28)]; torno(ov,talo('#5f9a34','#94c456'),meia=1); placa(sim(ov),materia('#a4cc68','#c4e28e',rug=.6,sss=.1),-.004); placa(sim([(x*.66,-.12+(z+.12)*.76+.05) for x,z in ov]),materia('#dcefb8','#f0f9da',rug=.7),-.012); ow=materia('#fffdf0','#ffffff',rug=.4)
    tubo([(0,-.02,-.05),(0,-.02,.2)],.012,g)
    for i in range(4):
        for s in (-1,1): z=-.04+.062*i;tubo([(0,-.022,z),(s*.05,-.024,z+.005)],.0035,g,lados=1);bola((s*.06,-.028,z+.006),.024,ow,(1.2,.8,.9),seg=18)
    tubo([(0,0,.25),(0,0,.56)],[.024,.017],talo('#a8cc6c','#d6eaa4')); [bola((.04*math.cos(a),.04*math.sin(a)*.6,.585),.034,materia('#c8dc6a','#eef4b0',rug=.6,esc=30,relevo=.8),seg=18) for a in np.linspace(0,6.28,6)[:-1]]; bola((0,0,.585),.04,materia('#c8dc6a','#eef4b0'))
    for i in range(9): bola((.05*math.cos(i*2.4),-.035,.605+.02*math.sin(i*2.4)),.0095,pol,seg=10)
    for a in np.linspace(.0,math.pi,5): d=V((math.cos(a),abs(math.sin(a))*.8,0)); poe(p,(d.x*.1,.03+d.y*.1,-.13),d*(.95 if abs(d.x)>.5 else .5)+V((0,.05,.85)),((-d.x,-.95,.5) if abs(d.x)>.3 else (0,-1,.1)),1.0)
    s_=folha(FORMA('lanceolada'),n=9,nome='se',curva=.35,cor=('#2f7a2a','#7cbc4c')); [poe(s_,(math.cos(a)*.13,.03,-.17),(math.cos(a),abs(math.sin(a))*.5-.12,.28),(-math.cos(a)*.3,-1,.7),.5) for a in (.05,math.pi-.05)]; [poe(s_,(math.cos(a)*.1,.06,-.17),(math.cos(a),.6,.35),(0,-1,.7),.42) for a in (1.1,2.0)]
    fl=materia('#f3e2a0','#fff5d0'); 
    for x,h in ((-.3,.46),(-.19,.5),(.19,.5),(.3,.46)): tubo([(x*.42,-.0,-.12),(x*.9,-.02,.2),(x,-.03,h)],[.011,.009,.007],fl); [bola((x+k*.017,-.04,h+.03),.03,pol,(.62,.6,1.9),seg=18) for k in (-1,1)]
    [bola((s*.125,-.02,-.125),.026,materia('#e8b830','#ffe27a',rug=.2),(1.2,.8,.7),seg=16) for s in (-1,1)]
    for n,q in dict(petala=(.5,0,.6),antera=(.31,0,.5),polen=(.05,0,.61),filete=(.27,0,.22),estigma=(-.03,0,.6),estilete=(0,0,.42),ovario=(-.12,0,.05),ovulo=(.065,0,.03),sepala=(-.36,0,-.08),nect=(-.125,0,-.125),recep=(.08,0,-.24),pedic=(.0,0,-.5)).items(): marca(n,*q)
    estudio(1100,1100,64,centro=(0,0,.17),tam=1.72); grava('P_flor',1100,1100,.17,1.72)
@cena
def P_drupa():
    pessego(e=1.15); tubo([(0,.02,.34),(.02,.02,.47)],[.015,.02],materia('#6a4a26','#94703f')); f=folha(FORMA('lanceolada'),n=13,nome='a',curva=.5); poe(f,(.01,.02,.4),(-.9,-.1,.35),(.3,-1,.3),.5)
    for n,q in dict(epi=(.41,0,.13),meso=(.3,0,.02),endo=(.15,0,-.05),sem=(.03,0,-.09)).items(): marca(n,*q)
    estudio(900,860,56,centro=(0,0,.06),tam=1.08); grava('P_drupa',900,860,.06,1.08)
@cena
def P_tronco():
    H=1400; g=np.mgrid[0:H,0:H].astype(np.float32); y,x=(g[0]/H-.5)*2,(g[1]/H-.5)*2; rn=np.random.default_rng(3); ru=gaussian_filter(rn.normal(size=(H,H)),60);ru/=abs(ru).max(); a=np.arctan2(y,x); r=np.hypot(x,y)*(1+.035*ru+.012*np.sin(3*a+1)+.008*np.sin(5*a)); R=[0]; 
    while R[-1]<.8: R.append(R[-1]+rn.uniform(.026,.05)*(1-.35*R[-1]))
    R=np.array(R); i=np.searchsorted(R,r); i=np.clip(i,1,len(R)-1); f=np.clip((r-R[i-1])/(R[i]-R[i-1]),0,1); fi=gaussian_filter(rn.normal(size=(H,H)),1.1); fi/=abs(fi).max(); ce=np.clip((r-.47)/.05,0,1)[...,None]; A=lin('#b06a34')*(1-ce)+lin('#e9c48c')*ce; A=A*(1-.5*(f**5)[...,None])*(1+.13*fi[...,None]); ra=(np.sin(a*170+3*ru)**24)*(r>.05)*.16; A=A*(1+ra[...,None]); K=r/.8
    def faixa(r0,r1,c,A): k=((r>=r0)&(r<r1))[...,None];return np.where(k,lin(c)*(1+.25*fi[...,None]),A)
    lim_=R[-2]; A=faixa(0,.028,'#6a3f20',A); A=faixa(lim_,lim_+.016,'#6fae3c',A); A=faixa(lim_+.016,.885,'#c98f5a',A); A=faixa(.885,2,'#5a4230',A); M=(r<.955+.02*np.sin(a*23)+.012*np.sin(a*41)).astype(np.float32); M=cv2.GaussianBlur(M,(0,0),1.2); sr=np.where(A<=.0031308,A*12.92,1.055*np.power(np.clip(A,1e-9,1),1/2.4)-.055); hm=.5+.12*fi-.35*np.where((r<lim_),f**5,0)-.2*(r>.885)
    im=imagem('tr',np.dstack([sr,M])); hi=imagem('trh',hm,False); me=bpy.data.meshes.new('t'); me.from_pydata([(-.5,0,-.5),(.5,0,-.5),(.5,0,.5),(-.5,0,.5)],[],[(0,1,2,3)]); uv=me.uv_layers.new(); [setattr(uv.data[k],'uv',c) for k,c in enumerate(((0,0),(1,0),(1,1),(0,1)))]; ma=bpy.data.materials.new('t'); ma.use_nodes=True; N=ma.node_tree.nodes;L=ma.node_tree.links;P=N['Principled BSDF'];t=N.new('ShaderNodeTexImage');t.image=im;h=N.new('ShaderNodeTexImage');h.image=hi;b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=.5;b.inputs['Distance'].default_value=.006;L.new(h.outputs[0],b.inputs['Height']);L.new(b.outputs[0],P.inputs['Normal']);L.new(t.outputs[0],P.inputs['Base Color']);L.new(t.outputs[1],P.inputs['Alpha']);P.inputs['Roughness'].default_value=.6;me.materials.append(ma);o=bpy.data.objects.new('t',me);bpy.context.scene.collection.objects.link(o)
    ca=materia('#3f2e20','#7f6448',rug=1,relevo=2.6,esc=12); [tubo([(.468*math.cos(t),.05,.468*math.sin(t)),(.47*math.cos(t),.0,.47*math.sin(t))],[.03,.024],ca,suave=0,lados=3) for t in np.linspace(0,6.283,84)[:-1]]
    p=lambda q,k:(q*.5*math.cos(rad(k)),0,q*.5*math.sin(rad(k)))
    for n,q in dict(ext=p(.95,52),int=p(.84,38),camb=p(lim_+.008,26),alb=p(.62,12),cerne=p(.32,-8),anel=p(float(R[-6]),-24),medula=(0,0,0),raio=p(.7,-52)).items(): marca(n,*q)
    estudio(900,900,40,centro=(0,0,0),tam=1.04); grava('P_tronco',900,900,0,1.04)
@cena
def P_milho():
    g=materia('#e8960e','#fbc83e',rug=.2,esc=3,sss=.3); te=materia('#5a4a34','#94805c',rug=.35,esc=8); c=V((.3,0,.02))
    for j in range(38):
        t=j/37;z=-.46+.98*t;R=.115*(1-t**4*.75)*(.86+.14*min(1,t*6));n=14
        for i in range(n):
            a=2*math.pi*(i+.0)/n
            if math.sin(a)>.35: continue
            q=V((math.cos(a),math.sin(a),0));o=bola(c+q*R+V((0,0,z)),.0205*(1-.35*t**5)*1.12,g,(1.05,1.05,.72),seg=14)
    bola(c+V((0,0,.02)),.1,materia('#f0dca0','#fbf0cc'),(1,1,4.6)); f=folha(FORMA('lanceolada'),'paralela',n=17,rede=0,nome='pa',cor=('#6fa83e','#c2d98a'),curva=.5,dobra=.9,nerv='#dcecae'); [poe(f,c+V((x*.4,y,-.5)),(x,-.02,1),(-x*.8,-1,.0),e) for x,y,e in ((-.42,.03,.86),(.42,.03,.86),(-.18,.1,1.0),(.2,.1,.98))]; tubo([c+V((0,0,-.62)),c+V((0,0,-.45))],[.04,.05],talo())
    e=V((-.36,0,-.02))
    for i in range(9): s=1 if i%2 else -1;z=-.16+.04*i;o=bola(e+V((s*.016,0,z)),.03,te,(.85,.8,1.15),seg=18);o.rotation_euler=(0,s*.5,0)
    tubo([e+V((0,0,-.3)),e+V((0,0,-.18))],[.009,.011],talo()); f2=folha(FORMA('lanceolada'),'paralela',n=9,rede=0,nome='p2',cor=('#6fa83e','#c2d98a'),curva=.4,dobra=.9); [poe(f2,e+V((0,.02,-.2)),(x,0,1),(-x,-1,0),.42) for x in (-.4,.35)]
    for n,q in dict(teo=(-.36,0,-.3),milho=(.3,0,-.62)).items(): marca(n,*q)
    estudio(1000,860,56,centro=(0,0,0),tam=1.42); grava('P_milho',1000,860,0,1.42)
if __name__=='__main__':
    for n in (sys.argv[1:] or C):
        limpa(); ANC.clear()
        try: C[n](); faz(n)
        except Exception as e: import traceback; print('ERRO',n,traceback.format_exc()[-420:],flush=True)

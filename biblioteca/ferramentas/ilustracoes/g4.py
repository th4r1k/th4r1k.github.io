import sys; A=sys.argv[1:]; sys.argv=['x']
import g3,g2
from g3 import *
C4={}
def nova(f): C4[f.__name__]=f; return f
# as que tinham saído cortadas: mesma cena, quadro maior
def folga(n,cz,t,w=480,h=480,am=44,cx=0):
    def f():
        for m in (g2,g3): m.S=lambda *a:estudio(w,h,am,centro=(cx,0,cz),tam=t)
        g3.B=lambda *a:estudio(w,h,am,centro=(cx,0,cz),tam=t); (C.get(n) or getattr(g2,n))()
    C4[n]=f
folga('m_alporquia',.2,1.62,cx=.1); folga('c_tuberculo',.02,1.42); folga('p_aberta',.44,1.32); folga('p_fechada',.42,1.36); folga('b_atlantica',.41,1.6)
@nova
def P_milho():
    g3.estudio=lambda *a,**k:estudio(1200,860,56,centro=(.12,0,0),tam=1.9); g0=g3.grava; g3.grava=lambda *a:g0('P_milho',1200,860,0,1.9,.12); C['P_milho']()
@nova
def P_floresta():
    terra(1.7,.12,frente=-.05,fundo=1.2,cor=('#4a2f1c','#7a5a3a'),pedras=0); tr=materia('#75644f','#b3a28a',rug=.9,relevo=1,esc=8)
    for x,y,h,c,k,t in ((-.36,.75,1.12,.2,('#17491e','#4f9a34'),.02),(.42,.8,1.2,.21,('#1a5222','#58a038'),-.02)): arv((x,y,0),h,c,copa(*k),tr,.03,t,int(x*50+60),34,.95)
    for x,y,h,c,k in ((-.66,.6,.68,.15,('#1f5f26','#5fa83a')),(-.17,.62,.72,.16,('#246a28','#6db03f')),(.13,.55,.66,.16,('#1c5a24','#4f9a34')),(.68,.6,.7,.15,('#246a28','#5fa83a')),(.42,.5,.62,.13,('#2f7a2c','#74b843'))): arv((x,y,0),h,c,copa(*k),tr,.028,0,int(abs(x)*70),26,.95)
    for x,y,h,c in ((-.5,.3,.3,.08),(-.02,.28,.32,.08),(.55,.3,.27,.07)): arv((x,y,0),h,c,copa('#2f7a2c','#8cc84b'),tr,.03,0,int(abs(x)*90),18,.95)
    coqueiro((-.27,.2,0),.24,.01,14,.2,.03,('#2a6f2a','#79b847')); coqueiro((.3,.2,0),.26,.01,14,.2,-.03,('#2a6f2a','#79b847'))
    li=materia('#5a6a34','#8f9a58',rug=.8); tubo([(-.31,.6,0),(-.42,.6,.22),(-.3,.62,.42),(-.41,.66,.62),(-.32,.7,.8),(-.38,.8,.95)],[.009]*6,li,lados=4)
    br=folha(FORMA('lanceolada'),'paralela',n=5,rede=0,nome='br',cor=('#8a2f5a','#d86a8a'),curva=.9)
    for i in range(16): a=i*2.4; poe(br,(.425,.72,.68),(math.cos(a),-.3,.55+.4*(i%3)),(0,-1,.6),.17)
    rn=np.random.default_rng(3); f=folha(FORMA('cordada'),n=6,nome='j',curva=.8,cor=('#2a7a2a','#8cc84b')); g=folha(pinula(),'pena',n=13,ang=70,rede=0,nome='pin',cor=('#1f6a22','#6db53e'),curva=.35,grade=6)
    for i in range(34): x=rn.uniform(-.8,.8);a=rn.uniform(-.8,.8);poe(f,(x,rn.uniform(-.02,.2),0),(a,-.2,.9),(-a*.3,-1,.7),rn.uniform(.07,.12))
    for n,p in dict(emerg=(.42,0,1.26),dossel=(.68,0,.8),sub=(.55,0,.28),chao=(.7,0,.05),epi=(.425,0,.72),liana=(-.36,0,.52)).items(): marca(n,*p)
    estudio(1200,1000,56,centro=(0,0,.68),tam=1.8); grava('P_floresta',1200,1000,.68,1.8)
@nova
def P_mangue():
    terra(1.7,.3,frente=.0,fundo=.8,cor=('#3a3430','#6e6255'),pedras=8); tr=materia('#7a5a48','#b08c74',rug=.9,relevo=1,esc=9); tc=materia('#5e5145','#9a8a78',rug=.9,relevo=1.4,esc=12)
    def cp(x,z,c,k,s):
        rn=np.random.default_rng(s); m=copa(*k)
        for i in range(34): a=i*2.4;r=c*math.sqrt((i+.5)/34);bola((x+r*math.cos(a),.3+r*.5*math.sin(a),z+.17*(1-.8*(r/c)**2)+rn.uniform(-.02,.03)),c*rn.uniform(.2,.28),m,(1,.9,.75),seg=16)
    x=-.42; tubo([(x,.25,.34),(x+.01,.25,.5),(x-.01,.25,.76)],[.036,.032,.026],tr)
    for i in range(6): a=i*1.05; tubo([(x,.25,.6),(x+.12*math.cos(a),.27+.06*math.sin(a),.7),(x+.24*math.cos(a),.3+.1*math.sin(a),.82)],[.016,.012,.007],tr,lados=4)
    for i in range(13): a=math.pi*2*i/13+.2;h=.36+.05*(i%3);L=.2+.055*(i%4);cx,sy=math.cos(a),math.sin(a)*.55;tubo([(x+cx*.02,.25+sy*.02,h),(x+cx*L*.62,.25+sy*L*.62,h*.94),(x+cx*L*.95,.25+sy*L*.95,h*.45),(x+cx*L,.25+sy*L,-.05)],[.015,.013,.012,.01],tr,lados=4)
    cp(x,.73,.35,('#1f6a30','#6db04a'),1)
    pr=materia('#5a7a30','#9ab854',rug=.5); [ (tubo([(x+q,.0,.72),(x+q+.004,.0,.64),(x+q,.0,.54)],[.006,.0085,.003],pr),bola((x+q,.0,.73),.013,materia('#7a5230','#a87e4c'),seg=10)) for q in (-.2,-.06,.12,.24) ]
    tubo([(-.02,.02,.16),(-.02,.02,.05),(-.02,.0,-.06)],[.007,.0095,.003],pr); f=folha(FORMA('eliptica'),n=7,nome='a',curva=.5); [poe(f,(-.02,.02,.16),(q,-.1,.8),(-q*.5,-1,.5),.11) for q in (-.7,.7)]
    x=.46; tubo([(x,.3,-.06),(x,.3,.2),(x+.02,.3,.72)],[.06,.042,.032],tc)
    for i in range(6): a=i*1.05; tubo([(x+.01,.3,.55),(x+.12*math.cos(a),.3+.06*math.sin(a),.66),(x+.24*math.cos(a),.32+.1*math.sin(a),.8)],[.018,.013,.008],tc,lados=4)
    cp(x,.72,.35,('#4a6a4a','#94ac7c'),2); rn=np.random.default_rng(5); tubo([(.12,.0,-.1),(.4,.0,-.09),(.8,.0,-.11)],[.018,.022,.014],tc)
    for i in range(24): q=.14+.028*i+rn.uniform(-.01,.01); y=.0 if i%2 else rn.uniform(.06,.24); h=rn.uniform(.07,.15); tubo([(q,y,-.1),(q,y,.0),(q+rn.uniform(-.01,.01),y,h)],[.0075,.0075,.0045],tc,lados=3)
    for m in (0,): agua(.2,1.7,.2,('#3f8fb0','#5fb4d6'),.26)
    for n,p in dict(escora=(-.2,0,.33),propa=(-.02,0,.1),pneu=(.6,0,.12),lama=(-.6,0,-.18),baixa=(.8,0,.0),alta=(.8,0,.2)).items(): marca(n,*p)
    estudio(1200,900,56,centro=(0,0,.4),tam=1.8); grava('P_mangue',1200,900,.4,1.8)
@nova
def P_germina():
    R=RZ; cs=materia('#7a1f1a','#a83a2c',rug=.25,esc=3); cot=materia('#c9d38a','#e6eab4',rug=.5,esc=5,sss=.2); hp=talo('#a9c46a','#cfe09a'); ml=materia('#e8960e','#fbc83e',rug=.25,esc=3,sss=.3)
    fv=folha(FORMA('cordada'),n=6,nome='f',curva=.6,cor=('#2f7a24','#8cc84b')); fm=folha(perfil(lambda y:min(1,(1-y)*1.8)**.8*min(1,.7+y*3),.075),'paralela',n=9,rede=0,nome='m',cor=('#2c6f22','#86c24a'),curva=1.3)
    a,b=.5,-.46
    for z,s in ((a,1),(b,2)): terra(1.8,.3,topo=z,frente=.05,fundo=.4,pedras=12,sem=s)
    X=(-.68,-.24,.2,.64)
    def fj(x,z,q=0): o=bola((x,.0,z),.048,cs,(1.45,.7,.95),seg=30); o.rotation_euler=(0,q,0); return o
    def rz(x,z,L,n,s): tubo([(x,.02,z),(x+.012,.02,z-L*.5),(x-.004,.02,z-L)],[.0095,.006,.0015],R()); raizes((x,.02,z-L*.15),n,L*.7,1.4,.0035,R(),sem=s) if n else 0
    fj(X[0],a-.1); 
    fj(X[1],a-.1,.3); tubo([(X[1]-.03,.0,a-.13),(X[1]-.01,.0,a-.18),(X[1]-.02,.0,a-.23)],[.009,.007,.002],R())
    x=X[2]; tubo([(x,.02,a-.13),(x-.0,.02,a-.02),(x+.015,.0,a+.1),(x+.06,.0,a+.125),(x+.088,.0,a+.06)],[.011,.012,.012,.012,.01],hp); [ (lambda o:setattr(o,'rotation_euler',(0,1.25,0)))(bola((x+.094+q,.0-q,a+.02),.045,cot,(1.3,.35,.8),seg=26)) for q in (0,.014) ]; rz(x,a-.12,.16,7,2)
    x=X[3]; tubo([(x,.02,a-.12),(x,.01,a+.06),(x+.005,.0,a+.2),(x,.0,a+.3)],[.012,.012,.01,.008],hp)
    for s in (-1,1): o=bola((x+s*.052,-.005,a+.185),.04,cot,(1.35,.6,.5),seg=26); o.rotation_euler=(0,-s*.35,0); poe(fv,(x,0,a+.3),(s*.95,-.15,.3),(-s*.1,-1,.75),.21)
    rz(x,a-.11,.18,11,3)
    def gr(x,z): bola((x,.0,z),.046,ml,(.82,.62,1.1),seg=30); bola((x,-.024,z-.012),.022,materia('#f4e4b0','#fff6d8'),(.8,.5,1.3),seg=20)
    gr(X[0],b-.12)
    x=X[1]; gr(x,b-.12); tubo([(x,.0,b-.16),(x+.01,.0,b-.21),(x,.0,b-.25)],[.008,.006,.0015],R()); tubo([(x+.012,-.01,b-.085),(x+.018,-.01,b-.03),(x+.018,-.01,b+.02)],[.0085,.0085,.003],hp)
    for x,h in ((X[2],.12),(X[3],.2)):
        gr(x,b-.13); tubo([(x+.01,.0,b-.09),(x+.015,.0,b+.0),(x+.014,.0,b+h)],[.0095,.0105,.007],talo()); rz(x,b-.165,.12,8,int(h*60)); poe(fm,(x+.014,0,b+h-.02),(.42,-.1,1),(-.4,-1,.3),.2+h*.7)
        if h>.15: poe(fm,(x+.014,0,b+.1),(-.7,-.1,.85),(.5,-1,.4),.3); poe(fm,(x+.014,0,b+.16),(.9,-.1,.6),(-.4,-1,.6),.24)
        else: poe(fm,(x+.014,0,b+.06),(-.5,-.1,1),(.4,-1,.3),.2)
    estudio(1200,1100,56,centro=(0,0,.08),tam=1.9); grava('P_germina',1200,1100,.08,1.9)
@nova
def s_feijao():
    cot=materia('#ecdca8','#fbf3d2',rug=.55,esc=4,sss=.2); cs=materia('#7a1f1a','#a83a2c',rug=.3,esc=3); em=materia('#dfe6a4','#f6f5cf',rug=.5)
    P=[(-.12,.44),(.12,.42),(.29,.26),(.35,0),(.27,-.27),(.09,-.42),(-.1,-.41),(-.18,-.24),(-.12,-.02),(-.19,.2)]
    placa(suaviza(P),cs,.03,esp=.06,chanfro=.05); placa(suaviza([(x*.93+.004,y*.94) for x,y in P]),cot,-.035,esp=.05,chanfro=.045)
    f=folha(FORMA('lanceolada'),'pena',n=7,nome='pl',cor=('#c9d68a','#eef0c0'),rede=0,curva=.4); p=(-.12,-.15,.02); poe(f,p,(.42,-.1,1),(0,-1,.1),.24); poe(f,p,(.8,-.1,.75),(0,-1,.1),.2); tubo([(-.12,-.15,.03),(-.145,-.15,-.04),(-.19,-.14,-.1)],[.026,.028,.008],em); 
    for n,p in dict(teg=(.33,0,.1),plum=(.04,0,.17),hilo=(-.17,0,-.0),rad=(-.17,0,-.08),cot=(.12,0,-.16)).items(): marca(n,*p)
    estudio(640,640,48,centro=(.06,0,0),tam=1.1); grava('s_feijao',640,640,0,1.1,.06)
@nova
def s_milhog():
    P=sim([(0,-.45),(.09,-.42),(.16,-.28),(.3,.02),(.33,.26),(.22,.41),(0,.45)]); cs=materia('#d98a12','#f2b53a',rug=.3,esc=3); en=materia('#fbd766','#ffe99a',rug=.6,esc=5,sss=.2); em=materia('#f6eeca','#fffbe6',rug=.5); g=materia('#dfe08c','#f3f1bd',rug=.5)
    placa(suaviza(P),cs,.03,esp=.06,chanfro=.04); placa(suaviza([(x*.91,y*.93) for x,y in P]),en,-.035,esp=.04,chanfro=.03); placa(suaviza([(-.03,-.38),(.1,-.3),(.15,-.1),(.09,.12),(-.02,.16),(-.13,.04),(-.15,-.18)]),em,-.085,esp=.03,chanfro=.03)
    tubo([(-.02,-.13,-.1),(-.01,-.13,.0),(.0,-.13,.1)],[.032,.03,.008],g); tubo([(-.02,-.13,-.1),(-.03,-.13,-.2),(-.03,-.13,-.3)],[.032,.03,.01],g); f=folha(FORMA('lanceolada'),'paralela',n=5,nome='c',cor=('#b9cf6a','#dfe99a'),rede=0); poe(f,(-.008,-.165,-.05),(.05,-.02,1),(0,-1,0),.13,1.4)
    for n,p in dict(peri=(.31,0,.2),endo=(.12,0,.28),cole=(-.0,0,.06),esc=(.09,0,-.05),rad=(-.03,0,-.24)).items(): marca(n,*p)
    estudio(640,640,48,centro=(0,0,0),tam=1.1); grava('s_milhog',640,640,0,1.1)
for n in (A or C4):
    limpa(); g3.ANC.clear()
    try: C4[n](); faz(n)
    except Exception as e: import traceback; print('ERRO',n,traceback.format_exc()[-600:],flush=True)

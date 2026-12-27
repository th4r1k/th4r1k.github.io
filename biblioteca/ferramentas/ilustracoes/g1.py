from flora import *
import sys
C={}
def cena(f): C[f.__name__]=f; return f
def uma(nome,ct,alt=1.32,cz=.44,pz=0,**k):
    def f():
        o=folha(ct() if callable(ct) else ct,nome=nome,**{**dict(curva=.35,dobra=.2,onda=.006),**k}); poe(o,(0,0,0),(.05,-.1,1),(.22,-1,.22)); tubo(([(pz*.05,-pz*.1+.012,pz+.02)] if pz else [])+[(0,.004,.03),(-.012,.02,-.1),(-.05,.05,-.2)],([.008] if pz else [])+[.011,.011,.015],talo()); estudio(384,480,40,centro=(.0,0,cz),tam=alt)
    C[nome]=f
uma('linear',lambda:FORMA('linear'),tipo='paralela',n=5,curva=.7,rede=0)
uma('lanceolada',lambda:FORMA('lanceolada'),n=15,ang=42,cor=('#3c6a4c','#7da77c'),nerv='#cfdcae')
uma('eliptica',lambda:FORMA('eliptica'),n=9,brilho=.25,cor=('#124a1e','#3b8a30'))
uma('ovada',lambda:FORMA('ovada'),n=7,cor=('#2f7a24','#79bb42'),onda=.02,relevo=1.6)
uma('obovada',lambda:FORMA('obovada'),n=9,cor=('#2c6a2a','#6ba83e'))
uma('cordada',lambda:FORMA('cordada'),pz=.13,n=6,ang=60,cor=('#2a7a2a','#8cc84b'),brilho=.25)
uma('sagitada',lambda:FORMA('sagitada'),pz=.3,n=8,ang=62,cor=('#1f6a34','#5aa84f'))
uma('orbicular',lambda:FORMA('orbicular'),n=6,alt=1.2,cz=.34,ang=56,cor=('#2f7434','#72b04a'))
uma('reniforme',lambda:FORMA('reniforme'),tipo='palma',centro=(0,.27),pontas=[(-.42,.14),(-.48,.42),(-.27,.66),(0,.74),(.27,.66),(.48,.42),(.42,.14)],n=3,alt=1.5,cz=.26,pz=.27,cor=('#2f7a30','#78bb4a'))
uma('espatulada',lambda:FORMA('espatulada'),n=6,cor=('#3a7a30','#86bb58'),rede=.4,brilho=.3)
uma('peltada',lambda:FORMA('orbicular'),tipo='palma',centro=(0,.42),pontas=[(.4*math.sin(a),.42-.4*math.cos(a)) for a in np.linspace(0,2*math.pi,10)[:-1]],n=3,dobra=-.05,curva=.1,alt=1.2,cz=.34,cor=('#2f7a3a','#7cc053'))
@cena
def acicular():
    m=materia('#2c6a35','#5f9a4a',rug=.45,esc=20); 
    for i in range(3): a=i*2.1; tubo([(0,0,0),(.03*math.cos(a),.03*math.sin(a),.35),(.13*math.cos(a)+.02,.1*math.sin(a),.72),(.24*math.cos(a)+.03,.16*math.sin(a),1.)],[.011,.012,.0105,.003],m)
    tubo([(0,0,-.03),(0,0,.09)],[.02,.017],materia('#7a5230','#b98a58',relevo=.6)); tubo([(-.3,.05,-.13),(0,.03,-.07),(.3,.05,-.02)],[.04,.045,.036],materia('#6b4a30','#a37a52',relevo=1,esc=10)); estudio(384,480,40,centro=(0,0,.44),tam=1.32)
el=lambda t=None,f=13,a=.016,l=.27:perfil(lambda y:math.sin(math.pi*y**.95)**.8,l,dentes(t,f,a) if t else None,n=900)
kw=dict(n=9,cor=('#23682a','#66ab3f'))
uma('m-inteira',lambda:el(),**kw); uma('m-serreada',lambda:el('serra',17,.017),**kw); uma('m-denteada',lambda:el('dente',14,.026),**kw); uma('m-crenada',lambda:el('crena',12,.022),**kw)
uma('m-ondulada',lambda:el('onda',11,.012),**{**kw,'onda':.05,'nond':3.2}); uma('m-lobada',lambda:el('lobo',13,.0165,.25),**{**kw,'n':5})
uma('n-pena',lambda:FORMA('eliptica'),n=13,cor=('#1b5c25','#4c9a36'),nerv='#cfe39a')
def estrela(A,R,vale,c=(0,.36),larg=.13):
    P=[]
    for i,(a,r) in enumerate(zip(A,R)):
        d=np.array([math.sin(rad(a)),math.cos(rad(a))]);o=np.array([d[1],-d[0]]);P+=[tuple(c+d*r*.55-o*larg),tuple(c+d*r*.85-o*larg*.55),tuple(c+d*r),tuple(c+d*r*.85+o*larg*.55),tuple(c+d*r*.55+o*larg)]
        if i<len(A)-1: m=rad((a+A[i+1])/2); P.append((c[0]+math.sin(m)*vale,c[1]+math.cos(m)*vale))
    return P+[(c[0]+.03,c[1]-.03),(c[0]-.03,c[1]-.03)]
MA=([-142,-96,-48,0,48,96,142],[.36,.48,.58,.64,.58,.48,.36])
uma('n-palma',pz=.34,ct=lambda:suaviza(estrela(*MA,.2,larg=.085)),tipo='palma',centro=(0,.36),pontas=[(math.sin(rad(a))*r,.36+math.cos(rad(a))*r) for a,r in zip(*MA)],n=6,cor=('#1f5e33','#5b9d48'),nerv='#d9c98a',alt=1.36,cz=.46)
uma('n-paralela',lambda:perfil(lambda y:min(1,(1-y)*1.9)**.8*min(1,.5+y*3),.1),tipo='paralela',n=13,rede=0,cor=('#2f7a24','#7fbe45'),nerv='#cfe79a',curva=.55)
uma('n-leque',lambda:suaviza(sim([(0,.0),(.03,.02),(.2,.3),(.45,.55),(.52,.68),(.4,.83),(.22,.92),(.06,.93),(.015,.7),(0,.62)])),tipo='leque',n=61,ang=46,rede=0,cor=('#4f9a35','#a8d058'),nerv='#dcec9c',alt=1.45,cz=.38)
# ---------- arranjos
def haste(h=1.,r=.016): tubo([(0,0,-.05),(.012,0,h*.35),(-.01,0,h*.7),(0,0,h)],[r*1.2,r,r*.9,r*.6],talo())
def broto(p,f,n=4,e=.13):
    for i in range(n): a=i*2.4; poe(f,p,(math.cos(a)*.5,math.sin(a)*.5,1),(-math.cos(a),-math.sin(a),.6),e)
def viradas(f,z,a,e=.42,sobe=.55,pec=.05,ma=None):
    d=Vector((math.cos(a),math.sin(a)*.8,sobe)).normalized(); b=Vector((0,0,z)); q=b+d*pec
    if pec: tubo([b,b+d*pec*.5,q+d*.01],.0075,ma or talo())
    n=Vector((0,0,1))-d*d.z; poe(f,q,d,(n+Vector((0,-.85,0))).normalized(),e)
@cena
def alterna():
    haste(); f=folha(FORMA('ovada'),n=7,nome='a',curva=.7)
    for i in range(7): viradas(f,.08+.135*i,(0 if i%2 else math.pi)+(-.35 if i%3 else .3),.44-.035*i)
    broto((0,0,1),f); estudio(480,480,40,centro=(0,0,.52),tam=1.24)
@cena
def oposta():
    haste(); f=folha(FORMA('eliptica'),n=8,nome='a',curva=.7,brilho=.28)
    for i in range(5):
        for k in (0,1): viradas(f,.1+.19*i,k*math.pi+(0 if i%2==0 else math.pi/2+.35),.44-.05*i,.5)
    broto((0,0,1),f); estudio(480,480,40,centro=(0,0,.52),tam=1.24)
@cena
def verticilada():
    haste(); f=folha(FORMA('lanceolada'),n=12,nome='a',curva=.6)
    for i in range(4):
        for k in range(5): viradas(f,.12+.24*i,k*2*math.pi/5+i*.6+.2,.46-.05*i,.42,.02)
    broto((0,0,1),f,5,.16); estudio(480,480,40,centro=(0,0,.52),tam=1.24)
def roseta(f,N,e0,e1,abre=1.15,c=(0,0,.5),ab0=.2,passo=2.39996):
    ax=Vector((.05,-1,.22)).normalized();u=Vector((1,0,0));u=(u-ax*u.dot(ax)).normalized();v=ax.cross(u)
    for i in range(N):
        k=i/N;a=i*passo;d=u*math.cos(a)+v*math.sin(a);th=ab0+(abre-ab0)*k; poe(f,Vector(c)+d*.02*k-ax*k*.09,(d*math.sin(th)+ax*math.cos(th)),(ax*math.sin(th)-d*math.cos(th)),e0+(e1-e0)*k)
@cena
def rosulada():
    f=folha(FORMA('obovada'),n=8,nome='a',curva=.6,onda=.03,cor=('#2f7d2a','#9bcf52'),dobra=.25); roseta(f,26,.12,.52,1.5); estudio(480,480,40,centro=(0,0,.5),tam=1.16)
def folhaP(b,d,n,f,N,L,e,ter=1,lado=None,ma=None):
    d=Vector(d).normalized();n=Vector(n).normalized();s=d.cross(n).normalized();P=[Vector(b)+d*L*t-n*.1*L*t*t for t in np.linspace(0,1,6)];tubo(P,[.008*L+.002]*3+[.005*L+.0015]*3,ma or talo())
    for i in range(N):
        t=.22+.74*i/N;p=Vector(b)+d*L*t-n*.1*L*t*t
        for q in (-1,1): poe(f,p,(s*q+d*.55),n,e*(1-.45*abs(t-.5)))
    if ter: poe(f,P[-1],d,n,e)
@cena
def pinada():
    f=folha(FORMA('eliptica'),n=7,nome='a',curva=.4); folhaP((0,0,-.05),(0.03,-.05,1),(.1,-1,.1),f,7,.92,.3); estudio(480,480,40,centro=(0,0,.55),tam=1.36)
@cena
def bipinada():
    f=folha(FORMA('eliptica'),n=4,nome='a',curva=.3,rede=0,cor=('#2c7a2a','#7cc04a'),grade=6); d=Vector((0,-.05,1)).normalized();n=Vector((.05,-1,.1)).normalized();s=d.cross(n);tubo([(0,0,-.05),(0,0,.45),(0,.0,1.02)],[.011,.009,.004],talo())
    for i in range(9):
        t=.14+.84*i/9
        for q in (-1,1): folhaP(d*t,s*q+d*.42,n,f,15,.5*(1-.62*abs(t-.42)),.05,0)
    estudio(480,480,40,centro=(0,0,.52),tam=1.2)
@cena
def palmada():
    f=folha(FORMA('obovada'),n=9,nome='a',curva=.45); tubo([(0.02,.05,-.12),(0,.02,.1),(0,0,.34)],[.014,.011,.01],talo())
    for a,e in ((-104,.42),(-52,.56),(0,.64),(52,.56),(104,.42)): poe(f,(0,0,.34),(math.sin(rad(a)),-.12,math.cos(rad(a))),(.1,-1,.15),e)
    estudio(480,480,40,centro=(0,0,.42),tam=1.24)
@cena
def trifoliolada():
    f=folha(FORMA('ovada'),n=6,nome='a',curva=.4,cor=('#2c752a','#74b845')); tubo([(0.02,.05,-.12),(0,.02,.1),(0,0,.3),(0,0,.42)],[.014,.011,.009,.008],talo())
    poe(f,(0,0,.42),(0,-.1,1),(.1,-1,.12),.6)
    for q in (-1,1): poe(f,(0,0,.3),(q*1,-.1,.18),(.0,-1,.2),.55)
    estudio(480,480,40,centro=(0,0,.42),tam=1.24)
if __name__=='__main__':
    for n in (sys.argv[1:] or C): limpa(); C[n](); faz(n)

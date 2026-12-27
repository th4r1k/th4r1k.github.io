from g1 import *
C.clear()
RZ=lambda:materia('#c9a877','#efdcb4',rug=.75,esc=22,relevo=.4,nome='raiz')
def capim(p,n,comp,ab=.7,f=None,cor=('#2f7a24','#8cc84b'),sem=1,l=.03):
    rn=np.random.default_rng(sem); f=f or folha(perfil(lambda y:min(1,(1-y)*2)**.8*min(1,.6+y*3),l),'paralela',n=5,rede=0,nome='capim',cor=cor,curva=1.1,grade=16)
    for i in range(n): a=rn.uniform(0,6.28);t=rn.uniform(.1,ab);poe(f,p,(math.sin(t)*math.cos(a),math.sin(t)*math.sin(a)*.6,math.cos(t)),(-math.cos(a)*.6,-1,.3),comp*rn.uniform(.6,1))
S=lambda cz=.0,t=1.24:estudio(480,480,40,centro=(0,0,cz),tam=t)
@cena
def r_pivotante():
    terra(1.1,.62); m=RZ(); tubo([(0,.02,.03),(.01,.02,-.15),(-.012,.02,-.33),(.008,.02,-.56)],[.03,.026,.015,.003],m); rn=np.random.default_rng(4)
    for i in range(22): z=-.03-.021*i;s=1 if i%2 else -1;L=.36*(1-i/28);tubo([(0,.02,z),(s*L*.45,.02+rn.uniform(-.01,.005),z-.03-rn.uniform(0,.03)),(s*L,.025,z-.08-rn.uniform(0,.05))],[.007,.004,.0012],m,lados=2)
    haste(.34,.017); f=folha(FORMA('ovada'),n=7,nome='a',curva=.6)
    for z,a,e in ((.16,.15,.3),(.17,math.pi-.1,.3),(.3,.5,.26),(.3,math.pi-.6,.26)): viradas(f,z,a,e,.5,.03)
    broto((0,0,.33),f,4,.13); S(-.04)
@cena
def r_fasciculada(): terra(1.1,.62); raizes((0,.02,.02),34,.56,1.25,.0075,RZ(),ram=1,cai=.6); capim((0,.02,-.01),22,.56,.75); S(-.04)
def tuber(a,L,R,ma,p=(0,.0,-.04),y=.0):
    P=[Vector(p)+Vector((math.sin(a*(1-.035*k))*L*t,y,-math.cos(a*(1-.035*k))*L*t)) for k,t in enumerate(np.linspace(0,1,8))];o=tubo(P,[R*r for r in (.25,.55,.95,1,.96,.8,.45,.08)],ma,lados=8);return o
@cena
def r_tuberosa():
    terra(1.1,.62); m=materia('#4e3220','#94694a',rug=.85,esc=14,relevo=1.2,estica=(1,1,1)); 
    for a,L,R in ((-1.05,.46,.05),(-.5,.52,.062),(-.02,.54,.056),(.52,.5,.064),(1.08,.45,.048)): tuber(a,L,R,m)
    tubo([(0,.02,-.06),(0,.02,.12),(.02,.01,.3)],[.03,.024,.017],materia('#8a7a5a','#b8a27a',relevo=.5)); f=folha(suaviza(estrela(*MA,.16,larg=.06)),'palma',centro=(0,.36),pontas=[(math.sin(rad(a))*r,.36+math.cos(rad(a))*r) for a,r in zip(*MA)],n=5,nome='m',cor=('#1f5e2c','#4f9a40'),nerv='#c95a4a')
    r=materia('#a03a34','#c9605a')
    for z,a in ((.2,.1),(.24,math.pi-.1),(.3,1.0),(.3,math.pi-.9)):
        d=Vector((math.cos(a),0,.55+abs(math.sin(a)))).normalized();b=Vector((.012,.01,z));q=b+d*.17;tubo([b,q],.0055,r);n=Vector((.1,-1,.25));poe(f,q-d*.1,d,n,.29)
    S(-.04)
@cena
def r_escora():
    terra(1.1,.4,pedras=16); m=RZ(); mv=materia('#7a9a4a','#c9b06a',rug=.6,esc=10)
    tubo([(0,.05,-.03),(0,.04,.35),(.01,.04,.72)],[.042,.038,.03],talo('#5a9a3c','#9ac85c'))
    for z in (.1,.2,.42): solido(lambda u,v:(.047*math.cos(u)*(1-.15*(2*v-1)**2),.04+.047*math.sin(u),z+.016*(v-.5)),talo('#86b04a','#c8d880'),nv=8)
    for z,L,n in ((.2,.34,9),(.1,.22,10)):
        for i in range(n): a=math.pi*i/(n-1);x=math.cos(a);y=-math.sin(a);tubo([(x*.035,.04+y*.035,z),(x*L*.6,.04+y*.09,z*.62),(x*L,.03+y*.1*(z>.15),-.02),(x*L*1.12,.02,-.22)],[.013,.011,.009,.004],mv if i%2 else m,lados=4)
    raizes((0,.02,-.03),16,.3,1.3,.005,m,ram=1); f=folha(perfil(lambda y:min(1,(1-y)*1.8)**.8*min(1,.7+y*3),.07),'paralela',n=9,rede=0,nome='milho',cor=('#2c6f22','#76b63f'),curva=1.9,onda=.012,nond=4)
    for z,s,e in ((.24,1,.52),(.42,-1,.56),(.58,1,.52),(.68,-1,.42)): poe(f,(0,.03,z),(s*.62,-.1,.8),(-s*.6,-.55,.6),e)
    S(.18,1.24)
@cena
def r_respiratoria():
    terra(1.16,.42,cor=('#3a3430','#6e6255'),pedras=10); m=materia('#5a4a3a','#8c7862',rug=.8,relevo=.8); tubo([(-.42,.03,-.08),(-.3,.03,-.14),(.1,.03,-.13),(.54,.03,-.16)],[.032,.028,.024,.016],m); rn=np.random.default_rng(2)
    tubo([(-.42,.2,-.1),(-.4,.2,.2),(-.43,.2,.8)],[.085,.06,.05],materia('#5e5145','#9a8a78',rug=.9,relevo=1.6,esc=12)); tubo([(-.4,.2,.0),(-.28,.1,-.05),(-.18,.05,-.14)],[.05,.035,.03],m)
    for i in range(20): x=-.26+.042*i+rn.uniform(-.012,.012);h=rn.uniform(.12,.3);y=.03 if i%2 else rn.uniform(.1,.3);tubo([(x,y,-.13),(x+rn.uniform(-.01,.01),y,.02),(x+rn.uniform(-.015,.015),y,h)],[.0095,.0095,.0045],m)
    raizes((0,.02,-.14),9,.2,1.5,.004,m); S(.12,1.24)
@cena
def r_velame():
    tubo([(-.7,.12,.0),(0,.1,.05),(.7,.12,.12)],[.075,.07,.06],materia('#54402e','#8f7354',rug=.95,relevo=1.8,esc=9)); m=materia('#c9c8b4','#eff0e2',rug=.9,esc=18,relevo=.4); g=materia('#6a9a3a','#a8cf60',rug=.4); rn=np.random.default_rng(5)
    for i in range(11):
        x=-.2+.04*i;s=(x)*1.6;P=[(x*.6,.03,.1),(x*.9,-.02,.02),(x+s*.5+rn.uniform(-.05,.05),-.02,-.16),(x+s*.7+rn.uniform(-.06,.06),.0,-.32),(x+s+rn.uniform(-.06,.06),.0,-.46-rn.uniform(0,.08))];tubo(P,[.013]*4+[.012],m);q=Vector(P[-1]);tubo([q+Vector((0,0,.03)),q-Vector((0,0,.02))],[.0125,.007],g)
    pb=talo('#5a8f3a','#93bf58')
    for x in (-.11,-.02,.08): tubo([(x,.03,.1),(x*1.3,.02,.2),(x*1.5,.02,.32)],[.026,.036,.016],pb)
    f=folha(perfil(lambda y:math.sin(math.pi*min(1,y*1.02))**.45,.1),'paralela',n=7,rede=0,nome='orq',cor=('#1f6a2a','#5ca83e'),curva=.8,brilho=.25)
    for x,s in ((-.16,-.55),(-.14,-.1),(-.03,.12),(.12,.35),(.13,.75)): poe(f,(x,.02,.31),(s,-.1,.9),(-s*.4,-1,.3),.32)
    P=[(.02,.02,.3),(.06,.0,.45),(.2,-.03,.56),(.36,-.05,.54)];tubo(P,[.008,.007,.006,.004],talo()); pt=petala(('#c65ab0','#f3c4e6'),curva=-.3)
    for q in ((.1,-.02,.52),(.2,-.04,.555),(.3,-.05,.545),(.37,-.05,.52)): flor(q,(.1,-1,.0),.1,pt,5,1.4,materia('#f2c83a','#fff0a0'),gira=.3)
    S(.02,1.24)
@cena
def r_tabular():
    terra(1.2,.2,pedras=0,cor=('#4a3a24','#7a6a40')); ma=materia('#6a5a48','#a89882',rug=.9,esc=7,relevo=1.6,estica=(1,1,.35)); A=[-2.5,-1.75,-1.1,-.25,.8,2.2,3.3]
    def f(u,v):
        z=-.04+1.1*v; r=.105-.02*v
        for a in A: d=(u-a+math.pi)%(2*math.pi)-math.pi; r+=.36*math.exp(-(d/.085)**2)*max(0,1-v/.62)**1.7
        return (r*math.cos(u),.22+r*math.sin(u)*.9,z)
    solido(f,ma,300,70); capim((-.45,.05,-.01),14,.12,.9,sem=2); capim((.42,.06,-.01),14,.13,.9,sem=3); S(.42,1.24)
@cena
def r_sugadora():
    m=talo('#3f7f30','#79b048'); tubo([(0,.02,-.12),(.02,.02,.3),(-.01,.02,.7),(.01,.02,1.14)],[.036,.034,.031,.028],m); f=folha(FORMA('ovada'),n=7,nome='a',curva=.7)
    for z,a in ((.12,.1),(.5,math.pi-.1),(.86,.2)): viradas(f,z,a,.4,.5,.05)
    o=materia('#e08a1e','#f7c04a',rug=.4,esc=12)
    for ph,k in ((0,1),(2.2,.8)): tubo([((.044+.004*math.sin(i))*math.cos(ph+i*.5)+.01,.02+.044*math.sin(ph+i*.5),-.02+i*.0135*k) for i in range(76)],.0085,o); 
    for i in range(26): a=i*1.9;z=.02+i*.036;bola((.045*math.cos(a)+.01,.02-.045*abs(math.sin(a)),z),.013,o,seg=8)
    tubo([(.05,.0,1.0),(.16,-.02,1.05),(.25,0,.98)],[.008,.007,.004],o); tubo([(-.03,0,.72),(-.16,-.02,.77),(-.24,0,.7)],[.008,.007,.004],o); w=materia('#fff3d8','#ffffff')
    for i in range(16): bola((.05+.03*math.cos(i*2.4),-.03,.6+.03*math.sin(i*2.4)),.012,w,seg=8)
    S(.52,1.24)
# ---------------- caules
@cena
def c_tuberculo():
    terra(1.14,.6); m=materia('#b98f58','#e3c48e',rug=.7,esc=5,relevo=.25); t_=RZ(); esc=materia('#8a6438','#a57c4a',rug=.8)
    for x,z,r,e in ((-.27,-.3,.13,(1.35,.8,.95)),(.2,-.36,.15,(1.25,.8,.95)),(.38,-.16,.075,(1.2,.8,1)),(-.1,-.47,.07,(1.2,.8,1))):
        tubo([(0,.02,-.02),(x*.5,.02,z*.4),(x,.02,z)],[.012,.009,.009],t_); o=bola((x,.0,z),r,m,e,seg=40)
        for k in range(7): a=k*2.4;q=.75*math.sqrt((k+.4)/7);px,pz=q*math.cos(a),q*math.sin(a);py=-math.sqrt(max(0,1-px*px-pz*pz));bola((x+px*r*e[0],py*r*e[1],z+pz*r*e[2]),r*.09,esc,(1.6,.5,.7),seg=10)
    raizes((0,.02,-.02),12,.32,1.3,.004,t_); haste(.42,.02); f=folha(FORMA('ovada'),n=7,nome='a',curva=.4,cor=('#23642a','#5fa040'))
    for z,a in ((.08,.1),(.12,math.pi-.1),(.24,.55),(.26,math.pi-.6),(.38,1.1),(.38,2.1)): d=Vector((math.cos(a),0,.35+math.sin(a)));folhaP((0,0,z),d,(.1,-1,.35),f,3,.34,.13)
    S(-.02)
@cena
def c_bulbo():
    ma=materia('#a8521e','#e9a45a',rug=.28,esc=3.2,estica=(9,9,.6),relevo=.25,sss=.15); torno([(0,-.33),(.06,-.325),(.2,-.24),(.29,-.08),(.27,.08),(.15,.2),(.07,.28),(.05,.36)],ma); raizes((0,-.0,-.32),26,.2,1.1,.0045,RZ(),y=0,cai=.4)
    f=folha(perfil(lambda y:min(1,(1-y)*2.4)**.8,.045),'paralela',n=5,rede=0,nome='c',cor=('#2f7a3a','#7dbb5c'),dobra=1.2,curva=.5)
    for x,s in ((-.01,-.5),(0,-.18),(.01,.1),(.0,.42)): poe(f,(x,0,.3),(s,-.05,1),(-.1,-1,.1),.56)
    S(.14,1.3)
@cena
def c_rizoma():
    terra(1.2,.42); m=materia('#c79a56','#ead09a',rug=.7,esc=10,relevo=.5); an=materia('#94693a','#a87c48',rug=.8); g=materia('#d8a0a0','#f0d8b8')
    B=[((-.4,-.17),.085,(1.35,.9,.85)),((-.2,-.19),.095,(1.45,.9,.85)),((.05,-.17),.09,(1.5,.9,.85)),((.29,-.19),.085,(1.4,.9,.85)),((-.12,-.31),.065,(1,.9,1.3)),((.18,-.31),.06,(.95,.9,1.3)),((-.32,-.06),.05,(.9,.9,1.3)),((.42,-.1),.045,(.9,.9,1.2))]
    for (x,z),r,e in B:
        bola((x,.0,z),r,m,e,seg=36)
        for k in (-.45,0,.45): w=math.sqrt(1-k*k); solido(lambda u,v:(x+r*e[0]*k+.0035*(v-.5),r*e[1]*w*1.012*math.sin(u),z+r*e[2]*w*1.012*math.cos(u)),an,nu=30,nv=3)
    raizes((-.2,.02,-.25),8,.18,1.2,.004,RZ()); raizes((.25,.02,-.25),8,.17,1.2,.004,RZ()); f=folha(FORMA('lanceolada'),'paralela',n=11,rede=0,nome='g',cor=('#2c7a26','#80bf44'),curva=.9)
    for x,h in ((-.32,.52),(.05,.66),(.42,.46)):
        tubo([(x,.02,-.12),(x,.02,h*.5),(x+.01,.02,h)],[.018,.014,.008],talo())
        for i in range(6): s=1 if i%2 else -1; poe(f,(x,.01,.1+(h-.1)*i/6),(s*.75,-.1,.7),(-s*.4,-.7,.6),.27)
    S(.16,1.24)
def morango(p,e=1.,ma=None,an=None):
    x,y,z=p; ma=ma or materia('#c8141e','#ee3a34',rug=.25,esc=5,sss=.2); an=an or materia('#e9c65a','#f7e39a',rug=.5)
    def f(u,v): t=v;r=(math.sin(math.pi*t**.62))**.72*.5*(1-.12*t);return (x+e*r*math.cos(u),y+e*r*math.sin(u),z-e*1.05*t)
    solido(f,ma,nome='morango')
    for j in range(1,11):
        t=j/11.5;r=(math.sin(math.pi*t**.62))**.72*.5*(1-.12*t);n=max(4,int(24*r*1.35))
        for i in range(n): a=2*math.pi*(i+.5*(j%2))/n; bola((x+e*r*1.0*math.cos(a),y+e*r*1.0*math.sin(a),z-e*1.05*t),e*.024,an,(.75,.75,1.2),seg=8)
@cena
def c_estolao():
    terra(1.24,.34,nivel=lambda x:.02*math.cos(x*6)); f=folha(perfil(lambda y:math.sin(math.pi*y**.95)**.7,.33,dentes('serra',9,.035),n=900),n=7,nome='mor',cor=('#1f6a2a','#5aa53c'),relevo=1.5,curva=.5)
    def pe(x,h,n,e):
        rn=np.random.default_rng(int(x*50)+60)
        for i in range(n):
            a=math.pi*(i+.5)/n;d=Vector((math.cos(a)*.75,-.2*rn.random(),.55+.6*math.sin(a))).normalized();b=Vector((x,.03,.01));q=b+d*h*rn.uniform(.8,1.1);tubo([b,b+d*h*.5+Vector((0,0,.02)),q],.0055,talo())
            for s_ in (-1,0,1): o=d.cross(Vector((0,-1,0))).normalized(); poe(f,q,d*.9+o*s_*1.1,(d.x*.2,-1,.4),e)
        raizes((x,.02,0),12,.24,1.1,.004,RZ())
    pe(-.36,.3,6,.19); pe(.4,.15,4,.12); r=materia('#a8483a','#cf7a5a'); tubo([(-.36,.0,.03),(-.16,-.03,.17),(.05,-.03,.14),(.25,-.02,.05),(.4,.02,.02)],.0065,r)
    tubo([(-.36,.0,.03),(-.22,-.08,.12),(-.16,-.1,.09)],.004,talo()); morango((-.16,-.1,.09),.12); S(.1,1.4)
@cena
def c_cladodio():
    terra(1.1,.16,cor=('#9a7648','#d8b684'),pedras=16); ma=materia('#3f7f4a','#86b56a',rug=.55,esc=5,relevo=.2); es=materia('#e9dcb8','#fff8e6'); au=materia('#a98a52','#c9ac72')
    def raq(c,d,L,w):
        d=Vector((*d,)).normalized();s=Vector((d.z,0,-d.x));c=Vector(c)
        def f(u,v): t=v;r=w*math.sin(math.pi*min(1,.02+t*.98))**.62*(.62+.5*t);p=c+d*L*t+s*r*math.cos(u)+Vector((0,.045*math.sin(math.pi*min(1,.04+.95*t))**.5*math.sin(u),0));return tuple(p)
        solido(f,ma,48,30)
        for j in range(1,8):
            t=j/8;r=w*math.sin(math.pi*(.02+t*.98))**.62*(.62+.5*t);n=max(1,int(r*2/.06))
            for i in range(n+1):
                k=-1+2*(i+.5*(j%2)*.6)/max(1,n)
                if abs(k)>.97: k=.97*np.sign(k)
                p=c+d*L*t+s*r*k+Vector((0,-.045*math.sqrt(max(0,1-k*k)),0));bola(p,.006,au,seg=6)
                for q in (-.7,.1,.8): tubo([p,p+Vector((q*.02+k*.012,-.022,.02))],[.0018,.0004],es,lados=1)
        return lambda t,k: c+d*L*t+s*w*math.sin(math.pi*(.02+t*.98))**.62*(.62+.5*t)*k
    a=raq((0,.12,-.03),(0,0,1),.42,.15); raq(a(.95,-.55),(-.6,0,1),.34,.12); b=raq(a(.98,.4),(.45,0,1),.36,.125); c_=raq(b(.97,.0),(-.15,0,1),.26,.095); raq(b(.75,.95),(1,0,.7),.24,.09)
    pt=petala(('#f0b400','#ffe36a'))
    for p,ax in ((c_(1.,0),(0,-.6,1)),(c_(.93,.7),(.6,-.6,1))): flor(p,ax,.1,pt,9,.8,materia('#f7d046'),base=talo())
    S(.5,1.28)
@cena
def c_colmo():
    ma=[materia('#6f9a2a','#a9c94e',rug=.35,esc=3,estica=(6,6,.5)),materia('#8aa83a','#cfd873',rug=.35,esc=3,estica=(6,6,.5))]; an=materia('#d9d3a0','#f2eecb',rug=.6); esq=materia('#5b7a2a','#7d963c')
    f=folha(FORMA('lanceolada'),'paralela',n=9,rede=0,nome='b',cor=('#2f7a2a','#83c04a'),curva=.7)
    for k,(x,y,r,ph) in enumerate(((-.2,.1,.05,.1),(.04,-.02,.062,.0),(.26,.12,.045,.16))):
        zs=[-.2+ph*.5+.27*i for i in range(6)]; R=[]
        tubo([(x,y,-.12),(x,y,1.16)],r,ma[k%2],suave=0,lados=12)
        for z in zs:
            if -.1<z<1.12: solido(lambda u,v:(x+(r*(1.0+.13*math.sin(math.pi*v)))*math.cos(u),y+(r*(1+.13*math.sin(math.pi*v)))*math.sin(u),z+.022*(v-.5)),esq,nv=8); solido(lambda u,v:(x+r*1.03*math.cos(u),y+r*1.03*math.sin(u),z-.022+.012*(v-.5)),an,nv=4)
        for i,z in enumerate(zs[1:5]):
            s=1 if (i+k)%2 else -1; b=Vector((x+s*r,y-.01,z)); q=b+Vector((s*.13,-.06,.1)); tubo([b,q],[.007,.004],esq)
            for d in ((s*.9,-.2,.25),(s*.6,-.3,-.3),(s*.5,-.25,.8)): poe(f,q,d,(0,-1,.45),.25)
    S(.52,1.24)
def coqueiro(p=(0,.2,0),h=.66,r=.028,n=20,L=.42,incl=.05,cor=('#2a6f2a','#79b847')):
    x,y,z=p;P=[(x+incl*math.sin(t*2.2),y,z-.03+h*t) for t in np.linspace(0,1,9)];tubo(P,[r*1.5]+[r]*7+[r*.95],materia('#6f5f4c','#a5947a',rug=.9,esc=5,relevo=1.2,estica=(.6,.6,9))); c=Vector(P[-1]); f=folha(FORMA('linear'),None,nome='fo',cor=cor,curva=.5,grade=5,rede=0); rn=np.random.default_rng(3); m=talo('#7a9a3a','#b0c060')
    for i in range(n):
        a=i*2.39996; k=(i+.5)/n; up=1.0-1.35*k; d=Vector((math.cos(a),math.sin(a)*.8,up+.15)).normalized(); N=15; Q=[c+d*L*t+Vector((0,0,-.55*L*t*t)) for t in np.linspace(0,1,N)]; tubo(Q[::3]+[Q[-1]],[.006]*4+[.002,.001][:len(Q[::3])+1-4],m,lados=2)
        s=d.cross(Vector((0,0,1))).normalized()
        for j in range(2,N):
            g=(Q[j]-Q[j-1]).normalized()
            for q in (-1,1): poe(f,Q[j],s*q+g*.55-Vector((0,0,.35)),Vector((0,0,1))-g*g.z,L*.42*math.sin(math.pi*min(1,.18+j/N*.8)))
    return c
@cena
def c_estipe():
    terra(1.1,.16,pedras=4,cor=('#6a5a34','#a08a52')); c=coqueiro(n=22,L=.46,h=.68); g=materia('#7a4a1e','#a8702e',rug=.5)
    for a in range(7): bola(c+Vector((.05*math.cos(a),-.035-.01*a%3,-.045-.02*(a%2))),.026,g,(1,1,1.2),seg=14)
    capim((-.3,.06,0),16,.12,.9,sem=5); capim((.25,.1,0),16,.12,.9,sem=6); S(.46,1.24)
@cena
def c_gavinhas():
    v=materia('#8a6a44','#b99466',rug=.8,relevo=.8); tubo([(.2,.06,-.15),(.2,.06,1.15)],.018,v); tubo([(-.65,.06,.88),(.65,.06,.9)],.014,v)
    P=[(-.34,.0,-.12),(-.24,0,.14),(-.1,0,.32),(-.12,0,.55),(.04,0,.74),(.1,0,1.0)]; tubo(P,[.013,.012,.011,.01,.008,.005],talo()); T=[(-.24,-.01,.14),(-.1,-.01,.33),(-.1,-.01,.56),(.04,-.01,.75)]
    f=folha(suaviza(estrela([-62,0,62],[.56,.68,.56],.3,(0,.25),.16)),'palma',centro=(0,.25),pontas=[(math.sin(rad(a))*r,.25+math.cos(rad(a))*r) for a,r in ((-62,.56),(0,.68),(62,.56))],n=6,nome='mar',cor=('#1f6a26','#5dab3c'),brilho=.28)
    for (x,y,z),s in zip(T,(-1,1,-1,-1)): d=Vector((s*.9,-.1,.25));b=Vector((x,y,z));tubo([b,b+d*.1],.005,talo());poe(f,b+d*.06,d,(0,-1,.25),.36)
    g=talo('#7ab04a','#b5d870')
    for (x,y,z),(tx,tz) in zip(T,((.2,.24),(.2,.46),(.2,.68),(.2,.86))):
        b=Vector((x,y,z));q=Vector((tx-.02,.02,tz));m_=b*.5+q*.5+Vector((0,-.02,.05)); tubo([b,m_,q],.0035,g); tubo([(tx+.024*math.cos(i*.5+3.1),.06+.024*math.sin(i*.5+3.1),tz+i*.0022) for i in range(38)],.0035,g)
    b=Vector(T[2]); mola(b,(-.6,-.1,.75),.026,5,.22,g,.0032)
    pt=petala(('#8a5ac0','#e6dcf6'),FORMA('lanceolada'),curva=-.2); flor((.0,-.06,.42),(-.2,-1,.2),.15,pt,10,1.35,None); fi=materia('#5a2a90','#f2ecff',esc=30)
    ax=Vector((-.2,-1,.2)).normalized();u=ax.orthogonal().normalized();w=ax.cross(u)
    for i in range(44): a=i*.1428;d=u*math.cos(a)+w*math.sin(a);tubo([Vector((0,-.065,.42))+d*.02,Vector((0,-.07,.42))+d*.1+ax*.015],[.0022,.0012],fi,lados=1)
    bola((-.005,-.1,.425),.016,materia('#b8d060','#dce88a'),seg=12); S(.5,1.24)
# ---------------- grupos
@cena
def g_musgo():
    terra(1.12,.16,cor=('#4a3a28','#7a6548'),pedras=6,nivel=lambda x:.12*math.cos(min(1,abs(x)/.58)*1.57)); rn=np.random.default_rng(2); f=folha(FORMA('lanceolada'),None,nome='mu',cor=('#2f7a14','#8cc030'),avesso=.05,curva=1.,grade=5,rede=0); 
    for i in range(190):
        x=rn.uniform(-.47,.47);y=rn.uniform(.03,.36);z0=.12*math.cos(min(1,abs(x)/.58)*1.57);h=rn.uniform(.07,.17)
        for j in range(13): a=j*2.4;t=j/13;poe(f,(x,y,z0+h*t),(math.cos(a)*.9,math.sin(a)*.9,.75),(-math.cos(a)*.6,-math.sin(a)*.6,.8),.085*(1-.35*t))
    s=materia('#a8502a','#d98a4a',rug=.4); c=materia('#8a5a22','#c8963c',rug=.4)
    for i in range(13): x=-.38+.063*i+rn.uniform(-.02,.02);y=rn.uniform(.05,.25);h=rn.uniform(.36,.56);k=rn.choice([-1,1]);q=Vector((x+k*.05,y,.1+h));tubo([(x,y,.1),(x,y,.1+h*.6),(x+k*.012,y,.1+h*.97),q],[.004,.0035,.003,.003],s,lados=2);o=bola(q+Vector((k*.015,0,-.012)),.017,c,(1,1,1.9),seg=14);o.rotation_euler=(0,k*2.2,0)
    S(.28,1.2)
def fronde(b,d,n,L,f,N=16,e=.2,ma=None,cv=.35):
    d=Vector(d).normalized();n=(Vector(n)-d*Vector(n).dot(d)).normalized();s=d.cross(n);Q=[Vector(b)+d*L*t-n*cv*L*t*t for t in np.linspace(0,1,N+2)];tubo(Q[::3]+[Q[-1]],[.008*L+.0015]+[.006*L+.001]*(len(Q[::3])-1)+[.001],ma or talo('#5a7a30','#94a850'),lados=3)
    for i in range(2,N+2):
        t=i/(N+1);g=(Q[i]-Q[i-1]).normalized();w=e*L*1.35*math.sin(math.pi*(.08+.92*t))**.7*(1.05-.3*t)
        for q in (-1,1): poe(f,Q[i],s*q+g*.35,n,max(.02,w))
    return Q
def pinula():
    P=[(0,0)]
    N=13
    for i in range(N): t=(i+.5)/N;w=.17*(1-t)**.75+.012;P+=[(w*.32,t-.028),(w,t-.012),(w*.95,t+.02),(w*.35,t+.03)]
    return sim(P+[(0,1)])
@cena
def g_samambaia():
    terra(1.1,.16,pedras=4,cor=('#4a3522','#7a5d3c')); f=folha(pinula(),'pena',n=13,ang=70,rede=0,nome='pin',cor=('#1f6a22','#6db53e'),curva=.35,grade=8)
    for a,L in ((-1.15,.7),(-.62,.86),(-.12,.98),(.42,.9),(.98,.74),(1.4,.52),(-1.5,.5)): fronde((0,.12,0),(math.sin(a)*.8,-.12,math.cos(a)*.8+.3),(-math.sin(a)*.4,-1,.45),L*.93,f)
    m=talo('#7a9a3c','#b8cc66')
    for x,h in ((.1,.3),(-.07,.2)):
        P=[(x,.0,0),(x*1.2,-.02,h*.6),(x*1.2,-.02,h)]+[(x*1.2+.05-(.05*(1-i/22))*math.cos(i*.5),-.02,h+(.05*(1-i/22))*math.sin(i*.5)) for i in range(1,21)]; tubo(P,[.012]*3+[.012*(1-.65*i/20) for i in range(1,21)],m,lados=6)
    S(.44,1.24)
def araucaria(p,h,sem=1,det=1.):
    x,y,z=p; ca=materia('#4a3a30','#86705c',rug=.95,esc=6,relevo=1.6,estica=(1,1,3)); tubo([(x,y,z-.03),(x+.01*h,y,z+h*.5),(x,y,z+h)],[.04*h,.032*h,.02*h],ca); ma=materia('#12351f','#3d6f34',rug=.8,esc=26,relevo=1.5); rn=np.random.default_rng(sem); f=folha(perfil(lambda q:(1-q)**.7,.13),None,nome='ag',cor=('#123c20','#4f8a3a'),grade=4,curva=-.4)
    for j,(zz,L,n) in enumerate(((.66,.5,9),(.78,.47,9),(.89,.38,8),(.98,.22,7))):
        for i in range(n):
            a=2*math.pi*(i+.5*(j%2))/n+rn.uniform(-.1,.1);d=Vector((math.cos(a),math.sin(a),0));b=Vector((x,y,z+h*zz));L_=L*h*rn.uniform(.88,1.05);P=[b,b+d*L_*.45-Vector((0,0,.03*h)),b+d*L_*.85+Vector((0,0,.03*h)),b+d*L_+Vector((0,0,.12*h))];tubo(P,[.012*h,.01*h,.008*h,.006*h],ca,lados=3)
            for k in range(3):
                c=P[-1]+Vector((rn.uniform(-.06,.06)*h,rn.uniform(-.05,.05)*h,rn.uniform(-.02,.04)*h)) - d*.05*h*k; bola(c,.036*h,ma,(1.35,1.35,.8),seg=12)
                for q in range(int(34*det)): w=Vector(rn.normal(size=3)).normalized();w.z=w.z*.75+.25;poe(f,c+w*.02*h,w,w.orthogonal(),.062*h)
@cena
def g_araucaria(): terra(1.15,.14,pedras=3,cor=('#5a4a2a','#8a7a48')); araucaria((0,.25,0),1.0); capim((-.35,.06,0),18,.1,.9,sem=5); capim((.33,.1,0),18,.1,.9,sem=6); S(.55,1.4)
def hibisco(c,ax,e,cor=('#c81e50','#f0668e')):
    def pp(y): return .05+.95*math.sin(math.pi*min(1,y**1.05)*.5)**1.2 if y<.8 else (.05+.95*math.sin(math.pi*.79*.5)**1.2)*math.sqrt(max(0,1-((y-.8)/.2)**2))
    def pinta(A,M,x,y,V,bd,rn): k=np.clip(1-(y/.4),0,1)[...,None]**1.4;return A*(1-k)+lin('#6a0a26')*k,M
    pe=folha(perfil(pp,.46),'leque',cor=cor,nerv='#a81644',n=41,ang=27,rede=0,dobra=.12,curva=.75,onda=.055,nond=1.7,brilho=.6,luz=.32,relevo=.9,pinta=pinta,avesso=.12,nome='hib'); flor(c,ax,e,pe,5,1.02,gira=.3); c=Vector(c);ax=Vector(ax).normalized();u=ax.orthogonal().normalized();v=ax.cross(u);tb=materia('#d94a6a','#f8b8c4');am=materia('#f7d046','#ffe98a',rug=.8);up=Vector((0,0,.12))
    pos=lambda t:c+ax*t*e+up*e*(t*t); tubo([pos(t) for t in (0,.4,.8,1.05)],[.032*e,.028*e,.024*e,.016*e],tb)
    for i in range(46): t=.42+.55*i/46;w=u*math.cos(i*2.4)+v*math.sin(i*2.4);tubo([pos(t),pos(t)+w*.075*e+ax*.03*e],.004*e,tb,lados=1);bola(pos(t)+w*.085*e+ax*.03*e,.02*e,am,seg=8)
    for k in range(5): w=u*math.cos(k*1.256)+v*math.sin(k*1.256);tubo([pos(1.04),pos(1.1)+w*.05*e],.006*e,tb,lados=1);bola(pos(1.11)+w*.055*e,.022*e,materia('#b01840'),seg=8)
@cena
def g_hibisco():
    tubo([(-.12,.1,-.12),(-.06,.08,.25),(.02,.05,.55),(.1,.03,.95)],[.024,.02,.016,.008],materia('#5f7a38','#93a85a')); f=folha(perfil(lambda y:(y**.42*(1-y)**.8)/.55,.33,dentes('serra',9,.03),n=900),n=7,nome='hf',cor=('#124d1e','#3f9232'),brilho=.22,curva=.6)
    for (x,z),(a,b),e in (((-.08,.1),(-.9,.2),.4),((-.06,.2),(.95,.05),.4),((0,.42),(-.95,.4),.36),((.04,.6),(.95,.35),.34),((.08,.8),(-.7,.75),.28),((.1,.92),(.6,.9),.24)): b0=Vector((x,.03,z));d=Vector((a,-.15,b)).normalized();tubo([b0,b0+d*.09],.006,talo());poe(f,b0+d*.08,d,(0,-1,.35),e)
    tubo([(-.01,.05,.45),(.02,-.05,.5)],.012,talo()); hibisco((.03,-.08,.5),(.18,-1,.22),.34); S(.46,1.2)
if __name__=='__main__':
    for n in (sys.argv[1:] or C):
        limpa()
        try: C[n](); faz(n)
        except Exception as e: import traceback; print('ERRO',n,traceback.format_exc()[-500:])

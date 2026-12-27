# telescópios em corte e montagens (Blender), nas coordenadas do desenho da página
import sys; AR=sys.argv[1:]; sys.argv=['x']
import acr3d,g3; from acr3d import *
CT={}
def nt(f): CT[f.__name__]=f; return f
BR=lambda:materia('#b9c1cd','#ccd3dd',rug=.25,esc=2,brilho=.5); PT_=lambda:materia('#1d2026','#343942',rug=.5,esc=20); IN=lambda:materia('#2a2f3a','#3a404d',rug=.85,esc=9); CO_=lambda:materia('#e8813a','#f6a45c',rug=.4,esc=3); AZ=lambda:materia('#2f5fb0','#4c82d6',rug=.2,esc=2,brilho=.7)
ESP=lambda:metal(.06,'#e4edf6','#f4f8fc')
def VI(): return vidro_('#9fd4f2',.55,.04)
def meia(yc,perf,ma,d=0,n=60):
    """metade de trás de um sólido de revolução em torno do eixo x: perf=[(x,raio)]"""
    X=[q[0] for q in perf]; R=[q[1] for q in perf]; T_=np.linspace(0,1,len(X))
    def g(a,t): x,r=np.interp(t,T_,X),np.interp(t,T_,R); a=math.pi*a/(2*math.pi)+math.pi; return p(x,yc+r*math.cos(a),d+r*math.sin(a))
    return solido(g,ma,40,n)
def tubo_(x0,x1,yc,r,fora,esp=4):
    calha(x0,x1,yc,r,IN(),esp); c=CO_()
    for s in (-1,1): y=yc+s*(r+esp/2); chapa([(x0,y-esp/2),(x1,y-esp/2),(x1,y+esp/2),(x0,y+esp/2)],c,1,esp=2.4,ch=.6)
    for s in (-1,1): y=yc+s*(r+esp+1.1); chapa([(x0,y-1.2),(x1,y-1.2),(x1,y+1.2),(x0,y+1.2)],fora,-1,esp=5,ch=.8)
def anel_(x,yc,r,l,ma,esp=3):
    arco(x,yc,r-l/2,l,ma,0)
    for s in (-1,1): c_(x,yc+s*(r-l/2),esp,l,ma,1,.3,rd=3)
def corte(P,ma,d=1): return chapa(P,ma,d,esp=1.6,ch=.3)
def ocular_(M,e=1):
    pr=PT_(); barra(M,[(0,0),(0,8.5),(18,8.5),(18.2,12),(22,13.5),(44,13.5),(47,15),(56,14),(57,9),(55,0)],pr,e,2); m=metal(.2); barra(M,[(2,8.7),(16,8.7)],m,e,2)
    for v in (27,31,35,39): barra(M,[(v-.8,13.4),(v,14.2),(v+.8,13.4)],materia('#4a505c'),e,2,12)
R_X=lambda yc:(lambda u,v:(v,yc+u))
@nt
def refrator():
    quadro(640,200); yc=100; b=BR(); tubo_(96,452,yc,44,b); tubo_(34,100,yc,52,b); 
    for x in (180,270,360): anel_(x,yc,44,10-(x-180)/60*-1.2,PT_(),1.6)
    meia(yc,[(88,0),(92,20),(98,44),(104,44),(108,24),(110,0)],VI()); corte(cam('M98 56C84 78 84 122 98 144C114 122 114 78 98 56Z'),VI(),1); corte(cam('M106 57C110 57 114 57 116 57C110 80 110 120 116 143C112 143 108 143 106 143C117 120 117 80 106 57Z'),vidro_('#c9b8f0',.5,.05),1)
    k=PT_(); chapa([(452,50),(462,50),(478,80),(478,84),(452,60)],b,0,esp=8,ch=1.5); chapa([(452,150),(462,150),(478,120),(478,116),(452,140)],b,0,esp=8,ch=1.5); meia(yc,[(452,45),(461,45),(478,20)],IN()); calha(470,540,yc,17,IN(),4)
    for s in (-1,1): y=yc+s*19; chapa([(474,y-2.6),(540,y-2.6),(540,y+2.6),(474,y+2.6)],metal(.25),1,esp=4,ch=.8)
    c_(505,130,9,9,k,8,.4,rd=8); c_(505,130,4,4,metal(.2),16,.5)
    ocular_(R_X(yc)and(lambda u,v:(536+v,yc+u))); faz_=0
    fimA('',2.6)
@nt
def newtoniano():
    quadro(640,250); yc=170; b=AZ(); tubo_(70,556,yc,62,b); 
    for x in (72,554): arco(x,yc,66,5,PT_())
    e=ESP(); meia(yc,[(546,0),(546,58),(532,58),(536,40),(539,20),(540,0)],e); corte(cam('M546 112H532C542 140 542 200 532 228H546Z'),vidro_('#bfe0f2',.85,.05),1); 
    for y in (130,170,210): c_(556,y,8,5,PT_(),0,.3,rd=5)
    fio([(150,yc-62),(150,yc-8)],1.2,metal(.3),-4); fio([(150,yc+8),(150,yc+62)],1.2,metal(.3),-4); M=trans(150,yc,45,1); chapa([(136.5,yc-12.5),(162.5,yc+13.5),(160,yc+16),(134,yc-10)],e,3,esp=22,ch=.6); chapa([(134,yc-10),(160,yc+16),(150,yc+19),(131,yc)],PT_(),0,esp=16,ch=1.5)
    m=metal(.25); chapa([(122,100),(178,100),(174,92),(126,92)],PT_(),2,esp=20,ch=2); calha_v(150,58,96,16,m); 
    fio([(166,80),(182,80)],2,m,4); c_(186,80,5,8,PT_(),4,.4,rd=8); ocular_(lambda u,v:(150+u,64-v)); fimA('',2.6)
def calha_v(xc,y0,y1,r,ma,esp=3):
    n=20
    def g(a,t): a=math.pi+a/2; return p(xc+r*math.cos(a),y0+(y1-y0)*t,r*math.sin(a))
    solido(g,IN(),24,6)
    for s in (-1,1): x=xc+s*(r+esp/2); chapa([(x-esp/2,y0),(x+esp/2,y0),(x+esp/2,y1),(x-esp/2,y1)],ma,1,esp=3,ch=.6)
@nt
def cassegrain():
    quadro(640,220); yc=110; b=materia('#8a3a2c','#b4523e',rug=.25,esc=2,brilho=.6); tubo_(200,476,yc,76,b); k=PT_()
    for x in (202,474): arco(x,yc,80,6,k)
    e=ESP(); g_=VI(); corte([(206,34),(210,34),(210,186),(206,186)],g_,1); meia(yc,[(206,18),(206,76),(210,76),(210,18)],g_); meia(yc,[(204,0),(204,20),(216,20),(216,0)],k); meia(yc,[(216,0),(216,17),(220,17),(223,9),(224,0)],e); corte(cam('M216 93H220C225 104 225 116 220 127H216Z'),e,1); corte([(204,90),(216,90),(216,130),(204,130)],k,1)
    meia(yc,[(468,17),(468,74),(452,74),(458,46),(462,17)],e); vi=vidro_('#bfe0f2',.85,.05); corte(cam('M468 36H452C456 60 460 76 462 93H468Z'),vi,1); corte(cam('M468 184H452C456 160 460 144 462 127H468Z'),vi,1); calha(320,470,yc,13,IN(),2.4)
    for s in (-1,1): y=yc+s*14.4; chapa([(320,y-1.2),(476,y-1.2),(476,y+1.2),(320,y+1.2)],metal(.3),1,esp=2,ch=.3)
    chapa([(478,34),(486,40),(486,92),(478,92)],k,0,esp=6,ch=1); chapa([(478,186),(486,180),(486,128),(478,128)],k,0,esp=6,ch=1); calha(480,528,yc,15,IN(),4)
    for s in (-1,1): y=yc+s*17; chapa([(484,y-2.4),(528,y-2.4),(528,y+2.4),(484,y+2.4)],metal(.25),1,esp=4,ch=.8)
    ocular_(lambda u,v:(524+v,yc+u)); fimA('',2.6)
def perna(a,b,m1,m2,d0,d1,r=5): 
    P=[(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,d0+(d1-d0)*t) for t in (0,.5,.55,1)]; tubo([p(*q) for q in P[:2]]+[p(*P[1])],[r_(r)]*3,m1); tubo([p(*P[1]),p(*P[2]),p(*P[3])],[r_(r*.72)]*3,m2); c_(b[0],b[1],r*.9,r*.8,PT_(),d1)
def tripe(x,y,yb,s=1):
    a,b=metal(.3,'#9aa2ae','#b8c0ca'),PT_(); perna((x-8,y),(x-78*s,yb-8),a,b,4,50); perna((x+8,y),(x+78*s,yb-8),a,b,4,50); perna((x,y),(x+6,yb-46),a,b,-8,-90)
    xm=(yb-y)*.55; 
    for q in ((x-8-70*s*.52,y+(yb-8-y)*.52,28),(x+8+70*s*.52,y+(yb-8-y)*.52,28),(x+3,y+(yb-46-y)*.52,-50)): fio3((x,y+(yb-y)*.45,5),q,1.6,a)
    c_(x,y+(yb-y)*.45,16,2.6,b,6,.4,rd=14)
def fio3(a,b,r,ma): tubo([p(*a),p(*[(u+v)/2 for u,v in zip(a,b)]),p(*b)],[r_(r)]*3,ma)
def luneta(M,e,d=0,L=1.,cor=None):
    b=cor or BR(); k=PT_(); barra(M,[(-84*L,0),(-84*L,13.5),(-60*L,13.5),(-60*L,11.6),(56*L,11.6),(62*L,8),(62*L,0)],b,e,d); barra(M,[(-86*L,12.2),(-86*L,14.2),(-82*L,14.2)],k,e,d,12); barra(M,[(56*L,11),(60*L,9),(64*L,6.5),(80*L,6.5)],k,e,d); c_(*M(0,-84.5*L),.1,.1,k,d)
    barra(lambda u,v:M(-20+u,v),[(-14,0),(-14,5),(-8,5),(-6,3.6),(18,3.6),(20,4.6),(28,4.6),(28,0)],k,e,d); 
    for v in (-4,10): q=[M(-10,v),M(-17,v)]; fio(q,1.4*e,k,d)
def mira(cx,cy,ang,e): a=rad(ang); return lambda x,v:(cx-e*v*math.cos(a)+e*x*math.sin(a),cy+e*v*math.sin(a)+e*x*math.cos(a))
def diagonal(M,e,d=0):
    k=PT_(); c_(*M(0,86),8*e,8*e,k,d,.4,rd=8*e); a=M(0,86); fio([a,M(-14,86.5),M(-22,87)],[4.6*e,4.6*e,6*e],metal(.25),d); fio([M(-20,87),M(-26,87),M(-32,87)],6.4*e,k,d)
@nt
def m_altaz():
    quadro(300,320); tripe(150,176,310); k,m=PT_(),metal(.3,'#9aa2ae','#b8c0ca'); fio([(150,150),(150,165),(150,182)],[13,14,16],k); c_(150,150,17,5,m,0,.4,rd=17); fio([(150,148),(150,128),(150,112)],[8,7,9],m); c_(150,108,13,13,k,4,.5,rd=10); c_(150,108,6,6,m,15,.5)
    M=mira(150,98,34,1.12); luneta(M,1.12,16); diagonal(M,1.12,16); fimA('',2.6)
@nt
def m_dob():
    quadro(300,320); w=materia('#b88a56','#dcb27c',rug=.45,esc=5,estica=(1,1,8)); k=PT_(); 
    c_(150,298,74,5,k,-10,.3,rd=74); c_(150,288,72,5,w,-10,.3,rd=72)
    chapa([(98,176),(202,176),(196,284),(104,284)],w,-52,esp=8,ch=2)
    M=trans(150,176,38,1.0); L_=AZ(); barra(M,[(-134,0),(-134,35),(-130,36.5),(70,36.5),(74,35),(74,0)],L_,1,-6,60); barra(M,[(-136,33),(-136,38),(-128,38)],k,1,-6,12); barra(M,[(68,37.6),(76,37.6),(76,30)],k,1,-6,12); barra(M,[(-134.6,0),(-134.4,33)],IN(),1,-6,6)
    Q=lambda v:M(-36,v); fio([M(-34,-106),M(-46,-106),M(-52,-106)],[10,9,8],metal(.25),0); fio([M(-50,-106),M(-58,-106),M(-68,-106)],[6.6,8,8],k,0); fio([M(-46,-88),M(-46,-66),M(-46,-40)],[6,5,4.6],k,0)
    chapa(cam('M96 196H128C128 212 138 220 150 220C162 220 172 212 172 196H204L198 286H102Z'),w,40,esp=9,ch=2); chapa(el(150,193,22,22),k,44,esp=8,ch=2); chapa(el(150,193,12,12),metal(.3),49,esp=5,ch=1.5); fimA('',2.6)
@nt
def m_eq():
    quadro(300,320); a=math.radians(23); u=(math.cos(a),-math.sin(a)); w=(-math.sin(a),-math.cos(a)); C=(142,150); q=lambda s,t:(C[0]+u[0]*s+w[0]*t,C[1]+u[1]*s+w[1]*t); tripe(150,196,310); k,m=PT_(),metal(.3,'#9aa2ae','#b8c0ca'); c_(150,192,18,7,k,0,.4,rd=18); chapa([(134,188),(166,188),(160,150),(146,146)],k,-6,esp=16,ch=3)
    barra(lambda x,v:q(v,x),[(-44,0),(-44,10),(-38,13),(26,13),(30,15),(40,15),(40,0)],BR(),1,4); barra(lambda x,v:q(v,x),[(-52,0),(-52,6),(-44,6)],k,1,4,12); barra(lambda x,v:q(v,x),[(18,15.6),(24,15.6)],CO_(),1,4,8)
    barra(lambda x,v:q(46+x,v),[(-30,0),(-30,10),(-26,12),(34,12),(41,16),(47,16),(47,0)],BR(),1,4); barra(lambda x,v:q(46+x,v),[(-96,3),(-30,3)],m,1,4,10); barra(lambda x,v:q(46+x,v),[(-84,0),(-84,14),(-82,16),(-64,16),(-62,14),(-62,0)],k,1,4); barra(lambda x,v:q(46+x,v),[(-26,12.6),(-20,12.6)],CO_(),1,4,8)
    M=lambda x,v:q(46-v*1.05,60-x*-1*-1.05); luneta(M,1.05,4); diagonal(M,1.05,4)
    for s in (-16,16): barra(lambda x,v:M(x,s+v),[(-3,12.6),(3,12.6)],k,1.05,4,8)
    fimA('',2.6)
if __name__=='__main__':
    for n in (AR or CT):
        limpa(); g3.ANC.clear(); M_.clear(); M6.clear()
        try: CT[n](); faz('t_'+n)
        except Exception: import traceback; print('ERRO',n,traceback.format_exc()[-700:],flush=True)

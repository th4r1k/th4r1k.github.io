# o resto do livro: pranchas que ainda eram planas, tabela, ciclos e simbioses, nas coordenadas do desenho que substituem
import sys,re; AR=sys.argv[1:]; sys.argv=['x']
import g3,g5
from g5 import *
C6={}
def nova(f): C6[f.__name__]=f; return f
K={}
def quadro(w,h): K.update(w=w,h=h,u=max(w,h)/1.6,z=1)
def p(x,y,d=0):
    z=K.get('z',1); x=260+(x-260)*z if z!=1 else x; y=20+(y-20)*z if z!=1 else y; d=d*z
    return V(((x-K['w']/2)/K['u'],-d/K['u'],(K['h']/2-y)/K['u']))
def r_(v): return v/K['u']*K.get('z',1)
def cam(s,n=14):
    """caminho de SVG (M L H V C, absolutos) em pontos"""
    T=re.findall(r'[MLHVCZ]|-?[\d.]+',s); i=0; P=[]; c=''
    while i<len(T):
        if T[i].isalpha(): c=T[i]; i+=1
        if c=='Z': continue
        if c in 'ML': P.append((float(T[i]),float(T[i+1]))); i+=2; c='L' if c=='M' else c
        elif c=='H': P.append((float(T[i]),P[-1][1])); i+=1
        elif c=='V': P.append((P[-1][0],float(T[i]))); i+=1
        else:
            a=P[-1]; q=[float(v) for v in T[i:i+6]]; i+=6
            for t in np.linspace(0,1,n+1)[1:]: P.append(tuple((1-t)**3*a[j]+3*(1-t)**2*t*q[j]+3*(1-t)*t*t*q[2+j]+t**3*q[4+j] for j in (0,1)))
    return P
def fio(P,r,ma,d=0,**k):
    P=cam(P) if isinstance(P,str) else P
    if len(P)==2: a,b=P; P=[a,((a[0]+b[0])/2,(a[1]+b[1])/2),b]
    return tubo([p(x,y,d) for x,y in P],[r_(v) for v in np.interp(np.linspace(0,1,len(P)),np.linspace(0,1,len(r)),r)] if isinstance(r,(list,tuple)) else r_(r),ma,**k)
def chapa(P,ma,d=0,esp=3,ch=1,furos=()):
    f=lambda P:[(v.x,v.z) for v in (p(x,y) for x,y in (cam(P) if isinstance(P,str) else P))]; return placa(f(P),ma,r_(-d),esp=r_(esp),chanfro=r_(ch),furos=[f(q) for q in furos])
def c_(x,y,rx,ry,ma,d=0,k=1,rot=0,rd=None,nu=32,nv=20): return cel(tuple(p(x,y,d)),(r_(rx),r_(rd or min(rx,ry)),r_(ry)),ma,k,rot,nu,nv)
def el(cx,cy,a,b,n=70): return [(cx+a*math.cos(t),cy+b*math.sin(t)) for t in np.linspace(0,2*math.pi,n,endpoint=False)]
def fl(f,x,y,ang,e,d=4,n=(0,-1,.25)): return poe(f,p(x,y,d),(math.cos(rad(ang)),0,math.sin(rad(ang))),n,r_(e))
def fim(nome,px=2.6,am=36): estudio(int(K['w']*px),int(K['h']*px),am,centro=(0,0,0),tam=1.6)
def FO(f=None,**k): return folha(perfil(lambda y:math.sin(math.pi*y**.95)**.8,.17) if f is None else f,n=k.pop('n',8),nome=k.pop('nome','f6'),**{**dict(curva=.3,dobra=.18,onda=.01),**k})
TA=lambda:materia('#b8643a','#d98a5c',rug=.75,esc=7,relevo=.25,esc2=40); TE=lambda:materia('#4a2f1c','#7a5434',rug=.95,esc=9,relevo=1.6,esc2=30); AG=lambda a=.55:vidro_('#4aa3d8',a,.06); LA=lambda:materia('#e07a12','#f79a3a',rug=.35)
def SO(): m=materia('#ffc21a','#ffd23c',rug=.35,esc=2); q=m.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value=rgba('#ffc428'); q.inputs['Emission Strength'].default_value=.35; return m
def chao(x0,y0,x1,y1,cor=('#a98555','#d9bc8c'),pedras=30,sem=2,d=0):
    chapa([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],materia(*cor,rug=.95,esc=8,relevo=1.2,esc2=26),d-6,esp=5,ch=2); rn=np.random.default_rng(sem); m=materia('#8d8377','#d3c8b6',rug=.8)
    for i in range(pedras): v=rn.uniform(1,3.2); c_(rn.uniform(x0+6,x1-6),rn.uniform(y0+3,y1-2),v*1.3,v,m,d,nu=10,nv=8)
def calha(x0,x1,yc,r,ma,esp=3):
    vs=[];fs=[];n=24
    for i in range(n+1): a=math.pi*i/n; vs+=[tuple(p(x,yc-r*math.cos(a),-r*math.sin(a))) for x in (x0,x1)]
    for i in range(n): fs.append((2*i,2*i+1,2*i+3,2*i+2))
    me=bpy.data.meshes.new('calha'); me.from_pydata(vs,[],fs); me.shade_smooth(); me.materials.append(ma); bpy.context.scene.collection.objects.link(bpy.data.objects.new('calha',me))
    for s in (-1,1): y=yc+s*(r+esp/2); c_((x0+x1)/2,y,(x1-x0)/2+1,esp/2+.6,ma,0,.12,rd=2)
def arco(x,yc,r,rt,ma,incl=0,larg=0): tubo([p(x+incl*math.cos(a),yc-r*math.cos(a),-r*math.sin(a)+.3) for a in np.linspace(0,math.pi,14)],r_(rt),ma,lados=4)
@nova
def P_vasos():
    quadro(360,300); x=materia('#d9a868','#f0cf98',rug=.6,esc=8); e=materia('#a8622a','#cc8644',rug=.45); f=materia('#8a4a1c','#b06a30',rug=.5); esc=materia('#5a2f14','#74401c')
    calha(20,340,66,19,x)
    for a in (100,180,260): arco(a,66,19,3.2,f); c_(a,48.5,3.4,3.6,f,1); c_(a,83.5,3.4,3.6,f,1)
    for a in (20,340): arco(a,66,19,2,f)
    for i in range(8): arco(31+8.4*i,66,18.5,1.7,e,5)
    for i in range(6): arco(112+11.6*i,66,18.5,1.9,e)
    for i in range(5): arco(198+11.5*i,66,18.5,1.5,e,8); arco(198+11.5*i,66,18.5,1.5,e,-8)
    for j,a in enumerate((-.95,-.48,0,.48,.95)):
        for i in range(6-j%2): c_(271+11.5*i+(5.7 if j%2 else 0),66+18.3*math.sin(a),2.9,2.5*math.cos(a)+.5,esc,-18.3*math.cos(a)+.6,rd=.8,nu=14,nv=10)
    g=materia('#a4cc72','#d3ecae',rug=.4,esc=6,sss=.1); pv=materia('#5f8f3a','#86b858',rug=.45); pr=materia('#2f5a1e'); co=materia('#7fb850','#b4dc84',rug=.4,sss=.15); nu_=materia('#7a3a78','#a860a0',rug=.35); ci=materia('#eef6d8','#ffffff',rug=.4,sss=.3)
    calha(20,340,212,17,g)
    for a in (100,180,260):
        c_(a,212,3,18,pv,2,.3,rd=5)
        for i in range(6): c_(a,199+5.2*i,1.9,1.5,pr,6.6,rd=1,nu=12,nv=8)
    for i in range(4):
        X=60+80*i; c_(X,240,36,7.5,co,0,.55,rd=8); c_(X,239.5,6,4,nu_,7,rd=2.5)
        for y,l in ((206,22),(214,26),(219,18)): fio([(X-l,y),(X-l/3,y+1.6),(X+l/3,y-1.4),(X+l,y)],.8,ci,-10,lados=2)
    fim('P_vasos')
@nova
def P_pistilo():
    quadro(360,420); g=materia('#7fb850','#b0dc80',rug=.45,esc=8,sss=.1); gc=materia('#dff0c4','#f3fae2',rug=.6); es=materia('#d9a020','#f6d050',rug=.7,relevo=.5); po=materia('#f0b81e','#ffe070',rug=.6,relevo=.6,esc2=60)
    for x,y in ((60,22),(66,18),(74,18),(80,22),(70,24),(63,27),(77,27)): c_(x,y,6.5,6,es,-2)
    fio([(70,24),(70,60),(70,102)],[7,6,8],g,-7); chapa(el(70,130,40,34),g,-3,esp=6,ch=3,furos=[el(70,131,29,23)]); chapa(el(70,131,32,26),gc,-10,esp=1,ch=0)
    chapa([(66.6,28),(73.4,28),(73.4,110),(66.6,110)],gc,0,esp=1,ch=.5); fio([(70,106),(70,116),(70,122)],3,g,-2); c_(70,137,14,17,materia('#e8d28a','#fbf0c0',rug=.4,sss=.2),-3); c_(70,140,7,10,materia('#fff6d8'),9,rd=3)
    for x,y in ((63,11),(78,11)): c_(x,y,4.6,4.6,po,3)
    t=LA(); fio('M65 16C66 40 70 70 70 98C70 108 70 114 70 122',1.6,t,3)
    te=materia('#cfa55e','#eccf94',rug=.5,esc=9,sss=.15); te2=materia('#b98a42','#dab672',rug=.5); sc=materia('#fdf1cc','#fffbea',rug=.6,sss=.2)
    chapa(el(180,292,64,112),te,-4,esp=11,ch=5,furos=[el(180,300,45,95)]); chapa(el(180,297,53,103),te2,-1,esp=8,ch=1.5,furos=[el(180,300,43,93)]); chapa(el(180,300,48,98),sc,-14,esp=1,ch=0); chapa([(174,176),(186,176),(186,214),(174,214)],sc,9,esp=3,ch=2)
    si=materia('#e89a78','#f8c4a8',rug=.35,sss=.3); ov=materia('#e8648c','#f8a4bc',rug=.3,sss=.3); nu_=materia('#6a2a58','#90447a',rug=.35); am=materia('#eea818','#ffd658',rug=.25,sss=.2); an=materia('#8fc060','#bfe094',rug=.35,sss=.2)
    for x in (168,192): c_(x,231,9,15,si,2); c_(x,236,2.6,2.6,nu_,10)
    c_(180,259,13,16,ov,4); c_(180,263,4,4,nu_,15)
    for x in (172,188): c_(x,306,7,7,am,3)
    for x,y in ((166,366),(194,366),(180,375)): c_(x,y,9,9,an,2); c_(x,y,2.6,2.6,nu_,10)
    fio([(180,160),(180,185),(180,213)],[2.6,2.8,3.4],t,14)
    for x in (176.4,183.6): c_(x,214,2.8,4.4,materia('#5a2d1a','#7a4028',rug=.3),19)
    fim('P_pistilo')
@nova
def P_fotos():
    quadro(360,406); c_(34,28,14.5,14.5,SO()); f=FO(n=10); fl(f,70,72,2,262,-4,(0,-1,.35)); fio('M74 72L60 77L47 85',2,talo(),-2)
    me=materia('#2c7a34','#5fae4a',rug=.35,esc=6); mi=materia('#7ab83e','#b4dc78',rug=.35,esc=6); es=materia('#d4eaae','#e8f6cc',rug=.6,esc=3)
    R=lambda q,r:[(180+(v[0]),267-v[1]) for v in ret(160-q,95-q,r)]
    chapa(R(0,60),me,0,esp=9,ch=2.5,furos=[R(5,56)]); chapa(R(8,54),mi,-1,esp=8,ch=2,furos=[R(12,51)]); chapa(R(3,57),es,-14,esp=1,ch=0)
    t=materia('#1f7a28','#45a336',rug=.28,esc=7,sss=.05); la=materia('#3a8a30','#67b548')
    for x,y in ((72,250),(108,243),(144,250)):
        for i in range(6): c_(x,y+6.4*(i-2.5),15,3,t,0,.55,rd=10)
    for a,b,y0,y1 in ((72,108,246,239),(108,144,239,246)): fio([(a+10,y0),(a+18,y0),(b-18,y1),(b-10,y1)],1.7,la,-2)
    chapa(el(262,262,37,37),mi,-8,esp=2,ch=1.5); chapa(el(262,262,33,33),materia('#f3faea'),-5,esp=1,ch=.5); fim('P_fotos')
@nova
def P_agua():
    quadro(360,440); chao(0,350,360,440); rz=materia('#a87c48','#d2ab78',rug=.7,esc=14,relevo=.4)
    fio([(180,346),(180,390),(180,432)],[7,5,2.4],rz,3)
    for q in ('M180 372C160 380 140 386 118 398','M180 380C200 388 222 394 244 406','M180 400C168 410 156 420 146 432','M180 404C192 414 204 424 214 434'):
        fio(q,[2.6,2,1],rz,3); P=cam(q)
        for i in (4,8,11): x,y=P[i]; s=1 if i%8 else -1; fio([(x,y),(x+s*4,y+6),(x+s*9,y+11)],[1,.7,.4],rz,3,lados=3)
    fio([(180,356),(180,270),(180,180),(180,86)],[9,8.4,7.8,6.4],talo('#5c9a3f','#94cc68'),0); f=FO(n=9); fl(f,175,130,162,122,2,(0,-1,.35)); fl(f,185,172,15,116,2,(0,-1,.35)); b=FO(nome='br',n=5,cor=('#5a9c3c','#a8d67e'))
    for a in (62,90,118): fl(b,180,90,a,24,3)
    fio('M186 236C204 236 214 244 220 256',2.2,talo(),4); c_(226,273,18,18,materia('#c41c1a','#ee5038',rug=.15,esc=3,sss=.15),2)
    for a in (20,65,115,160,200,340): fl(b,226,256,a,12,14)
    fim('P_agua',2.4)
@nova
def P_anel():
    quadro(340,300); chao(0,270,340,300,pedras=16); rz=materia('#7a5636','#a07850',rug=.85,relevo=.6)
    for q in ('M150 270C138 280 126 288 112 296','M170 270C182 280 194 288 208 296'): fio(q,[7,4,2],rz,3)
    ma=materia('#dcb878','#f6e0b0',rug=.6,esc=9,estica=(9,9,.6)); ca=materia('#5a3a22','#94694a',rug=.95,esc=10,relevo=3,esc2=18,estica=(1.6,1.6,.55)); fl_=materia('#86b24e','#b8d884',rug=.5)
    chapa([(139,8),(181,8),(181,272),(139,272)],ma,0,esp=6,ch=2); an=materia('#c09a58','#d4b070',rug=.6)
    for x in (145,150,155,165,170,175): fio([(x,10),(x,140),(x,270)],.5,an,8.2,lados=2)
    for s in (1,-1):
        m=lambda P:[(x if s>0 else 320-x,y) for x,y in P]
        chapa(m(cam('M127 8H137V150H125C119 140 119 128 127 116Z')),ca,2,esp=8,ch=3); chapa(m([(136,8),(139.5,8),(139.5,151),(136,151)]),fl_,3,esp=8,ch=1); chapa(m([(128,176),(137,176),(137,272),(126,272)]),ca,2,esp=8,ch=3); chapa(m([(136,176),(139.5,176),(139.5,272),(136,272)]),fl_,3,esp=8,ch=1)
        c_(*m([(128,139)])[0],7,11,ca,4,rd=8)
    fim('P_anel',2.8)
@nova
def P_barril():
    quadro(320,300); tops=(56,66,46,76,62,52,70,96,140); prof=lambda x:26*math.sin(math.pi*(x-26)/222)
    for i,t in enumerate(tops): x=41+24*i; c_(x,(t+252)/2,11.8,(252-t)/2,materia(*(('#a8763a','#dcae6c') if i<8 else ('#b8763a','#eab070')),rug=.7,esc=7,relevo=.7,esc2=14,estica=(5,5,.5),nome=f'm{i}'),prof(x)-6,.16,rot=0,rd=5)
    A=AG(.4); n=40; vs=[];fs=[]
    for i in range(n+1): x=29+216*i/n; vs+=[tuple(p(x,y,prof(x)+5.5)) for y in (140,251)]
    for i in range(n): fs.append((2*i,2*i+1,2*i+3,2*i+2))
    me=bpy.data.meshes.new('ag'); me.from_pydata(vs,[],fs); me.shade_smooth(); me.materials.append(A); bpy.context.scene.collection.objects.link(bpy.data.objects.new('ag',me)); fe=materia('#4a4640','#7a746a',rug=.35,esc=12)
    for y in (201,234):
        for o in (-2.4,-.8,.8,2.4): tubo([p(x,y+o,prof(x)+7) for x in np.linspace(27,247,24)],r_(1.3),fe,lados=3)
        for x in (60,215): c_(x,y,1.6,1.6,materia('#2f2c28'),prof(x)+9)
    j=vidro_('#4aa3d8',.8,.05); fio('M240 141C252 146 260 168 264 200C266 222 268 240 270 251',[4,3.6,3,3.4],j,2); fio('M241 141C250 148 256 172 260 204C262 226 263 240 262 251',[2,2.2,2],j,5); c_(270,253,24,3.4,j,0,rd=12); rn=np.random.default_rng(1)
    for i in range(9): c_(270+rn.uniform(-22,22),246-rn.uniform(0,16),1.5,1.7,j,6,nu=12,nv=8)
    fim('P_barril',2.8)
def pote(cx,yt,rt,yb,rb,aba=5,d=0,terra_=1):
    m=TA(); o=torno([(rb*.2,0),(rb*.9,0),(rb,-.03*rb),(rb+(rt-rb)*.5,-(yb-yt)*.5),(rt,-(yb-yt)*.93),(rt*.9,-(yb-yt))],m); 
    for v in o.data.vertices: v.co=(v.co.x/K['u'],v.co.y/K['u'],-v.co.z/K['u'])
    o.location=p(cx,yb,d); h=aba*1.6; R=rt+aba*.8
    q=torno([(rt*.92,0),(R*.98,-.3),(R,-1.6),(R,-h+1.6),(R*.98,-h+.3),(rt*.92,-h)],m)
    for v in q.data.vertices: v.co=(v.co.x/K['u'],v.co.y/K['u'],-v.co.z/K['u'])
    q.location=p(cx,yt+h*.8,d)
    for o_ in (o,q): o_.data.flip_normals()
    if terra_: c_(cx,yt+1,rt*.95,3,TE(),d,rd=rt*.95)
@nova
def P_trop():
    quadro(360,230); pote(82,190,33,224,27,4); g=talo('#5c9a3f','#9ad070'); fio('M82 196C82 160 86 130 100 106C108 92 118 84 126 80',[3,2.8,2.6,2.4],g,2); f=FO(n=6,f=FORMA('eliptica'),cor=('#3f8a30','#8cc860')); fl(f,126,80,62,30,3); fl(f,126,80,-12,30,3); c_(160,62,12,12,SO())
    for x,y in ((78,176),(79,158),(82,140),(88.5,122),(97,107)): c_(x,y,2.8,2.8,LA(),4,nu=16,nv=10)
    rz=materia('#c9a068','#ecd2a0',rug=.65); fio('M248 122C232 124 222 132 218 150C216 160 216 170 218 184',[2.6,2.2,1.8,1],rz)
    P=cam('M248 122C232 124 222 132 218 150C216 160 216 170 218 184')
    for i in range(4,24,2): x,y=P[i]; s=1 if i%4 else -1; fio([(x,y),(x+s*4,y+1),(x+s*8,y+3)],[.7,.5,.3],rz,0,lados=2)
    fio('M254 118C270 116 282 106 288 90C292 78 292 66 290 58',[2.8,2.6,2.2],g); fl(f,290,58,122,28,2); fl(f,290,58,48,28,2); c_(251,120,12,8.5,materia('#7a2418','#b04a34',rug=.2,esc=4),3); fim('P_trop',3)
@nova
def P_brita():
    quadro(340,256); rz=materia('#e4cf9c','#fbf0cc',rug=.55); g=talo(); f=FO(n=6)
    for k in (0,1):
        X=170*k; m=lambda P:[(x+X,y) for x,y in P]; chapa(m([(20,40),(150,40),(136,200),(34,200)]),TA(),-2,esp=14,ch=2.5,furos=[m([(27,36),(143,36),(131,193),(90,193),(90,202),(80,202),(80,193),(39,193)])]) if 0 else None
        chapa(m([(18,38),(27,38),(39,193),(81,193),(81,201),(33,201)]),TA(),0,esp=12,ch=2); chapa(m([(152,38),(143,38),(131,193),(89,193),(89,201),(137,201)]),TA(),0,esp=12,ch=2); chapa(m([(24,46),(146,46),(134,194),(36,194)]),TE(),-9,esp=3,ch=0); rn=np.random.default_rng(3)
        for i in range(60): y=rn.uniform(54,190); w=57-(y-46)*.08; c_(85+X+rn.uniform(-w,w),y,rn.uniform(.8,1.8),rn.uniform(.8,1.5),materia('#e9e4d8','#ffffff') if i==0 else M6[0],-5,nu=8,nv=6) if i else M6.__setitem__(0,materia('#d8d0c0','#fbf8f0'))
        if not k:
            b=[materia('#8a8478','#b8b0a2',rug=.8),materia('#a89c88','#d0c6b4',rug=.8),materia('#6f6c66','#98948a',rug=.8)]
            for j in range(5):
                for i in range(13-j%2):
                    y=190-6.8*j; w=49+(194-y)*.075; x=85-w+4+(2*w-8)*(i+(.5 if j%2 else 0))/12; c_(x,y+rn.uniform(-.8,.8),4.6*rn.uniform(.85,1.1),3.8*rn.uniform(.85,1.1),b[int(rn.integers(3))],-2+rn.uniform(0,2),.85,rn.uniform(0,3),nu=12,nv=8)
        chapa(m([(33,132),(137,132),(135,160),(35,160)] if not k else [(36,176),(134,176),(132,193),(38,193)]),AG(.38),3,esp=1,ch=0)
        L=(148,146,110) if not k else (160,158,110)
        for q in (f'M{85+X} 48C{80+X} 80 {76+X} 110 {74+X} {L[0]}',f'M{85+X} 48C{92+X} 84 {96+X} 114 {98+X} {L[1]}',f'M{85+X} 48C{70+X} 70 {60+X} 90 {54+X} {L[2]}',f'M{85+X} 48C{100+X} 66 {110+X} 84 {116+X} 104'):
            fio(q,[2,1.4,.6],rz,0); P=cam(q)
            for i in (4,6,8,10,12): x,y=P[i]; s=1 if i%4 else -1; fio([(x,y),(x+s*5,y+4),(x+s*9,y+10)],[.8,.5,.3],rz,0,lados=2)
        fio([(85+X,50),(85+X,30),(85+X,12)],[2.6,2.2,1.6],g,2); fl(f,85+X,30,155,38,3); fl(f,85+X,22,25,38,3); w=vidro_('#4aa3d8',.85,.05); c_(85+X,209,2.4,3.6,w,3); 
        if k: c_(93+X,215,1.8,2.7,w,3)
    fim('P_brita',3)
M6={}
@nova
def e_ecto():
    quadro(150,150); rn=np.random.default_rng(1); r=materia('#8a5a30','#b9854e',rug=.7,relevo=.5); m=materia('#efe6d2','#ffffff',rug=.85,esc=12,relevo=1.6,esc2=40); h=materia('#f1e8d6','#ffffff',rug=.6)
    fio([(75,0),(75,30),(75,60)],[11,11,10],r); 
    for (x,y,a) in ((75,70,0),):
        fio([(75,38),(75,80),(75,118)],[15,16,13],m,0); m2=materia('#efe6d2','#ffffff',rug=.85,esc=3); c_(75,118,12.8,13,m2)
        for s in (-1,1): fio([(75,72),(75+s*24,84),(75+s*38,96)],[9,9.5,8],m,-2); c_(75+s*38,96,8,8,m2,-2)
    for i in range(46):
        a=rn.uniform(0,2*math.pi); x=75+rn.uniform(-14,14); y=rn.uniform(44,122); s=1 if x>75 else -1; L=rn.uniform(26,58); q=[(x,y)]; b=(0 if s>0 else math.pi)+rn.uniform(-.7,.9)*s
        for j in range(5): b+=rn.uniform(-.35,.35); q.append((q[-1][0]+math.cos(b)*L/5,q[-1][1]+math.sin(b)*L/5))
        fio(q,[.9,.6,.35],h,rn.uniform(-6,8),lados=2)
    fim('e_ecto',3.2)
@nova
def e_arb():
    quadro(150,150); c=materia('#e2c48e','#f6e4bc',rug=.5,sss=.2); i_=materia('#fbf2da','#fffdf2',rug=.6,sss=.2); f=materia('#3f6fae','#74a4dc',rug=.4)
    for x in (27,75,123): chapa([(x+v[0],80-v[1]) for v in ret(22.5,48,13)],c,0,esp=8,ch=2.5,furos=[[(x+v[0],80-v[1]) for v in ret(18,43,10)]]); chapa([(x+v[0],80-v[1]) for v in ret(20,45,11)],i_,-9,esp=1,ch=0); 
    for x,y in ((27,98),(123,108)): c_(x,y,5.5,5.5,materia('#a566b4','#d3a3dc',rug=.35),-3)
    fio([(0,16),(40,20),(75,15),(112,20),(150,14)],2,f,4); fio([(75,16),(75,34),(75,70)],[1.8,2.2,2.4],f,6)
    def ram(x,y,a,L,r,n):
        b=(x+math.sin(a)*L,y+math.cos(a)*L); fio([(x,y),((x+b[0])/2+.6,(y+b[1])/2),b],[r,r*.8],f,4,lados=3)
        if n: [ram(*b,a+s*.4,L*.7,r*.7,n-1) for s in (-1,1)]
        else: c_(*b,.9,.9,f,4,nu=8,nv=6)
    ram(75,50,0,17,2.3,5) ; fio([(112,20),(120,36),(123,56)],[1.7,1.7],f,6); c_(123,66,10,13,materia('#6a94c8','#a4c8ec',rug=.2,sss=.2),0); fim('e_arb',3.2)
@nova
def e_nod():
    quadro(150,150); r=materia('#a87c48','#d8b484',rug=.7,esc=14,relevo=.4); n=materia('#d9788a','#f4b4b8',rug=.45,esc=5,sss=.25,relevo=.3); fio([(75,0),(76,60),(74,142)],[4.5,3.6,1.6],r)
    for q in ('M75 40C58 50 44 60 26 76','M75 80C94 90 108 100 124 116','M75 26C94 36 106 40 122 56'): fio(q,[2.4,1.8,.9],r)
    for x,y,s in ((84,30,7.5),(66,48,8),(50,58,7),(83,68,8.5),(94,92,8),(108,103,7),(106,42,6.5),(70,102,6),(36,70,5)): c_(x,y,s,s*.92,n,3)
    chapa(el(36,116,27,27),n,4,esp=4,ch=2.5); chapa(el(36,116,23,23),materia('#fbdcd8','#fff0ec',rug=.6),7,esp=2,ch=0); rn=np.random.default_rng(4); b=materia('#a02a48','#cc5270',rug=.3); u=[]
    for t in range(400):
        x,y=rn.uniform(-17,17),rn.uniform(-17,17)
        if x*x+y*y<300 and all((x-a)**2+(y-c)**2>62 for a,c in u): u.append((x,y)); c_(36+x,116+y,5,1.9,b,11,.8,rn.uniform(0,3),nu=14,nv=10)
    fim('e_nod',3.2)
# tabela: monocotiledôneas e eudicotiledôneas
def solo(): chao(6,60,114,79,('#5a3b22','#8a6341'),16,3,0)
@nova
def t_mono():
    quadro(120,80); solo(); r=RZ(); c_(60,65,9,6,materia('#e8a81e','#ffd45a',rug=.25),4); f=FO(f=perfil(lambda y:min(1,(1-y)*1.6)**.8*min(1,.5+y*3),.075),nome='mo',cor=('#4f9a30','#a4dc66'),curva=.35); fl(f,60,61,84,54,3); fl(f,61,60,66,34,5); [fio([(60+a,69),(60+a*1.6,73),(60+a*2.6,78)],[.9,.5],r,4) for a in (-4,-1.5,1.5,4)]; fim('t_mono',4)
@nova
def t_dico():
    quadro(120,80); solo(); g=talo('#7ab24e','#bfe090'); fio([(60,64),(60.5,48),(60,32)],[1.8,1.6],g,3); f=FO(f=FORMA('eliptica'),n=5,nome='co',cor=('#4f9a34','#9ad468'),curva=.5); fl(f,60,33,20,34,4); fl(f,60,33,160,34,4); q=FO(n=5,cor=('#5fae3c','#b4e084'),nome='nv'); fl(q,60,32,74,17,5); fl(q,60,32,106,17,5); [fio(P,[1.2,.4],RZ(),4) for P in ([(60,62),(60,70),(60,79)],[(60,67),(52,71),(46,77)],[(60,69),(68,72),(74,78)])]; fim('t_dico',4)
@nova
def t_flor3():
    quadro(120,80); P=petala(('#d0387c','#f8a0c4'),'eliptica',curva=.4); S_=petala(('#e8709c','#fbd0de'),'eliptica',curva=.4); c=p(60,42,4)
    for i in range(3): a=90+120*i; fl(S_,60,42,a+60,37,2); fl(P,60,42,a,38,4)
    m=materia('#e8a01e','#ffd45a',rug=.6)
    for i in range(6): a=rad(30+60*i); x,y=60+9*math.cos(a),42-9*math.sin(a); fio([(60,42),((60+x)/2,(42+y)/2),(x,y)],.6,materia('#fbe8c0'),9,lados=2); c_(x,y,2.6,1.5,m,11,rot=a)
    c_(60,42,2.6,2.6,materia('#7ab24e','#b4dc84'),12); fim('t_flor3',4)
def caule(anel_):
    quadro(120,80); ep=materia('#4f8f34','#80be58',rug=.45); mi=materia('#d9ecb8','#eef8d8',rug=.6,esc=20,relevo=.8,esc2=60); x=materia('#b5402c','#dc6e54',rug=.35); f=materia('#e0b03a','#f6d878',rug=.4); chapa(el(60,40,36,36),ep,0,esp=5,ch=2.5); chapa(el(60,40,33,33),mi,8,esp=2.4,ch=0)
    if anel_: Q_=[(60+23*math.cos(a),40-23*math.sin(a),a) for a in np.linspace(0,2*math.pi,10,endpoint=False)]; chapa(el(60,40,15,15),materia('#f2f8e0','#ffffff',rug=.7),8.4,esp=2.4,ch=0)
    else: Q_=[]; 
    if not anel_:
        for i in range(26): r=30*math.sqrt((i+.6)/26); a=i*2.39996; Q_.append((60+r*math.cos(a),40-r*math.sin(a),a))
    k=1 if anel_ else .62
    for X,Y,a in Q_: c_(X-math.cos(a)*2.2*k,Y+math.sin(a)*2.2*k,3.4*k,4*k,x,11,rot=-a); c_(X+math.cos(a)*2.8*k,Y-math.sin(a)*2.8*k,2.2*k,4*k,f,11,rot=-a)
    fim('t',4)
@nova
def t_caulem(): caule(0)
@nova
def t_cauled(): caule(1)
def polen(n):
    quadro(120,80); m=materia('#e0a01a','#fbd458',rug=.5,esc=8,relevo=1.2,esc2=30); R=r_(31)
    def f(u,v):
        t=math.pi*v; d=V((math.sin(t)*math.cos(u),math.sin(t)*math.sin(u),math.cos(t))); k=0
        if n==1: k=math.exp(-(d.z/.13)**2)*max(0,min(1,(.93-abs(d.x))*5))*(d.y<0)
        else:
            for j in range(3): a=rad(90+120*j); e=V((math.cos(a),0,math.sin(a))); l=d.dot(e); o=d.dot(V((-math.sin(a),0,math.cos(a)))); k=max(k,math.exp(-(o/.13)**2)*max(0,min(1,(l-.16)*7))*(d.y<.25))
        q=d*R*(1-.3*k); q.z+=p(60,40).z; return q
    solido(f,m,220,160); fim('t',4)
@nova
def t_polen1(): polen(1)
@nova
def t_polen3(): polen(3)
# ciclos do musgo e da samambaia (96 x 80)
def solo2(): chao(4,69,92,79,('#5a3b22','#8a6341'),12,4,0)
def musgo(x,y0,h,e=9):
    g=talo('#4f8a3a','#86bd5a'); fio([(x,y0),(x+.8,y0-h/2),(x,y0-h)],[1.3,.9],g,0); f=FO(f=FORMA('lanceolada'),n=2,nome='mu',cor=('#3f8a2c','#9ad45c'),curva=.6,rede=0,grade=8); n=int(h*.95)
    for i in range(n): a=i*2.39996; t=i/n; poe(f,p(x,y0-2-(h-2)*t,0),(math.cos(a),math.sin(a)*.8-.1,.8),(-math.cos(a)*.6,-.6,.7),r_(e*(1-.3*t)))
CX=lambda:materia('#8a4a1c','#c07a3a',rug=.4)
def capsula(x,y,rot=.0,e=1.,tampa=1):
    c_(x,y,4.4*e,8*e,CX(),1,1,rot); 
    if tampa: c_(x+8*e*math.sin(rot),y-8*e*math.cos(rot),2.6*e,3.6*e,materia('#d08a3a','#eeb468',rug=.4),1,1,rot)
def espermas(L_,d=8):
    m=materia('#3a2f6a','#5c4c9a',rug=.3)
    for x,y,a in L_: c_(x,y,1.5,1,m,d,rot=a,nu=12,nv=8); fio([(x,y),(x-3*math.cos(a),y+3*math.sin(a)+1),(x-5.5*math.cos(a),y+5.5*math.sin(a)-1),(x-8*math.cos(a),y+8*math.sin(a)+.6)],[.4,.25],m,d,lados=2)
@nova
def y_m1():
    quadro(96,80); solo2(); musgo(30,70,36); musgo(66,70,36); f=petala(('#e07a1e','#f8c060'),'obovada',curva=.5)
    for i in range(9): a=i*.7; poe(f,p(30,34),(math.cos(a),math.sin(a),.55),(-math.cos(a)*.4,-.5,1),r_(12))
    for i in range(7): a=i*.9; c_(30+3.4*math.cos(a),30.5+1.4*math.sin(a),1.6,2.6,materia('#fbe08a'),3-2*math.sin(a),nu=12,nv=8)
    for dx in (-3.5,0,3.5): c_(66+dx,30-(2 if dx==0 else 0),2.1,4,CX(),3); fio([(66+dx,28),(66+dx,22),(66+dx,17-(2 if dx==0 else 0))],[1,.8],CX(),3)
    fim('y',5)
def gota(cx,cy,rx,ry): c_(cx,cy,rx,ry,vidro_('#8ccaf0',.24,.03),2,.95,rd=ry*.8,nu=48,nv=32)
def arq(x,y,e=1.): c_(x,y,4.6*e,6*e,materia('#a4602a','#d8965a',rug=.4,sss=.1),0); fio([(x,y-4*e),(x,y-10*e),(x,y-15*e)],[2.2*e,1.8*e,2.4*e],materia('#a4602a','#d8965a',rug=.4),0); c_(x,y+.6*e,2.3*e,2.3*e,materia('#f8c0d0','#ffe4ea'),5*e)
@nova
def y_m2(): quadro(96,80); solo2(); musgo(48,70,30); arq(48,32,.95); espermas([(30,22,-.3),(36,34,.4),(62,20,3.5),(66,32,2.8),(52,12,-2.2)],4); gota(48,25,31,21); fim('y',5)
@nova
def y_m3(): quadro(96,80); solo2(); musgo(48,70,32); fio([(48,40),(48.6,30),(48,20)],[.9,.8],materia('#b0602a','#d98a4a'),0); capsula(49,13,.25,.95); musgo(30,70,18,7); musgo(68,70,15,7); fim('y',5)
@nova
def y_m4():
    quadro(96,80); fio([(20,79),(26,62),(38,46)],[1.8,1.6],materia('#b0602a','#d98a4a'),0); c_(46,36,8.5,14,CX(),0,1,.65); c_(54.5,25,6.6,3,materia('#5a2c10'),4,1,.65); m=materia('#e8a848','#f8d088',rug=.4)
    for i in range(12): a=-1+2*i/11; x,y=54.5+6.4*a*math.cos(.65),25+6.4*a*math.sin(.65); fio([(x,y),(x+2,y-3),(x+3.4,y-4.4)],[.7,.3],m,5,lados=2)
    c_(74,58,4.6,3.6,m,2,.9,1.2); rn=np.random.default_rng(2); s=materia('#7a9a2a','#b4cc58',rug=.5)
    for i in range(34): t=rn.uniform(.1,1); a=rn.uniform(.15,1.25); c_(58+t*34*math.cos(a),22-t*22*math.sin(a),1.15,1.15,s,rn.uniform(-5,8),nu=10,nv=8)
    fim('y',5)
def protonema(): 
    g=materia('#4f9a34','#9adc68',rug=.3,sss=.2); q=[([(12,68),(30,66),(50,68),(70,66),(88,67)],1),([(26,66),(32,58),(42,54)],.9),([(44,67),(52,58),(64,54),(72,48)],.9),([(64,66),(74,60),(84,58)],.9),([(34,57),(34,50),(38,45)],.7)]
    for P,r in q:
        fio(P,1.5*r,g,2)
        L=[tubo and P[i] for i in range(len(P))]
        for i in range(len(P)): c_(*P[i],1.9*r,1.9*r,g,2,nu=12,nv=8)
    c_(12,68,4,4,materia('#8a5a24','#b8843e',rug=.5),3)
@nova
def y_m5(): quadro(96,80); solo2(); protonema(); fim('y',5)
@nova
def y_m6(): quadro(96,80); solo2(); fio([(8,68),(30,66),(50,68),(70,66),(88,67)],1.5,materia('#4f9a34','#9adc68',rug=.3),4); musgo(26,69,22,8); musgo(50,69,34,9); musgo(73,69,16,7); fim('y',5)
@nova
def y_f2():
    quadro(96,80); f=FO(f=perfil(lambda y:math.sin(math.pi*y**.8)**.7,.26,dentes('crena',11,.02)),n=9,cor=('#5a9a3c','#a0d06c'),nome='pi'); fl(f,6,42,4,86,0); s=materia('#6a3412','#a8642c',rug=.6); s2=materia('#c08a4a','#dcb070')
    for i in range(7):
        for q in (-1,1):
            x=20+9.6*i; y=41-.6*i+q*(8.5-.35*abs(i-2)); 
            for j in range(11): r=2.9*math.sqrt(j/11); c_(x+r*math.cos(j*2.4),y+r*math.sin(j*2.4),1.05,1.05,s if j%4 else s2,6,nu=10,nv=8)
    fim('y',5)
@nova
def y_f3():
    quadro(96,80); m=materia('#c98a2e','#f0c060',rug=.35,sss=.15); a_=materia('#7a3410','#b0602a',rug=.4); fio([(24,79),(30,68),(36,56)],[2.4,2.6],materia('#8cb050','#b8d880'),0); c_(42,40,17,18.5,m,0)
    for i in range(17): t=rad(-150+i*15); c_(42+17*math.cos(t),40-18.5*math.sin(t),2.1,3.2,a_,3,.6,rot=t*-1+math.pi/2*0,nu=12,nv=8)
    s=materia('#8a6a1e','#c49a3a',rug=.5); rn=np.random.default_rng(5)
    for i in range(26): t=rn.uniform(.1,1); a=rn.uniform(-.25,.9); c_(60+t*32*math.cos(a),34-t*24*math.sin(a),1.5,1.5,s,rn.uniform(-4,8),nu=10,nv=8)
    for x,y in ((38,38),(45,36),(41,45),(48,44)): c_(x,y,3,3,s,16)
    fim('y',5)
def protalo(cx,cy,e,d=0):
    f=folha(FORMA('reniforme'),None,nome='pt',cor=('#4f9a30','#a4dc66'),curva=.15,dobra=.1,onda=.03,rede=1.2,luz=.4); poe(f,p(cx,cy-e*.5,d),(0,0,-1),(0,-1,.2),r_(e*1.15)); r=materia('#a88a58','#d8c090')
    for i in range(9): x=cx-7+1.8*i; fio([(x,cy+e*.18),(x+(i-4)*.6,cy+e*.3),(x+(i-4)*1.3,cy+e*.46)],[.5,.25],r,d+3,lados=2)
@nova
def y_f4(): quadro(96,80); solo2(); protalo(48,46,50); fim('y',5)
@nova
def y_f5(): quadro(96,80); protalo(48,46,50); arq(48,38,.62); espermas([(30,26,-.4),(36,40,.3),(64,24,3.6),(66,40,2.9),(50,18,-1.8)],9); gota(48,34,34,22); fim('y',5)
@nova
def y_f6():
    quadro(96,80); solo2(); protalo(46,56,30); g=talo('#6fa844','#b4dc84'); fio([(47,50),(50,34),(58,16)],[1.2,.7],g,5); f=FO(f=FORMA('ovada'),n=4,nome='pp',cor=('#4f9a30','#a4dc66')); P=cam('M47 50C49 40 52 26 60 12')
    for i in range(4,15,2):
        x,y=P[i]
        for q in (-1,1): fl(f,x,y,72+q*66,15*(1-(i-4)/16),6)
    fio([(47,54),(49,66),(47,78)],[1,.5],RZ(),6); fim('y',5)
if __name__=='__main__':
    for n in (AR or C6):
        limpa(); g3.ANC.clear(); M_.clear(); M6.clear()
        try: C6[n](); faz(n)
        except Exception: import traceback; print('ERRO',n,traceback.format_exc()[-600:],flush=True)

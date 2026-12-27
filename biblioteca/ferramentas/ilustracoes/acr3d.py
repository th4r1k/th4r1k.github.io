# acrílica em madeira: objetos em 3D (pincéis, pote, paleta, blocos em corte); as faces de madeira usam as texturas de tinta.py
import sys,json; AV=sys.argv[1:]; sys.argv=['x']
import g6
from g6 import *
from ave import fimA,mi
import tinta as T, cv2
CA={}
def nova(f): CA[f.__name__]=f; return f
TX={}
def tex(nome,w,h,rel=.35,rug=.6,**k):
    """textura de madeira pronta (cor + relevo) como arquivo na memória do Blender"""
    if nome not in TX: C,Z=T.lenha(h,w,**{**T.CL,**k}); TX[nome]=(np.clip(C,0,1),Z)
    return TX[nome]
def matimg(C,Z=None,rug=.6,bump=.4,brilho=.35,nome='mt'):
    H=C.shape[0]; im=imagem(nome,C[::-1].astype(np.float32)); m=bpy.data.materials.new(nome); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; P=N['Principled BSDF']; ti=N.new('ShaderNodeTexImage'); ti.image=im; L.new(ti.outputs[0],P.inputs['Base Color']); P.inputs['Roughness'].default_value=rug; P.inputs['Specular IOR Level'].default_value=brilho
    if Z is not None: z=(Z-Z.min())/(np.ptp(Z)+1e-6); ih=imagem(nome+'h',z[::-1].astype(np.float32),False); th=N.new('ShaderNodeTexImage'); th.image=ih; bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump; bu.inputs['Distance'].default_value=.012; L.new(th.outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],P.inputs['Normal'])
    return m
def face(Q,ma,D):
    """quadrilátero Q=[(x,y)]*4 (cima-esq, cima-dir, baixo-dir, baixo-esq) com profundidades D"""
    n=14; vs=[];fs=[];uv=[]
    for j in range(n+1):
        for i in range(n+1): u,v=i/n,j/n; g=lambda K_:(1-v)*((1-u)*K_[0]+u*K_[1])+v*((1-u)*K_[3]+u*K_[2]); vs.append(tuple(p(g([q[0] for q in Q]),g([q[1] for q in Q]),g(D)))); uv.append((u,1-v))
    for j in range(n):
        for i in range(n): a=j*(n+1)+i; fs.append((a,a+n+1,a+n+2,a+1))
    me=bpy.data.meshes.new('q'); me.from_pydata(vs,[],fs); l=me.uv_layers.new(); l.data.foreach_set('uv',np.array([uv[i] for f in fs for i in f],np.float32).ravel()); me.materials.append(ma); o=bpy.data.objects.new('q',me); bpy.context.scene.collection.objects.link(o); return o
def bloco(x0,x1,yt,yb,dx,dy,mf,mt,me_,d0=0,prof=90,e=1.2,c=None):
    """bloco oblíquo: frente x0..x1 × yt..yb, tampo subindo (dx,dy) para trás, topo à direita"""
    face([(x0,yt),(x1,yt),(x1,yb),(x0,yb)],mf,[d0]*4); face([(x0+dx,yt+dy),(x1+dx,yt+dy),(x1,yt),(x0,yt)],mt,[d0-prof]*2+[d0]*2); face([(x1,yt),(x1+dx,yt+dy),(x1+dx,yb+dy),(x1,yb)],me_,[d0,d0-prof,d0-prof,d0])
    if c: fio([(x0,yt),((x0+x1)/2,yt),(x1,yt)],e*.35,c,d0-.1,lados=3); fio([(x1,yt),(x1+dx/2,yt+dy/2),(x1+dx,yt+dy)],e*.3,c,d0-prof/2 if 0 else -prof*.5,lados=3) if 0 else None
def lisa(cor_,s=1,rel=.5,w=700,h=160,rug=.35,var=.05,ang=0,cer=2.4,brilho=.5):
    f=T.rui(h,w,170,cer,s,1)*.7+T.rui(h,w,60,cer*.6,s+1,1)*.5; return matimg(np.clip(T.cor(cor_)*(1+var*f[...,None]),0,1),f,rug,rel,brilho,'l'+cor_)
def topo(w=300,h=300,s=3,cx=-.2,cy=1.5,larg=26,c1='#e2b47c',c2='#96602e'):
    y,x=np.mgrid[0:h,0:w].astype(np.float32); r=np.hypot(x-cx*w,(y-cy*h))+T.rui(h,w,60,60,s,1)*5; f=r/larg; a=f-np.floor(f); a=np.where(a<.8,(a/.8)**2,(1-a)/.2); k=np.clip(.12+.6*a+.06*T.rui(h,w,2,2,s+2,1),0,1)[...,None]; return matimg(T.cor(c1)*(1-k)+T.cor(c2)*k,T.rui(h,w,2,2,s+3,1)-a,.75,.4,.2,'topo')
MD=lambda s=5,larg=20,w=1400,h=300,**k:matimg(*tex(f'm{s}{larg}{w}{h}',w,h,s=s,larg=larg,**k),.62,.5,.3,f'md{s}')
# --------------------------------------------------------------- pincéis
def trans(cx,cy,ang,e): a=rad(ang); return lambda u,v:(cx+e*(u*math.cos(a)-v*math.sin(a)),cy+e*(u*math.sin(a)+v*math.cos(a)))
def barra(M,perf,ma,e=1,d=0,n=40,ach=1.):
    """sólido ao longo de v: perf=[(v,meia largura)], ach = espessura / largura (função ou número)"""
    V_=[q[0] for q in perf]; R=[q[1] for q in perf]; f=ach if callable(ach) else (lambda v:ach)
    def g(a,t): v=np.interp(t,np.linspace(0,1,len(V_)),V_); r=np.interp(t,np.linspace(0,1,len(V_)),R); x,y=M(r*math.cos(a),v); return p(x,y,d+e*r*f(v)*math.sin(a))
    return solido(g,ma,36,n)
def cabo(M,e=1,d=0,cor1='#a01410',cor2='#d42a1e',cr=1,ac=.62,vf=-26):
    P=[(-146.5,.2),(-146,1.6),(-144,3.0),(-140,3.9)]+[(v,3.9+2.7*((v+140)/114)**1.1) for v in range(-130,-25,13)]+[(-26,6.5)]; barra(M,P,materia(cor1,cor2,rug=.12,esc=2,brilho=.7),e,d,90); mt=materia('#c2c6cc','#d0d4d9',rug=.2,esc=8); q=mt.node_tree.nodes['Principled BSDF']; q.inputs['Metallic'].default_value=.92
    F=[(-26.4,6.2),(-26,6.9),(-24.4,6.9)]+[(v,6.9+(v+24)*.026) for v in np.linspace(-24,0,30)]+[(.2,7.4)]
    F=[(v,r-(.55*math.exp(-((v+8)/.8)**2)+.4*math.exp(-((v+11)/.7)**2)+.45*math.exp(-((v+21)/.7)**2))) for v,r in F]; barra(M,F,mt,e,d,110,lambda v:mi(1,ac,min(1,max(0,(v+26)/22))))
def cerdas(M,forma_,comp,n=900,e=1,d=0,ac=.62,c=('#e9cb8c','#c08a40','#f6e4b8'),r=.16,ponta=.4,sem=1,solta_=.02,cp=None):
    """tufo: forma(t)->meia largura em t de 0 a 1; comp(u) -> comprimento do fio na posição u de -1 a 1"""
    forma=lambda t:max(.12,forma_(min(1,max(0,t)))); ms=[materia(x,mc_(x,'#ffffff',.25),rug=.4,esc=40) for x in c]; rn=np.random.default_rng(sem); cs=comp if callable(comp) else (lambda u:comp); w0=forma(0); base=barra(M,[(v,forma(v/cs(0))*.86) for v in np.linspace(-1,cs(0)*.93 if not callable(comp) else min(cs(-.9),cs(0),cs(.9))*.9,24)],ms[1],e,d-.2*e,40,ac)
    for i in range(n):
        u=rn.uniform(-1,1); w=math.sqrt(max(0,1-u*u))*rn.uniform(.35,1.02); L=cs(u)*rn.uniform(1-.06,1.0+solta_); P=[]
        for t in (0,.35,.7,1): f=forma(t); x=u*f+rn.normal(0,.03)*f*t; q=M(x,L*t*1.0); P.append(p(*q,d+e*w*f*ac+e*.1))
        tubo(P,[r_(e*r),r_(e*r),r_(e*r*.8),r_(e*r*ponta)],ms[int(rn.integers(3))],lados=1)
from g7 import mc as mc_
FORM={'chato':(lambda t:7.4+.5*t,31),'curto':(lambda t:7.4+.4*t,18),'redondo':(lambda t:6+1.0*math.sin(math.pi*min(1,t*1.5))-5.9*max(0,(t-.25)/.75)**1.35,37),'gato':(lambda t:7.4+1*math.sin(math.pi*t),lambda u:28*(.62+.38*math.sqrt(max(0,1-u*u)))),'chanfrado':(lambda t:7.4+.4*t,lambda u:24-7*u),'adaga':(lambda t:7.2-.6*t,lambda u:28-18*u),'liner':(lambda t:3-2.6*t**1.4,45),'leque':(lambda t:6+20*t,lambda u:27+6*(1-u*u)),'veado':(lambda t:7.2+.6*t,lambda u:23.5-3.5*u),'mop':(lambda t:9+5*math.sin(math.pi*min(1,t*1.15))-7*max(0,(t-.55)/.45)**1.6,32),'estencil':(lambda t:7.4+.2*t,15.5)}
def pincel(k,x0=150):
    quadro(240,120); M=trans(x0,32,-90,1); f,c=FORM[k]; ac={'liner':1.,'redondo':1.,'mop':1.,'estencil':1.,'leque':.14}.get(k,.55); cabo(M,1,4,ac=ac if k!='leque' else .5) if k!='liner' else None
    if k=='liner': cabo(lambda u,v:M(u*(1 if v<-20 else mi(1,.44,(v+20)/20)),v),1,4,ac=1)
    cerdas(M,f,c,{'leque':520,'liner':160}.get(k,1000),1,4,ac,('#7a5640','#5c3e2c','#a07c62') if k=='mop' else ('#f2e8d0','#dccba4','#fffaf0') if k=='estencil' else ('#e9cb8c','#c08a40','#f6e4b8'),.17,sem=2,solta_=.03 if k in('estencil','chato','curto') else .05); fimA('',4)
for k_ in FORM: CA['q_'+k_]=(lambda k:lambda:pincel(k,{'adaga':146,'leque':140}.get(k,150)))(k_)
PAU=lambda:materia('#a86a30','#dca462',rug=.35,esc=6,estica=(.4,5,5),brilho=.5)
def metal(r=.2,c='#c4c8cd',c2='#d2d5da'): m=materia(c,c2,rug=r,esc=30); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.92; return m
def trincha(M,e,d=6,n=1500):
    P=[(-231,.5),(-230,4),(-226,8.4),(-215,9.6)]+[(v,9.6+7.4*((v+215)/111)**1.5) for v in range(-205,-103,10)]+[(-103,17)]; barra(M,P,materia('#a01410','#d42a1e',rug=.12,esc=2,brilho=.7),e,d,80,lambda v:mi(.9,.55,(v+231)/128)); F=[(-104.5,20),(-104,21.4)]+[(v,21.4+(v+104)*.062-(.9*math.exp(-((v+90)/1.4)**2)+.9*math.exp(-((v+74)/1.4)**2))) for v in np.linspace(-103,-60.5,50)]+[(-60,23.6)]; barra(M,F,metal(.22),e,d,120,.42)
    for u in (-14,0,14): x,y=M(u,-82); c_(x,y,1.5*e,1.5*e,metal(.2,'#8a9097','#b0b5bb'),d+e*8.6,rd=.8*e)
    cerdas(lambda u,v:M(u,v-60),lambda t:23.6+5*t,lambda u:61+1.5*u,n,e,d,.40,r=.32,ponta=.45,sem=4,solta_=.035)
@nova
def q_trincha(): quadro(240,120); trincha(trans(178,32,-90,.42),.42); fimA('',4)
@nova
def q_espuma():
    quadro(240,120); fio([(20,32),(60,32),(132,32)],[3.4,4.2,4],PAU(),4); m=materia('#26262a','#46464c',rug=.95,esc=40,relevo=1.6,esc2=90); me=[]; vs=[tuple(p(*q)) for q in ((128,20,9),(136,20,9),(174,31,1),(174,33,1),(136,44,9),(128,44,9),(128,20,-3),(136,20,-3),(174,31,-1),(174,33,-1),(136,44,-3),(128,44,-3))]; me=bpy.data.meshes.new('e'); me.from_pydata(vs,[],[(0,5,4,1),(1,4,3,2),(0,1,7,6),(1,2,8,7),(2,3,9,8),(3,4,10,9),(4,5,11,10),(5,0,6,11)]); me.materials.append(m); o=bpy.data.objects.new('e',me); bpy.context.scene.collection.objects.link(o); b=o.modifiers.new('b','BEVEL'); b.width=r_(1.4); b.segments=3; fimA('',4)
@nova
def q_rolo():
    quadro(240,120); fio([(18,34.5),(50,34.5),(92,34.5)],[3.8,5,4.2],PAU(),4); fio([(90,34.5),(112,34.5),(117,34),(118,30),(118,24),(119,20.5),(128,20)],1.15,metal(.15),4,lados=8); f=materia('#ecd9a8','#fbf0d0',rug=.95,esc=60,relevo=1.8,esc2=120); barra(lambda u,v:(v,20+u),[(126,1),(126.2,9),(128,10.6),(207,10.6),(209.8,9),(210,1)],f,1,4,60); c_(126,20,1.6,4,materia('#d8d8dc'),4,.7,rd=4); fimA('',4)
@nova
def q_boleador():
    quadro(240,120); fio([(34,34),(70,34),(114,34),(160,34),(194,34)],[2,3,3.3,3,2],PAU(),4); m=metal(.12); fio([(24,34),(30,34),(36,34)],1.1,m,4); fio([(190,34),(196,34),(200,34)],1.3,m,4); c_(27,34,3.2,3.2,m,4); c_(201,34,5,5,m,4); fimA('',4)
@nova
def q_espatula():
    quadro(240,120); fio([(16,34),(40,34),(80,34),(106,34)],[4.4,6.2,5.6,5],PAU(),4); m=metal(.16); barra(lambda u,v:(v,34+u),[(104,4.9),(106,5.2),(120,5),(122,3.4)],m,1,4,40); fio([(121,34),(130,34),(134,31),(140,30),(150,30)],1.4,m,4,lados=8); chapa([(146,29),(158,27),(196,21.6),(214,24.6),(227,30),(214,35),(196,38.4),(158,33),(146,31)],m,5,esp=.35,ch=.35); fimA('',4)
@nova
def q_anat(): quadro(300,440); M=trans(110,300,0,1.9); cabo(M,1.9,6,ac=1.); cerdas(M,lambda t:6+1.4*math.sin(math.pi*min(1,t*1.4))-5.9*max(0,(t-.2)/.8)**1.35,62,2200,1.9,6,1.,r=.13,ponta=.3,sem=3,solta_=.0); fimA('',3)
@nova
def pena_(): quadro(200,150); fio([(138,70),(142,63.4)],[.6,1.4],metal(.2),14); fio([(141.4,64.4),(146,57)],[1.6,2.8],metal(.25),14); fio([(145.6,57.6),(160,34),(178,4)],[3.1,3.5,3.2],materia('#26262a','#3e3e44',rug=.25),14); fio([(150,50.4),(157,39)],3.9,materia('#4a4a50','#5e5e66',rug=.8,relevo=.8,esc=30),14); fimA('',4)
# --------------------------------------------------------------- filme, montes, pote, paleta, esfera
def gota_(x,y0,y1,R,ma,d=6):
    def g(a,t): r=R*1.3*math.sin(math.pi*t)*t**1.15*1.0; return p(x+r*math.cos(a),y0+(y1-y0)*t,d+r*math.sin(a))
    solido(g,ma,40,50)
def base_mad(): m=MD(5,16,1200,170); face([(0,124),(200,124),(200,150),(0,150)],m,[6]*4)
def filme(k):
    quadro(200,150); base_mad(); sv_=json.load(open('/home/claude/flora/mapa/acr.json'))[3+k][3]; R=[(float(a),float(b),float(c)) for a,b,c in re.findall(r'<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"',sv_)]; w=materia('#e8e4da','#ffffff',rug=.25,sss=.4); a=materia('#1c2c8c','#3a50cc',rug=.25)
    if k<2:
        for x,y,r in R: c_(x,y,r,r,w if r>5 else a,-4 if r>5 else 5,rd=r)
        T_=cam('M-4 40C30 34 60 46 100 40C140 34 170 34 204 40' if k==0 else 'M-4 88C40 84 80 92 120 88C160 84 180 84 204 88',12); o=chapa(T_+[(204,124),(-4,124)],vidro_('#7fb8e8' if k==0 else '#9cc8ee',.30,.05),13,esp=.6,ch=.4); o.visible_shadow=False
    else:
        rn=np.random.default_rng(1); vs=[]; o=chapa(cam('M-4 100.6C40 99.4 100 101 204 100.2',10)+[(204,124),(-4,124)],materia('#e6ddcb','#f6f1e6',rug=.3,esc=4,sss=.4),-2,esp=7,ch=1.4)
        for x,y,r in R: c_(x,y,r*1.05,r*1.05,a,5.2,rd=1.8)
    fimA('',4)
for k_ in range(3): CA[f'filme{k_+1}']=(lambda k:lambda:filme(k))(k_)
def monte(k):
    quadro(120,92); b=materia('#cdbf9f','#e6dcc4',rug=.8,esc=6); face([(0,75.2),(120,75.2),(120,97),(0,97)],b,[70]*4); az=lambda:materia('#1f2f92','#2d44b8',rug=.10,esc=3,brilho=.7,sss=.05)
    def blob(R,H,e,ma,am=0,sem=1,ov=.5,picos=()):
        rn=np.random.default_rng(sem); ph=rn.uniform(0,6,8)
        def g(u,t):
            r=R*t**.9*(1+am*.10*math.sin(3*u+ph[0])*t+am*.06*math.sin(5*u+ph[1])*t); h=H*(1-t**e)+am*H*.07*math.sin(9*t+2*u+ph[2])*(1-t)*t*3; x,z=r*math.cos(u),r*math.sin(u)*ov; dx=0
            for a,c,A,s_,l in picos: q=math.hypot(x-a,z-c)/s_; w=A*math.exp(-q*1.5)*(1 if q<4 else 0); h+=w; dx+=l*(w/A)**2*A*.5
            return p(60+x+dx,78.3-h,z)
        return solido(g,ma,260,200)
    if k==1: blob(43,30,2.1,az(),1.1,3,picos=((-9,2,20,5.5,-.10),(8,4,16,5.5,.35),(0,10,9,4,.2),(-20,6,9,5,-.4),(22,6,8,5,.6),(15,-6,8,5,.2)))
    elif k==2: blob(48,25,2.6,az(),.4,5,picos=((3,3,9,6,.9),))
    elif k==3: m=az(); blob(54,11.5,3.2,m,.25,6); gota_(60,29.5,54,6.4,m)
    elif k==4: m=materia('#141f66','#1e2d88',rug=.05,brilho=.8); blob(56,5.6,4,m,.2,7); gota_(60,23.5,45,5.2,m); fio([(60,6),(60,12),(60,17)],[.5,1,.3],m,6)
    elif k==5: blob(57,4.4,4.5,vidro_('#4a60d0',.42,.03),.2,8); face([(4,75.2),(116,75.2),(116,97),(4,97)],materia('#a9aac0','#c0c0d0',rug=.8,esc=6),[70.6]*4)
    else:
        for x in (10,42,74): face([(x,66),(x+16,66),(x+16,78.4),(x,78.4)],materia('#8fc010','#b4e02c',rug=.6),[4]*4); face([(x,75.2),(x+16,75.2),(x+16,97),(x,97)],materia('#e2a400','#f8c81c',rug=.5),[70.6]*4)
        blob(56,20,3.4,vidro_('#3a50c8',.46,.03),.15,9,.62)
    fimA('',5)
for k_ in range(1,7): CA[f'monte{k_}']=(lambda k:lambda:monte(k))(k_)
@nova
def pote_():
    quadro(320,300); pl=materia('#e6e2d8','#faf8f2',rug=.18,esc=2,sss=.35,brilho=.6); cil=lambda perf,ma,n=120:solido(lambda u,v:(lambda y,r:p(160+r*math.cos(u),y,r*.55*math.sin(u)))(*(np.interp(v,np.linspace(0,1,len(perf)),[q[i] for q in perf]) for i in (0,1))),ma,120,n)
    cil([(50,60),(51,80),(54,92),(60,98.5),(68,101),(76,101.6),(272,101.6),(281,100),(288,94),(292,84),(292.4,20)],pl); tp=materia('#1c1917','#34302c',rug=.35,brilho=.55); P=[(13.6,30),(14,80),(16,87),(20,89.6),(50,89.6),(53,88),(54,70)]
    solido(lambda u,v:(lambda y,r:p(160+(r+(1.0*math.cos(u*60) if 19<y<51 else 0))*math.cos(u),y,(r+(1.0*math.cos(u*60) if 19<y<51 else 0))*.55*math.sin(u)))(*(np.interp(v,np.linspace(0,1,len(P)),[q[i] for q in P]) for i in (0,1))),tp,900,40)
    def rot_(x0,x1,y0,y1,ma,dr):
        n=60; vs=[];fs=[]
        for y in (y0,y1): vs+=[tuple(p(x,y,.55*math.sqrt(max(0,(101.6+dr)**2-(x-160)**2))+dr*.6)) for x in np.linspace(x0,x1,n+1)]
        for i in range(n): fs.append((i,i+n+1,i+n+2,i+1))
        me=bpy.data.meshes.new('r'); me.from_pydata(vs,[],fs); me.shade_smooth(); me.materials.append(ma); bpy.context.scene.collection.objects.link(bpy.data.objects.new('r',me))
    rot_(68,252,78,274,materia('#f6f4ee','#ffffff',rug=.55),.5); rot_(68,252,78,136,materia('#22338f','#2c40a8',rug=.35),.9); fimA('',3.4)
@nova
def paleta():
    quadro(380,300); q=lambda y,d=0:[(90,y-36),(250,y-36),(200,y),(40,y)]; D=[-60,-60,10,10]
    az=materia('#8fb4cc','#b4d0e2',rug=.2,sss=.2); bloco(40,200,252,282,50,-36,az,materia('#7ba4bf','#98bcd2',rug=.25),materia('#7ba4bf','#98bcd2',rug=.25),10,70); face([(94,220),(242,220),(196,248),(48,248)],materia('#5c86a2','#7aa2bc',rug=.3),[-56,-56,10.6,10.6]); b=materia('#c4dbe8','#e4f0f6',rug=.15)
    for P,d in (([(40,252),(120,252),(200,252)],11),([(200,252),(225,234),(250,216)],-25),([(40,252),(65,234),(90,216)],-25),([(90,216),(170,216),(250,216)],-59)): tubo([p(x,y,d if abs(P[0][1]-P[2][1])<1 else mi(11,-59,i/2)) for i,(x,y) in enumerate(P)],r_(2.3),b,lados=6)
    es=lambda s:(lambda n,m:matimg(np.clip(T.cor('#ecc64c')*(1+.05*n[...,None])*(1-.45*m[...,None]),0,1),-m*2+n*.3,.95,1.,.1,f'es{s}'))(T.rui(240,600,4,3,s,1),T.pas(1.25,1.7,T.rui(240,600,7,5,s+1,1))); bloco(40,200,200,210,50,-36,es(1),es(5),es(9),10,70)
    pp=lisa('#dcc89c',3,.15,600,300,.85,.03); face([(90,113.6),(250,113.6),(200,150),(40,150)],pp,D); face([(40,150),(200,150),(200,151.8),(40,151.8)],pp,[10]*4)
    for x,y,a,b_,c in ((96,138,13,6,'#c41f2b'),(134,132,13,6,'#f0b40a'),(172,126,13,6,'#2a3b9f'),(146,142,11,5,'#0f6a5c'),(190,138,11,5,'#f6f4ee')):
        d=mi(10,-60,(150-y)/36); m=materia(c,mc_(c,'#ffffff',.12),rug=.12,esc=3,brilho=.7); c_(x,y-1.6,a,b_*.9,m,d+4,.9,rd=5); fio([(x-3,y-3),(x,y-6.4),(x+3.4,y-7.4),(x+5,y-6)],[4.4,2.6,1.4,.4],m,d+7,lados=8)
    g=vidro_('#cfe4f0',.42,.04); bloco(40,200,96,104,50,-36,g,g,g,10,70)
    for P in ([(40,96),(120,96),(200,96)],[(200,96),(225,78),(250,60)],[(40,96),(65,78),(90,60)],[(90,60),(170,60),(250,60)]): tubo([p(x,y,11 if P[0][1]==P[2][1]==96 else -59 if P[0][1]==P[2][1] else mi(11,-59,i/2)) for i,(x,y) in enumerate(P)],r_(1.1),b,lados=5)
    fimA('',3)
@nova
def esfera_():
    quadro(392,252); m=materia('#e09a2c','#e8a63a',rug=.34,esc=1.5,brilho=.5); c_(150,128,80,80,m,0,1,rd=80,nu=120,nv=80); fimA('',3)
# --------------------------------------------------------------- blocos em corte
@nova
def mancha():
    quadro(380,236); g=lisa('#cfc8b8',2,.3,500,90,.85,.03); 
    for x,k in ((20,0),(206,1)):
        md=MD(7+k,17,760,300); bloco(x,x+155,152,222,10,-7,md,md,topo(),0,30); y=152
        if k: a=materia('#a5601a','#cf8a2c',rug=.08,esc=3,sss=.3); bloco(x,x+155,146,152,10,-7,a,a,a,.6,30); y=146
        bloco(x,x+155,y-(24 if not k else 22),y,10,-7,g,g,g,.3,30); y-=24 if not k else 22; n=T.rui(120,620,60,14,3,1)
        C=np.ones((120,620,3),np.float32)*T.cor('#e3dcc9'); yy,xx=np.mgrid[0:120,0:620]
        if not k:
            a=np.zeros((120,620),np.float32)
            for cx,w in ((.26,70),(.50,46),(.68,84)): a=np.maximum(a,np.exp(-((xx-cx*620)/w)**2-((yy-6)/52)**2)*(.85+.1*n))
            C=C*(1-a[...,None]*.75)+T.cor('#b5842c')*a[...,None]*.75
        f=matimg(C,None,.3); t_=matimg(np.clip(C[:40][::-1]*1.0,0,1),None,.3,nome='tt'); bloco(x,x+155,y-20,y,10,-7,f,t_,lisa('#e3dcc9',4),1,30)
        rn=np.random.default_rng(1)
        for cx,cy in ((44,190),(70,206),(100,178),(128,200),(156,184)): c_(cx-20+x,cy,3.2,3.2,materia('#4a2410','#6e3a1a',rug=.35),1,rd=2)
    fimA('',3)
@nova
def fibras():
    quadro(360,160); f=materia('#b07a40','#e0b87c',rug=.6); rn=np.random.default_rng(2)
    for y,s in ((30,3),(88,4),(142,5)): m=MD(s,9,1500,90); bloco(10,344,y,y+18,6,-4,m,m,topo(120,90),0,20)
    for x in (43,94,153,224,294): fio([(x-3,28.6),(x+2,27.6),(x+6,27.2)],[.6,.2],f,-4,lados=3)
    for i in range(330): x=rn.uniform(12,346); d=rn.uniform(-18,1); y=88+d*.2 if d<0 else 88; h=rn.uniform(3,9); a=rn.uniform(-.5,.5); fio([(x,y+1),(x+a*2,y-h*.6),(x+a*5+rn.uniform(-1,1),y-h)],[.42,.3,.08],f,d,lados=2)
    fimA('',4)
@nova
def quinas():
    quadro(360,150); m=materia('#1f2f92','#2e44b4',rug=.12,esc=3,brilho=.7); C,Z=tex('q',640,540,s=5,larg=30); 
    def recorte(P,x0,y0,w,h,ma,d,esp): o=chapa(P,ma,d,esp=esp,ch=.6); N=ma.node_tree.nodes; L=ma.node_tree.links; tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); k=K['u']; mp.inputs['Scale'].default_value=(k/w,k/h,1); c=p(x0,y0+h); mp.inputs['Location'].default_value=(-c.x*k/w,-c.z*k/h,0); L.new(tc.outputs['Object'],mp.inputs[0]); [L.new(mp.outputs[0],n.inputs[0]) for n in N if n.type=='TEX_IMAGE']; return o
    for x,P in ((30,cam('M30 56H140V146H30V56')[:-1]),(210,cam('M210 56H306C313.7 56 320 62.3 320 70V146H210V56',14)[:-1])): recorte(P,x,56,110,90,matimg(C,Z,.65,.5,.25,f'r{x}'),0,8)
    chapa([(30,49.6),(118,49.6),(130,50.4),(137,52.8),(140.6,55.6),(140.6,56),(30,56)],m,.6,esp=8,ch=.5); chapa([(140,56),(140.6,55.6),(143.4,59),(145.4,64),(146.4,74),(146.4,146),(140,146)],m,.6,esp=8,ch=.5); chapa(cam('M210 49.6H306C317.3 49.6 326.4 58.7 326.4 70V146H320V70C320 62.3 313.7 56 306 56H210V49.6',14)[:-1],m,.6,esp=8,ch=.5)
    for x,y,a in ((150,47,.4),(155,53,1.2),(147,41,.1)): c_(x,y,2.6,1.1,m,4,.6,a,rd=2)
    fimA('',4)
@nova
def empeno():
    quadro(360,196); f=lambda x:74+30*4*.25*(1-((x-180)/150)**2); X=np.linspace(30,330,60); up=[(x,f(x)) for x in X]; md=MD(9,12,1500,80); g=lisa('#d3ccbc',3,.3,900,60,.85,.03); T1=[(x,f(x)-3.4) for x in X]
    def fita(A,B_,ma,dd,dy=0,prof=0):
        n=len(A); vs=[tuple(p(*q,dd)) for q in A]+[tuple(p(*q,dd-prof)) for q in B_]; uv=[(i/(n-1),1) for i in range(n)]+[(i/(n-1),0) for i in range(n)]; fs=[(i,i+n,i+n+1,i+1) for i in range(n-1)]; me=bpy.data.meshes.new('t'); me.from_pydata(vs,[],fs); l=me.uv_layers.new(); l.data.foreach_set('uv',np.array([uv[i] for q in fs for i in q],np.float32).ravel()); me.shade_smooth(); me.materials.append(ma); bpy.context.scene.collection.objects.link(bpy.data.objects.new('t',me))
    s=lambda A,dx,dy:[(x+dx,y+dy) for x,y in A]
    fita(up,s(up,0,11),md,0); fita(T1,up,g,.2); fita(s(T1,7,-9),T1,g,-30,prof=-30); face([(330,70.6),(337,61.6),(337,72.6+4),(330,85)],topo(90,90),[0,-30,-30,0])
    bloco(30,330,160,170,7,-9,MD(10,12,1500,80),md,topo(90,90),0,30); bloco(30,330,154,160,7,-9,g,g,g,.2,30); h=lisa('#c9bca2',5,.3,900,60,.85,.03); bloco(30,330,170,175,7,-9,h,h,h,.2,30); fimA('',4)
@nova
def fitas():
    quadro(360,236); b=lisa('#cfc7b5',3,.2,900,60,.85,.03); a=lisa('#2a3b9f',4,.4,900,40,.2); v=lisa('#e0452a',5,.4,900,40,.2); f=lisa('#e8d6a2',6,.8,900,40,.8,.05,cer=5); dx,dy=7,-5; B=lambda x0,x1,y0,y1,m,d=0:bloco(x0,x1,y0,y1,dx,dy,m,m,m,d,24)
    for y in (42,98,154,210): B(130,343,y,y+14,b); B(130,343,y-5,y,a,.3)
    for y in (37,93,149): B(240,343,y-8,y,f,.6)
    B(226,240,90,93.4,a,.9); az=materia('#24359a','#2e42ae',rug=.2); vm=materia('#d63f26','#ea5338',rug=.2); a=az; B(234,266,81.8,85,a,1.1); B(234,240,84,92,a,1.2)
    B(226,240,146,149.4,a,.9); B(234,266,137.8,141,a,1.1); B(130,230,144.6,149,v,.7); B(229.4,238.4,141,146,vm,1.4); B(231,266,133.8,138,vm,1.6); B(264,343,136.8,141,v,.9)
    B(130,240,200,205,v,.7); n=30; q=cam('M248 203C272 199 298 187 332 169',n); m1=materia('#d8c48c','#f0e2b8',rug=.8,esc=30)
    for w,m,o in ((4.4,m1,0),(2.0,materia('#e0452a','#e85a3c',rug=.2),-3.4)):
        vs=[];fs=[]
        for i,(x,y) in enumerate(q): vs+=[tuple(p(x,y+o-w/2,2)),tuple(p(x,y+o+w/2,2)),tuple(p(x+dx,y+dy+o-w/2,-22))]
        for i in range(len(q)-1): fs+=[(3*i,3*i+1,3*i+4,3*i+3),(3*i+2,3*i,3*i+3,3*i+5)]
        me=bpy.data.meshes.new('f'); me.from_pydata(vs,[],fs); me.shade_smooth(); me.materials.append(m); bpy.context.scene.collection.objects.link(bpy.data.objects.new('f',me))
    fimA('',4)
@nova
def tabua():
    quadro(320,172); bloco(30,230,80,104,60,-40,MD(5,17,1200,150),MD(6,26,1200,420),topo(400,200,3,.3,2.2,20),0,90); w=vidro_('#4aa3d8',.85,.04); 
    for x,y in ((306,50),(302,76)): gota_(x,y-7.4,y+7.6,4.1,w,0)
    fimA('',4)
@nova
def capa():
    quadro(1000,420); dx,dy=70,-46; tp=topo(300,300,3,.05,1.5,24); bloco(40,820,300,372,dx,dy,MD(5,20,2600,250),MD(6,24,2600,190),tp,0,110); s1=MD(7,24,2300,190,c1='#c98f4c',c2='#7c481c'); se=materia('#7a4818','#96602a',rug=.3); bloco(151,820,294,300,dx,dy,se,s1,se,.5,110); s1.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.22
    camadas=((263,278,294,'#f1ecdf',.7,1.1,5),(374,269,278,'#d08c6c',.5,.6,3),(486,257,269,'#eb9812',.3,1.3,4),(597,251,257,None,.05,0,0),(709,244,251,None,.03,0,0))
    for i,(x,y0,y1,c,rg,rel,cer) in enumerate(camadas):
        if c: a=lisa(c,20+i,rel*.3,1500,120,rg,.03 if i<2 else .06,cer=cer+2); b=lisa(c,30+i,rel*.7,1500,220,rg,.03 if i<2 else .10,cer=cer+1.5); bloco(x,820,y0,y1,dx,dy,a,b,a,1+i*.5,110)
        else: g=vidro_('#ffe9b8' if i==3 else '#fff3d0',.13 if i==3 else .10,.03); o=bloco(x,820,y0,y1,dx,dy,vidro_('#fffaf0',.62,.05),g,vidro_('#fffaf0',.55,.05),1+i*.5,110)
    M=trans(812,212,35,1); trincha(M,1,30,2600); fimA('',2.2)
@nova
def capam():
    quadro(360,424); dx,dy=36,-24; bloco(16,180,294,404,dx,dy,MD(5,24,700,470),MD(6,24,700,120),topo(200,460,3,.1,1.5,24),0,60); se=materia('#7a4818','#a0672c',rug=.25,esc=4); bloco(16,180,272,294,dx,dy,se,se,se,.4,60)
    for x0,(y0,y1,c,rg,rel,cer) in enumerate(((218,272,'#ece6d8',.7,1.,5),(184,218,'#cb8464',.5,.5,3),(136,184,'#eb9812',.3,1.3,4))): a=lisa(c,20+x0,rel*.22,560,int((y1-y0)*3.4),rg,.035 if x0<2 else .06,cer=cer+3); bloco(16,180,y0,y1,dx,dy,a,lisa(c,40+x0,rel*.3,560,100,rg,.09,cer=cer),a,.6+x0*.2,60)
    bloco(16,180,114,136,dx,dy,vidro_('#dfe4f8',.66,.05),vidro_('#ffffff',.3,.03),vidro_('#eef0fa',.6,.05),1.4,60); bloco(16,180,90,114,dx,dy,vidro_('#ffffff',.55,.03),lisa('#f4a824',50,.4,560,100,.08,.08,cer=5),vidro_('#ffffff',.5,.03),1.8,60)
    M=trans(150,80,-38,.55); trincha(M,.55,30,2000); fimA('',3)
if __name__=='__main__':
    for n in (AV or CA):
        limpa(); g3.ANC.clear(); M_.clear(); M6.clear()
        try: CA[n](); faz('k_'+n)
        except Exception: import traceback; print('ERRO',n,traceback.format_exc()[-700:],flush=True)

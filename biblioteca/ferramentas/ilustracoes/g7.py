# peças e estados das figuras interativas (vivo.js)
import g6
from g6 import *
AR=g6.AR; C7={}
def nova(f): C7[f.__name__]=f; return f
mi=lambda a,b,k:a+(b-a)*k
def sv(x): x=min(1,max(0,x)); return x*x*(3-2*x)
def mc(a,b,k):
    k=min(1,max(0,k)); return '#'+''.join('%02x'%round(mi(int(a[i:i+2],16),int(b[i:i+2],16),k)) for i in (1,3,5))
def fimv(px): fim('v',px,36)
@nova
def v_vaso(): quadro(400,300); pote(200,212,42,270,33,7); fimv(2)
@nova
def v_muda():
    quadro(140,80); f=FO(f=FORMA('eliptica'),n=6,cor=('#3f8a30','#94cf66'),curva=.7,nome='co'); fl(f,70,58,24,60,0,(0,-1,.6)); fl(f,70,58,156,60,0,(0,-1,.6)); q=FO(n=4,nome='b',cor=('#5fae3c','#b4e084')); fl(q,70,58,80,24,4); fl(q,70,58,102,22,5); fimv(4)
@nova
def v_lab():
    quadro(520,330); m=materia('#4a5450','#6f7a74',rug=.3); fio([(60,284),(60,200),(60,122)],3.6,m); c_(60,287,30,4.5,m,0,.6,rd=22); fio([(60,122),(74,112),(90,100)],3.2,m); c_(60,122,6,6,m,1)
    a=rad(18); R=lambda x,y:(100+(x-100)*math.cos(a)-(y-96)*math.sin(a),96+(x-100)*math.sin(a)+(y-96)*math.cos(a)); ma=materia('#a8134f','#c8286a',rug=.18,esc=2); ax=V((math.cos(a),0,-math.sin(a)))
    def cup(u,v): x=mi(76,133,v); r=float(np.interp(x,[76,78,102,133],[4,22,25,39])); q=R(x,96); return p(*q)+V((math.sin(a),0,math.cos(a)))*r_(r*math.cos(u))+V((0,1,0))*r_(r*math.sin(u))
    o=solido(cup,ma,60,30)
    c_(308,268,97,16,materia('#a8834e','#dcc08c',rug=.95,esc=14,relevo=1.2,esc2=60),-4,.35,rd=30); rn=np.random.default_rng(1)
    for i in range(50): c_(rn.uniform(218,398),rn.uniform(256,280),rn.uniform(1,3),rn.uniform(1,2),materia('#8d8377','#d3c8b6',rug=.8) if i==0 else PD[0],26,nu=10,nv=8) if i else PD.__setitem__(0,materia('#8d8377','#d3c8b6',rug=.8))
    g=talo('#4c8f34','#8cc860'); f=FO(f=FORMA('lanceolada'),n=3,rede=0,grade=10,nome='el',cor=('#2f7a2c','#84c452'),curva=.7,luz=.4)
    for x0,h,s in ((262,118,1),(306,148,-1),(350,104,1)):
        P=[(x0+math.sin(y/h*6.3)*-4*s,262-y) for y in np.linspace(0,h,20)]; fio(P,1.8,g,8)
        for j,y in enumerate(np.arange(8,h+1,6.5)):
            k=y/h; x=x0+math.sin(k*6.3)*-4*s
            for i in range(5): w=i*1.2566+j*.6; poe(f,p(x,262-y,8),(math.cos(w),math.sin(w)*.8,.45),(-math.cos(w)*.4,-.4,1),r_(24-k*8))
    G=vidro_('#dff1f6',.5,.02)
    for P in ([(206,60),(206,200),(206,272)],[(410,60),(410,200),(410,272)]): fio(P,2.4,G,36)
    fio('M206 272C206 284 212 288 222 288L394 288C404 288 410 284 410 272',2.4,G,36); chapa([(226,70),(232,70),(230,250),(226,250)],vidro_('#ffffff',.35,.02),38,esp=.3,ch=0)
    for y,rr in ((60,2.4),(96,1)): tubo([p(308+102*math.cos(t),y+7*math.sin(t),34*math.sin(t)) for t in np.linspace(0,2*math.pi,50)],r_(rr),G if y==60 else AG(.7),lados=5)
    fimv(2)
PD={}
def criz(fl_):
    quadro(200,200); pote(100,141,39,194,31,6); g=talo('#4c8a35','#86bd5a'); f=folha(perfil(lambda y:math.sin(math.pi*y**.8)**.7,.25,dentes('lobo',9,.012)),n=6,nome='cr',cor=('#1f6a2a','#6fb048'),curva=.5)
    for q in ('M100 142C98 104 102 74 100 44','M100 114C82 94 72 82 64 64','M100 110C120 92 130 80 138 66'): fio(q,[2.6,2],g)
    for x,y,a,e in ((100,130,14,44),(100,128,166,44),(100,100,34,38),(99,96,146,38),(76,84,170,30),(126,82,10,30),(100,116,60,30),(100,116,118,30)): fl(f,x,y,a,e,5,(0,-1,.5))
    if not fl_:
        for x,y,s in ((100,40,1),(62,60,.8),(140,60,.8)):
            c_(x,y,7*s,7*s,materia('#6fa844','#a8d478',rug=.5),4)
            for i in range(7): a=i*.9; c_(x+5*s*math.cos(a),y+2+4*s*math.sin(a),2.4*s,3.6*s,g,7,rot=-a)
        return
    P=[petala(c,perfil(lambda y:(min(1,(1-y)*3))**.6*min(1,.5+y*1.4),.13),curva=k,nome=f'p{j}') for j,(c,k) in enumerate(((('#a81e68','#d8559c'),.5),(('#c83a86','#ee86b8'),.7),(('#e070a8','#fbc4dc'),.9)))]
    for x,y,s in ((100,38,1),(62,56,.8),(140,58,.8)):
        c=p(x,y,8); axx=V(((x-100)*.006,-1,.28)).normalized()
        for j,(n,e,ab) in enumerate(((20,24,1.45),(18,21,1.2),(15,17,.9),(11,12,.55))): flor(c+axx*r_(1.5*j),axx,r_(e*s),P[min(j,2)],n,ab,gira=j*.2)
        c_(x,y-2,3*s,3*s,materia('#e8b830','#fbe08a'),18*s)
@nova
def v_criz0(): criz(0); fimv(2.6)
@nova
def v_criz1(): criz(1); fimv(2.6)
def trigo(es):
    quadro(200,200); pote(100,141,39,194,31,6); g=talo('#6a9a3c','#b0cc68'); f=FO(f=perfil(lambda y:min(1,(1-y)*1.7)**.8*min(1,.6+y*3),.045),nome='tg',n=4,rede=0,cor=('#4a8a30','#a4cc5a'),curva=1.0); rn=np.random.default_rng(2)
    for i in range(15): a=rn.uniform(-1.05,1.05); x=100+a*17; fl(f,x,142,90-a*48,rn.uniform(56,84),rn.uniform(-8,12),(-a*.8,-.5,.7))
    if es:
        q=materia('#d9a02a','#f6d470',rug=.45,esc=9); w=materia('#c89a34','#efd488',rug=.5)
        for o in (-30,-15,0,15,30):
            al=92+(0 if o%2 else 14)-abs(o)*.3; x=100+o*1.35; y=142-al; fio([(100+o*.5,142),(100+o*.8,142-al*.6),(x,y+6)],[1.5,1.1],g,2); r=o*.012
            for j in range(9):
                for s in (-1,1): X=x+(j*4)*math.sin(r)+s*3.1*(1-j*.05); Y=y+8-j*4*math.cos(r); c_(X,Y,2.7,4.2,q,4+(j%2),.95,r+s*.35,nu=14,nv=10); fio([(X,Y-3),(X+s*3+r*8,Y-12),(X+s*6+r*16,Y-22)],[.45,.15],w,4,lados=2)
            c_(x+37*math.sin(r),y-29,2.4,4.4,q,4,.95,r)
@nova
def v_trigo0(): trigo(0); fimv(2.6)
@nova
def v_trigo1(): trigo(1); fimv(2.6)
def cone(cx,y0,r0,y1,r1,ma,fora=0):
    """parede de vaso visto um pouco de cima: as bordas são meias elipses"""
    n=48; vs=[]; fs=[]; L=[(y0,r0)]+[(mi(y0,y1,k),mi(r0,r1,k)) for k in (.06,.5,.94)]+[(y1,r1)]
    if fora: L[0]=(y0+.5,r0-1.2); L[-1]=(y1,r1-1.5); L.append((y1+1,r1-7))
    for y,r in L: vs+=[tuple(p(cx+r*math.cos(t),y+12*r/70*math.sin(t),(r-50)*math.sin(t)+fora)) for t in np.linspace(0,math.pi,n+1)]
    for j in range(len(L)-1):
        for i in range(n): a=j*(n+1)+i; fs.append((a,a+n+1,a+n+2,a+1))
    me=bpy.data.meshes.new('cone'); me.from_pydata(vs,[],fs); me.shade_smooth(); me.materials.append(ma); bpy.context.scene.collection.objects.link(bpy.data.objects.new('cone',me))
def diag(i,sec):
    quadro(400,330); m=TA(); cone(200,214,66,284,51,m); cone(200,200,72,219,71,m,6)
    tilt=[(200+70*math.cos(t),200+12*math.sin(t)) for t in np.linspace(0,2*math.pi,60,endpoint=False)]; chapa(tilt,m,40,esp=6,ch=2) ; te=materia('#a88458','#cfae80',rug=.95,esc=9,relevo=1.2,esc2=24) if sec else materia('#33200f','#5c3f26',rug=.7,esc=10,relevo=1.2,esc2=30); chapa([(200+(x-200)*.88,200+(y-200)*.8) for x,y in tilt],te,46,esp=5,ch=1)
    if sec:
        for P in ([(156,201),(170,204),(180,200),(192,205)],[(212,206),(224,200),(238,204),(246,200)],[(190,196),(204,199),(214,195)]): fio(P,.8,materia('#5a4024'),52,lados=2)
    est=i==2; cai=1 if i==1 else .3 if i==0 and sec else .12 if i==0 else 0; alt=156 if est else 104; inc=52 if est else 0; by=204
    fio([(200,by),(200+inc*.1,by-alt*.45),(200+inc,by-alt)],[2.6,1.8] if est else [4.6,2.6],talo('#a8bc68','#d4e09a') if est else talo('#5a7a34','#98ac58') if i==1 and sec else talo(),46)
    def folh(nome,c,pinta=None,**k): return folha(perfil(lambda y:math.sin(math.pi*y**.85)**.78,.21),n=8,nome=nome,cor=c,pinta=pinta,**{**dict(curva=.12 if i==1 else .5,dobra=.2,onda=.015),**k})
    vd=('#1f6a26','#5aa83a') if not est else ('#a8c46a','#dcea9e'); vd=('#7a8a48','#a8b46c') if i==1 and sec else ('#2f6a2e','#5f9440') if i==1 else vd
    cl=lambda xx,yy,ps:np.max([np.clip(1.25-np.hypot((xx-a)/r,(yy-b)/(r*1.2)),0,1)*4 for a,b,r in ps],0).clip(0,1)
    def queim(A,M,x,y,V_,bd,rn):
        K_=cl(x+.012*np.sin(y*60),y+.012*np.sin(x*70),((.09,.42,.075),(-.08,.6,.06),(-.06,.3,.04),(.05,.74,.035))); A=g3._mix(A,np.clip(K_*1.4,0,1),'#a5762a'); return g3._mix(A,np.clip((K_-.35)*1.8,0,1),'#f0e2bc'),M
    def pov(A,M,x,y,V_,bd,rn):
        r=gaussian_filter(rn.normal(size=M.shape),16); r=r/abs(r).max(); K_=np.clip((r+.06)*4,0,1)*np.clip(gaussian_filter(rn.normal(size=M.shape),1.5)*4+.8,0,1); return g3._mix(A,K_*.88,'#ffffff'),M
    def seca(A,M,x,y,V_,bd,rn): A,M=g3._borda(A,M,x,y,V_,bd,rn); return A,M
    def ponti(A,M,x,y,V_,bd,rn): r=(rn.random(M.shape)>.9975).astype(np.float32); r=gaussian_filter(r,2.2); r/=r.max(); return g3._mix(A,np.clip(r*2.2,0,.9),'#f0e07a'),M
    ps={3:queim,6:pov,5:ponti}.get(i); N=folh('nv',vd,ps); A_=folh('am',('#d9a81e','#f8e058') if not sec else ('#c89a3a','#ecd07a'),seca if sec else None,nerv='#fbf0a8',onda=.05 if sec else .015); M2=folh('me',('#8aa83a','#d0d860'))
    F=[(.14,-1,1),(.2,1,1),(.34,-1,.8),(.42,1,.8),(.56,-1,.98),(.64,1,.98),(.84,-1,.82),(.9,1,.82)]
    if est: F=[(.3,-1,1),(.42,1,1),(.68,-1,.9),(.78,1,.9),(.95,-1,.8)]
    for j,(h,l,z) in enumerate(F):
        x=200+inc*h*h; y=by-alt*h; e=(56 if est else 94)*z; b=j<4; f=A_ if i==0 and b else M2 if i==0 and j<6 else N; up=(24 if not est else 30)+(j//2)*8 if h<.5 or est else 40+(j-4)*5
        c=max(cai,.0) if (b or i==1) else cai*.4; a=up-c*(105 if i==1 else 70); fl(f,x,y,a if l>0 else 180-a,e,(74 if i==1 else 68 if sec else 52)+j*2+(8 if abs(j-3)<1 else 0),(0,-1,.45))
        if i==4:
            w=materia('#ece8e2','#ffffff',rug=.95,esc=3,sss=.2) if j==0 else PD[1]; PD[1]=w; rn=np.random.default_rng(j)
            for q in (.1,.2,.31): X=x+l*e*q*math.cos(rad(a)); Y=y-e*q*math.sin(rad(a)); [c_(X+rn.uniform(-3.4,3.4),Y+rn.uniform(-3,3),rn.uniform(2.6,4.2),rn.uniform(2.4,3.8),w,64+j*2,nu=14,nv=10) for _ in range(5)]
    if i!=1: 
        for a in ((72,108) if not est else (80,40)): fl(N if i!=2 else N,200+inc,by-alt+2,a,(52 if not est else 34),66)
    else: fl(N,200,by-alt,-48,58,96); fl(N,200,by-alt,212,52,96)
    if i==5:
        w=materia('#ffffff'); w.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,1,1,1); w.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.5; 0
        for a,b,c in (((196,112),(122,96),(110,142)),((204,112),(278,96),(290,142)),((200,84),(150,66),(250,66)),((196,150),(118,140),(112,176)),((204,150),(282,140),(288,176))):
            B=[(mi(b[0],c[0],v),mi(b[1],c[1],v)+4*math.sin(math.pi*v)) for v in (0,.25,.5,.75,1)]; [fio([a,((a[0]+q[0])/2,(a[1]+q[1])/2+3),q],.36,w,96,lados=2) for q in B]
            for k in (.3,.5,.7,.88,1): tubo([p(mi(a[0],q[0],k),mi(a[1],q[1],k)+2.4*(1 if n%2 else 0),96) for n,q in enumerate(B)],r_(.3),w,lados=2)
        for x,y in ((150,130),(238,120),(206,92),(262,102),(132,104)): c_(x,y,2,1.6,materia('#a83a1e','#d8603a'),98,nu=12,nv=8)
    if i==7:
        c=materia('#26262c','#44444e',rug=.3); w=vidro_('#dfe6f2',.6,.1)
        for x,y in ((112,150),(138,182),(272,176),(296,140),(236,186),(96,196),(306,190),(170,188)): c_(x,y,2.4,5,c,90,.9,.3); c_(x,y-5.4,2.2,2.2,c,90); c_(x-5,y-3,5.4,2.4,w,92,.9,.5,rd=.8); c_(x+5,y-3,5.4,2.4,w,92,.9,-.5,rd=.8)
for n_,(i_,s_) in {'d_0':(0,0),'d_0s':(0,1),'d_1':(1,0),'d_1s':(1,1),**{f'd_{k}':(k,0) for k in range(2,8)}}.items(): C7[n_]=(lambda a,b:lambda:(diag(a,b),fimv(2.2)))(i_,s_)
def est(j):
    quadro(400,270); w=26*j/6; o=44+w*.95; m=92-w*.12; cy=135; g=materia(mc('#9cc86c','#6fb84a',j/6),mc('#cfe8a4','#aade78',j/6),rug=.3,esc=5,sss=.2); e=materia('#5a8a34','#86b85a',rug=.4); ch=materia('#17601e','#2f8a30',rug=.35)
    chapa([(200+q*(w*math.sqrt(max(0,1-u*u))+3),cy+m*.98*u) for q,u in [(1,u) for u in np.linspace(-1,1,40)]+[(-1,u) for u in np.linspace(1,-1,40)]],materia('#12261a','#1f3a28',rug=.9),-6,esp=1,ch=0)
    for s in (-1,1):
        X=lambda v:200+s*v; P=cam(f'M200 {cy-m}C{X(o*1.34)} {cy-m} {X(o*1.34)} {cy+m} 200 {cy+m}C{X(w*1.33+1)} {cy+m*.5} {X(w*1.33+1)} {cy-m*.5} 200 {cy-m}',40)[:-1]
        # corpo inchado: seções entre a borda de dentro e a de fora
        n=60; k=22; vs=[]; fs=[]
        for a in range(n+1):
            t=-1+2*a/n; q=math.sqrt(max(0,1-t*t)); i_=w*q*1.0+.6; f_=o*q**.9+.6; y=cy+m*t; c=(i_+f_)/2; r=max(.4,(f_-i_)/2)
            for b in range(k+1): h=math.pi*b/k; vs.append(tuple(p(X(c-r*math.cos(h)),y,min(r,22)*math.sin(h)**.8)))
        for a in range(n):
            for b in range(k): z=a*(k+1)+b; fs.append((z,z+1,z+k+2,z+k+1))
        me=bpy.data.meshes.new('g'); me.from_pydata(vs,[],fs); me.shade_smooth(); me.materials.append(g); bpy.context.scene.collection.objects.link(bpy.data.objects.new('g',me))
        fio([(X(w*math.sqrt(max(0,1-t*t))+2.4),cy+m*.97*t) for t in np.linspace(-1,1,24)],[.8,2.6,3.2,2.6,.8],e,6)
        for f_,y in ((.5,-56),(.66,-36),(.38,-24),(.62,-10),(.44,6),(.68,18),(.42,34),(.6,48),(.48,64)): q=math.sqrt(1-(y/m)**2); r=(o-w)*q/2; x=mi(w*q,o*q**.9,f_); c_(X(x),cy+y,6.6,4.6,ch,min(r,22)*.93*math.sqrt(max(.1,1-(2*f_-1)**2)),1,-s*y*.012,rd=3,nu=18,nv=12)
for j_ in range(7): C7[f'v_est{j_}']=(lambda a:lambda:(est(a),fimv(2.2)))(j_)
@nova
def v_epid():
    quadro(400,270); chapa([(-10,-10),(410,-10),(410,280),(-10,280)],materia('#c4e2a0','#e2f3cc',rug=.35,esc=4,relevo=.5,esc2=9,sss=.1),-20,esp=2,ch=0); m=materia('#8fbe6c','#b4d890',rug=.45); m2=materia('#eef8dc','#ffffff',rug=.4)
    for q in ('M-6 60C40 48 70 74 112 62C142 50 146 20 154 -6','M-6 150C36 164 62 140 104 152','M-6 226C44 214 80 236 122 218C150 210 150 250 160 276','M406 52C362 66 330 46 290 62C250 74 250 24 244 -6','M406 146C366 134 334 158 298 146','M406 220C360 236 322 208 280 218C252 224 252 246 242 276','M112 62C104 90 116 120 104 152C112 180 104 200 122 218','M290 62C300 90 286 120 298 146C288 176 300 196 280 218'):
        fio(q,2.6,m,-17); fio([(x-1.4,y-1.4) for x,y in cam(q)],.7,m2,-14)
    fimv(2.2)
def fruto(k):
    quadro(520,380); g=talo('#4f8a38','#86bf60'); fio('M-10 40C120 6 210 14 330 24C400 26 470 22 530 6',6,g,-6)
    ab=sv(k); mur=sv((k-1.35)/.6); R=mi(17,20,ab) if k<1.4 else mi(20,122,sv((k-1.4)/1.9)); ver=sv((k-3.05)/.8); cx=260; cy=mi(150,212,sv((k-1.3)/1.6)); topo=cy-R*.86; S_=max(.52,R/122); z=mi(1.5,1,sv((k-1.3)/1.3)); K['z']=z
    X0=260+22/z; Y0=20-2/z; fio([(X0,Y0),(cx+8,46),(cx,topo-30),(cx,topo+4)],mi(3.6,6.2,S_),talo('#3f7a2e','#74ac50'),-3)
    if mur<.9:
        for j in range(5):
            v=(j-2)/2; an=mi(v*10,v*74,ab)*(1-mur*.3); c=mi(74,104,ab)*(1-mur*.4); w=mi(9,25,ab)*(1-mur*.55)*.78; f=petala((mc('#f0b400','#9a7434',mur),mc('#ffe250','#c8a060',mur)),perfil(lambda y:math.sin(math.pi*y**.8)**.85,w/c),nome=f'pt{j}',curva=.25,nerv=mc('#e09a00','#7a5a28',mur)); fl(f,cx,topo+8+mur*26,-90+an,c,-14+abs(v)*3+j)
    cas=materia(mc('#6fa03c','#b81a14',ver),mc('#9cc862','#e8402c',ver),rug=.12,esc=3); pol=materia(mc('#a8d070','#e85a44',ver),mc('#cfe8a4','#f88a6c',ver),rug=.3,esc=5,sss=.25); gl=materia(mc('#c4dc88','#e8803c',ver),mc('#e4f2bc','#fbb878',ver),rug=.12,esc=4,sss=.3)
    f=lambda s,q=1:[(cx+x*R*q,cy+y*R*q) for x,y in cam(s,20)][:-1]
    ext='M0 -.86C.3 -1.04 1.08 -.92 1.06 .02C1.04 .72 .5 .92 0 .92C-.5 .92 -1.04 .72 -1.06 .02C-1.08 -.92 -.3 -1.04 0 -.86'; it='M0 -.74C.3 -.9 .97 -.8 .95 .02C.93 .64 .46 .81 0 .81C-.46 .81 -.93 .64 -.95 .02C-.97 -.8 -.3 -.9 0 -.74'
    chapa(f(ext,.96),cas,-R*.12,esp=R*.12,ch=R*.045); chapa(f(it),pol,R*.03,esp=R*.03,ch=R*.02); sm=materia(mc('#f4f8e4','#e8c878',sv(k-2)),mc('#ffffff','#fbe8b4',sv(k-2)),rug=.3,sss=.2)
    for o in (-1,1):
        cv=[(cx+o*x*R,cy+y*R) for x,y in cam('M.17 -.5C.5 -.74 .82 -.5 .8 .02C.78 .46 .48 .66 .17 .56C.3 .2 .3 -.2 .17 -.5',18)][:-1]; chapa(cv,gl,R*.075,esp=R*.02,ch=R*.015)
        for x,y,a in ((.42,-.4,-30),(.62,-.22,10),(.42,-.1,0),(.64,.1,20),(.43,.2,-10),(.56,.38,40),(.36,.46,0)): c_(cx+o*x*R,cy+y*R,R*.062+.5,R*.09+.5,sm,R*.115,1,rad(o*a),rd=R*.04+.3,nu=18,nv=12)
    if k<2:
        so=sv((k-1.5)/.5); c=mi(46,60,ab)
        if so<.6 and k>.3:
            dy=topo+4+so*24; fio([(cx,cy+R*.6),(cx,dy+c*.6),(cx,dy+c+14)],1.9,talo('#7fae4c','#b4d880'),R*.2); c_(cx,dy+c+17,4.8,4.4,materia('#a5cf6a','#d4eca0'),R*.2)
            am=materia('#e8940e','#fbbc34',rug=.4,esc=6)
            for o in (-1,1): chapa([(cx+o*x,dy+y) for x,y in cam(f'M27 10C31 {c*.5} 17 {c*.9} 5 {c+8}L3.5 {c-6}C13 {c*.75} 21 {c*.5} 21 12',16)],am,R*.1,esp=5,ch=2)
    for v in (-2,-1,0,1,2):
        if v==0 and k>.5: continue
        ap=(1 if v>0 else -1 if v<0 else 0)*(56+abs(v)*30); an=mi(v*9,ap,ab) if k<1 else mi(ap,v*47,sv((k-1.6)/1)); c=mi(mi(66,48,ab),66,sv((k-1.8)/1.2)); w=mi(15,8,ab)*.75; F=folha(perfil(lambda y:math.sin(math.pi*y**.75)**.85,w/c),n=6,nome=f's{v}',cor=('#2f7a2a','#7cbc54'),curva=.35,dobra=.25); fl(F,cx,topo+2,-90+an,c,R*.3+6-abs(v))
    K['z']=1
for j_ in range(17): C7[f'f_{j_:02d}']=(lambda a:lambda:(fruto(a/4),fimv(1.9)))(j_)
if __name__=='__main__':
    for n in (AR or C7):
        limpa(); g3.ANC.clear(); M_.clear(); M6.clear(); PD.clear()
        try: C7[n](); faz('w_'+n)
        except Exception: import traceback; print('ERRO',n,traceback.format_exc()[-600:],flush=True)

# o que só se vê no microscópio: célula, cloroplasto, ponta e corte da raiz, corte da folha
import sys; A_=sys.argv[1:]; sys.argv=['x']
import g3
from g3 import *
C5={}; M_={}
def nova(f): C5[f.__name__]=f; return f
def cel(p,s,ma,k=.5,rot=0,nu=20,nv=12):
    """célula: cubo arredondado; k perto de 0 é quadrada, 1 é elipsoide"""
    ch=(ma.name,k,nu)
    if ch not in M_:
        g=lambda v:math.copysign(abs(v)**k,v); vs=[];fs=[]
        for j in range(nv+1):
            a=-math.pi/2+math.pi*j/nv
            for i in range(nu): b=2*math.pi*i/nu; vs.append((g(math.cos(a))*g(math.cos(b)),g(math.sin(a)),g(math.cos(a))*g(math.sin(b))))
        for j in range(nv):
            for i in range(nu): fs.append((j*nu+i,(j+1)*nu+i,(j+1)*nu+(i+1)%nu,j*nu+(i+1)%nu))
        me=bpy.data.meshes.new('cel'); me.from_pydata(vs,[],fs); me.shade_smooth(); me.materials.append(ma); M_[ch]=me
    o=bpy.data.objects.new('cel',M_[ch]); o.location=p; o.scale=s; o.rotation_euler=(0,rot,0); bpy.context.scene.collection.objects.link(o); return o
def vidro_(cor,alfa=.7,rug=.12):
    m=bpy.data.materials.new('v'); m.use_nodes=True; P=m.node_tree.nodes['Principled BSDF']; P.inputs['Base Color'].default_value=rgba(cor); P.inputs['Alpha'].default_value=alfa; P.inputs['Roughness'].default_value=rug; P.inputs['Specular IOR Level'].default_value=.7; P.inputs['Subsurface Weight'].default_value=.2; return m
def ret(w,h,r,n=10,on=0,sem=1):
    P=[]
    for cx,cz,a0 in ((w-r,h-r,0),(-w+r,h-r,90),(-w+r,-h+r,180),(w-r,-h+r,270)): P+=[(cx+r*math.cos(rad(a0+90*i/n)),cz+r*math.sin(rad(a0+90*i/n))) for i in range(n+1)]
    return P
def elip(a,b,n=90,p=1.): return [(math.copysign(abs(math.cos(t))**p,math.cos(t))*a,math.copysign(abs(math.sin(t))**p,math.sin(t))*b) for t in np.linspace(0,2*math.pi,n,endpoint=False)]
CLO=lambda:materia('#2f8a2c','#66bb3c',rug=.3,esc=9,sss=.1); ESC=lambda:materia('#165a1e','#2b7a2a',rug=.4)
def cloro(p,a,b,rot,c1,c2):
    cel(p,(a,b*.7,b),c1,1,rot)
    for t in (-.52,-.17,.18,.53):
        for k in (-1,0,1): x=t*a;z=k*b*.24;cel((p[0]+x*math.cos(rot)+z*math.sin(rot),p[1]-b*.6*math.sqrt(1-t*t),p[2]-x*math.sin(rot)+z*math.cos(rot)),(a*.13,b*.13,b*.11),c2,.6,rot,12,8)
def mito(p,a,b,rot,c1,c2):
    cel(p,(a,b*.8,b),c1,.9,rot); P=[]
    for i in range(9): t=-.74+1.48*i/8;z=(.42 if i%2 else -.42)*b*math.sqrt(1-t*t*.8);x=t*a;P.append((p[0]+x*math.cos(rot)+z*math.sin(rot),p[1]-b*.82*math.sqrt(max(.1,1-t*t))-.004,p[2]-x*math.sin(rot)+z*math.cos(rot)))
    tubo(P,b*.1,c2,lados=4)
@nova
def P_celula():
    w,h=.62,.92; pa=materia('#7fae3e','#b7d873',rug=.55,esc=12,relevo=.25,esc2=30); mb=materia('#c98a1e','#e8b23e',rug=.35); ci=materia('#e3efc0','#f4f8df',rug=.6,esc=5,sss=.15)
    placa(ret(w,h,.13),pa,.0,esp=.13,chanfro=.03,furos=[ret(w-.05,h-.05,.1)]); placa(ret(w-.092,h-.092,.085),mb,-.0,esp=.12,chanfro=.009,furos=[ret(w-.108,h-.108,.07)]); placa(ret(w-.05,h-.05,.09),ci,.1,esp=.03,chanfro=.0)
    pd=materia('#f3e7a8','#fff7d2',rug=.4)
    for x,z,v in ((-.22,h-.02,0),(.18,h-.02,0),(-.05,-h+.02,0),(w-.02,.52,1),(w-.02,-.3,1),(-w+.02,.02,1)):
        for q in (-.017,.017): d=V((.066,0,0)) if v else V((0,0,.066)); c=V((x,-.158,z))+(V((0,0,q)) if v else V((q,0,0))); tubo([c-d,c+d],.0125,pd,lados=4)
    cel((.1,.0,-.05),(.34,.13,.6),vidro_('#5fb6e0',.62),.72,nu=60,nv=40); cel((.1,.05,-.05),(.31,.05,.565),materia('#8fd0ee','#c8eafa',rug=.3,esc=3),.72,nu=48,nv=24)
    c1,c2=CLO(),ESC()
    for x,z,a,r in ((-.1,.74,.105,.1),(.26,.735,.11,-.12),(.475,.2,.1,1.55),(.478,-.2,.1,1.62),(.3,-.75,.105,.1),(-.02,-.745,.1,-.1),(.47,.5,.085,1.35)): cloro((x,.0,z),a,.056,r,c1,c2)
    nu_=materia('#a566b4','#d3a3dc',rug=.35,esc=7,sss=.25); cel((-.37,.0,.6),(.15,.12,.15),nu_,1,nu=40,nv=24); cel((-.345,-.09,.615),(.055,.05,.055),materia('#5a2470','#7e3c94',rug=.4),1)
    pr=materia('#6a3480','#8a50a0',rug=.5)
    for i in range(34): t=(i+.5)/34;ph=math.acos(1-t);a=i*2.4;d=(math.sin(ph)*math.cos(a),-math.cos(ph),math.sin(ph)*math.sin(a));cel((-.37+.15*d[0],.12*d[1],.6+.15*d[2]),(.0085,.006,.0085),pr,1,0,8,6) if (d[0]-.17)**2+(d[2]-.1)**2>.17 else 0
    er=materia('#9a4f9a','#c986c4',rug=.4); ri=materia('#5a2470','#7e3c94')
    for j in range(4):
        z=.36-.05*j; P=[(-.5+.3*i/8*(1-.1*j),-.02+.01*(i%2),z+.013*math.sin(i*1.7+j)) for i in range(9)]; tubo(P,.0135,er,lados=5)
        for i in range(8): cel((-.49+.036*i,-.032,z+.016+.013*math.sin(i*1.65+j)),(.007,.007,.007),ri,1,0,8,6)
    go=materia('#e0862a','#f7b65a',rug=.3,sss=.1)
    for j in range(5): L=.115-.013*abs(j-1.5); tubo([(-.385+L*t,-.02,.03-.036*j+.045*t*t) for t in np.linspace(-1,1,9)],[.009,.013,.014,.0145,.0145,.0145,.014,.013,.009],go,lados=5)
    for x,z in ((-.245,.05),(-.25,-.03),(-.5,-.1),(-.28,-.115)): cel((x,-.02,z),(.017,.017,.017),go,1)
    m1,m2=materia('#d9622e','#f0935a',rug=.35,sss=.15),materia('#6e1f08','#8a2f12',rug=.5)
    mito((-.39,.0,-.3),.095,.052,1.2,m1,m2); mito((-.4,.0,-.55),.09,.05,-1.3,m1,m2); mito((.02,.0,.6),.07,.04,.3,m1,m2)
    cel((-.34,-.0,-.76),(.048,.048,.048),materia('#e8c62e','#f8e27a',rug=.25,sss=.2),1); rn=np.random.default_rng(2)
    gr=materia('#b9cc84','#cddc9c')
    for i in range(170):
        x,z=rn.uniform(-.5,.5),rn.uniform(-.8,.8)
        if ((x-.1)/.37)**4+((z+.05)/.63)**4>1: cel((x,.105,z),(.007,.007,.007),gr,1,0,6,4)
    for n,p in dict(nucleo=(-.46,0,.66),nucleolo=(-.345,0,.61),er=(-.44,0,.31),golgi=(-.44,0,-.02),mito=(-.4,0,-.3),perox=(-.34,0,-.76),parede=(.59,0,.76),plasmo=(.62,0,.537),vac=(.22,0,.25),cloro=(.475,0,.2),memb=(.52,0,.0),cito=(.46,0,-.5)).items(): marca(n,*p)
    estudio(900,1240,40,centro=(0,0,0),tam=1.95); grava('P_celula',900,1240,0,1.95)
@nova
def P_cloroplasto():
    a,b=.95,.52; q=.86; me=materia('#2c7a34','#5fae4a',rug=.35,esc=6); mi=materia('#7ab83e','#b4dc78',rug=.35,esc=6); es=materia('#bfe090','#dcf0b8',rug=.5,esc=3,sss=.2)
    placa(elip(a,b,120,q),me,.0,esp=.16,chanfro=.014,furos=[elip(a-.026,b-.026,120,q)]); placa(elip(a-.074,b-.074,120,q),mi,.0,esp=.14,chanfro=.013,furos=[elip(a-.098,b-.098,120,q)]); placa(elip(a-.02,b-.02,120,q),es,.13,esp=.02,chanfro=0)
    t1=materia('#1f7a28','#45a336',rug=.28,esc=7,sss=.05); G=[(-.56,-.03,6),(-.28,.13,6),(.02,.0,7),(.31,.13,6),(.59,-.04,5)]
    for x,z,n in G:
        for y,dx in ((.06,.03),(-.05,0)):
            for i in range(n): cel((x+dx,y,z+.046*(i-(n-1)/2)+(.02 if y>0 else 0)),(.105,.07,.0215),t1,.55,0,28,12)
    la=materia('#3a8a30','#67b548',rug=.35)
    for (x0,z0,_),(x1,z1,_) in zip(G,G[1:]):
        for o in (.05,-.07): tubo([(x0+.08,.0,z0+o),(x0+.15,.0,z0+o),(x1-.15,.0,z1+o),(x1-.08,.0,z1+o)],.0125,la,lados=5)
    cel((.42,-.0,-.24),(.13,.07,.062),materia('#efe6c8','#fffdf0',rug=.35,esc=3,sss=.3),.9,.06,nu=36,nv=20); ro=materia('#7a3a94','#a868c0',rug=.35)
    tubo([(-.2+.085*math.cos(t)+.006*math.cos(3*t),-.02+.02*math.sin(2*t),-.26+.055*math.sin(t)) for t in np.linspace(0,2*math.pi+.2,60)],.008,ro,lados=4)
    rn=np.random.default_rng(4); ri=materia('#5a2470','#8a4aa4',rug=.4)
    for i in range(60):
        x,z=rn.uniform(-.75,.75),rn.uniform(-.38,.38)
        if (x/.8)**2+(z/.4)**2<.9 and all(abs(x-g[0])>.14 or abs(z-g[1])>.19 for g in G): cel((x,.07,z),(.0115,.0115,.0115),ri,1,0,10,8)
    for x,z in ((-.42,.31),(.62,.24),(-.05,.33)): cel((x,.03,z),(.028,.028,.028),materia('#e8b41e','#fbdc5e',rug=.2,sss=.2),1)
    for x,z in ((.68,-.2),(.715,-.165),(.7,-.235)): cel((x,.0,z),(.014,.014,.014),ri,1,0,10,8)
    for n,p in dict(ext=(-.62,0,.425),gra=(-.28,0,.24),int=(.62,0,.345),til=(-.56,0,-.14),dna=(-.2,0,-.31),estr=(.08,0,-.28),ami=(.42,0,-.25),rib=(.7,0,-.2)).items(): marca(n,*p)
    estudio(1200,760,56,centro=(0,0,0),tam=2.05); grava('P_cloroplasto',1200,760,0,2.05)
@nova
def P_ponta():
    cr=materia('#d9b884','#f2dcb2',rug=.55,esc=10,sss=.2); cl=materia('#ecd6aa','#fbf0d4',rug=.5,esc=9,sss=.25); me=materia('#e6bf72','#f7dfa4',rug=.5,sss=.2); ep=materia('#c89a5c','#e4c08a',rug=.6); ba=materia('#a87c48','#c99c64',rug=.8,relevo=.4); nu_=materia('#9a5aa8','#c088cc',rug=.4)
    L=lambda z:.205 if z>-.45 else .205*math.sqrt(max(0,1-((-.45-z)/.42)**2.2)) if z>-.87 else 0
    solido(lambda u,v:(lambda z:((L(z)+.022)*math.cos(u),.03+max(0,(L(z)+.022)*math.sin(u)),z))(1.02-1.89*v),ba,64,90)
    def lin_(z,h,n,mat,nuc=0):
        W=L(z)*.985; w=2*W/n
        for i in range(n):
            x=-W+w*(i+.5); e=i in (0,n-1); y=.045*(x/.205)**2; cel((x,y,z),(w*.47,.03,h*.47),ep if e else mat,.42,0,16,8)
            if nuc: cel((x,y-.028,z),(min(w,h)*.22,.012,min(w,h)*.22),nu_,1,0,8,6)
    z=.98
    while z>.12: lin_(z,.095,9,cr if z>.5 else cl); z-=.095
    z+=.0475
    while z>-.36: h=.13*(.4+.6*max(0,min(1,(z+.4)/.45))); lin_(z-h/2,h,9,cl,1); z-=h
    while z>-.78: lin_(z-.017,.034,max(4,int(10*L(z-.017)/.205)),me,1); z-=.034
    xi=materia('#b04a34','#d9785a',rug=.35,relevo=.2); 
    for x,r in ((-.03,.021),(.03,.021),(0,.026)):
        tubo([(x,-.03,1.02),(x,-.03,.5),(x,-.025,.02 if r<.025 else -.1)],[r,r,r*.5],xi)
        for i in range(34): cel((x,-.032,1.0-.028*i),(r*1.12,r*1.05,.0045),materia('#7a2a1a','#94402a') if i==0 else M0,1,0,14,6) if i else globals().__setitem__('M0',materia('#7a2a1a','#94402a',rug=.4))
    co=materia('#a8743a','#d0a062',rug=.6,sss=.15); ce=materia('#b98546','#dcb074',rug=.55,sss=.15); am=materia('#e2c892','#f2dfb4',rug=.35)
    out=lambda z:.262*math.sqrt(max(0,1-((-.52-z)/.5)**2)) if z<-.52 else .262
    solido(lambda u,v:(lambda z:(out(z)*math.cos(u),.04+max(0,out(z)*.9*math.sin(u)),z))(-.52-.499*v),co,64,40)
    rn=np.random.default_rng(3)
    for j in range(9):
        z=-.56-.05*j; W=out(z)*.96; I=L(z+.03); n=max(2,int(2*W/.056))
        for i in range(n):
            x=-W+2*W*(i+.5)/n
            if abs(x)<I*1.02: continue
            cel((x,.03+.05*(x/.26)**2,z),(W/n*.95,.034,.028),ce,.6,-x*1.2,14,8)
            if abs(x)<.12 and z<-.8:
                for q in (-.012,.0,.012): cel((x+q,-.005,z-.013),(.006,.006,.006),am,1,0,8,6)
    for x,z,r in ((-.2,-1.0,.4),(.21,-.98,-.5),(.1,-1.09,.2),(-.1,-1.1,1.),(.3,-.86,.9)): cel((x,.0,z),(.036,.024,.024),ce,.7,r)
    pe=materia('#e8d2a4','#fbf1d8',rug=.45,sss=.25)
    for i in range(46):
        z=.52-.4*(i//2)/23+rn.uniform(-.006,.006); s=1 if i%2 else -1; c=max(.05,(.30*min(1,(z-.08)/.22)))*rn.uniform(.72,1.1); a=rn.uniform(-.12,.12); y=rn.uniform(-.03,.08); tubo([(s*.2,y,z),(s*(.2+c*.5),y-.02,z+a*.3*c+.01),(s*(.2+c),y,z+a*c)],[.0085,.007,.0045],pe,lados=4)
    lr=materia('#d2ab74','#efd7ac',rug=.6,esc=12,sss=.15); tubo([(-.1,.08,.86),(-.26,.06,.84),(-.42,.03,.74),(-.54,.02,.58)],[.075,.066,.056,.03],lr,lados=10); cel((-.548,.02,.565),(.036,.036,.05),co,1,.5)
    for k,p in dict(lat=(-.4,0,.76),z0=(0,0,1.02),z1=(0,0,.54),z2=(0,0,.12),z3=(0,0,-.36),z4=(0,0,-.6),z5=(0,0,-1.02)).items(): marca(k,*p)
    estudio(900,1500,56,centro=(0,0,-.03),tam=2.35); grava('P_ponta',900,1500,-.03,2.35)
def anel(R,n,ma,dr,dt=None,k=.6,y=0,f=0,esp=.05):
    for i in range(n): a=2*math.pi*(i+f)/n; cel((R*math.cos(a),y,R*math.sin(a)),(dr,esp,dt or math.pi*R/n*.94),ma,k,-a,16,8)
@nova
def P_raiz():
    fu=materia('#a87c4c','#c9a070',rug=.8,relevo=.4); cx=materia('#ecd4a4','#fbf0d2',rug=.45,esc=7,sss=.3); ep=materia('#c99a58','#e6c48c',rug=.5); en=materia('#d9a04a','#f0c070',rug=.4); cs=materia('#4a2410','#6a3a1c',rug=.4); pc=materia('#f3e3b0','#fff7da',rug=.45,sss=.2); xi=materia('#b5402c','#dc6e54',rug=.35); fl=materia('#5a9a3a','#8fca5c',rug=.4,sss=.15); ps=materia('#f7ecc6','#fffbe8',rug=.5,sss=.2); es=materia('#3a120c','#4a1a12',rug=.8)
    placa(elip(.86,.86,120),fu,.1,esp=.06,chanfro=.02); rn=np.random.default_rng(5)
    anel(.845,64,ep,.036); 
    for R,n,d in ((.755,38,.052),(.645,32,.055),(.532,26,.054)): anel(R,n,cx,d,k=.8,f=rn.uniform(0,1),esp=.055)
    for R,n in ((.70,38),(.588,32),(.8,44)): 
        for i in range(n): a=2*math.pi*(i+.5)/n+.03; cel((R*math.cos(a),.02,R*math.sin(a)),(.018,.04,.018),cx,1,0,10,8)
    n=36; anel(.43,n,en,.038,k=.5)
    for i in range(n): a=2*math.pi*(i+.5)/n; cel((.43*math.cos(a),-.02,.43*math.sin(a)),(.03,.045,.0075),cs,.5,-a,10,8)
    anel(.362,34,pc,.024,k=.7); placa(elip(.345,.345,80),ps,.03,esp=.03,chanfro=.0)
    for i in range(130): r=.33*math.sqrt((i+.5)/130);a=i*2.39996;cel((r*math.cos(a),.0,r*math.sin(a)),(.026,.04,.026),ps,.9,0,12,8)
    def vaso(x,z,r):
        cel((x,-.03,z),(r,.05,r),xi,.9,0,24,12); cel((x,-.052,z),(r*.66,.032,r*.66),es,.9,0,20,8); 
    for k in range(4):
        a=k*math.pi/2+math.pi/2
        for R,r in ((.075,.052),(.155,.042),(.225,.033),(.283,.025),(.325,.017)): vaso(R*math.cos(a),R*math.sin(a),r)
        for s in (-1,1): b=a+s*.27; vaso(.15*math.cos(b),.15*math.sin(b),.02); b=a+s*.13; vaso(.25*math.cos(b),.25*math.sin(b),.014)
    vaso(0,0,.055)
    for k in range(4):
        a=k*math.pi/2+math.pi/4; c=(.245*math.cos(a),.245*math.sin(a)); 
        for i in range(11): r=.066*math.sqrt((i+.3)/11);b=i*2.4;cel((c[0]+r*math.cos(b),-.035,c[1]+r*math.sin(b)),(.0185,.05,.0185),fl,.85,0,12,8)
    pe=materia('#dcb880','#f6e2ba',rug=.45,sss=.25)
    for i,a in enumerate(list(np.linspace(.1,2*math.pi-.05,30))):
        if abs(a-math.pi)<.13: continue
        L_=rn.uniform(.13,.26); d=V((math.cos(a),0,math.sin(a))); t=V((-d.z,0,d.x)); b=d*.86; cel(b,(.035,.04,.03),pe,.9,-a); tubo([b,b+d*L_*.5+t*rn.uniform(-.02,.02),b+d*L_+t*rn.uniform(-.05,.05)],[.018,.0145,.009],pe,lados=5)
    for n_,p in dict(pelo=(.98*math.cos(.52),0,.98*math.sin(.52)),epi=(.845*math.cos(.26),0,.845*math.sin(.26)),cort=(.65,0,.03),floe=(.2,0,-.17),endo=(.43*math.cos(-.62),0,.43*math.sin(-.62)),peri=(.362*math.cos(-.95),0,.362*math.sin(-.95)),xil=(0,0,-.225),ag0=(-1.02,0,0),ag1=(-.5,0,0)).items(): marca(n_,*p)
    estudio(1200,1200,56,centro=(0,0,0),tam=2.3); grava('P_raiz',1200,1200,0,2.3)
@nova
def P_corte():
    W=1.0; cu=vidro_('#f2d560',.8,.15); ep=materia('#d6ecb4','#f0f9dc',rug=.3,esc=5,sss=.3); pal=materia('#8ccc58','#bde58a',rug=.35,esc=5,sss=.3); la=materia('#a4d876','#cdeca0',rug=.4,esc=5,sss=.3); c1=materia('#1f7a26','#3f9a30',rug=.35); fu=materia('#3f6a34','#5a8a48',rug=.9); xi=materia('#b5402c','#dc6e54',rug=.35); es=materia('#3a120c','#4a1a12',rug=.8); fl=materia('#d9b03a','#f2d678',rug=.4); ba=materia('#6fae4a','#9ad070',rug=.4,sss=.2); gd=materia('#4f9a3a','#86c85c',rug=.3,sss=.1); rn=np.random.default_rng(6)
    placa(ret(W,.63,.02),fu,.16,esp=.03,chanfro=.0)
    placa([(x-W,.665+.012*math.sin(x*9)) for x in np.linspace(0,2*W,60)]+[(W,.628),(-W,.628)],cu,-.0,esp=.1,chanfro=.008)
    n=13
    for i in range(n): w=W/n; cel((-W+w*(2*i+1),.0,.572),(w*.96,.1,.054),ep,.42,0,24,12)
    m=26
    for i in range(m):
        w=W/m; x=-W+w*(2*i+1); h=.2+rn.uniform(-.012,.012); cel((x,.02,.31),(w*.93,.05,h),pal,.62,0,20,14)
        for j in range(8):
            for s in (-1,1): cel((x+s*w*.45,-.024,.31+h*(-.82+.235*j)+rn.uniform(-.008,.008)),(.0125,.011,.0165),c1,1,0,10,8)
    vx,vz=.02,-.13; ex=-.0; pts=[]
    sx=2/13
    for t in range(5000):
        if len(pts)>=96: break
        x,z=rn.uniform(-W+.04,W-.04),rn.uniform(-.47,.09); r=rn.uniform(.04,.068)
        if abs(x)+r*1.3>W: continue
        if math.hypot(x-vx,z-vz)<.235+r or math.hypot((x-sx)/1.1,(z+.56)/1.)<.165+r*.6: continue
        if any(math.hypot(x-a,z-b)<(r+c)*.86 for a,b,c in pts): continue
        pts.append((x,z,r))
    for x,z,r in pts:
        e=rn.uniform(1.0,1.3); q=rn.uniform(-.7,.7); cel((x,rn.uniform(.0,.05),z),(r*e,.055,r),la,.85,q,20,12)
        for j in range(6): a=j*1.05+rn.uniform(0,.5); cel((x+r*.62*e*math.cos(a),-.02,z+r*.62*math.sin(a)),(.0145,.011,.0125),c1,1,0,10,8)
    for i in range(18): a=2*math.pi*i/18; cel((vx+.2*math.cos(a),-.01,vz+.2*math.sin(a)),(.036,.07,.034),ba,.7,-a,16,10); cel((vx+.2*math.cos(a),-.075,vz+.2*math.sin(a)),(.012,.01,.012),c1,1,0,8,6)
    placa([(vx+x,vz+z) for x,z in elip(.17,.17,50)],materia('#e9efc0','#f8fae0',rug=.5),.03,esp=.03,chanfro=0)
    for x,z,r in ((-.075,.06,.044),(.015,.085,.05),(.1,.055,.042),(-.03,.01,.03),(.055,.005,.032),(-.11,.0,.026),(.118,-.01,.024)): cel((vx+x,-.03,vz+z),(r,.06,r),xi,.9,0,22,12); cel((vx+x,-.06,vz+z),(r*.66,.034,r*.66),es,.9,0,18,8)
    for i in range(20): r=.075*math.sqrt((i+.4)/20);b=i*2.4;cel((vx+r*1.35*math.cos(b),-.03,vz-.092+r*.75*math.sin(b)),(.0175,.05,.0165),fl,.85,0,12,8)
    for i in range(n):
        w=W/n; x=-W+w*(2*i+1)
        if abs(x-sx)<.12: continue
        cel((x,.0,-.545),(w*.96,.1,.045),ep,.42,0,24,12)
    for a,b in ((-W,sx-.045),(sx+.045,W)): placa([(a,-.594),(b,-.594),(b,-.622),(a,-.622)],cu,.0,esp=.1,chanfro=.006)
    for s in (-1,1): cel((sx+s*.082,-.01,-.552),(.064,.1,.062),gd,.85,s*.2,24,14); [cel((sx+s*.082+q,-.105,-.55+u),(.0105,.01,.0105),c1,1,0,8,6) for q,u in ((-.014,.018),(.014,.0),(-.006,-.022))]
    tr=materia('#cfe8b0','#eef8dc',rug=.3,sss=.3)
    for k,(x,z,r) in enumerate(((-.6,.7,.036),(-.596,.765,.03),(-.584,.825,.025),(-.565,.88,.02),(-.541,.93,.014))): cel((x,-.03,z),(r,r,.04-.002*k),tr,.75,.1*k+.03)
    for n_,p in dict(tri=(-.585,0,.86),cut=(.97,0,.65),eps=(.96,0,.572),pal=(.96,0,.33),lac=(.93,0,-.05),xil=(.1,0,-.06),flo=(.06,0,-.22),epi=(.95,0,-.545),est=(.236,0,-.545),poro=(2/13,0,-.62)).items(): marca(n_,*p)
    estudio(1300,1080,56,centro=(0,0,.15),tam=2.12); grava('P_corte',1300,1080,.15,2.12)
if __name__=='__main__':
  for n in (A_ or C5):
      limpa(); g3.ANC.clear(); M_.clear()
      try: C5[n](); faz(n)
      except Exception as e: import traceback; print('ERRO',n,traceback.format_exc()[-700:],flush=True)

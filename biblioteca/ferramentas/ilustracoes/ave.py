# aves: volume inflado a partir do contorno do desenho, coberto de penas soltas que seguem o corpo
import sys,json; AV=sys.argv[1:]; sys.argv=['x']
import g6
from g6 import *
from g7 import mc,sv
from scipy.sparse import lil_matrix,coo_matrix
from scipy.sparse.linalg import spsolve
from PIL import Image
C8={}; ME={}; PD={}
def nova(f): C8[f.__name__]=f; return f
def pena(nome,larg=.36,ponta=2.2,base=.35,tipo='corpo',curva=.25):
    """malha de uma pena: comprimento 1 em +Y, cor vem do objeto"""
    if nome in ME: return ME[nome]
    nv,nu=(9,5) if tipo=='corpo' else (18,7); vs=[];fs=[];uv=[]
    for j in range(nv+1):
        t=j/nv; w=larg*(min(1,base+t*(1-base)/.35))*(max(0,1-t**(ponta*3.2)))**.5
        for i in range(nu+1):
            q=2*i/nu-1; x=q*w; vs.append((x,t-.06*q*q*(tipo=='corpo'),-curva*(t*t-t)*.5-(.16 if tipo=='corpo' else .12)*q*q*w)); uv.append((q*.5+.5,t))
    for j in range(nv):
        for i in range(nu): a=j*(nu+1)+i; fs.append((a,a+1,a+nu+2,a+nu+1))
    me=bpy.data.meshes.new(nome); me.from_pydata(vs,[],fs); l=me.uv_layers.new(); l.data.foreach_set('uv',np.array([uv[i] for f in fs for i in f],np.float32).ravel()); me.shade_smooth()
    H,W=512,256; rn=np.random.default_rng(3); y,x=np.mgrid[0:H,0:W]; q=abs(x/W-.5)*2; t=y/H; f_=(16 if tipo=='corpo' else 60); fase=(t-q*(.30 if tipo=='corpo' else .16))*f_*2*math.pi; ru=gaussian_filter(rn.normal(size=(H,W)),(1.2,5)); ru/=abs(ru).max()
    A=.98+.16*np.sin(fase+ru*2.2)*(.35+.65*q)+.10*ru; ra=np.exp(-(q/(.05 if tipo=='corpo' else .045))**2); A=A*(1-.35*ra)+ra*.35*(1.25 if tipo=='corpo' else .55); A*=.62+.45*np.clip(t*1.5,0,1)
    if tipo=='borda': A=A*(1+.75*np.clip((q-.8)/.12,0,1)+.6*np.clip((t-.95)/.04,0,1))
    nb=46 if tipo=='corpo' else 90; idx=((t-q*(.30 if tipo=='corpo' else .10))*nb).astype(int)%400; lado_=(x>W/2)*400; rb=gaussian_filter(rn.random(800),.6); rb=(rb-rb.min())/(rb.max()-rb.min()); R_=rb[idx+lado_]; fr=.42 if tipo=='corpo' else .10; AL=np.clip((1-fr*R_*np.clip(t*2.2-.1,0,1)-q)*22,0,1)*np.clip((1-(.10 if tipo=='corpo' else .015)*R_*(1.2-q)-t)*60,0,1); A*=.90+.2*R_
    im=imagem('t'+nome,np.clip(A,0,1.6),False); ma=bpy.data.materials.new(nome); ma.use_nodes=True; N=ma.node_tree.nodes; L=ma.node_tree.links; P=N['Principled BSDF']; ti=N.new('ShaderNodeTexImage'); ti.image=im; oi=N.new('ShaderNodeObjectInfo'); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; mx.clamp_result=False
    L.new(oi.outputs['Color'],mx.inputs[6]); L.new(ti.outputs[0],mx.inputs[7]); L.new(mx.outputs[2],P.inputs['Base Color']); P.inputs['Roughness'].default_value=.58; P.inputs['Specular IOR Level'].default_value=.35; P.inputs['Sheen Weight'].default_value=.2; ia=imagem('a'+nome,gaussian_filter(AL,.8),False); ta=N.new('ShaderNodeTexImage'); ta.image=ia; L.new(ta.outputs[0],P.inputs['Alpha'])
    me.materials.append(ma); o=bpy.data.objects.new(nome,me); ME[nome]=o; return o
class Forma:
    """relevo de um pedaço: máscara e cor vêm do mapa; esp é a altura máxima em unidades do desenho"""
    def __init__(s,nome,esp,d0=0,k=.5,G=3):
        A=np.asarray(Image.open(f'/home/claude/flora/mapa/{nome}.png').convert('RGBA')).astype(np.float32); s.C=A; s.w,s.h=A.shape[1]/6,A.shape[0]/6; M=A[G//2::G,1::G,3]>127; s.g=6/G; s.M=M; n=int(M.sum()); I=-np.ones(M.shape,int); I[M]=np.arange(n); ys,xs=np.nonzero(M); r=[];c=[];v=[]
        for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
            yy,xx=np.clip(ys+dy,0,M.shape[0]-1),np.clip(xs+dx,0,M.shape[1]-1); j=I[yy,xx]; b=(ys+dy>=M.shape[0])|(ys+dy<0)|(xs+dx<0)|(xs+dx>=M.shape[1]); j=np.where(b,I[ys,xs],j); q=j>=0; r+=list(np.nonzero(q)[0]);c+=list(j[q]);v+=[-1.]*int(q.sum())
        r+=list(range(n));c+=list(range(n));v+=[4.]*n; H=spsolve(coo_matrix((v,(r,c)),shape=(n,n)).tocsc(),np.ones(n)); Z=np.zeros(M.shape,np.float32); Z[M]=np.maximum(H,0)**k; Z=Z/Z.max()*esp; s.Z=Z; s.d0=d0; s.I=I
    def d(s,x,y):
        a,b=x*s.g,y*s.g; i,j=int(np.clip(b,0,s.Z.shape[0]-2)),int(np.clip(a,0,s.Z.shape[1]-2)); fa,fb=np.clip(a-j,0,1),np.clip(b-i,0,1); Z=s.Z; return s.d0+float((Z[i,j]*(1-fa)+Z[i,j+1]*fa)*(1-fb)+(Z[i+1,j]*(1-fa)+Z[i+1,j+1]*fa)*fb)
    def dentro(s,x,y): i,j=int(y*s.g),int(x*s.g); return 0<=i<s.M.shape[0] and 0<=j<s.M.shape[1] and s.M[i,j]
    def cor(s,x,y):
        q=s.C[int(np.clip(y*6,0,s.C.shape[0]-1)),int(np.clip(x*6,0,s.C.shape[1]-1))]; return q[:3]/255 if q[3]>200 else None
    def malha(s,rug=.5,esc=1.,brilho=.45,sss=0,relevo=0,pele=0):
        M=cv2.erode(s.M.astype(np.uint8),np.ones((3,3),np.uint8),iterations=3)>0 if pele else s.M; J=-np.ones(M.shape,int); J[M]=np.arange(M.sum()); ys,xs=np.nonzero(M); vs=[tuple(p((x+.5)/s.g,(y+.5)/s.g,s.d0+s.Z[y,x]-pele)) for y,x in zip(ys,xs)]; I=J; q=M[:-1,:-1]&M[1:,:-1]&M[:-1,1:]&M[1:,1:]; b=np.argwhere(q); fs=[(int(I[i,j]),int(I[i+1,j]),int(I[i+1,j+1]),int(I[i,j+1])) for i,j in b]; del q
        me=bpy.data.meshes.new('f'); me.from_pydata(vs,[],fs); me.shade_smooth(); at=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); B=cv2.GaussianBlur(s.C[...,:3],(0,0),1.2) if 0 else s.C; q=int(6/s.g); K=B[np.clip(ys*q+q//2,0,B.shape[0]-1),np.clip(xs*q+q//2,0,B.shape[1]-1),:3]/255; K=np.where(K<=.04045,K/12.92,((K+.055)/1.055)**2.4)*esc; at.data.foreach_set('color',np.c_[K,np.ones(len(K))].astype(np.float32).ravel())
        ma=materia('#888888',rug=rug,esc=6,relevo=relevo,sss=sss); N=ma.node_tree.nodes; L=ma.node_tree.links; a=N.new('ShaderNodeVertexColor'); a.layer_name='Col'; P=N['Principled BSDF']; [L.remove(l) for l in list(P.inputs['Base Color'].links)]; L.new(a.outputs[0],P.inputs['Base Color']); P.inputs['Specular IOR Level'].default_value=brilho; me.materials.append(ma); o=bpy.data.objects.new('f',me); bpy.context.scene.collection.objects.link(o); return o
def solta(pe,b,t,db,dt,cor,larg=1.,n=None):
    """pena da base b à ponta t (coordenadas do desenho), com profundidades db e dt"""
    B,T=p(*b,db),p(*t,dt); d=T-B; e=d.length; o=poe(pe,B,d,n or (0,-1,0),e,larg); c=np.array(cor,float) if not isinstance(cor,str) else None; o.color=(*((np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)) if c is not None else lin(cor)),1); return o
def plumagem(F,guia,dens=.30,sem=1,fora=None,var=.07,pe=None,ergue=.09,cor=None):
    """cobre a forma F: guia = [(x,y,ângulo da pena na tela em graus, comprimento)]"""
    pe=pe or pena('corpo'); rn=np.random.default_rng(sem); G=np.array(guia,float); ys,xs=np.nonzero(F.M); o=rn.permutation(len(xs)); cel_={}; n=0
    for i in o:
        x,y=(xs[i]+rn.random())/F.g,(ys[i]+rn.random())/F.g
        if fora and fora(x,y): continue
        w=1/((G[:,0]-x)**2+(G[:,1]-y)**2+4)**1.6; w/=w.sum(); a=math.atan2((w*np.sin(np.radians(G[:,2]))).sum(),(w*np.cos(np.radians(G[:,2]))).sum()); L=float((w*G[:,3]).sum()); r=L*dens; k=(int(x/3),int(y/3)); R=int(r/3)+1
        if any((x-u)**2+(y-v)**2<r*r for dx in range(-R,R+1) for dy in range(-R,R+1) for u,v in cel_.get((k[0]+dx,k[1]+dy),())): continue
        cel_.setdefault(k,[]).append((x,y)); a+=rn.normal(0,.10); L*=rn.uniform(.95,1.22); t=(x+L*math.cos(a),y-L*math.sin(a)); m=(x+.55*L*math.cos(a),y-.55*L*math.sin(a)); c=F.cor(*m); c=c if c is not None else F.cor(x,y)
        if c is None: continue
        if cor: c=np.array(cor(x,y,c,rn))
        c=np.clip(c*(1+rn.normal(0,var))+rn.normal(0,.006,3),0,1); D=F.d(x,y); e=1.2; nx=(F.d(x-e,y)-F.d(x+e,y))/(2*e); ny=(F.d(x,y-e)-F.d(x,y+e))/(2*e); dt=F.d(*t) if F.dentro(*t) else D-L*.5
        dt=max(dt,D-L*.7)+ergue*L; solta(pe,(x,y),t,D+.05*L,dt,c,1.,(nx,-1,-ny)); n+=1
    return n
def camada(F,b0,b1,t0,t1,n,cor,h=1.,pe=None,larg=1.,passo=.22,sem=1,inv=0,segue=.75):
    """fila de penas grandes: bases de b0 a b1, pontas de t0 a t1; cor = '#hex', lista ou f(k)"""
    rn=np.random.default_rng(sem)
    for i in range(n):
        k=i/max(1,n-1); b=(mi(b0[0],b1[0],k),mi(b0[1],b1[1],k)); t=(mi(t0[0],t1[0],k)+rn.normal(0,.3),mi(t0[1],t1[1],k)+rn.normal(0,.3)); c=cor(k) if callable(cor) else cor; j=(n-1-i) if inv else i; db=F.d(*b) if F else 0; dt=F.d(*t) if F and F.dentro(*t) else db*segue
        solta(pe or pena('voo',.115,3.4,.5,'voo',.05),b,t,db+h+passo*j,max(dt,db*segue)+h+passo*j,c,larg)
mi=lambda a,b,k:a+(b-a)*k
def olho(x,y,d,r,iris,pup=.6,anel=None):
    if anel: c_(x,y,r*1.28,r*1.28,materia(anel,rug=.6,relevo=.3),d-.2,1,rd=r*.5)
    c_(x,y,r,r,materia(iris,rug=.25,esc=30,brilho=.6),d+.3,1,rd=r*.62); c_(x,y,r*pup,r*pup,materia('#050505',rug=.03,brilho=1),d+.3+r*.36,1,rd=r*.36,nu=30,nv=20); m=materia('#ffffff'); q=m.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value=(1,1,1,1); q.inputs['Emission Strength'].default_value=1.2; c_(x+r*.24,y-r*.27,r*.13,r*.13,m,d+.3+r*.72,1,rd=r*.05)
def pata(q,dedos,r,cor,cor2,garra='#2a2320',d=6,rg=None):
    """perna q (dois pontos) e dedos (listas de pontos); garras no fim"""
    m=materia(cor,cor2,rug=.55,esc=20,relevo=.5,esc2=60); g=materia(garra,rug=.25); fio(q,r,m,d); (x0,y0),(x1,y1)=q[0],q[-1]; L=math.hypot(x1-x0,y1-y0)
    for i in range(int(L/(r*1.1))): k=(i+.5)/int(L/(r*1.1)); c_(mi(x0,x1,k),mi(y0,y1,k),r*1.07,r*.42,m,d+.25*r,.8,math.atan2(x0-x1,y1-y0)*0,rd=r,nu=14,nv=8)
    for P in dedos:
        fio(P,[r*.9,r*.8,r*.6],m,d+r*.6); a,b=P[-2],P[-1]; l=math.hypot(b[0]-a[0],b[1]-a[1]) or 1; ux,uy=(b[0]-a[0])/l,(b[1]-a[1])/l; e=r*1.8; fio([b,(b[0]+ux*e*.7,b[1]+uy*e*.7+e*.1),(b[0]+ux*e*1.1,b[1]+uy*e*.7+e*.8)],[r*.5,r*.34,r*.06],g,d+r*.6,lados=4)
def tarja(nome,esp,d0,**k): F=Forma(nome,esp,d0,G=1); F.malha(**k); return F
def fimA(n,px,am=44): estudio(int(K['w']*px),int(K['h']*px),am,centro=(0,0,0),tam=1.6,chave=1.25)
def asa(F,S,T,W,cr,cc,h=1.2,nr=13,cores=None,lado=1,borda=None,cp=None):
    """asa fechada de lado: S ombro, T ponta, W meia largura; lado=1 dorso acima. cr rêmiges, cc coberteiras (funções de k)"""
    ex,ey=T[0]-S[0],T[1]-S[1]; l=math.hypot(ex,ey); nx,ny=-ey/l*lado,ex/l*lado
    q=lambda u,v:(S[0]+ex*u+nx*v*W,S[1]+ey*u+ny*v*W); pv=pena('voo',.115,3.4,.5,'voo',.05); pb=pena('borda',.26,2.6,.45,'borda',.12)
    camada(F,q(.40,-.35),q(.16,.45),q(1,.0),q(.60,.62),nr,cr,h,pv,W/15*1.05,.2)
    camada(F,q(.26,-.70),q(.10,.50),q(.60,-.42),q(.36,.72),9,cc,h+2.6,pb,.95,.12,2); camada(F,q(.14,-.78),q(.03,.42),q(.38,-.66),q(.20,.70),9,cp or cc,h+3.8,pb,1.0,.08,3)
    for r_i,(u,vv) in enumerate(((.10,.82),(.04,.74),(-.02,.6))): camada(F,q(u,-vv),q(u-.06,vv*.55),q(u+.15,-vv),q(u+.08,vv*.75),8,cp or cc,h+4.6+r_i*.5,pena('corpo'),1.0,.05,5+r_i)
def vari(a,b,s=.5): return lambda k:mc(a,b,s*abs(math.sin(k*7.3))+(1-s)*k)
G_PASSA=[(162,48,170,3.6),(150,46,195,4.2),(140,56,230,5.2),(172,60,250,3.4),(168,74,265,5.5),(150,74,235,7),(128,84,222,9),(164,96,250,9),(150,118,215,10),(110,108,225,10),(130,134,195,10),(104,130,208,10),(98,142,210,11)]
@nova
def sabia():
    quadro(240,200); F=Forma('sabia',26); F.malha(rug=.9,esc=.8,pele=.9); r=['#5f4c35','#8b7354']
    for i in range(8): k=i/7; solta(pena('voo',.115,3.4,.5,'voo',.05),(mi(110,100,k),mi(134,122,k)),(mi(66,51,k),mi(181,170,k)),4+i*.35,3+i*.35,mc('#54432e','#7d6749',k),1.25)
    plumagem(F,G_PASSA)
    asa(F,(152,94),(71,161),17,vari('#5a4731','#7b6447'),vari('#80694a','#a08765'),cp=vari('#8b7354','#a08a68'))
    tarja('sabia_bico',3.2,F.d(178,62)*.8,rug=.3,brilho=.6); c_(183.6,59.6,1.5,.7,materia('#5a4a1a'),F.d(178,62)*.8+3); olho(166,57.5,F.d(166,57.5)-1.2,4.7,'#2a1a10',.8,'#d8b84e')
    for q,D in ((((133,136),(132,152.5)),(((132,152),(137,150.6),(142,152.4)),((132,152),(134,154),(136,157)),((132,152),(127,152),(124,155)))),(((123,138),(121,153.8)),(((121,153.6),(127,152),(131,154)),((121,153.6),(123,156),(125,159)),((121,153.6),(115,154),(111,157))))): pata(q,D,1.5,'#a58a74','#c7ad97',d=8)
    fimA('sabia',4.4)
def cauda(b0,b1,t0,t1,n,c0,c1,larg=1.2,d=4,pe=None):
    for i in range(n): k=i/max(1,n-1); solta(pe or pena('voo',.115,3.4,.5,'voo',.05),(mi(b0[0],b1[0],k),mi(b0[1],b1[1],k)),(mi(t0[0],t1[0],k),mi(t0[1],t1[1],k)),d+i*.35,d-1+i*.35,mc(c0,c1,k),larg)
PA=lambda x,y,s=0:((x,y),(x+5,y-1.4),(x+9.5,y+.6))
def patas(a,b,cor,cor2,r=1.5,d=8,zig=0):
    for (x0,y0),(x1,y1) in (b,a):
        D=[((x1,y1),(x1+4.6,y1-1.6),(x1+9,y1+.4)),((x1,y1),(x1+2.4,y1+2.2),(x1+4.4,y1+5)),((x1,y1),(x1-5,y1-.2),(x1-8.6,y1+2.8))]
        if zig: D.append(((x1,y1),(x1-2.6,y1+2),(x1-4.6,y1+5)))
        pata(((x0,y0),(x1,y1)),D,r,cor,cor2,d=d)
@nova
def bemtevi():
    quadro(240,200); F=Forma('bemtevi',26); F.malha(rug=.9,esc=.8,pele=.9); cauda((110,121),(100,134),(73,175),(59,165),8,'#4d3d26','#6e5636',1.25)
    plumagem(F,G_PASSA); asa(F,(152,93),(75,155),17,lambda k:mc('#57452a','#8a5c34',.5+.5*math.sin(k*9)),lambda k:mc('#6f5a38','#a87a48',k*.6),cp=vari('#67522f','#80694a'))
    d=F.d(179,60)*.8; tarja('bemtevi_bico',3.4,d,rug=.3,brilho=.6); fio([(181,62.2),(192,62.4),(203,62.8)],.35,materia('#5a5a5a'),d+3.2,lados=2); olho(166,62,F.d(166,62)-.6,4.3,'#6a4426',.7,'#4c3c2c'); patas(((123,137),(121.5,153)),((133,135),(132.5,152)),'#26262a','#4a4a50'); fimA('',4.4)
@nova
def gralha():
    quadro(240,200); F=Forma('gralha',27); F.malha(rug=.8,esc=.8,pele=.9); cauda((108,130),(94,142),(49,186),(31,181),9,'#123f8a','#2f7ee0',1.45)
    cr=Forma('gralha_crista',3,F.d(174,42)*.55,G=1); plumagem(F,[(166,46,172,3.6),(150,40,190,4),(140,54,235,5),(174,58,245,3.4),(170,74,262,5.5),(150,72,235,7),(126,84,222,9),(166,96,250,9),(150,118,215,10),(110,108,225,10),(128,134,195,10),(100,132,208,10),(94,144,205,11)])
    for i in range(16): k=i/15; solta(pena('corpo'),(mi(168,177,k),mi(42,45,k)),(mi(176,190,k)-3*math.sin(k*9),mi(30,37,k)),F.d(172,46)*.7+(i%3),F.d(172,46)*.6+(i%3),'#17171b',.75)
    asa(F,(148,95),(65,164),19,lambda k:mc('#1a5cc0','#2f80e8',k),lambda k:mc('#2368c9','#4a97f0',k*.8),cp=lambda k:mc('#2a72d6','#4f9cf2',k*.6))
    d=F.d(180,58)*.8; tarja('gralha_bico',4,d,rug=.25,brilho=.6); olho(167,53.5,F.d(167,53.5)-.6,4.2,'#5a3a24',.72,'#55555f'); patas(((121,143),(119.5,154.6)),((133,141),(132,153.4)),'#1e1e22','#44444a')
    q=lambda x,y:(209+(x-209)*math.cos(.28)-(y-61)*math.sin(.28),61+(x-209)*math.sin(.28)+(y-61)*math.cos(.28)); x,y=q(208,61); c_(x,y,11.5,4.7,materia('#7a2f1a','#b0563a',rug=.2,esc=5),d+4,.9,.28); x,y=q(218,61); c_(x,y,3.6,3.2,materia('#d9a066','#eec898',rug=.5),d+4,1,.28); fimA('',4.4)
@nova
def tucano():
    quadro(240,200); F=Forma('tucano',24); F.malha(rug=.6,esc=.8,pele=.9); cauda((88,140),(74,134),(71,199),(57,197),7,'#3a3a40','#1a1a1e',1.15)
    plumagem(F,[(120,40,185,3.6),(100,38,200,4.2),(88,52,245,5),(124,56,255,3.6),(108,72,262,5.5),(126,86,268,6.5),(90,86,255,8),(118,108,258,8),(84,112,255,10),(110,132,245,10),(84,146,240,9),(100,148,235,9)],cor=lambda x,y,c,rn:c+(.05 if c.mean()<.2 else 0))
    asa(F,(103,82),(76,143),15,lambda k:mc('#26262b','#3c3c44',k),lambda k:mc('#2e2e34','#4a4a54',k*.7),cp=lambda k:'#33333a',h=1)
    d=F.d(124,60)*.55; tarja('tuc_olho',3.2,F.d(114,56)-2,rug=.5,relevo=.6); tarja('tuc_baixo',7,d,rug=.22,brilho=.6); tarja('tuc_cima',10,d,rug=.2,brilho=.65); olho(115.5,56,F.d(114,56)+.4,3.9,'#1a0f0a',.85,'#3d6fd8'); patas(((95,147),(94,154.5)),((106,145),(106,153.4)),'#5a74b4','#8fa6dc',1.8,zig=1); fimA('',4.4)
@nova
def arara():
    quadro(240,200); F=Forma('arara',25); F.malha(rug=.6,esc=.8,pele=.9); cauda((120,146),(110,138),(37,199),(23,195),9,'#1c2f86','#3a5cd8',1.0)
    plumagem(F,[(160,34,165,3.6),(144,30,190,4),(132,44,240,4.6),(156,56,235,4.4),(140,66,250,6),(160,78,258,6.5),(124,84,240,8.5),(152,96,255,8.5),(114,118,250,10),(142,126,248,10),(118,142,240,10),(108,140,235,10)],cor=lambda x,y,c,rn:np.array([.16,.29,.78])*rn.uniform(.85,1.12))
    asa(F,(141,76),(109,165),19,lambda k:mc('#1c349a','#3558cc',k),lambda k:mc('#2947b8','#4a70e4',k*.8),cp=lambda k:mc('#2a48bc','#4468dc',k*.6),h=1)
    d=F.d(164,58)*.7; tarja('ara_baixo',5,d-1,rug=.35); tarja('ara_cima',10,d,rug=.22,brilho=.65); tarja('ara_pele',2.6,F.d(164,66)*.95+1.5,rug=.6,relevo=.3); olho(154,44,F.d(154,44)-1.2,4.4,'#1a100c',.85,'#f4c522'); patas(((122,146),(122,153.6)),((132,145),(133,152.6)),'#34343e','#5a5a66',2.1,zig=1); fimA('',4.4)
@nova
def beijaflor():
    quadro(240,200); F=Forma('beijaflor',13); F.malha(rug=.4,esc=.8,pele=.7); pv=pena('voo',.115,3.4,.5,'voo',.05); pm=pena('brilho',.36); P_=pm.data.materials[0].node_tree.nodes['Principled BSDF']; P_.inputs['Metallic'].default_value=.55; P_.inputs['Roughness'].default_value=.3
    lead=lambda k,P:tuple(np.array(cam(P,30))[int(round(k*30))])
    for i in range(10): k=i/9; t=lead(k,'M69 18C92 42 108 66 124 92'); solta(pv,(mi(133,124,k),mi(80,94,k)),t,1+i*.15,2+i*.15,mc('#8f8aa8','#6d6788',k),.95)
    for i in range(6): k=i/5; solta(pv,(mi(118,108,k),mi(116,112,k)),(mi(94.5,71,k),mi(198,190,k)) if i%5==0 else ((mi(116,112,k)-6,150) if 0 else (mi(97,76,k),mi(176,168,k))),2+i*.2,1+i*.2,mc('#33449e','#1c2870',k),.55)
    plumagem(F,[(152,62,170,2.8),(140,64,215,3.2),(150,80,235,3.2),(138,86,235,4),(128,98,232,5),(116,112,232,6),(142,96,230,5)],pe=pm,cor=lambda x,y,c,rn:(np.array([.10,.62,.36]) if c[1]>c[2] else np.array([.18,.24,.80]))*rn.uniform(.8,1.25))
    for i in range(11): k=i/10; t=lead(k,'M97 9C109 38 116 64 121 94'); solta(pv,(mi(138,128,k),mi(82,96,k)),t,13+i*.2,16-i*.3,mc('#5a5476','#8580a2',k),.95)
    for r_i,(l,c) in enumerate(((26,'#3c6a78'),(16,'#2f8f74'))):
        for i in range(6): k=i/5; t=lead(k,'M97 9C109 38 116 64 121 94'); b=(mi(139,129,k),mi(82,96,k)); u=math.hypot(t[0]-b[0],t[1]-b[1]); solta(pena('corpo'),b,(b[0]+(t[0]-b[0])*l/u,b[1]+(t[1]-b[1])*l/u),16+r_i*1.2,17+r_i*1.2,c,.6)
    fio([(158,69),(175,72.5),(191,76.4)],[1.6,1.1,.5],materia('#0c0c0c','#26262a',rug=.25),8); olho(152.5,67.5,F.d(152.5,67.5)-.4,2.6,'#140c08',.9); c_(146.2,71.2,1.3,1.1,materia('#ffffff'),F.d(146,71)+.8); fimA('',4.4)
@nova
def joaodebarro():
    quadro(240,200); F=Forma('joaodebarro',17); F.malha(rug=.8,esc=.8,pele=.8); cauda((60,133),(57,123),(25,144),(19,138),6,'#a8602a','#d08a48',1.3)
    plumagem(F,[(104,82,172,2.6),(92,80,190,3),(82,90,240,3.8),(108,94,245,2.8),(104,104,255,4),(90,102,225,5),(74,112,212,6.5),(100,118,225,6),(56,124,212,7),(80,130,200,7),(56,136,190,7)])
    asa(F,(94,101),(45,134),11,vari('#8a5025','#b87238'),vari('#a3602d','#cc8a50'),cp=vari('#a86430','#c07c40'),nr=11)
    tarja('joao_bico',2.2,F.d(111,91)*.8,rug=.35); c_(135,96.5,3.9,3.7,materia('#6e452a','#a87850',rug=.9,relevo=.8,esc=20),F.d(111,91)*.8+1.5); olho(104,88.5,F.d(104,88.5)-.6,2.7,'#1c100a',.88); patas(((80,135),(78,162.4)),((89,133),(89,161)),'#7f7972','#a8a29a',1.25,6); fimA('',4.4)
@nova
def coruja():
    quadro(240,200); F=Forma('coruja',24); F.malha(rug=.9,esc=.8,pele=.9); g=[(104,74,270,5),(80,84,262,7),(128,84,278,7),(104,100,270,8),(76,120,268,9),(132,120,272,9),(104,140,270,9)]
    patas_=materia('#d8cca8','#f0e8cc',rug=.8,relevo=.8)
    for x in (97,112):
        fio([(x,148),(x-.3,160),(x,174)],[3,2.4,2],patas_,8)
        for D in (-6,-1,5): fio([(x,174),(x+D*.6,175.4),(x+D,177.4)],[1.6,1.3,1.1],patas_,10); fio([(x+D,177.4),(x+D*1.15,178.6),(x+D*1.2,180.4)],[.7,.2],materia('#26201c',rug=.3),10.5)
    plumagem(F,g,cor=lambda x,y,c,rn:c)
    for s in (-1,1):
        X=lambda v:104+s*v; cc=lambda k:mc('#6a4e32','#8a6a48',.5+.5*math.sin(k*11))
        camada(F,(X(18),98),(X(31),94),(X(26),150),(X(33),146),7,lambda k:mc('#4e3822','#6a4e32',k),2,passo=.2,larg=1.1)
        camada(F,(X(18),88),(X(31),90),(X(24),122),(X(35),120),6,cc,4,pena('borda',.26,2.6,.45,'borda',.12),.9); camada(F,(X(17),82),(X(29),84),(X(23),106),(X(34),104),6,cc,5.4,pena('borda',.26,2.6,.45,'borda',.12),.9)
        rn=np.random.default_rng(4)
        for _ in range(16): v,y=rn.uniform(21,33),rn.uniform(92,142); c_(X(v),y,rn.uniform(1.1,1.8),rn.uniform(.9,1.4),materia('#efe4cc','#ffffff',rug=.8) if 'pt' not in PD else PD['pt'],F.d(X(v),y)+7.4,rd=.4,nu=10,nv=8)
    H=Forma('coruja_cab',20,9); H.malha(rug=.9,esc=.8,pele=.9); plumagem(H,[(104,30,90,3.4),(88,34,120,3.6),(120,34,60,3.6),(80,50,170,3.6),(128,50,10,3.6),(94,56,200,3),(114,56,340,3),(104,46,90,2.8),(90,74,250,3.8),(118,74,290,3.8),(104,78,270,4)],dens=.3)
    for s in (-1,1): olho(104+s*10,56,H.d(104+s*10,56)-1.8,8,'#f2bd12',.52,'#4a3420')
    tarja('coruja_bico',4,H.d(104,64)-.5,rug=.35); fimA('',4.4)
def casca(P,r,cor='#5a3e28',cor2='#8f6c48',d=0): fio(P,r,materia(cor,cor2,rug=.95,esc=9,relevo=1.6,esc2=26),d,lados=8)
FV=lambda:FO(f=FORMA('eliptica'),n=6,nome='fg',cor=('#2f7430','#7ab552'))
def galho(tipo):
    quadro(240,200); casca([(-6,167),(40,162.6),(90,160),(150,156.4),(200,152),(246,147)],[5.6,5.4,5.2,5,4.8,4.4]); rn=np.random.default_rng(1)
    for x in (34,150,196): c_(x,mi(164,152,x/220),4,2.4,materia('#5a3e28','#8f6c48',rug=.95,relevo=1),3.4)
    if tipo=='liso': fimA('',4.4); return
    casca([(204,152),(213,140),(233,131)],[2.4,1.9,1.1],d=1)
    if tipo=='pinho':
        g=[materia('#1f5a34','#3f8a52',rug=.5),materia('#2a6a3a','#5a9a5a',rug=.5)]
        for i in range(64): k=rn.uniform(0,1); x,y=mi(204,234,k),mi(150,128,k); a=rn.uniform(0,6.28); fio([(x,y),(x+4*math.cos(a),y-4*math.sin(a)),(x+8.5*math.cos(a+.15),y-8.5*math.sin(a+.15))],[.9,.75,.15],g[i%2],rn.uniform(-2,5),lados=2)
        for i in range(30): k=rn.uniform(0,1); x,y=mi(52,72,k),mi(160,166,k)+2; a=rn.uniform(0,6.28); fio([(x,y),(x+4*math.cos(a),y-4*math.sin(a)),(x+8*math.cos(a+.15),y-8*math.sin(a+.15))],[.9,.75,.15],g[i%2],rn.uniform(-2,6),lados=2)
    else:
        f=FV(); [fl(f,x,y,a,l,3) for x,y,a,l in ((213,140,100,18),(222,135,62,20),(232,131,20,18),(226,134,-30,18),(208,146,150,14))]
    fimA('',4.4)
C8['g_folha']=lambda:galho('folha'); C8['g_liso']=lambda:galho('liso'); C8['g_pinho']=lambda:galho('pinho')
@nova
def g_forno():
    quadro(240,200); casca([(-6,170.5),(60,169.5),(150,168),(246,165.5)],[6.4,6.2,6.2,6]); m=materia('#8a552e','#c08a58',rug=.98,esc=10,relevo=2.4,esc2=22); F=Forma('forno',30,0); o=F.malha(rug=.98,relevo=1.6); o.data.materials[0]=m; rn=np.random.default_rng(2)
    for i in range(110):
        x,y=rn.uniform(126,230),rn.uniform(97,164)
        if not F.dentro(x,y): continue
        a=rn.uniform(-.5,.5); l=rn.uniform(4,9); X,Y=x+l*math.cos(a),y+l*math.sin(a)
        if F.dentro(X,Y): fio([(x,y),((x+X)/2,(y+Y)/2),(X,Y)],.42,PD.setdefault('p',materia('#d0aa66','#e8cc90',rug=.8)),F.d((x+X)/2,(y+Y)/2)+.5,lados=2)
    c_(150,150,12.5,17,materia('#1c0f07','#2c1a0e',rug=1),F.d(150,150)-3,.8,rd=5); fio([(137,166),(136.5,146),(143,134),(152,132),(161,137),(163.6,150),(163,166)],2.6,m,F.d(150,148)-1); fimA('',4.4)
@nova
def g_monte():
    quadro(240,200); m=materia('#8a6438','#c49c66',rug=.98,esc=9,relevo=1.8,esc2=30); T=cam('M-8 184C30 170 70 166 110 172C150 178 190 168 248 177',20); chapa(T+[(248,214),(-8,214)],m,0,esp=8,ch=5)
    c_(190,187,24,10,materia('#1c1008','#342012',rug=1),14,1,rd=2); fio([(166,187),(170,179),(190,175.5),(210,179),(214,187)],3,m,15); rn=np.random.default_rng(3); f=FO(f=perfil(lambda y:min(1,(1-y)*1.7)**.8,.045),n=3,nome='cp',rede=0,cor=('#4a8a34','#a0cc60'),curva=.9)
    for x0 in (25,37,61,225,150):
        for i in range(9): fl(f,x0+rn.uniform(-5,5),177,rn.uniform(60,120),rn.uniform(10,18),rn.uniform(8,13))
    for i in range(40): c_(rn.uniform(0,240),rn.uniform(182,200),rn.uniform(.8,2.2),rn.uniform(.6,1.5),PD.setdefault('s',materia('#a89878','#d8ccb0',rug=.9)),12.6,nu=10,nv=8)
    fimA('',4.4)
@nova
def g_flor():
    quadro(240,200); g=talo('#3f7d3a','#7ab860'); fio([(216,204),(221,160),(222,122),(214,88)],[2.2,1.9,1.4],g); f=FV(); fl(f,221,158,42,30,2); fl(f,220,176,140,28,2); r=materia('#c01c34','#f04a60',rug=.35,sss=.25); d_=materia('#7a0c1c'); pt=petala(('#d42a42','#ff7a88'),curva=.5)
    for (x0,y0),(x1,y1) in (((214,89),(191,75)),((216,93),(201,113)),((216,87),(208.5,60))):
        fio([(x0,y0),(mi(x0,x1,.5),mi(y0,y1,.5)),(x1,y1)],[1.9,2.8,4.6],r,3); a=math.atan2(y0-y1,x1-x0); ax=V((math.cos(a),-.55,math.sin(a))); flor(p(x1-2*math.cos(a),y1+2*math.sin(a),5),ax,r_(8.5),pt,5,.85); c_(x1,y1,2.6,2.6,d_,6,1); [fio([(x1,y1),(x1+4*math.cos(a+q),y1-4*math.sin(a+q)),(x1+8*math.cos(a+q),y1-8*math.sin(a+q))],.4,materia('#ffe9b0'),8,lados=2) for q in (-.2,.05,.25)]
    fimA('',4.4)
def cab(n,g,esp=24): quadro(160,120); F=Forma(n,esp); F.malha(rug=.8,esc=.8,pele=.8); plumagem(F,g,dens=.28); return F
def guia(cx,cy,r,e=1.): return [(cx+.8*r,cy-.3*r,165,3*e),(cx,cy-.9*r,185,3.4*e),(cx-.7*r,cy-.4*r,225,4.2*e),(cx,cy,205,3.8*e),(cx+.6*r,cy+.6*r,245,4*e),(cx-.3*r,cy+r,240,5.4*e),(cx-.8*r,cy+1.8*r,248,7*e),(cx+.5*r,cy+1.8*r,262,7*e)]
@nova
def b1(): F=cab('b1',guia(64,58,30)); d=F.d(90,60)*.7; tarja('b1_b',6,d,rug=.4); tarja('b1_c',8,d,rug=.35); olho(76,52,F.d(76,52)-.8,3.9,'#1c100a',.88); fimA('',5)
@nova
def b2():
    quadro(160,120); K0=Forma('b2_crista',6,8); K0.malha(rug=.8,esc=.6,pele=.5); plumagem(K0,[(28,48,170,8),(14,48,178,9)],dens=.25,ergue=.05); F=Forma('b2',24); F.malha(rug=.8,esc=.8,pele=.8); plumagem(F,guia(62,56,30),dens=.28)
    d=F.d(90,56)*.75; tarja('b2_b',4,d,rug=.35); tarja('b2_c',9,d,rug=.22,brilho=.65); tarja('b2_pele',4.5,F.d(82,55)*.86,rug=.5,relevo=.5); olho(77,53,F.d(77,53)+1.6,4,'#4a2814',.7); fimA('',5)
@nova
def b3():
    quadro(160,120); F=Forma('b3',19); F.malha(rug=.4,esc=.8,pele=.8); pm=pena('brilho',.36); P_=pm.data.materials[0].node_tree.nodes['Principled BSDF']; P_.inputs['Metallic'].default_value=.55; P_.inputs['Roughness'].default_value=.3
    plumagem(F,guia(56,66,22,.85),dens=.28,pe=pm,cor=lambda x,y,c,rn:(np.array([.10,.62,.36]) if c[1]>c[2] else np.array([.20,.26,.85]))*rn.uniform(.8,1.25)); fio([(75,65),(110,66.5),(155,69.4)],[2.8,1.9,.8],materia('#0c0c0c','#2a2a2e',rug=.22),F.d(74,65)*.7); olho(64,60,F.d(64,60)-.5,3.3,'#140c08',.9); c_(54,64.4,2,1.6,materia('#ffffff'),F.d(54,64)+1,rd=.8); fimA('',5)
@nova
def b4():
    F=cab('b4',guia(34,58,22)); d=F.d(48,58)*.7; tarja('b4_olho',3,F.d(38,54)-2,rug=.5,relevo=.6); tarja('b4_b',8,d,rug=.22,brilho=.6); tarja('b4_c',11,d,rug=.2,brilho=.65); m=materia('#8a3c08'); 
    for i in range(11): x=56+8*i; y=61+1.25*i; fio([(x,y),(x+4,y+3),(x+8,y+.6)],.55,m,d+10*math.sin(math.pi*min(1,(i+1.5)/12.5))**.5+.2,lados=2)
    olho(39,54,F.d(38,54)+.4,3.5,'#1a0f0a',.85,'#3d6fd8'); fimA('',5)
@nova
def b5():
    quadro(160,120); K0=Forma('b5_crista',7,6); K0.malha(rug=.8,esc=.8,pele=.5); plumagem(K0,[(34,40,165,9),(14,31,172,9)],dens=.22,ergue=.05); F=Forma('b5',22); F.malha(rug=.8,esc=.8,pele=.8); plumagem(F,guia(58,58,24,.9),dens=.28); d=F.d(80,60)*.7; tarja('b5_bico',7,d,rug=.28,brilho=.6); fio([(82,60.4),(110,60.6),(133,60.8)],.4,materia('#4a4e54'),d+6,lados=2); olho(66,50,F.d(66,50)-.8,3.8,'#efe2b0',.5); fimA('',5)
@nova
def b6():
    F=cab('b6',guia(54,54,24)); d=F.d(78,58)*.7; m=materia('#c8c8d0','#ececf0',rug=.4); tarja('b6_b',6,d,rug=.3)
    for i in range(16): x=82+3.2*i; fio([(x,65.2+i*.12),(x+.2,67.6+i*.12),(x+.4,70+i*.08)],.55,m,d+7.6*max(.1,math.sin(math.pi*min(1,(i+4)/22)))**.5,lados=2)
    tarja('b6_c',9,d,rug=.24,brilho=.6); c_(96,53,3,1.4,materia('#0a0a0c'),d+8.6,rd=.6); olho(66,48,F.d(66,48)-.8,3.6,'#1c100a',.88); fimA('',5)
def pe(q,D,r,cor,cor2,tronco=1,garra='#1c1816',forte=1.):
    if tronco: casca([(-6,89),(40,87.4),(80,86),(128,84.4)],[5.8,5.6,5.6,5.4])
    pata(q,[],r,cor,cor2,d=6); m=materia(cor,cor2,rug=.5,esc=16,relevo=.5,esc2=50); g=materia(garra,rug=.15,brilho=.7)
    for P in D:
        P=cam(P,8); n=len(P); fio(P,[r*.92,r*.86,r*.78,r*.66],m,8.5)
        for i in range(1,n,2): c_(*P[i],r*.92,r*.86,m,8.5+.3*r,1,rd=r*.86,nu=16,nv=10)
        a,b=P[-3],P[-1]; l=math.hypot(b[0]-a[0],b[1]-a[1]); ux,uy=(b[0]-a[0])/l,(b[1]-a[1])/l; e=r*2*forte; s=1 if ux>0 else -1; fio([b,(b[0]+ux*e*.5,b[1]+uy*e*.5),(b[0]+ux*e*.75-0*s,b[1]+uy*e*.5+e*.45),(b[0]+ux*e*.55-s*e*.12,b[1]+uy*e*.4+e*1.0)],[r*.66,r*.55,r*.34,r*.05],g,8.6)
@nova
def pe1(): quadro(120,130); pe(((60,-2),(58,77)),['M58 77 C72 73 86 75 92 83','M58 78 C70 78 80 81 84 88','M58 78 C66 81 72 86 73 93','M58 77 C46 76 36 79 31 86'],3.1,'#a08470','#ccb29c'); fimA('',5.4)
@nova
def pe2(): quadro(120,130); pe(((60,20),(60,77)),['M60 77 C74 73 86 76 90 83','M60 78 C70 80 78 84 80 91','M60 77 C46 73 34 76 30 83','M60 78 C50 80 42 84 40 91'],4.6,'#3c3c46','#686876'); F=Forma('coxa_a',9,4); plumagem(F,[(60,4,270,10),(60,26,270,9)],dens=.25); fimA('',5.4)
@nova
def pe3():
    quadro(120,130); m=materia('#e07c1c','#ffab4a',rug=.4,esc=8,sss=.3); F=Forma('web',2.2,3,G=2); o=F.malha(rug=.4); o.data.materials[0]=m; pata(((60,-2),(60,54)),[],3.2,'#dc7418','#f8a044',d=6); k=materia('#c8621a','#ee8c34',rug=.5,relevo=.4,esc=20)
    for t in ((22,105),(60,118),(98,105)):
        P=[(mi(60,t[0],q),mi(53,t[1],q)) for q in (0,.33,.66,1)]; fio(P,[2.6,2.1,1.9,1.5],k,6); [c_(mi(60,t[0],q),mi(53,t[1],q),2.6,2.4,k,6.4,rd=2,nu=16,nv=10) for q in (.35,.68)]; dx=(t[0]-60)/40; fio([t,(t[0]+dx*3,t[1]+3),(t[0]+dx*4.5,t[1]+6.5)],[1.3,.9,.1],materia('#1c1816',rug=.2),6.4)
    fio([(60,54),(54,58),(51,62)],[2.2,1.8,1],k,7); fimA('',5.4)
@nova
def pe4(): quadro(120,130); pe(((60,20),(60,60)),['M60 60 C74 62 86 70 94 80','M60 62 C70 72 76 84 78 98','M60 62 C58 76 58 90 56 102','M60 60 C46 62 34 68 26 78'],5,'#d49a14','#f6cc48',0,forte=1.35); F=Forma('coxa_r',10,4); plumagem(F,[(60,2,270,10),(60,26,270,9)],dens=.25); fimA('',5.4)
@nova
def voa():
    quadro(400,256); w=anda; pv=pena('voo',.115,3.4,.5,'voo',.05); pc=pena('borda',.26,2.6,.45,'borda',.12)
    def ala(L,R,d,c0,c1,n=18,z=1):
        for i in range(n): k=i/(n-1); b=w(L,k*(1-.5*k)); t=w(R,k); solta(pv,b,t,d+(n-i)*.25,d-2+(n-i)*.25,mc(c0,c1,k),enche(b,t,9,.115,1.1))
        for r_i,(f_,l) in enumerate(((.02,.62),(.0,.42),(-.02,.25))):
            for i in range(13): k=i/12*.92; b=w(L,k); t=w(R,min(1,k+.22)); e=(mi(b[0],t[0],l),mi(b[1],t[1],l)); solta(pc if r_i<2 else pena('corpo'),b,(mi(b[0],t[0],l),mi(b[1],t[1],l)),d+6+r_i*1.4,d+6+r_i*1.4,mc('#8a6a46','#6a4e32',k) if r_i else mc('#a07e56','#7a5a3a',k),enche(b,e,13,.26 if r_i<2 else .36,.9))
    ala('M216 142C200 114 176 86 142 67','M184 150C176 126 164 100 141 70',-24,'#6a5236','#4a3824')
    F=Forma('voa',17); F.malha(rug=.8,esc=.8,pele=.9); cauda((152,147),(152,156),(110,135),(107,154),7,'#54402a','#7a5c3c',1.4,d=2); plumagem(F,[(262,136,175,4),(248,140,185,5),(230,144,182,8),(200,150,180,11),(160,150,180,11),(200,162,178,11)])
    ala('M224 142C212 106 192 74 154 44','M182 152C176 122 168 90 151 47',12,'#5e4630','#3e2e1e'); tarja('voa_bico',4,F.d(262,142)*.7,rug=.3); olho(261,138,F.d(261,138)-.6,2.6,'#1c100a',.88); fimA('',3)
@nova
def asac():
    quadro(400,220); c=materia('#6a5036','#a08058',rug=.8,esc=12,relevo=.5,estica=(1,1,6)); P=cam('M92 114C100 84 168 74 314 108C232 114 150 124 92 114',40)[:-1]; chapa(P,materia('#e8dcc4','#f8f0de',rug=.7,esc=8,sss=.1),0,esp=8,ch=.8); T=np.array(cam('M92 114C100 84 168 74 314 108',60)); B_=np.array(cam('M92 114C150 124 232 114 314 108',60)); pv=pena('voo',.115,3.4,.5,'voo',.05); pc=pena('borda',.26,2.6,.45,'borda',.12)
    for i in range(3): solta(pv,(236-i*5,94+i*3),(316-i*7,108.2+i*.6),9-i*.5,9-i*.5,mc('#5a4430','#7a5e40',i/2),.6)
    for i in range(16): k=int(6+i*2.6); a,b=T[k],T[min(60,k+12)]; solta(pc,(a[0],a[1]+2.4),(b[0],b[1]+1.4),9.4+(16-i)*.12,9.6+(16-i)*.12,mc('#8f7350','#6a5036',i/15),.42)
    c_(140,102,9,9,materia('#e6d6b4','#fbf2dc',rug=.5),10,1,rd=3); c_(140,102,5.4,5.4,materia('#4a2c1c',rug=.9),12,1,rd=1.6); c_(178,102,4.6,4.6,materia('#e6d6b4','#fbf2dc',rug=.5),10,1,rd=2); c_(178,102,2.4,2.4,materia('#4a2c1c',rug=.9),11.4,1,rd=1); fimA('',3)
def anda(q,k):
    A=np.array(cam(q,30)); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(A,axis=0),axis=1))]; k=min(1,max(0,k))*l[-1]; return float(np.interp(k,l,A[:,0])),float(np.interp(k,l,A[:,1]))
def enche(b,t,sp,w,m): l=math.hypot(t[0]-b[0],t[1]-b[1]); return max(m,sp/(l*2*w))
def aberta(corpo_,L,R,cr,cc,n=20,tail=None,cab_=None,dedos=None,ct=None):
    quadro(200,110); w=anda; pv=pena('voo',.115,3.4,.5,'voo',.05); pc=pena('borda',.26,2.6,.45,'borda',.12)
    Lt=float(np.linalg.norm(np.diff(np.array(cam(L,40)),axis=0),axis=1).sum())
    for s in (0,1):
        X=(lambda q:(200-q[0],q[1])) if s else (lambda q:q)
        for i in range(n): k=i/(n-1); b,t=w(L,k*(1-.38*k)),w(R,k); solta(pv,X(b),X(t),2+i*.1,1.4+i*.1,cr(k),enche(b,t,1.9*Lt/n,.115,1.2))
        for q in (dedos or []): solta(pv,X((150,mi(42,62,(q[1]-30)/38))),X(q),3,2.4,cr(1),.62)
        for r_i,l in enumerate((.60,.42,.24)):
            for i in range(14): k=i/13*.93; b,t=w(L,k),w(R,min(1,k+.05)); lg=enche(b,(mi(b[0],t[0],l),mi(b[1],t[1],l)),2.2*Lt/14,.26 if r_i<2 else .36,.95); solta(pc if r_i<2 else pena('corpo'),X((b[0],b[1]-.4)),X((mi(b[0],t[0],l),mi(b[1],t[1],l))),5+r_i*.8,5+r_i*.8,cc(k,r_i),lg)
    b,t,m,ca=tail; k_=len(t)
    for i,q in enumerate(t): solta(pv,(100+(i-(k_-1)/2)*b,m),q,2+.15*(k_/2-abs(i-(k_-1)/2)),1.6,ct or cr(.2),1.5)
    x,y,a,h=corpo_; m1=lambda c:pena('corpo')
    rn=np.random.default_rng(1); c_(100,y,a*.9,h*.96,materia(ca,rug=.9),2,1,rd=a*.8); hy,hr,hc=cab_; c_(100,hy,hr*.92,hr*.95,materia(hc,rug=.9),3,1,rd=hr*.9)
    for i in range(520):
        u=rn.uniform(-1,1); v=rn.uniform(-1,1)
        if u*u+v*v>1: continue
        z=math.sqrt(1-u*u-v*v)*a*.85; L_=5; solta(pena('corpo'),(100+u*a*.92,y+v*h*.96),(100+u*a*.98,y+v*h*.96+L_),3+z,3+z*.92,mc(ca,cc(.1,2),rn.uniform(0,.6)),.85,(u,-1,-v*.3))
    for i in range(300):
        u=rn.uniform(-1,1); v=rn.uniform(-1,1)
        if u*u+v*v>1: continue
        z=math.sqrt(1-u*u-v*v)*hr*.9; solta(pena('corpo'),(100+u*hr*.9,hy+v*hr*.9),(100+u*hr,hy+v*hr*.9+2.6),4+z,4+z*.9,mc(hc,cc(.1,2),rn.uniform(0,.35)),.9,(u,-1,-v*.4))
    return hy-hr
@nova
def v1(): t=aberta((100,56,10,24),'M106 46C120 36 140 32 160 38C165 40 168 43 170 47','M106 66C116 68 128 69 140 68C158 68 173 63 173 50C172 43 168 40 164 39',lambda k:mc('#5a4731','#6f5a40',k),lambda k,r:mc('#8b7354','#a08765',r/2),tail=(2.2,[(84+4*i,100+3.4*math.sin(math.pi*i/8)) for i in range(9)],76,'#7d6648'),cab_=(30,8.5,'#8b7354')); fio([(100,t+2),(100,t-2),(100,t-6)],[2,1.4,.2],materia('#d6b74e',rug=.3),5); fimA('',5)
@nova
def v2(): t=aberta((100,52,6.5,21),'M104 44C130 40 160 50 194 78','M104 62C130 63 160 68 193 79',lambda k:mc('#26304a','#1a2032',k),lambda k,r:mc('#2c3c66','#3c5490',r/2),n=24,tail=(1.2,[(86,100),(90,95),(95,87),(100,83),(105,87),(110,95),(114,100)],66,'#2c3c66'),cab_=(32,6.5,'#2c3c66')); fio([(100,t+1),(100,t-1),(100,t-3)],[1.6,1,.2],materia('#1a1a1a',rug=.3),4); fimA('',5)
@nova
def v3(): t=aberta((100,54,8,19),'M106 47C140 42 172 43 199 49','M106 61C140 60 174 57 199 50',lambda k:mc('#3a3a40','#222226',k),lambda k,r:mc('#4a4a52','#6a6a74',r/2),n=34,tail=(2,[(92+2.7*i,84+1.4*math.sin(math.pi*i/6)) for i in range(7)],69,'#f2f0ea'),cab_=(35,7,'#f6f4ee'),ct='#e4e2dc'); fio([(100,t+2),(100,t-4),(100,t-10)],[2.2,1.7,.7],materia('#e8a878','#f8ccb0',rug=.3),4); fimA('',5)
@nova
def v4(): t=aberta((100,55,11,20),'M108 44C126 38 146 36 164 40','M108 67C128 71 150 70 166 66',lambda k:mc('#2c2826','#1c1a1a',k),lambda k,r:mc('#3a3432','#544c48',r/2),n=18,tail=(2.6,[(88+3*i,90+1.6*math.sin(math.pi*i/8)) for i in range(9)],70,'#2c2826'),cab_=(35,6,'#3a3432'),dedos=[(185,32),(189,40.6),(192,49),(189,57.4),(185,66)]); fio([(100,t+2),(100,t-1),(100,t-4)],[2,1.5,.3],materia('#d8ccb0',rug=.3),4); fimA('',5)
@nova
def v_osso():
    quadro(360,140); m=materia('#dcc9a2','#f6ead0',rug=.45,esc=9,sss=.2,relevo=.15); F=Forma('osso',26,0,G=2); F.M[int(66*3):int(92.5*3),int(119*3):int(241*3)]=False; o=F.malha(rug=.45,sss=.1); o.data.materials[0]=m; chapa([(117,66),(243,65),(243,92),(117,92)],materia('#b8a078','#d8c49c',rug=.8),4,esp=1,ch=0)
    s=materia('#d8c49a','#f8ecd0',rug=.5,esc=14,relevo=.3); rn=np.random.default_rng(2)
    for d in (8,13):
        for i in range(10): x=121+12*i+(5 if d==8 else 0); a,b=((x,67),(x+12,91)) if i%2 else ((x,91),(x+12,67)); fio([a,((a[0]+b[0])/2+rn.uniform(-1,1),79),b],[2.6,1.4,2.4],s,d)
    for y in (66,92): fio([(118,y),(150,y+rn.uniform(-.5,.5)),(200,y),(242,y)],2.4,s,15)
    for x in (119,241): fio([(x,65),(x+1.5,73),(x-1.5,82),(x,93)],2.2,s,16)
    fimA('',3.4)
def barbas(P1,P2,cor,cor2,n=230,r=.5,d=0,corte=None,rq=None,ra=1.8,cb='#eadfca',cal=None,baixo=0):
    """pena feita barba por barba: P1 e P2 são os contornos dos dois lados (metade raque, metade borda)"""
    ms=[materia(mc(cor,cor2,k),rug=.45,brilho=.5) for k in (0,.35,.7,1)]; rn=np.random.default_rng(1)
    for s,P in ((-1,P1),(1,P2)):
        h=len(P)//2; A,B=np.array(P[:h]),np.array(P[h:])[::-1]; I=lambda Q,k:(np.interp(k*(len(Q)-1),range(len(Q)),Q[:,0]),np.interp(k*(len(Q)-1),range(len(Q)),Q[:,1]))
        for i in range(n):
            k=i/(n-1)
            if corte and s>0 and corte(k): continue
            a,b=I(A,k),I(B,min(1,k+0*.02)); j=rn.uniform(.96,1.02); b=(mi(a[0],b[0],j),mi(a[1],b[1],j)); m=(mi(a[0],b[0],.55),mi(a[1],b[1],.55)+1.2*abs(b[0]-a[0])*.06); fio([a,m,b],[r*1.15,r,r*.55],ms[(i+int(rn.integers(2)))%4],d+rn.uniform(-.2,.2)+1.4*0,lados=2)
@nova
def pena4():
    quadro(220,340); t=json.load(open('/home/claude/flora/mapa/svgs.json'))['Pena de voo com as partes indicadas'][2]; Q=[[tuple(map(float,x.split())) for x in re.findall(r'[\d.]+ [\d.]+',d)] for d in re.findall(r'd="(M[^"]{400,})"',t)]; barbas(Q[0],Q[1],'#1f4ec0','#5c94f4',330,.62,corte=lambda k:False)
    R=np.array([x for x in Q[0][:len(Q[0])//2]]); R=R[::-1]; ex=[(118,20)][:0]; q=[tuple(R[i]) for i in range(0,len(R),6)]+[(122.5,275),(120.5,300),(118,329)]; n=len(q); fio(q,list(np.linspace(.6,2.4,n-3))+[3,3.4,2.6],materia('#141c3c','#2c3c74',rug=.35),2); fio([(122.6,280),(121,302),(118,330)],[3.6,3.9,2.4],materia('#e4d6b8','#fbf4e4',rug=.3,sss=.3),2.4); rn=np.random.default_rng(4); w=materia('#a8c0f0','#e4ecfc',rug=.8)
    for i in range(90): y=rn.uniform(252,288); s=rn.choice([-1,1]); x=np.interp(y,[250,288],[124,121.6]); a=rn.uniform(.2,1.2); L_=rn.uniform(8,17); fio([(x,y),(x+s*L_*.5*math.cos(a),y-L_*.4*math.sin(a)+2),(x+s*L_*.85*math.cos(a)+rn.uniform(-2,2),y-L_*.7*math.sin(a)+rn.uniform(-2,4)),(x+s*L_*math.cos(a),y-L_*math.sin(a)+rn.uniform(-3,5))],[.4,.3,.15],w,rn.uniform(-1,4),lados=2)
    fimA('',3.6)
def ptipo(nome,c1,c2,r1,fof=0):
    quadro(100,170); t=json.load(open('/home/claude/flora/mapa/svgs.json'))['Pena do tipo '+nome][2]; Q=[[tuple(map(float,x.split())) for x in re.findall(r'[\d.]+ [\d.]+',d)] for d in re.findall(r'd="(M[^"]{400,})"',t)]; barbas(Q[0],Q[1],c1,c2,190,.5); R=Q[0][:len(Q[0])//2][::-1]; y0=R[-1][1]; x0=R[-1][0]; q=[R[i] for i in range(0,len(R),6)]+[(x0,y0+4),(x0,152)]; fio(q,list(np.linspace(.4,1.5,len(q)-2))+[1.8,1.8],materia(r1,mc(r1,'#ffffff',.25),rug=.4),1.4); fio([(x0,y0+(22 if fof else 8)),(x0,146),(x0-.4,162)],[2,2.2,1.2],materia('#e4d6b8','#fbf4e4',rug=.3,sss=.3),1.8)
    if fof:
        rn=np.random.default_rng(4); w=materia('#bfa88a','#e8dcc8',rug=.8)
        for i in range(110): y=rn.uniform(100,130); s=rn.choice([-1,1]); a=rn.uniform(.1,1.0); L_=rn.uniform(8,19); fio([(x0,y),(x0+s*L_*.5*math.cos(a),y-L_*.35*math.sin(a)+2),(x0+s*L_*math.cos(a),y-L_*.7*math.sin(a)+rn.uniform(-3,5))],[.35,.12],w,rn.uniform(-1,3),lados=2)
    fimA('',4)
C8['t1']=lambda:ptipo('contorno','#7a5c3c','#b0906a','#4a3420',1); C8['t2']=lambda:ptipo('rêmige','#443222','#7a6048','#241810'); C8['t3']=lambda:ptipo('retriz','#574430','#8c7050','#2c2014')
@nova
def t4():
    quadro(100,170); rn=np.random.default_rng(7); w=[materia('#cdbb9c','#efe4d0',rug=.8),materia('#e0d2b8','#fffaf0',rug=.8)]
    for i in range(46):
        a=rad(rn.uniform(8,172)); L_=rn.uniform(34,50); P=[(50,128)]; b=a
        for j in range(8): b+=rn.uniform(-.2,.2)+.03*(1 if a>1.57 else -1); P.append((P[-1][0]+math.cos(b)*L_/8,P[-1][1]-math.sin(b)*L_/8))
        d=rn.uniform(-6,8); fio(P,[.55,.4,.16],w[i%2],d,lados=2)
        for j in range(1,9):
            for s in (-1,1): c=b*0+math.atan2(P[j-1][1]-P[j][1],P[j][0]-P[j-1][0])+s*rn.uniform(.5,1.2); l=rn.uniform(3.5,7.5); x,y=P[j]; fio([(x,y),(x+l*.5*math.cos(c),y-l*.5*math.sin(c)),(x+l*math.cos(c+.2),y-l*math.sin(c+.2))],[.24,.08],w[(i+1)%2],d+rn.uniform(-2,2),lados=1)
    fio([(50,126),(50,144),(49.6,160)],[1.6,2,1.2],materia('#e4d6b8','#fbf4e4',rug=.3,sss=.3),2); fimA('',4)
@nova
def t5():
    quadro(100,170); m=materia('#5c4630','#8a6e50',rug=.5); fio([(50,160),(51,120),(49,80),(50,34)],[1.3,1,.6],m); fio([(50,162),(50,155),(50.4,146)],[1.3,1.9,1.4],materia('#e4d6b8','#fbf4e4',rug=.3),.6); rn=np.random.default_rng(3)
    for dx,dy in ((-8,-10),(-3,-13),(2,-13),(7,-11),(10,-6),(-10,-5)):
        fio([(50,34),(50+dx*.5,34+dy*.6),(50+dx,34+dy)],[.6,.2],m,lados=2)
        for j in range(5): k=rn.uniform(.35,1); a=math.atan2(-dy,dx)+rn.choice([-1,1])*rn.uniform(.5,1); x,y=50+dx*k,34+dy*k; fio([(x,y),(x+2*math.cos(a),y-2*math.sin(a)),(x+4*math.cos(a),y-4*math.sin(a))],[.25,.1],m,lados=1)
    fimA('',4)
@nova
def zoom():
    quadro(310,240); a=materia('#1c48b4','#4a84ee',rug=.35,esc=5); b=materia('#7aa8f4','#b4d0fc',rug=.4); c=materia('#163e9c','#3264cc',rug=.35)
    for y in (68,130,192): fio([(-20,y+1.6),(110,y-9),(262,y-21.6)],5.4,a,4)
    for q in (0,62):
        for i in range(26): x=-18+12*i; y=129-.083*x+q+0; y=(128.5+q)-(x+6)/12*1.0; fio([(x+6,y-4),(x+8,y-15),(x+4,y-25),(x-1,y-31)],[1.9,1.6,.8],b,-1)
        for i in range(26): x=-36+12*i; y=(75+q)-(x+36)/12*1.0; fio([(x,y),(x+8,y+13),(x+14,y+24)],[1.7,1.4,1.2],c,7); fio([(x+14,y+24),(x+16.4,y+28.4),(x+14.6,y+31),(x+11.4,y+29.6)],[1.2,.9,.5],c,7.5); fio([(x+9,y+15),(x+12.4,y+19),(x+11,y+22),(x+8,y+21)],[.8,.6,.3],c,7.5)
    fimA('',3.4)
@nova
def ovo():
    quadro(300,244); t=json.load(open('/home/claude/flora/mapa/svgs.json'))['Ovo em corte com as partes indicadas'][2]; Q=[[tuple(map(float,x.split())) for x in re.findall(r'[\d.]+ [\d.]+',d)] for d in re.findall(r'd="(M[^"]{900,})"',t)]; I_,O=Q[0],Q[1]
    chapa(O,materia('#e4cfae','#f8ecd8',rug=.6,esc=14,relevo=.2,esc2=60),0,esp=20,ch=3,furos=[I_]); chapa([(150+(x-150)*.99,122+(y-122)*.985) for x,y in I_],materia('#fbf6ee','#ffffff',rug=.5,sss=.2),6,esp=15,ch=1,furos=[[(150+(x-150)*.965,122+(y-122)*.95) for x,y in I_]]); chapa(I_,materia('#d6e6ee','#eef6fa',rug=.4),-16,esp=1,ch=0)
    c_(158,122,100,74,vidro_('#d4e8f0',.45,.08),-6,1,rd=20,nu=70,nv=44); c_(156,122,78,56,vidro_('#c4dfec',.4,.08),0,1,rd=16,nu=70,nv=44)
    k=cam('M58 4C46 40 44 80 46 122C44 164 46 204 58 240',12); chapa([q for q in k if 58<q[1]<186]+[(x,y) for x,y in I_ if x<52 and 58<y<186][::1],materia('#f4eee2','#ffffff',rug=.6),9,esp=2,ch=1.5) if 0 else None
    c_(37,122,12,48,materia('#efe8da','#ffffff',rug=.7),-6,.9,rd=10); fio([(52,60),(46.5,90),(46,122),(46.5,154),(52,184)],1.5,materia('#fffaf0','#ffffff',rug=.4),16)
    c_(156,123,46,46,materia('#f09a10','#ffc238',rug=.08,esc=2,sss=.35,brilho=.7),6,1,rd=34,nu=80,nv=50); c_(156,79,8.5,4.4,materia('#fff2cc','#ffffff',rug=.2),30,1,rd=3); w=materia('#f6eed8','#ffffff',rug=.15,sss=.4)
    for x0,x1 in ((114,60),(198,250)):
        for f_ in (0,math.pi): tubo([p(mi(x0,x1,i/40),122+(1-i/50)*3.4*math.sin(i*.75+f_),18+3*math.cos(i*.75+f_)) for i in range(41)],r_(1.9),w,lados=4)
    fimA('',3.4)
@nova
def ninho():
    quadro(340,212); casca([(-8,204.6),(90,203),(240,201.4),(348,200)],[8,7.6,7.6,7.4]); m=materia('#8a552e','#c08a58',rug=.98,esc=9,relevo=2.4,esc2=20); e=materia('#3a2212','#5c3a22',rug=.98,esc=9,relevo=1.4,esc2=22); O=cam('M22 197C18 112 86 40 170 38C254 36 322 108 318 197',30); I_=cam('M46 197C44 124 100 58 170 56C240 54 298 120 296 197',30)
    chapa(O+I_[::-1],m,0,esp=20,ch=4); chapa(I_,e,-16,esp=2,ch=0); chapa(cam('M148 197C144 156 150 116 166 84C172 79 182 82 184 88C170 118 166 156 170 197',14),m,2,esp=18,ch=3); c_(36,170,14,30,materia('#22120a','#38200f',rug=1),20,.8,rd=6); fio([(20,196),(19,160),(25,141),(38,136),(48,143),(52,160),(52,196)],3.4,m,22)
    s=[materia('#c8a04c','#f0d48a',rug=.7),materia('#a88238','#d8b464',rug=.7)]; rn=np.random.default_rng(5)
    for i in range(170): x,y=rn.uniform(182,290),rn.uniform(180,196); a=rn.uniform(-.5,.5); l=rn.uniform(6,15); fio([(x-l,y+l*a*.4),(x,y-1.5),(x+l,y-l*a*.4)],[.9,.6],s[i%2],rn.uniform(-8,16),lados=2)
    for i in range(70):
        k=rn.uniform(0,1); q=O[int(k*(len(O)-1))]; j=I_[int(k*(len(I_)-1))]; f_=rn.uniform(.25,.75); x,y=mi(q[0],j[0],f_),mi(q[1],j[1],f_); a=rn.uniform(0,3.1); fio([(x,y),(x+3*math.cos(a),y+3*math.sin(a)),(x+6*math.cos(a),y+5*math.sin(a))],.5,s[0],24.4,lados=2)
    for x,y in ((224,181),(247,182),(236,172)): c_(x,y,10.5,7.8,materia('#f2ece0','#ffffff',rug=.35,esc=6,sss=.2),9 if y>175 else 4,1,rd=8)
    fimA('',3.2)
@nova
def filh():
    quadro(160,130); pele=materia('#d98a7a','#f8c4b4',rug=.45,esc=7,sss=.4,relevo=.3,esc2=30); rn=np.random.default_rng(6); w=[materia(a,b,rug=.8) for a,b in (('#5e452c','#8f6e48'),('#8a6a48','#b8946a'),('#a8865e','#d8bc8c'))]
    for n,e,d in (('fi_corpo2',16,-2),('fi_cab2',12,2),('fi_corpo1',18,2),('fi_cab1',15,5)): F=Forma(n,e,d,G=2); o=F.malha(); o.data.materials[0]=pele
    for n,e,d,c in (('fi_b2b',4,6,('#e8a818','#fbd050')),('fi_b2',4,5,('#eec22c','#ffe470')),('fi_b1b',4,9,('#e8a818','#fbd050')),('fi_b1',4,8,('#eec22c','#ffe470')),('fi_b1c',3,11,('#d8452c','#f07a58'))): F=Forma(n,e,d,G=1); o=F.malha(); o.data.materials[0]=materia(*c,rug=.4,sss=.3)
    for x,y,a,b,d in ((56,54,6.4,5.4,18),(110,63,5.2,4.4,12)): c_(x,y,a,b,materia('#7a4454','#a06c7c',rug=.4),d,1,rd=3.4); fio([(x-a*.8,y),(x,y+2.4),(x+a*.8,y)],.6,materia('#4a2430'),d+3.4,lados=2)
    f=materia('#c8c0c8','#f0eaf0',rug=.8)
    for x,y in [(50+i*1.4,45-3*math.sin(i*.5)) for i in range(9)]+[(102+i*1.5,55-1.5*math.sin(i*.5)) for i in range(7)]: fio([(x,y),(x+rn.uniform(-2,2),y-4),(x+rn.uniform(-3,3),y-8)],[.35,.1],f,8,lados=2)
    for i in range(330):
        k=rn.uniform(-1,1); y0=rn.uniform(90,118); W=62*math.sqrt(max(.05,1-((y0-90)/31)**2)); x=80+k*W; l=rn.uniform(12,26); s=rn.uniform(-.25,.25); d=22*math.sqrt(max(0,1-(k*W/66)**2))*math.sqrt(max(.1,1-((y0-92)/30)**2)); sag=lambda x_:0
        q=[(x+l*u,y0+s*l*u-(u*u)*2+abs((x+l*u-80)/62)**2*-3) for u in (-1,-.4,.3,1)]; fio(q,[.9,.9,.6],w[int(rn.integers(3))],d+rn.uniform(0,3),lados=2)
    fimA('',5)
@nova
def pato():
    quadro(160,130); chapa(cam('M-6 117C40 110 120 110 166 117',14)+[(166,140),(-6,140)],materia('#5a8a3a','#8fc060',rug=.95,esc=14,relevo=1.6),-2,esp=8,ch=3); g=FO(f=perfil(lambda y:min(1,(1-y)*1.7)**.8,.045),n=3,nome='cp',rede=0,cor=('#4a8a34','#a0cc60'),curva=.8); rn=np.random.default_rng(3)
    for i in range(70): x=rn.uniform(0,160); fl(g,x,117,rn.uniform(65,115),rn.uniform(6,13),rn.uniform(-8,9))
    m=materia('#dc7418','#f8a044',rug=.4,esc=9)
    for x,y in ((67,115),(88,115)): fio([(x+3 if x<80 else x-1,96),(x,y-7),(x,y)],2.2,m,9); [fio([(x,y),(x+u*.6,y+.6),(x+u,y+2.4)],[1.8,1.5,1],m,11) for u in (-6,3,9)]
    F=Forma('pat',26,2); F.malha(rug=.9,esc=.85,pele=1.2); f=pena('fofa',.16,2.0,.6,'corpo',.4); plumagem(F,[(104,34,100,7),(118,46,60,4),(92,46,190,7),(110,64,240,7),(84,64,190,9),(60,72,185,10),(48,80,175,10),(80,98,215,9),(104,84,235,8),(76,82,200,9)],dens=.19,pe=f,ergue=.22,cor=lambda x,y,c,rn:np.array([.98,.80,.26])*rn.uniform(.9,1.08)+np.array([0,.06,.16])*(y>84))
    tarja('pat_bico',5,F.d(120,56)*.75,rug=.35); olho(110,48,F.d(110,48)+.2,3.8,'#1c100a',.9); fimA('',5)
@nova
def siringe():
    quadro(240,280); t=materia('#e0a090','#f8cfc0',rug=.35,esc=7,sss=.35); a=materia('#f4e4d8','#ffffff',rug=.3,sss=.2); l=materia('#c8606a','#f0a0a0',rug=.45,esc=9,sss=.35,relevo=.9,esc2=26); s=materia('#b0440e','#e0702a',rug=.3,esc=6,sss=.2)
    fio([(120,34),(120,100),(120,172)],10.5,t); c_(120,28,20,10,t,2,.8,rd=14); c_(120,24,12,4,materia('#7a2c2c','#a84848',rug=.5),13,1,rd=3)
    for y in range(42,166,8): tubo([p(120+11*math.cos(u),y+1.6*math.sin(u),11*math.sin(u)) for u in np.linspace(0,math.pi,18)],r_(2.1),a,lados=4)
    for q in ('M110 176C96 196 80 214 62 234','M130 176C144 196 160 214 178 234'):
        fio(q,[8,7,6],t,-1); P=cam(q)
        for i in range(2,14): x,y=P[i]; u=math.atan2(P[min(14,i+1)][1]-P[i-1][1],P[min(14,i+1)][0]-P[i-1][0]); r=mi(8,6,i/14); tubo([p(x+math.cos(u+1.57)*r*math.cos(v),y+math.sin(u+1.57)*r*math.cos(v),r*math.sin(v)-1) for v in np.linspace(0,math.pi,14)],r_(1.3),a,lados=3)
    for x in (50,190): c_(x,250,38,24,l,2,.9,rd=20,nu=60,nv=40)
    c_(120,176,19,14,s,3,.85,rd=15,nu=50,nv=30); [fio([(103,y),(120,y+2),(137,y)],1,materia('#8a300a'),16.6,lados=3) for y in (170,177,184)]; fimA('',3.6)
@nova
def g_capa():
    quadro(660,240); o=lambda L:[(x-540,y-370) for x,y in L]; casca(o([(551,443.5),(620,445.5),(700,451),(860,462),(1040,484),(1215,502)]),[3.6,5,7.4,10.5,15.5,19.5]); casca(o([(1014,479),(1058,442),(1103,409)]),[7,4.6,2.6],d=2); casca(o([(640,446),(603,473),(571,488)]),[3.6,2.8,1.4],d=2); rn=np.random.default_rng(1)
    for x,y,r in ((760,455,5),(930,470,7),(1120,493,8)): c_(x-540,y-370,r,r*.6,materia('#5a3e28','#8f6c48',rug=.95,relevo=1),r+4)
    f=FV(); [fl(f,x-540,y-370,a,l,6) for x,y,a,l in ((1102,409,40,46),(1100,408,78,46),(1100,410,-8,44),(1086,420,120,42),(1070,432,158,42),(1080,424,30,40),(573,487,190,44),(577,485,250,42),(590,479,210,40),(600,474,300,36))]; fimA('',2.4)
if __name__=='__main__':
    for n in (AV or C8):
        limpa(); g3.ANC.clear(); M_.clear(); M6.clear(); ME.clear(); PD.clear()
        try: C8[n](); faz('a_'+n)
        except Exception: import traceback; print('ERRO',n,traceback.format_exc()[-900:],flush=True)

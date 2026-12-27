# troca célula, cloroplasto e cortes pelas ilustrações de g5.py (parte da página atual)
import re,json,os,math
from PIL import Image
B='/home/claude/th4r1k.github.io/biblioteca/plantas/'; U='../plantas/fig/'
s=open(B+'index.html').read()
def tag(n,q=84):
    a=f'cru/{n}.png'; i=Image.open(a).convert('RGBA'); n=n.replace('_','-').lower(); (os.path.exists(B+f'fig/{n}.webp') and os.path.getmtime(B+f'fig/{n}.webp')>os.path.getmtime(a)) or i.save(B+f'fig/{n}.webp',quality=q,method=4); return n,i.width,i.height
n1=lambda x:f'{x:.1f}'.rstrip('0').rstrip('.')
def prancha(arq,rot,W,H,x0,y0,e,L=(),R=(),livre='',cl='lb'):
    """imagem e nomes: L e R são listas (texto, âncora); textos em duas linhas com |"""
    global s
    n,w,h=tag(arq,88); A=json.load(open(f'cru/{arq}.json'))['p']; P=lambda k:(x0+A[k][0]*e,y0+A[k][1]*e); o=f'<image href="{U}{n}.webp" x="{x0}" y="{y0}" width="{n1(w*e)}" height="{n1(h*e)}"/>'
    for lado,li in (('e',L),('d',R)):
        li=sorted(((t,P(k)) for t,k in li),key=lambda q:q[1][1]); a=[17*(t.count('|')+1)/2+3 for t,_ in li]; y=[p[1] for _,p in li]
        for _ in range(200):
            for i in range(len(y)-1):
                f=a[i]+a[i+1]-(y[i+1]-y[i])
                if f>0: y[i]-=f/2;y[i+1]+=f/2
            for i in range(len(y)): y[i]=min(H-a[i],max(a[i],y[i]))
        for (t,(px,py)),yy in zip(li,y):
            tx=lado=='e' and x0-6 or x0+w*e+6; tx=li_x[lado] if li_x.get(lado) else tx; an='end' if lado=='e' else 'start'; g=-4 if lado=='d' else 4; tt=t.split('|')
            o+=f'<path d="M{n1(px)} {n1(py)}L{n1(tx+g)} {n1(yy)}" stroke="#fff" stroke-width="3.4" opacity=".7" fill="none"/><path class="ld" d="M{n1(px)} {n1(py)}L{n1(tx+g)} {n1(yy)}"/><circle class="ldd" cx="{n1(px)}" cy="{n1(py)}" r="2.3"/>'
            o+=f'<text class="{cl}" x="{n1(tx)}" y="{n1(yy+5-8.5*(len(tt)-1))}" text-anchor="{an}">'+(tt[0] if len(tt)==1 else ''.join(f'<tspan x="{n1(tx)}" dy="{"0" if i==0 else "1.15em"}">{q}</tspan>' for i,q in enumerate(tt)))+'</text>'
    o+=livre(P) if callable(livre) else livre
    s,k=re.subn(r'<svg[^>]*(role="img" aria-label="'+rot+r'[^"]*")[^>]*>(?:(?!</svg>).)*</svg>',lambda m:f'<svg viewBox="0 0 {W} {H}" {m[1]}>{o}</svg>',s,flags=re.S); assert k==1,(rot,k)
li_x={}
def tx(x,y,t,a='middle',c='lb'): return f'<text class="{c}" x="{n1(x)}" y="{n1(y)}" text-anchor="{a}">{t}</text>'

seta=lambda x0,y0,x1,y1,c,d='':(lambda a:f'<path d="M{n1(x0)} {n1(y0)}L{n1(x1)} {n1(y1)}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/><path d="M{n1(x0)} {n1(y0)}L{n1(x1)} {n1(y1)}" fill="none" stroke="{c}" stroke-width="2.4" stroke-linecap="round"{d}/><path d="M{n1(x1-7*math.cos(a-.5))} {n1(y1-7*math.sin(a-.5))}L{n1(x1)} {n1(y1)}L{n1(x1-7*math.cos(a+.5))} {n1(y1-7*math.sin(a+.5))}" fill="none" stroke="{c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>')(math.atan2(y1-y0,x1-x0))

prancha('P_celula','Célula vegetal com parede',462,344,104,4,.27,[('Núcleo','nucleo'),('Nucléolo','nucleolo'),('Retículo','er'),('Golgi','golgi'),('Mitocôndria','mito'),('Peroxissomo','perox')],[('Parede','parede'),('Plasmodesmo','plasmo'),('Vacúolo','vac'),('Cloroplasto','cloro'),('Membrana','memb'),('Citoplasma','cito')])
def clo(P):
    o=''
    for y,yt,li in ((30,22,(('Membrana externa','ext',70),('Granum','gra',186),('Membrana interna','int',302))),(264,280,(('Tilacoide','til',38),('DNA','dna',112),('Estroma','estr',182),('Amido','ami',252),('Ribossomos','rib',334)))):
        for t,k,x in li: px,py=P(k); o+=f'<path class="ld" d="M{n1(px)} {n1(py)}L{x} {y}"/><circle class="ldd" cx="{n1(px)}" cy="{n1(py)}" r="2.3"/>'+tx(x,yt,t)
    return o
prancha('P_cloroplasto','Cloroplasto com membranas',380,290,4,28,.31,livre=clo)
def zon(P):
    o=''
    for t,u,a,b in (('Zona de ramificação','','z0','z1'),('Zona pilífera','pelos absorventes','z1','z2'),('Zona de alongamento','','z2','z3'),('Zona meristemática','','z3','z4'),('Coifa','sente a gravidade','z4','z5')):
        y0,y1=P(a)[1]+3,P(b)[1]-3; m=(y0+y1)/2; o+=f'<path d="M232 {n1(y0)}H238V{n1(y1)}H232" fill="none" stroke="#56655a" stroke-width="1.4"/>'+tx(246,m+(-2 if u else 5),t,'start')+(tx(246,m+14,u,'start','lb s i') if u else '')
    p=P('lat'); return o+f'<path class="ld" d="M{n1(p[0])} {n1(p[1])}L50 34"/><circle class="ldd" cx="{n1(p[0])}" cy="{n1(p[1])}" r="2.3"/>'+tx(4,26,'Raiz lateral','start')
prancha('P_ponta','Ponta de raiz com',400,380,4,2,.25,livre=zon)
prancha('P_raiz','Corte transversal de raiz',446,330,2,4,.268,[],[('Pelo absorvente','pelo'),('Epiderme','epi'),('Córtex','cort'),('Floema','floe'),('Endoderme','endo'),('Periciclo','peri'),('Xilema','xil')],lambda P:seta(*P('ag0'),*P('ag1'),'#1d6a9c',' stroke-dasharray="6 5"'))
def gas(P):
    x,y=P('poro'); a,b=P('tri'); return f'<path class="ld" d="M{n1(a+3)} {n1(b)}L{n1(a+26)} {n1(b)}"/>'+tx(a+30,b+5,'Tricoma','start')+seta(x-7,y+34,x-5,y-22,'#1d2c22')+seta(x+7,y-22,x+9,y+32,'#1d6a9c')+tx(x-16,y+36,'CO₂','end')+tx(x+20,y+36,'H₂O e O₂','start','lb u')
prancha('P_corte','Corte transversal de folha',440,316,2,2,.258,[],[('Cutícula','cut'),('Epiderme|superior','eps'),('Parênquima|paliçádico','pal'),('Parênquima|lacunoso','lac'),('Xilema','xil'),('Floema','flo'),('Epiderme|inferior','epi'),('Estômato','est')],gas)
open(B+'index.html','w').write(s)

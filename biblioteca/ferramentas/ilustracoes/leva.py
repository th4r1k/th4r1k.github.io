# leva as ilustrações para o livro: webp em plantas/fig e troca dos desenhos na página
import re,json,os,sys,subprocess
from PIL import Image
B='/home/claude/th4r1k.github.io/biblioteca/plantas/'; os.makedirs(B+'fig',exist_ok=True); U='../plantas/fig/'
s=subprocess.run(['git','show','HEAD:biblioteca/plantas/index.html'],capture_output=True,text=True,cwd=B).stdout
def tag(n,q=84):
    a=f'cru/{n}.png'; i=Image.open(a).convert('RGBA'); n=n.replace('_','-').lower(); (os.path.exists(B+f'fig/{n}.webp') and os.path.getmtime(B+f'fig/{n}.webp')>os.path.getmtime(a)) or i.save(B+f'fig/{n}.webp',quality=q,method=4); return n,i.width,i.height
def img(n,alt='',cl=''): n,w,h=tag(n); return f'<img src="{U}{n}.webp" width="{w}" height="{h}" alt="{alt}" loading="lazy" decoding="async"{cl}>'
G={'Pivotante':'r_pivotante','Fasciculada':'r_fasciculada','Tuberosa':'r_tuberosa','Escora':'r_escora','Respiratória':'r_respiratoria','Aérea com velame':'r_velame','Tabular (sapopema)':'r_tabular','Sugadora (haustório)':'r_sugadora','Tubérculo':'c_tuberculo','Bulbo':'c_bulbo','Rizoma':'c_rizoma','Estolão':'c_estolao','Cladódio':'c_cladodio','Colmo':'c_colmo','Estipe':'c_estipe','Com gavinhas':'c_gavinhas','Linear':'linear','Lanceolada':'lanceolada','Elíptica':'eliptica','Ovada':'ovada','Obovada':'obovada','Cordada':'cordada','Sagitada':'sagitada','Orbicular':'orbicular','Reniforme':'reniforme','Acicular':'acicular','Espatulada':'espatulada','Peltada':'peltada','Margem inteira':'m-inteira','Serreada':'m-serreada','Denteada':'m-denteada','Crenada':'m-crenada','Ondulada':'m-ondulada','Lobada':'m-lobada','Peninérvea':'n-pena','Palmatinérvea':'n-palma','Paralelinérvea':'n-paralela','Dicotômica':'n-leque','Alterna':'alterna','Oposta cruzada':'oposta','Verticilada':'verticilada','Rosulada (roseta)':'rosulada','Composta pinada':'pinada','Composta bipinada':'bipinada','Composta palmada':'palmada','Trifoliolada':'trifoliolada','Racemo (cacho)':'i_racemo','Espiga':'i_espiga','Umbela':'i_umbela','Capítulo':'i_capitulo','Panícula':'i_panicula','Corimbo':'i_corimbo','Espádice e espata':'i_espadice','Cimeira':'i_cimeira','Ovário súpero':'o_supero','Ovário ínfero':'o_infero','Simetria radial':'s_radial','Simetria bilateral':'s_bilateral','Caju':'f_caju','Maçã em corte':'f_maca','Morango':'f_morango','Baga':'f_baga','Drupa':'f_drupa','Pomo':'f_pomo','Hesperídio':'f_hesperidio','Pepônio':'f_peponio','Legume (vagem)':'f_legume','Cápsula':'f_capsula','Aquênio':'f_aquenio','Cariopse':'f_cariopse','Sâmara':'f_samara','Agregado':'f_agregado','Múltiplo':'f_multiplo','Vento: paraquedas':'d_paraquedas','Vento: asas':'d_asas','Animais que comem frutos':'d_animais','Ganchos e espinhos':'d_ganchos','Água':'d_agua','Explosão':'d_explosao','Saudável':'k_ok','Amarela por inteiro':'k_amarela','Amarela entre as nervuras':'k_entre','Bordas queimadas':'k_borda','Verde-escura e arroxeada':'k_roxa','Nova, deformada e com ponta morta':'k_ponta','Com a gema apical':'p_gema','Depois da poda':'p_poda','Sensitiva aberta':'p_aberta','Sensitiva fechada':'p_fechada','Dioneia':'x_dioneia','Nepentes':'x_nepentes','Drósera':'x_drosera','Utriculária':'x_utricularia','Estaquia':'m_estaca','Alporquia':'m_alporquia','Enxertia':'m_enxertia','Divisão de touceira':'m_divisao'}
usou=set()
def pn(m):
    n=re.sub('<.*?>','',m[3]).strip()
    if n not in G or not os.path.exists(f'cru/{G[n]}.png'): print('fica:',n); return m[0]
    usou.add(n); return m[1]+img(G[n])+'<b>'+m[3]+'</b>'
s=re.sub(r'(<div class="pn">)(<svg(?:(?!</svg>).)*</svg>)\s*<b>(.*?)</b>',pn,s,flags=re.S); print('faltou',set(G)-usou)
for a,n in (('Tufo de musgo','g_musgo'),('Fronde de samambaia','g_samambaia'),('Silhueta de araucária','g_araucaria'),('Planta com flor','g_hibisco')):
    s,k=re.subn(r'(<div class="card">\s*)<svg[^>]*aria-label="('+a+r'[^"]*)"(?:(?!</svg>).)*</svg>',lambda m:m[1]+img(n,m[2]),s,flags=re.S); assert k==1,a
it=iter(('b_amazonia','b_cerrado','b_atlantica','b_caatinga','b_pampa','b_pantanal')); s,k=re.subn(r'(<div class="bio">)<svg(?:(?!</svg>).)*</svg>',lambda m:m[1]+img(next(it)),s,flags=re.S); assert k==6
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
            o+=f'<path class="ld" d="M{n1(px)} {n1(py)}L{n1(tx+g)} {n1(yy)}"/><circle class="ldd" cx="{n1(px)}" cy="{n1(py)}" r="2.3"/>'
            o+=f'<text class="{cl}" x="{n1(tx)}" y="{n1(yy+5-8.5*(len(tt)-1))}" text-anchor="{an}">'+(tt[0] if len(tt)==1 else ''.join(f'<tspan x="{n1(tx)}" dy="{"0" if i==0 else "1.15em"}">{q}</tspan>' for i,q in enumerate(tt)))+'</text>'
    o+=livre(P) if callable(livre) else livre
    s,k=re.subn(r'<svg[^>]*(role="img" aria-label="'+rot+r'[^"]*")[^>]*>(?:(?!</svg>).)*</svg>',lambda m:f'<svg viewBox="0 0 {W} {H}" {m[1]}>{o}</svg>',s,flags=re.S); assert k==1,(rot,k)
li_x={}
def tx(x,y,t,a='middle',c='lb'): return f'<text class="{c}" x="{n1(x)}" y="{n1(y)}" text-anchor="{a}">{t}</text>'
li_x=dict(e=84,d=346)
prancha('P_hero','Esquema de uma planta',446,500,46,8,.387,[('Flor','flor'),('Limbo','limbo'),('Nó','no'),('Gema axilar','gemaax'),('Caule','caule')],[('Gema apical','gema'),('Folha','folha'),('Fruto','fruto'),('Pecíolo','pec'),('Raiz|principal','rp'),('Raízes|laterais','rl'),('Coifa','coifa')])
li_x={}
li_x=dict(d=384)
prancha('P_folha','Folha presa ao caule',520,276,90,8,.3,[('Gema axilar','gema'),('Bainha','bainha'),('Estípulas','estip')],[('Ápice','apice'),('Margem','margem'),('Nervura secundária','nsec'),('Nervura principal','npri'),('Limbo','limbo'),('Pecíolo','pec')])
li_x=dict(e=78,d=408)
prancha('P_flor','Flor em corte',500,336,76,2,.3,[('Estigma','estigma'),('Pólen','polen'),('Ovário','ovario'),('Sépala','sepala'),('Nectário','nect')],[('Pétala','petala'),('Antera','antera'),('Filete','filete'),('Estilete','estilete'),('Óvulo','ovulo'),('Receptáculo','recep'),('Pedicelo','pedic')])
li_x=dict(d=262)
prancha('P_drupa','Drupa em corte com',370,250,8,6,.28,[],[('Epicarpo|(casca)','epi'),('Mesocarpo|(polpa)','meso'),('Endocarpo|(caroço)','endo'),('Semente','sem')])
import math
raios=lambda P:''.join(f'<path d="M{n1(P("medula")[0]+math.cos(a)*r0)} {n1(P("medula")[1]+math.sin(a)*r0)}L{n1(P("medula")[0]+math.cos(a)*106)} {n1(P("medula")[1]+math.sin(a)*106)}" stroke="#7a4526" stroke-width="1.1" opacity=".55"/>' for a,r0 in [(math.atan2(P("raio")[1]-P("medula")[1],P("raio")[0]-P("medula")[0])+k*2*math.pi/14,10 if k%2==0 else 48) for k in range(14)])
li_x=dict(d=306)
prancha('P_tronco','Corte de tronco',430,288,4,4,.31,[],[('Casca externa','ext'),('Casca interna|(floema)','int'),('Câmbio','camb'),('Alburno','alb'),('Cerne','cerne'),('Anel de|crescimento','anel'),('Medula','medula'),('Raio','raio')],raios)
prancha('P_milho','Espiga pequena',400,312,14,4,.3,livre=tx(70,34,'cerca de 9 mil')+tx(70,52,'anos de seleção')+'<path d="M150 285H184M177 279L185 285L177 291" fill="none" stroke="#1d2c22" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'+tx(80,282,'Teosinto','middle','lb b f')+tx(80,301,'5 a 12 grãos duros','middle','lb s')+tx(252,290,'Milho atual','middle','lb b f'))
def estr(P):
    o=''
    for (a,b),z0,z1 in ((('Emergentes','40 a 60 m'),1.02,1.3),(('Dossel','20 a 35 m'),.55,.85),(('Sub-bosque','5 a 15 m'),.14,.36),(('Chão','0 a 3 m'),-.02,.1)):
        y=lambda z:4+(1000/2-(z-.68)/1.8*1200)*.3; o+=f'<path d="M376 {n1(y(z1))}H382V{n1(y(z0))}H376" fill="none" stroke="#56655a" stroke-width="1.4"/>'+tx(390,(y(z0)+y(z1))/2-1,a,'start','lb b')+tx(390,(y(z0)+y(z1))/2+15,b,'start','lb s')
    e=P('epi');l=P('liana'); return o+f'<path class="ld" d="M{n1(e[0]-4)} {n1(e[1])}L206 78"/>'+tx(196,72,'Epífita')+f'<path class="ld" d="M{n1(l[0]-6)} {n1(l[1])}L62 96"/>'+tx(50,90,'Liana')
prancha('P_floresta','Perfil de floresta',490,304,8,4,.3,livre=estr)
def mare(P):
    e=P('escora');p=P('propa'); return ''.join(f'<path d="M4 {n1(P(k)[1])}H440" stroke="#1d6a9c" stroke-width="1.3" stroke-dasharray="6 5"/>'+tx(446,P(k)[1]+5,t,'start','lb s u') for k,t in (('alta','maré alta'),('baixa','maré baixa')))+f'<path class="ld" d="M{n1(e[0]+4)} {n1(e[1])}L228 132"/>'+tx(246,126,'Raízes-escora')+f'<path d="M{n1(p[0])} {n1(p[1]+18)}V268" stroke="#fff" stroke-width="1.2"/>'+tx(206,284,'propágulo fincado','middle','lb s w')+tx(24,306,'lama sem oxigênio','start','lb s w i')+tx(360,290,'pneumatóforos','middle','lb s w')
prancha('P_mangue','Manguezal com',520,328,4,2,.36,livre=mare)
prancha('P_germina','Germinação epígea',400,366,8,12,.32,livre=tx(4,18,'Epígea (feijão): cotilédones saem do solo','start','lb b')+tx(4,196,'Hipógea (milho): a semente fica no solo','start','lb b'))
# as duas sementes por dentro
i=s.index('Feijão (eudicotiledônea)'); a=s.rindex('<div class="pn">',0,i); j=s.index('</figcaption>',i); trecho=s[a:j]; vs=re.findall(r'<svg.*?</svg>',trecho,re.S); print(len(vs),[re.findall(r'>([^<>]+)<',v) for v in vs])
def sem(arq,L,R,W,x0,e=.36):
    global s,li_x
    s0=s; s='<svg role="img" aria-label="XX"></svg>'; li_x={}; prancha(arq,'XX',W,238,x0,4,e,L,R); r=s.replace(' role="img" aria-label="XX"',' aria-hidden="true"'); s=s0; return r
s=s.replace(vs[0],sem('s_feijao',[('Tegumento','hilo'),('Plúmula','plum')][:0]+[('Hilo','hilo'),('Radícula','rad'),('Plúmula','plum')],[('Tegumento','teg'),('Cotilédone','cot')],420,84)).replace(vs[1],sem('s_milhog',[],[('Pericarpo','peri'),('Endosperma','endo'),('Coleóptilo','cole'),('Escutelo|(cotilédone)','esc'),('Radícula','rad')],340,4))
css="""
@media(min-width:560px){.plate>.grid:has(>:nth-child(2):last-child){grid-template-columns:1fr 1fr!important}}
.pn>svg image{image-rendering:auto}
/* ilustrações em 3D */
.pn>img{display:block;width:100%;height:auto;max-width:230px;margin:0 auto;aspect-ratio:1;object-fit:contain}
.bio :is(h4,.meta){grid-column:1/-1}
.g3 .pn>img{max-width:150px}
.plate svg{max-width:560px}.hero .plate svg{max-width:520px}
.card>img{display:block;width:100%;height:auto;max-width:230px;aspect-ratio:1;object-fit:contain;margin:0 auto 8px;background:#f7faf2;border-radius:10px;padding:6px}
.bio>img{grid-column:1/-1;width:100%;height:auto;aspect-ratio:3/2;object-fit:contain;background:linear-gradient(#dcecf3,#f7faf2);border-radius:10px;margin-bottom:6px}
:root[data-theme=dark] :is(.card,.bio)>img{filter:brightness(.92)}
"""
i=s.index('/* quadros */'); s=s[:i]+css.lstrip()+s[i:]
open(B+'index.html','w').write(s); t=sum(os.path.getsize(B+'fig/'+f) for f in os.listdir(B+'fig')); print(len(os.listdir(B+'fig')),'figuras',t//1024,'KB; svg na página',s.count('<svg'),len(s)//1024,'KB')

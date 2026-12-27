# livro das aves: troca os desenhos planos pelas imagens de ave.py; nomes, setas e script de legendas continuam
import re,os
from PIL import Image
B='/home/claude/th4r1k.github.io/biblioteca/aves/'; U='../aves/fig/'; os.makedirs(B+'fig',exist_ok=True); s=open(B+'index.html').read()
def tag(n,q=84):
    a=f'/home/claude/flora/cru/a_{n}.png'; m=n.replace('_','-').lower(); b=B+f'fig/{m}.webp'
    if not os.path.exists(b) or os.path.getmtime(b)<os.path.getmtime(a): Image.open(a).convert('RGBA').save(b,quality=q,method=4)
    return m
im=lambda n,w,h:f'<image href="{U}{tag(n)}.webp" x="0" y="0" width="{w}" height="{h}"/>'
def simb(k):
    global s; s,c=re.subn(r'(<symbol id="b-'+k+r'" viewBox="0 0 240 200">).*?</symbol>',lambda m:m[1]+im(k,240,200)+'</symbol>',s,flags=re.S); assert c==1,k
for k in ('sabia','bemtevi','tucano','arara','beijaflor','joaodebarro','coruja','gralha'): simb(k)
def troca(rot,f):
    global s; s,c=re.subn(r'(<svg[^>]*viewBox="0 0 (\d+) (\d+)"[^>]*aria-label="'+re.escape(rot)+r'"[^>]*>)(.*?)</svg>',lambda m:m[1]+f(m[4],m[2],m[3])+'</svg>',s,flags=re.S); assert c==1,(rot,c)
def tudo(rot,n): troca(rot,lambda o,w,h:im(n,w,h))
G=lambda o,*c:''.join(x for x in re.findall(r'<(?:path|circle)[^>]*/>',o) if any(i in x for i in c))
for r,g in (('sabiá-laranjeira','g_folha'),('bem-te-vi','g_folha'),('tucano-toco','g_folha'),('arara-azul-grande','g_folha'),('beija-flor-tesoura','g_flor'),('joão-de-barro','g_forno'),('coruja-buraqueira','g_monte'),('gralha-azul','g_pinho')): troca('Ilustração: '+r,lambda o,w,h:im(g,240,200)+re.search(r'<use href="#b-[^>]*/>',o)[0])
troca('Sabiá-laranjeira com as regiões do corpo indicadas',lambda o,w,h:'<g transform="translate(-6 -56) scale(1.62)">'+im('g_liso',240,200)+im('sabia',240,200)+'</g>')
troca('Pena de voo com as partes indicadas',lambda o,w,h:im('pena4',w,h)+G(o,'r="9" fill="none"'))
troca('Detalhe ampliado das barbas, com bárbulas e ganchos',lambda o,w,h:re.search(r'<clipPath id="cl-zoom">.*?</clipPath>',o,re.S)[0]+G(o,'class="zbg"')+'<g clip-path="url(#cl-zoom)">'+im('zoom',w,h)+'</g>'+o[o.index('<circle cx="120" cy="120" r="104" fill="none"'):])
troca('Ave em voo com as quatro forças: sustentação, peso, tração e arrasto',lambda o,w,h:im('voa',w,h)+G(o,'class="arw'))
troca('Corte de uma asa com o fluxo de ar e a sustentação',lambda o,w,h:re.sub(r'<path[^>]*class="foil"/>',lambda m:im('asac',w,h),o))
for r,n in (('Pena do tipo contorno','t1'),('Pena do tipo rêmige','t2'),('Pena do tipo retriz','t3'),('Pena do tipo penugem','t4'),('Pena do tipo filopluma','t5'),('Silhueta com asa elíptica','v1'),('Silhueta com asa de alta velocidade','v2'),('Silhueta com asa planadora marinha','v3'),('Silhueta com asa planadora terrestre','v4'),('Bico cônico','b1'),('Bico em gancho','b2'),('Bico longo e fino','b3'),('Bico grande e serrilhado','b4'),('Bico cinzel','b5'),('Bico com lamelas','b6'),('Pé anisodáctilo','pe1'),('Pé zigodáctilo','pe2'),('Pé de rapina','pe4'),('Ovo em corte com as partes indicadas','ovo'),('Filhotes altriciais no ninho, sem penas e de bico aberto','filh'),('Filhote precocial de pato, coberto de penugem e de pé','pato'),('Traqueia, siringe, brônquios e pulmões de uma ave','siringe'),('Osso de ave em corte, oco e com escoras internas','v_osso')): tudo(r,n)
troca('Pé palmado',lambda o,w,h:G(o,'#7fc4e8')+im('pe3',w,h))
troca('Ninho de joão-de-barro em corte, com o caminho da entrada até a câmara dos ovos',lambda o,w,h:im('ninho',w,h)+G(o,'class="path"','class="arwh"'))
i=s.index('<path class="wood"'); j=s.index('<g class="leafs">'); k=s.index('</g>',j)+4; s=s[:i]+f'<image href="{U}{tag("g_capa")}.webp" x="540" y="370" width="660" height="240"/>'+s[k:]
for a,b in (('M145 86 h10','M145 77 h10'),('M181 82 h10','M181 74 h10'),('M217 84 h10','M217 78 h10'),('M253 90 h10','M253 85 h10'),('"n": "Crisso", "x": 156.0, "y": 172.4','"n": "Crisso", "x": 172.5, "y": 179.5')): s=s.replace(a,b)
open(B+'index.html','w').write(s); print(len(s))

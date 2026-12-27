# troca as pranchas planas, a tabela, os ciclos e as simbioses pelas imagens de g6.py; os nomes, setas e fluxos ficam como estavam
import re,os
from PIL import Image
B='/home/claude/th4r1k.github.io/biblioteca/plantas/'; U='../plantas/fig/'; s=open(B+'index.html').read()
def tag(n,q=86):
    a=f'/home/claude/flora/cru/{n}.png'; i=Image.open(a).convert('RGBA'); n=n.replace('_','-').lower(); b=B+f'fig/{n}.webp'
    if not os.path.exists(b) or os.path.getmtime(b)<os.path.getmtime(a): i.save(b,quality=q,method=4)
    return n
def troca(rot,f):
    global s; s,k=re.subn(r'(<svg viewBox="0 0 (\d+) (\d+)"[^>]*aria-label="'+rot+r'[^"]*"[^>]*>)((?:(?!</svg>).)*)</svg>',lambda m:m[1]+f(m[4],m[2],m[3])+'</svg>',s,flags=re.S); assert k==1,(rot,k)
im=lambda n,w,h:f'<image href="{U}{tag(n)}.webp" x="0" y="0" width="{w}" height="{h}"/>'
def fica(o,extra=()):
    """guarda textos, linhas de nome, fluxos e setas"""
    L=re.findall(r'<path [^>]*>|<circle class="ldd"[^>]*>|<text .*?</text>',o,re.S); return ''.join(x for x in L if x[:5]=='<text' or 'class="ld' in x or 'marker-end' in x or 'class="flow"' in x or any(e in x for e in extra))
def prancha(rot,n,extra=(),mais=lambda x:x): troca(rot,lambda o,w,h:'\n'+im(n,w,h)+mais(fica(o,extra)))
halo=lambda x:re.sub(r'<path class="ld" d="([^"]*)"/>',r'<path d="\1" stroke="#fff" stroke-width="3.4" opacity=".7" fill="none"/>\g<0>',x)
prancha('Xilema com elementos','P_vasos',mais=halo)
troca('Pistilo com tubo',lambda o,w,h:'\n'+im('P_pistilo',w,h)+'<circle cx="70" cy="137" r="23" fill="none" stroke="#5a6a5e" stroke-width="1.2" stroke-dasharray="3 3"/>'+halo(fica(o)))
prancha('Folha ao sol','P_fotos',('M54 36','M34 8V4'),lambda x:x.replace('M54 36L112 56M48 46L92 66M60 30L150 46"','M54 36L112 56M48 46L92 66M60 30L150 46" fill="none"').replace('M34 52v-4M14 28h-4M58 28h-4M20 14l-3-3M48 14l3-3M20 42l-3 3M48 42l3 3"','M34 52v-4M14 28h-4M58 28h-4M20 14l-3-3M48 14l3-3M20 42l-3 3M48 42l3 3" stroke="#f2b705" stroke-width="2" stroke-linecap="round"')+'<circle cx="210" cy="70" r="10" fill="none" stroke="#fff" stroke-width="2.4"/>')
fl=lambda x:re.sub(r'(<path class="flow"[^>]*?)/>',r'\1 fill="none" stroke-width="2.6" stroke-linecap="round"/>',re.sub(r'(<path class="flow" d="([^"]*)")',r'<path d="\2" fill="none" stroke="#fff" stroke-width="4.4" opacity=".5" stroke-linecap="round"/>\1',x))
prancha('Planta mostrando a água','P_agua',('c-4-5 4-9',),lambda x:re.sub(r'(d="M\d+ \d+c-4-5[^"]*")',r'\1 fill="none" stroke="#7fb5d6" stroke-width="2" stroke-linecap="round"',fl(x)).replace('d="M82 392L140 398"','d="M82 392L140 398" stroke="#2b86c5" stroke-width="2"').replace('d="M276 420L226 418"','d="M276 420L226 418" stroke="#2b86c5" stroke-width="2"'))
prancha('Anel de Malpighi','P_anel',mais=lambda x:halo(fl(x)))
prancha('Barril de Liebig','P_barril')
prancha('Fototropismo','P_trop',('M180 30V222','M146 70'))
prancha('Dois vasos','P_brita')
tag('t_flor3'); flor=lambda x,y,e=1:f'<image href="{U}s-radial.webp" x="{x-19}" y="{y-19}" width="38" height="38"/>'; mudo=lambda x,y:f'<image href="{U}{tag("w_v_muda")}.webp" x="{x-24}" y="{y-17}" width="48" height="27.4"/>'
def curto(o,w,h):
    o=re.sub(r'<use href="#flw" transform="translate\((\d+) (\d+)\)[^>]*/>',lambda m:flor(int(m[1]),int(m[2])),o); return re.sub(r'<use href="#pp-v" transform="translate\((\d+) (\d+)\)"/>',lambda m:mudo(int(m[1]),int(m[2])),o)
troca('Plantas de dia curto',curto)
img=lambda n,w=240,h=160:f'<img src="{U}{n}.webp" width="{w}" height="{h}" alt="" loading="lazy" decoding="async">'
def fila(padrao,L,w,h):
    global s; it=iter(L); s,k=re.subn(padrao,lambda m:(lambda n:img(tag(n) if os.path.exists(f'/home/claude/flora/cru/{n}.png') and not os.path.exists(B+f'fig/{n}.webp') else n,w,h))(next(it)),s,flags=re.S); assert k==len(L),(k,len(L))
fila(r'<svg viewBox="0 0 120 80" aria-hidden="true">(?:(?!</svg>).)*</svg>',['t_mono','t_dico','n-paralela','n-pena','t_flor3','s-radial','t_caulem','t_cauled','r-fasciculada','r-pivotante','t_polen1','t_polen3'],240,160)
fila(r'<svg viewBox="0 0 96 80" aria-hidden="true">(?:(?!</svg>).)*</svg>',['y_m1','y_m2','y_m3','y_m4','y_m5','y_m6','g-samambaia','y_f2','y_f3','y_f4','y_f5','y_f6'],192,160)
fila(r'<svg viewBox="0 0 150 150" aria-hidden="true">(?:(?!</svg>).)*</svg>',['e_ecto','e_arb','e_nod'],480,480)
s=s.replace('/* ilustrações em 3D */','''/* ilustrações em 3D */
.mx .c img{display:block;width:100%;max-width:150px;height:auto;aspect-ratio:3/2;object-fit:contain;margin:0 auto 4px}
ol.steps li:has(>img){grid-template-columns:112px minmax(0,1fr)}
.steps img{box-sizing:border-box;display:block;width:112px;height:auto;aspect-ratio:6/5;object-fit:contain;background:#f7faf2;border-radius:8px;padding:3px;color-scheme:light}
:root[data-theme=dark] .steps img{background:#e2e9da}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .steps img{background:#e2e9da}}''',1)
s=s.replace('x="266" y="323" text-anchor="middle">no estroma','x="254" y="326" text-anchor="end">no estroma').replace('x="276" y="40" text-anchor="end">caule sobe','x="262" y="44" text-anchor="end">caule sobe')
# peças das figuras interativas
for n in ['v_vaso','v_muda','v_lab','v_criz0','v_criz1','v_trigo0','v_trigo1','d_0','d_0s','d_1','d_1s',*[f'd_{k}' for k in range(2,8)],'v_epid',*[f'v_est{k}' for k in range(7)],*[f'f_{k:02d}' for k in range(17)]]: tag('w_'+n,82)
open(B+'index.html','w').write(s)

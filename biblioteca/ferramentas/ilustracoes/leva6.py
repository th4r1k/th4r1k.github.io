# acrílica em madeira: troca os desenhos planos pelas amostras de tinta.py e pelos objetos de acr3d.py; textos, setas e linhas ficam
import re,os
from PIL import Image
B='/home/claude/th4r1k.github.io/biblioteca/acrilica-em-madeira/'; U='../acrilica-em-madeira/fig/'; os.makedirs(B+'fig',exist_ok=True); s=open(B+'index.html').read(); F='/home/claude/flora/'
def grava(I,m,q=82):
    b=B+f'fig/{m}.webp'; I.save(b,quality=q,method=4); return m
def tag(n,W=None):
    a=(F+f'tin/{n}.png') if os.path.exists(F+f'tin/{n}.png') else F+f'cru/k_{n}.png'; I=Image.open(a).convert('RGBA')
    if W and I.width>W: I=I.resize((W,round(I.height*W/I.width)),Image.LANCZOS)
    return grava(I,n.strip('_').replace('_','-').lower())
im=lambda n,x,y,w,h,W=None:f'<image href="{U}{tag(n,W)}.webp" x="{x}" y="{y}" width="{w}" height="{h}"/>'
def troca(ini,f):
    global s; s,c=re.subn(r'(<svg[^>]*viewBox="0 0 (\d+) (\d+)"[^>]*aria-label="'+re.escape(ini)+r'[^"]*"[^>]*>)(.*?)</svg>',lambda m:m[1]+f(m[4],int(m[2]),int(m[3]))+'</svg>',s,flags=re.S); assert c==1,(ini,c)
G=lambda o,*c:''.join(x for x in re.findall(r'<defs>.*?</defs>|<text .*?</text>|<g class="ld">.*?</g>|<path [^>]*>|<circle [^>]*>|<rect [^>]*>|<g>\s*<path class="hld".*?</g>',o,re.S) if x.startswith(('<text','<g')) or 'class="ld"' in x or any(i in x for i in c))
tudo=lambda ini,n,W=960:troca(ini,lambda o,w,h:im(n,0,0,w,h,W))
for a,n in (('Amostra de MDF','m_mdf'),('Amostra de chapa','m_fibra'),('Amostra de compensado','m_compensado'),('Amostra de pinus','m_pinus'),('Madeira rica','m_tanino'),('Fatia de tronco','m_fatia'),('Madeira de pallet','m_pallet'),('Painel artístico','m_painel'),('Madeira tratada','m_autoclave'),
 ('Madeira crua','t_demaos'),('Sombra em degradê','t_flutuar'),('Folhas e uma','t_duascores'),('Pinceladas básicas','t_basicas'),('Pincel seco','t_seco'),('Aguada azul','t_aguada'),('Velaturas','t_velatura'),('Folhagem em','t_pontilhado'),('Esfregaço','t_esfregaco'),('Degradê suave','t_degrade'),('Camadas translúcidas','t_camadas'),('Linhas finas','t_liner'),
 ('Textura de esponja','f_esponja'),('Estrela em','f_estencil'),('Triângulos','f_fita'),('Camada creme','f_craquele'),('Pintura azul-esverdeada','f_desgaste'),('Pintura clara','f_patina'),('Madeira com caiado','f_caiado'),('Mandala','f_mandala'),('Folhas douradas','f_folhaouro'),('Imagem impressa','f_transferencia'),('Relevo de pasta','f_relevo'),('Pintura fluida','f_fluida'),('Folha pirografada','f_pirografia'),('Flores de guardanapo','f_guardanapo'),('Relevo escuro','f_secoouro'),
 ('Tinta úmida','filme1'),('Coalescência','filme3'),('Tinta em pasta','monte1'),('Tinta cremosa','monte2'),('Tinta fluida','monte3'),('Tinta líquida','monte4'),('Aguada transparente','monte5'),('Velatura: camada','monte6'),('Desenho preso','d_1'),('Madeira com o contorno','d_3')): tudo(a,n)
troca('Evaporação',lambda o,w,h:im('filme2',0,0,w,h)+o[o.index('<g fill="none" stroke="#7f97b0" stroke-width="1.6"'):])
troca('Caneta estilete',lambda o,w,h:im('d_2',0,0,w,h)+'<rect x="14" y="20" width="172" height="120" rx="2" fill="none" stroke="#d3cab8"/>'+im('pena_',0,0,w,h))
def pincel(ini,k):
    a=Image.open(F+f'tin/x_{k}.png').convert('RGBA'); b=Image.open(F+f'cru/k_q_{k}.png').convert('RGBA').resize(a.size,Image.LANCZOS); al=b.split()[3]; from PIL import ImageFilter,ImageChops; sh=ImageChops.offset(al,9,12).filter(ImageFilter.GaussianBlur(7)).point(lambda v:int(v*.42)); a=Image.composite(Image.new('RGBA',a.size,(70,58,44,255)),a,sh); a.alpha_composite(b); grava(a,'q-'+k); troca(ini,lambda o,w,h:f'<image href="{U}q-{k}.webp" x="0" y="0" width="{w}" height="{h}"/>')
for a,k in (('Pincel chato e','chato'),('Pincel chato curto','curto'),('Pincel redondo','redondo'),('Pincel língua','gato'),('Pincel chanfrado','chanfrado'),('Pincel adaga','adaga'),('Pincel liner','liner'),('Pincel leque','leque'),('Pincel pata','veado'),('Pincel mop','mop'),('Pincel de estêncil','estencil'),('Trincha e','trincha'),('Pincel de espuma','espuma'),('Rolinho','rolo'),('Boleador','boleador'),('Espátula','espatula')): pincel(a,k)
halo=lambda x:re.sub(r'<path class="ld" d="([^"]*)"/>',r'<path d="\1" stroke="#fff" stroke-width="3.2" opacity=".6" fill="none"/>\g<0>',x)
troca('Seção de tronco',lambda o,w,h:im('m_secao',0,0,260,260)+'<path d="M138.7 125 211 83M116.8 55.2A76 76 0 0 1 178.9 71.8" stroke="#fff" stroke-width="7" opacity=".7" fill="none" stroke-linecap="round"/>'+halo(G(o,'<defs','marker-end','r="7"','r="2"')))
troca('Sem bloqueio',lambda o,w,h:im('mancha',0,0,w,h)+G(o,'<defs')+re.search(r'<g stroke="#7a3d12".*',o,re.S)[0] if 0 else im('mancha',0,0,w,h)+G(o,'<defs')+''.join(re.findall(r'<g stroke="#7a3d12".*?</g>',o,re.S)))
troca('Lixar a favor',lambda o,w,h:im('p_lixar',10,34,340,116)+'<path d="M36 90H196M248 56V132" stroke="#fff" stroke-width="8" opacity=".6" fill="none" stroke-linecap="round"/>'+G(o,'<defs','marker-end'))
troca('Levantar a fibra',lambda o,w,h:im('fibras',0,0,w,h)+G(o)); troca('Na quina viva',lambda o,w,h:im('quinas',0,0,w,h)+G(o,'#bf2a24'))
troca('Quatro demãos',lambda o,w,h:im('p_gesso0',10,8,72,72,360)+im('p_gesso1',99,8,72,72,360)+im('p_gesso0',188,8,72,72,360)+im('p_gesso1',277,8,72,72,360)+'<g fill="none" stroke="#cfc6b4" stroke-width="1">'+''.join(f'<rect x="{x}" y="8" width="72" height="72" rx="2"/>' for x in (10,99,188,277))+'</g>'+G(o))
troca('Painel fino',lambda o,w,h:im('empeno',0,0,w,h)+G(o)+re.search(r'<g stroke="currentColor".*?</g>',o,re.S)[0])
troca('Rótulo de um pote',lambda o,w,h:im('pote_',0,0,w,h)+o[o.index('<text x="82" y="114"'):])
troca('Anatomia do pincel',lambda o,w,h:im('q_anat',0,0,w,h)+G(o)); troca('Paleta úmida',lambda o,w,h:re.search(r'<g stroke="currentColor".*?</g>',o,re.S)[0]+im('paleta',0,0,w,h)+G(o))
troca('Círculo cromático',lambda o,w,h:im('c_roda',70,50,260,260)+G(o,'stroke-dasharray')); troca('Esfera iluminada',lambda o,w,h:''.join(re.findall(r'<ellipse[^>]*/>',o)[:2])+im('c_esfera',64,42,172,172)+G(o))
troca('Teste sobre faixa',lambda o,w,h:im('c_teste',0,0,360,128)+re.search(r'<g class="ls" text-anchor.*?</g>',o,re.S)[0]); troca('Verniz fosco',lambda o,w,h:im('v_fosco',20,12,320,86)+G(o)); troca('Tábua em',lambda o,w,h:im('tabua',0,0,w,h)+halo(G(o,'#5fa7dc" stroke-width'))); troca('Fita com borda',lambda o,w,h:im('fitas',0,0,w,h)+G(o))
for ini,n,W in (('Corte em degraus','capa',1900),('Corte de uma pintura','capam',1000)):
    troca(ini,lambda o,w,h:re.search(r'<ellipse[^>]*/>',o)[0]+im(n,0,0,w,h,W)+re.search(r'<g>\s*<path class="hld".*?</g>',o,re.S)[0])
s=s.replace('x="20" y="140">Frente e verso','x="20" y="131">Frente e verso')
def dab(m): c=m[2][1:].lower(); return m[1]+f'<image href="{U}{tag("dab-"+c,464)}.webp" x="0" y="0" width="120" height="44"/></svg>'
s,c=re.subn(r'(<svg class="dab[^"]*" viewBox="0 0 120 44" style="--c:(#\w{6})"[^>]*>)\s*<use href="#dab"/>\s*</svg>',dab,s); print('dabs',c); open(B+'index.html','w').write(s); print(len(s)//1024,'KB')

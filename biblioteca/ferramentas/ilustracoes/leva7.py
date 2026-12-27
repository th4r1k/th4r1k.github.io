# põe as figuras no livro Observação de estrelas
import json,re,os
from PIL import Image
D='/home/claude/th4r1k.github.io/biblioteca/estrelas/'; F=D+'fig/'; os.makedirs(F,exist_ok=True)
def sv(src,n,w,q=84): a=Image.open(src); a=a if a.mode=='RGBA' else a.convert('RGB'); k=w/a.width; a=a.resize((w,round(a.height*k)),Image.LANCZOS) if k<1 else a; a.save(F+n+'.webp',quality=q,method=4); return a.size
for n in ('verao','outono','inverno','primavera'): sv(f'ceu/ceu-{n}.png','ceu-'+n,1440,80)
sv('ceu/carta.png','carta',1000,80)
for n in ('quarto','cheia','terminador'): sv(f'ceu/lua-{n}.png','lua-'+n,640,84)
for f in os.listdir('ceu'):
    if f.startswith('oc-'): sv('ceu/'+f,f[:-4],420,84)
TS={n:sv(f'cru/t_{n}.png','t-'+n,1300 if n[:2]!='m_' else 700,86) for n in ('refrator','newtoniano','cassegrain','m_altaz','m_dob','m_eq')}
s=open(D+'index.html').read()
def im(n,w,h,alt=''): return f'<img src="../estrelas/fig/{n}.webp" width="{w}" height="{h}" alt="{alt}" loading="lazy" decoding="async">'
def cena(n,alt,cap):
    J=json.load(open(f'ceu/ceu-{n}.json')); g=''.join('<path class="figura" d="M'+'L'.join(f'{x:g} {y:g}' for x,y in l)+'"/>' for l in J['l']); t=''.join(f'<text class="r-{c}" x="{x:g}" y="{y+4:g}"'+(f' text-anchor="{a}"' if a!='start' else '')+f'>{r}</text>' for r,x,y,a,c in J['r'] if c!='x' and y<465)
    return f'<figure class="ilu"><div class="cena ceu-foto">{im("ceu-"+n,1440,960,alt)}<svg viewBox="0 0 720 480" aria-hidden="true">{g}{t}</svg></div><figcaption>{cap}</figcaption></figure>\n'
def ocs(L,cap,cl=''): return f'<figure class="ilu"><ul class="ocs{cl}">'+''.join(f'<li>{im(n,420,420)}<strong>{a}</strong><span>{b}</span></li>' for n,a,b in L)+(f'</ul><figcaption>{cap}</figcaption></figure>\n' if cap else '</ul></figure>\n')
# ---- telescópios
def R(d,c=''): return f'<path class="raio-b" d="{d}"/><path class="raio{c}" d="{d}"/>'
def T(x,y,t,a='middle'): return f'<text x="{x}" y="{y}" text-anchor="{a}">{t}</text>'
def fio(d): return f'<path class="leva" d="{d}"/>'
def tel(n,vb,box,corpo,alt,cap):
    w,h=TS[n]; X,Y,W,H=vb; bx,by,bw,bh=box
    return f'<figure class="ilu tel"><div class="cena"><svg viewBox="{X} {Y} {W} {H}" role="img" aria-label="{alt}"><image href="../estrelas/fig/t-{n}.webp" x="{bx}" y="{by}" width="{bw}" height="{bh}"/>{corpo}</svg></div><figcaption>{cap}</figcaption></figure>\n'
foco=522; r=''.join(R(f'M4 {100+h}H100L{foco} 100L560 {100-h*38/422:.1f}') for h in (-37,-19,19,37))+''.join(R(f'M592 {100+h}H636') for h in (-3,3))
A=tel('refrator',(0,8,640,200),(0,0,640,200),r+fio('M101 148V172')+T(101,192,'Lente objetiva')+fio('M522 100V60')+T(522,50,'Foco')+fio('M566 114V172')+T(566,192,'Ocular'),'Refrator em corte: a lente na frente do tubo junta os raios no foco, e a ocular os leva ao olho.','<strong>Refrator.</strong> A lente da frente junta a luz no foco; a ocular amplia a imagem formada ali.')
def nw(h): x=(148-60*h/475)/(1-h/475); return R(f'M10 {170+h}H{540-abs(h)*.1:.0f}L{x:.1f} {170+x-148:.1f}L148 82L{148-h*.10:.1f} 60')
r=''.join(nw(h) for h in (-54,-30,30,54))+''.join(R(f'M{150+q} 6V-26') for q in (-3,3))
A+=tel('newtoniano',(0,-28,640,304),(0,0,640,250),r+fio('M540 222V250')+T(540,268,'Espelho principal')+fio('M150 190V250')+T(150,268,'Espelho secundário')+fio('M168 30H200')+T(206,35,'Ocular','start'),'Newtoniano em corte: o espelho do fundo devolve a luz, e um espelho pequeno a desvia para a ocular na lateral.','<strong>Newtoniano.</strong> A luz entra pela boca aberta, bate no espelho do fundo e sai pela lateral, onde fica a ocular.')
def sc(h): t=15*h/66; return R(f'M96 {110+h}H{456+ (66-abs(h))*.08:.0f}L221 {110+t:.1f}L535 110')
r=''.join(sc(h) for h in (-66,-40,40,66))+''.join(R(f'M582 {110+q}H636') for q in (-3,3))
A+=tel('cassegrain',(56,4,584,240),(0,0,640,220),r+fio('M208 190V212')+T(208,232,'Lente corretora')+fio('M460 190V212')+T(452,232,'Espelho principal')+fio('M560 128V168')+T(560,186,'Ocular'),'Schmidt-Cassegrain em corte: a luz passa pela lente corretora, vai ao espelho do fundo, volta ao espelho da frente e sai por um furo atrás.','<strong>Schmidt-Cassegrain.</strong> A luz vai ao fundo, volta para a frente e sai por um furo no espelho principal. Por isso o tubo é curto.')
# ---- montagens
def mt(n,corpo,tit,cap,alt): return f'<li><svg viewBox="0 0 300 330" role="img" aria-label="{alt}"><image href="../estrelas/fig/t-{n}.webp" width="300" height="320"/>{corpo}</svg><p><strong>{tit}</strong> {cap}</p></li>'
arc=lambda d:f'<path class="giro-b" d="{d}"/><path class="giro" marker-start="url(#seta-g)" marker-end="url(#seta-g)" d="{d}"/>'
M='<figure class="ilu"><svg width="0" height="0" class="defs" aria-hidden="true"><defs><marker id="seta-g" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto-start-reverse"><path d="M0 0 10 5 0 10Z"/></marker></defs></svg><ul class="monts">'
M+=mt('m_altaz',arc('M104 158C116 176 184 176 196 158')+arc('M232 14C254 36 262 62 260 88'),'Altazimutal','Gira para os lados e para cima e para baixo.','Refrator sobre tripé, com setas nos dois movimentos: para os lados e para cima e para baixo.')
M+=mt('m_dob',arc('M92 312C120 326 180 326 208 312')+arc('M222 14C250 32 268 60 274 92'),'Dobsoniana','Os mesmos dois movimentos, numa caixa apoiada no chão.','Telescópio dobsoniano em caixa de madeira, com setas nos dois movimentos.')
M+=mt('m_eq','<path class="eixo" d="M41 193L290 87"/><path class="eixo-h" d="M41 193H112"/><path class="ang" d="M91 193A50 50 0 0 0 87 173.500"/>'+T(60,216,'23°','start')+T(298,134,'Polo sul','end')+arc('M196 152C214 144 218 124 208 108'),'Equatorial','Um eixo aponta para o polo sul celeste, a 23° de altura no norte do Paraná. Girar só esse eixo acompanha o céu.','Montagem equatorial com contrapeso: o eixo polar, inclinado 23 graus, aponta para o polo sul celeste.')
M+='</ul></figure>\n'
# ---- Lua, vistas e duplas
L=ocs([('lua-quarto','Quarto crescente','Luz de lado: as sombras desenham o relevo ao longo do terminador.'),('lua-terminador','O terminador de perto','Crateras do sul com o fundo ainda no escuro e a borda já ao sol.'),('lua-cheia','Lua cheia','Luz de frente: sem sombras, o relevo some e aparecem os raios de Tycho.')],'Imagens calculadas com o mapa de cor e o relevo medidos pela sonda LRO, da NASA. O sul está para cima, como se vê daqui ao olhar para a Lua no norte.',' lua3')
V={}
V['s-verao-dezembro-a-fevereiro']=cena('verao','Céu de verão olhando para o leste: Órion de lado, com Sírius abaixo à direita, Canopus à direita, Aldebarã e as Plêiades à esquerda.','Olhando para o leste, às 21h de meados de dezembro. As Três Marias levam a Sírius de um lado e a Aldebarã do outro. As posições são calculadas para o norte do Paraná.')
V['s-outono-marco-a-maio']=cena('outono','Céu de outono olhando para o sul: o Cruzeiro do Sul no alto, Alfa e Beta Centauri à esquerda e o Falso Cruzeiro à direita.','Olhando para o sul, às 21h de meados de maio. O Cruzeiro está em pé, no alto, com a mancha escura do Saco de Carvão ao lado de Acrux.')
V['s-inverno-junho-a-agosto']=cena('inverno','Céu de inverno olhando para o leste: o Escorpião no alto e Sagitário abaixo, com o centro da Via Láctea entre os dois.','Olhando para o leste e sudeste, às 21h de meados de junho. O centro da Via Láctea fica entre o ferrão do Escorpião e o bico do Bule.')
V['s-primavera-setembro-a-novembro']=cena('primavera','Céu de primavera olhando para o sul: Fomalhaut no topo, a constelação do Grou, Achernar e as duas Nuvens de Magalhães.','Olhando para o sul, às 21h de meados de outubro. É a parte do céu com menos estrelas brilhantes; Achernar e Fomalhaut servem de guia.')
O={}
O['s-verao-dezembro-a-fevereiro']=ocs([('oc-orion','Nebulosa de Órion','50×, com o Trapézio no centro'),('oc-pleiades','Plêiades','25×, campo de 2°'),('oc-tarantula','Tarântula','80×, na Grande Nuvem'),('oc-tucanae','47 Tucanae','100×, com núcleo brilhante')],'Simulação do que se vê pela ocular de um telescópio de uns 150 mm, em céu escuro. O olho quase não vê cor em nebulosas: elas aparecem cinzentas. A imagem pode surgir invertida ou espelhada, conforme o telescópio.')
O['s-outono-marco-a-maio']=ocs([('oc-carina','Eta Carinae','40×, com as faixas escuras'),('oc-joias','Caixinha de Joias','80×, com a estrela alaranjada no meio'),('oc-omega','Ômega Centauri','80×, milhares de pontinhos')],'')
O['s-inverno-junho-a-agosto']=ocs([('oc-m4','M4','80×, espalhado e fraco'),('oc-m7','M7','25×, ou um binóculo'),('oc-lagoa','Lagoa','40×, nebulosa e aglomerado juntos'),('oc-m22','M22','80×, estrelas até o centro')],'')
O['s-primavera-setembro-a-novembro']=ocs([('oc-helice','Hélice','40×, um anel muito apagado'),('oc-escultor','NGC 253','60×, fuso comprido e manchado'),('oc-andromeda','Andrômeda','25×, núcleo claro e bordas difusas')],'')
DU=ocs([('oc-d-alfa','Alfa Centauri','Amarela e alaranjada'),('oc-d-acrux','Acrux','Duas branco-azuladas'),('oc-d-beta-mon','Beta Monocerotis','Uma tripla'),('oc-d-rigel','Rigel','A companheira some no brilho'),('oc-d-antares','Antares','A companheira quase colada'),('oc-d-albireo','Albireo','Dourada e azul')],'Simulação com aumento alto e ar estável. Cada quadro tem uma escala própria. Os anéis finos em volta das estrelas vêm da óptica do telescópio, não das estrelas.',' tres')
CSS='''
  /* Ilustrações */
  .ilu { margin: 1.5rem 0 1.9rem; }
  .ilu figcaption { color: var(--texto-2); font-size: .92rem; line-height: 1.55; margin-top: .7rem; }
  .ilu figcaption strong { color: var(--texto); }
  .ilu img { display: block; width: 100%; height: auto; }
  .cena { position: relative; }
  .cena svg { display: block; width: 100%; height: auto; }
  .ceu-foto { border-radius: 10px; overflow: hidden; }
  .ceu-foto svg { position: absolute; inset: 0; height: 100%; }
  .ceu-foto .figura { fill: none; stroke: #b9c8ee; stroke-width: 1; opacity: .5; }
  .ilu text { font: 700 14px var(--fonte-texto); fill: #eef2ff; paint-order: stroke; stroke: #0a1026; stroke-width: 3.5px; stroke-linejoin: round; }
  .ilu .r-c { fill: #ffd9a0; font-size: 15.5px; }
  .ilu .r-s { font-weight: 400; fill: #c3cdea; font-size: 13px; }
  .tel + .tel { margin-top: 0; }
  .tel text { font-size: 15px; }
  .raio, .raio-b { fill: none; stroke-linejoin: round; }
  .raio { stroke: #ffd76e; stroke-width: 1.7; }
  .raio-b { stroke: #ffb52e; stroke-width: 5; opacity: .2; }
  .leva { stroke: #a9b2ce; stroke-width: 1; fill: none; }
  .monts, .ocs { list-style: none; padding: 0; margin: 0; display: grid; gap: 1.1rem; }
  .monts li, .ocs li { margin: 0; }
  .monts { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .monts svg { display: block; width: 100%; height: auto; }
  .monts p { margin: .5rem 0 0; font-size: .95rem; line-height: 1.5; color: var(--texto-2); }
  .monts strong, .ocs strong { display: block; color: var(--texto); }
  .monts text { font-size: 17px; }
  .giro, .giro-b, .eixo, .eixo-h, .ang { fill: none; }
  .giro { stroke: #ffd76e; stroke-width: 3; }
  .giro-b { stroke: #0a1026; stroke-width: 6; opacity: .5; }
  #seta-g path { fill: #ffd76e; }
  .eixo { stroke: var(--rigel); stroke-width: 2; stroke-dasharray: 7 5; }
  .eixo-h, .ang { stroke: var(--rigel); stroke-width: 1.4; }
  .defs { position: absolute; }
  .ocs { grid-template-columns: repeat(auto-fit, minmax(9.2rem, 1fr)); }
  .ocs strong { margin-top: .5rem; line-height: 1.3; font-size: .98rem; }
  .ocs span { display: block; color: var(--texto-2); font-size: .88rem; line-height: 1.45; }
  .ocs.lua3, .ocs.tres { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .foto-carta { display: inline; }
  .antigo { display: none; }
  html[data-visao="noturna"] .foto-carta { display: none; }
  html[data-visao="noturna"] .antigo { display: inline; }
  html[data-visao="noturna"] .ilu img, html[data-visao="noturna"] .ilu svg, html[data-visao="noturna"] .campo-visual { filter: grayscale(1) brightness(.42) sepia(1) hue-rotate(-50deg) saturate(9); }
  html[data-visao="noturna"] .ceu-foto { filter: grayscale(1) brightness(.42) sepia(1) hue-rotate(-50deg) saturate(9); }
  html[data-visao="noturna"] .ilu .ceu-foto img, html[data-visao="noturna"] .ilu .ceu-foto svg { filter: none; }
  @media (max-width: 560px) {
    .ceu-foto .r-s { display: none; }
    .ceu-foto .r-n { font-size: 24px; stroke-width: 5px; }
    .ceu-foto .r-c { font-size: 26px; stroke-width: 5px; }
    .ceu-foto .figura { stroke-width: 1.8; }
    .tel text { font-size: 23px; }
    .raio { stroke-width: 2.2; }
    .monts { grid-template-columns: 1fr; gap: 1.3rem; }
    .monts li { display: grid; grid-template-columns: 44% 1fr; gap: 1rem; align-items: center; }
    .monts text { font-size: 24px; }
    .ocs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .ocs.lua3, .ocs.tres { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .ocs li:last-child:nth-child(odd) { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: 1fr auto auto 1fr; column-gap: 1.1rem; }
    .ocs li:last-child:nth-child(odd) img { grid-row: 1 / 5; }
    .ocs li:last-child:nth-child(odd) strong { grid-column: 2; grid-row: 2; }
    .ocs li:last-child:nth-child(odd) span { grid-column: 2; grid-row: 3; }
  }
'''
def um(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
um("\n  /* Impressão */\n",CSS+"\n  /* Impressão */\n")
um("    .barra, .indice, .sumario-movel, .calc,","    .foto-carta { display: none; }\n    .antigo { display: inline; }\n    .ilu, .monts li, .ocs li { break-inside: avoid; }\n    .ocs { grid-template-columns: repeat(4, 1fr) !important; }\n    .barra, .indice, .sumario-movel, .calc,")
def depois_tabela(i): # fim da primeira tabela depois do ponto i
    j=s.index('</table>',i); return s.index('</div>',j)+7
def ins(i,t):
    global s; s=s[:i]+'      '+t+s[i:]
i=s.index('id="s-tipos-de-telescopio"'); ins(s.index('\n',i)+1,A)
i=s.index('id="s-montagens"'); ins(s.index('\n',i)+1,M)
i=s.index('id="s-a-lua"'); ins(s.index('</ul>',i)+6,L)
for k in V:
    i=s.index(f'id="{k}"'); ins(depois_tabela(i),O[k]); ins(s.index('\n',i)+1,V[k])
i=s.index('id="s-estrelas-duplas-e-cores"'); ins(depois_tabela(s.index('<table class="resp">',i)),DU)
um('o Cruzeiro do Sul, Alfa e Beta Centauri e o Escorpião.</p>','o Cruzeiro do Sul, Alfa e Beta Centauri e o Escorpião.</p>\n      <p>No <a href="#roteiro">roteiro</a>, cada estação abre com uma vista do céu às 21h, com os nomes.</p>')
# carta de abertura: céu real por baixo; o desenho antigo fica para a visão noturna e para o papel
i=s.index('<path class="via-lactea" '); j=s.index('rotate(35 238.7 317)"/>')+len('rotate(35 238.7 317)"/>'); s=s[:i]+'<image class="foto-carta" href="../estrelas/fig/carta.webp" x="0" y="0" width="460" height="460"/><g class="antigo">'+s[i:j]+'</g>'+s[j:]
# Lua de verdade na calculadora
um('<g clip-path="url(#clip-campo)"><circle class="lua"','<defs><pattern id="lua-real" width="1" height="1" patternContentUnits="objectBoundingBox"><image href="../estrelas/fig/lua-cheia.webp" x="-.01" y="-.01" width="1.02" height="1.02"/></pattern></defs>\n                  <g clip-path="url(#clip-campo)"><circle class="lua"')
um('.lua { fill: var(--texto-2); opacity: .5; }','.lua { fill: url(#lua-real); }')
open(D+'index.html','w').write(s); print(sum(os.path.getsize(F+f) for f in os.listdir(F))//1024,'KB',len(os.listdir(F)))

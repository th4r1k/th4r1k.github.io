#!/usr/bin/env python3
"""Monta a biblioteca a partir de ../acervo.json. Pode rodar quantas vezes quiser: o resultado é sempre o mesmo.

    cd biblioteca/ferramentas
    npm install && pip install fonttools brotli beautifulsoup4 lxml      # só na primeira vez
    python3 monta.py

Prepara cada livro (../<id>/index.html), escreve ../index.html, ../lista.html, ../estante.css e ../busca/.
Depois rode a montagem da página principal, que embute a lista: node inicio/fonte/web/monta.mjs"""
import hashlib, html, json, re, shutil
from pathlib import Path
import desenhos, fontes, pecas, texto, titulos

AQUI = Path(__file__).resolve().parent; BIB = AQUI.parent; SITE = 'https://th4r1k.github.io'
AC = json.loads((BIB / 'acervo.json').read_text(encoding='utf8')); E = {e['id']: e for e in AC['estantes']}
AC['livros'].sort(key=lambda x: list(E).index(x['estante'])); L = AC['livros']; x_ = html.escape
cores = lambda x: f"--c:{x['cor']};--t:{x['tinta']}" + (f";--f:{x['faixa']}" if 'faixa' in x else '')


def bloco(p, nome, conteudo, onde):
    """põe um trecho marcado na página, no lugar do anterior. onde: função que diz a posição"""
    p = re.sub(rf'<!--{nome}-->.*?<!--/{nome}-->\n?', '', p, flags=re.S); i = onde(p); return p[:i] + f'<!--{nome}-->{conteudo}<!--/{nome}-->\n' + p[i:]


# índice, capítulo atual e lugar em que a pessoa parou: em todo livro, menos nos que têm "leitor": false no acervo
PECAS = {f: hashlib.sha256((BIB / f).read_bytes()).hexdigest()[:8] for f in ('pecas.js', 'pecas.css')}; LEITOR = hashlib.sha256((BIB / 'leitor.js').read_bytes()).hexdigest()[:8]; CSSLEITOR = '<style>bib-leitor{display:none}@media screen and (scripting:enabled){bib-leitor{display:block;position:sticky;top:0;z-index:60;height:49px;grid-column:1/-1}[data-leitor-indice]{display:none!important}html{scroll-padding-top:64px}/*LIVRO*/}</style>'
ROLA = lambda *q: ','.join(q) + '{position:relative!important;top:0!important}'                                   # barra que só repete o índice: rola com a página
ABAIXO = lambda *q: ','.join(q) + '{top:49px!important}html{scroll-padding-top:112px}'                          # barra com busca, botões ou telefone de ajuda: fica logo abaixo
LADO = lambda *q: '@media(min-width:760px){' + ','.join(q) + '{top:49px!important;max-height:calc(100vh - 49px)!important;overflow-y:auto}}'
SOME = lambda *q: ','.join(q) + '{display:none!important}'                                                     # fio de progresso repetido
LEITURA = {**{i: LADO('nav.indice') for i in 'decisao alimentacao condicao-fisica foco habitos memoria habilidades comunicacao financas calma sono relacoes'.split()},
    **{i: ROLA('nav.navrow') for i in 'inteligencia-artificial programacao-competitiva postgresql'.split()}, **{i: ROLA('nav.toc') for i in 'preparar-tela tempo aves rsa bitcoin desfralde'.split()}, **{i: ROLA('#sumario') for i in 'acrilica-em-madeira filosofia plantas'.split()},
    'teoria-da-cor': ROLA('body>nav,main~nav,header~nav'), 'lean': ROLA('#indice'), 'cerebro': ROLA('#trilha'), 'ler-melhor': ROLA('nav.rumo'), 'tchau-chupeta': ROLA('nav.secnav'), 'terapia-de-casal': ROLA('header.topo'), 'mente-em-forma': ROLA('header.topbar') + SOME('#progress'), 'escrever-melhor': ROLA('div.barra') + SOME('.traco'),
    'estrelas': ABAIXO('header.barra'), 'soja': ABAIXO('header.top'), 'corpo-humano': ABAIXO('header.topbar'), 'depressao': ABAIXO('.helpbar'), **{i: '@media(max-width:759px){' + ROLA(q) + '}@media(min-width:760px){' + ABAIXO(q) + '}' for i, q in (('cancer', 'header.topbar'), ('plantas-medicinais', '#bar'))},
    'hashimoto': ROLA('header.topbar') + LADO('#toc'), 'demencia': ROLA('div.barra') + LADO('#sumario') + SOME('.progresso'), 'hipnoterapia': ROLA('header.topo') + LADO('#sumario') + SOME('#progresso'), 'alzheimer': LADO('#sumario'), 'programar-com-ia': LADO('#toc') + SOME('#progress'),
    'escalada': LADO('nav.toc'), 'parar-de-fumar': LADO('nav.toc'), 'ansiedade': LADO('nav.toc'), 'servidores-mcp': LADO('nav.toc'), 'frangos-de-corte': LADO('nav.sumario'), 'ia-local': LADO('aside.toc-side'), 'pentest': LADO('aside.toc-side')}


def tempo(m): return f'{m} min' if m < 60 else f'{m // 60} h' + (f' {m % 60:02d}' if m % 60 else '') if m < 600 else f'{m // 60} h'


# ---------------------------------------------------------------- 1. cada livro
LETRA, CSSLETRA = titulos.faz(L, [('l-bib', 'Diplomata SC', 400, 'BIBLIOTECAbiblioteca')]); REGRA = dict(re.findall(r'(@font-face\{font-family:([\w-]+);[^}]*\})', CSSLETRA) and [(b, a) for a, b in re.findall(r'(@font-face\{font-family:([\w-]+);[^}]*\})', CSSLETRA)])
SETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg>'; LUPA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>'
CSSTOPO = ':host{all:initial;display:block;position:relative;z-index:1;grid-column:1/-1;flex:none;width:100%}@media print{:host{display:none}}*{box-sizing:border-box}nav{display:flex;align-items:center;gap:4px;height:44px;padding:0 max(6px,env(safe-area-inset-right)) 0 max(6px,env(safe-area-inset-left));background:#143d30;color:#fbf2dc;border-bottom:3px solid var(--c);font:600 15px/1 system-ui,sans-serif}a{color:inherit;text-decoration:none;height:41px;display:flex;align-items:center;padding:0 9px}a:focus-visible{outline:3px solid #ffd23c;outline-offset:-3px}.b{font:400 min(16px,3.7vw)/1 l-bib,Georgia,serif;gap:3px;flex:none}.e{margin-right:auto;min-width:0;white-space:nowrap;overflow:hidden;opacity:.86}.e::before{content:"/";margin-right:min(12px,2.6vw);opacity:.5}.q{flex:none}@media(max-width:380px){nav{gap:0}a{padding:0 7px}}svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}@media(hover:hover){a:hover{text-decoration:underline;text-underline-offset:4px}}'
CSSFIM = ':host{all:initial;display:block;position:relative;z-index:1;grid-column:1/-1;flex:none;width:100%;clear:both}@media print{:host{display:none}}*{box-sizing:border-box;margin:0}section{background:#143d30;color:#fbf2dc;font:400 17px/1.45 system-ui,sans-serif;padding:34px max(20px,env(safe-area-inset-right)) calc(82px + env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left));border-top:6px solid var(--c)}div{max-width:46rem;margin:0 auto}h2{font:700 21px/1.2 system-ui,sans-serif;margin-bottom:16px}a{color:inherit}.l{display:grid;grid-template-columns:1fr 42px;gap:0 12px;align-items:center;position:relative;background:var(--c);color:var(--t);text-decoration:none;padding:13px 27px 14px 28px;border-radius:3px;box-shadow:inset 0 1px 0 #fff4,inset 0 -7px 9px -7px #0006}.l:nth-of-type(2){margin:0 0 0 8px}.l:nth-of-type(3){margin:0 9px 0 3px}.l::before,.l::after{content:"";position:absolute;top:0;bottom:0;width:6px;border:solid var(--f);border-width:0 1.5px}.l::before{left:10px}.l::after{right:10px}.l b{font-weight:400;font-size:21px;line-height:1.1}.l span{font-size:15px;line-height:1.32;margin-top:3px}.l svg{grid-column:2;grid-row:1/3;width:42px;height:42px;fill:currentColor;overflow:visible;stroke-width:5}.l .b{fill:var(--f)}.l .e{fill:var(--c)}.l .c,.l .d{fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}.l .d{stroke:var(--f)}p{display:flex;flex-wrap:wrap;gap:0 26px;margin-top:16px}p a{padding:11px 0;text-underline-offset:4px}a:focus-visible{outline:3px solid #ffd23c;outline-offset:3px}@media(hover:hover){.l:hover{translate:6px 0}}.l{transition:translate .18s}'
# abre o que estiver recolhido e leva ao capítulo que a busca pediu; enquanto a página se ajeita (letras, desenhos), segura o lugar
ANCORA = """<script>(()=>{const v=q=>{let e,a=!q;try{e=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}if(!e)return;for(let p=e.closest('details:not([open])');p;p=p.parentElement&&p.parentElement.closest('details:not([open])')){p.open=true;a=true}if(a&&e.getClientRects().length)e.scrollIntoView({behavior:'instant'})};addEventListener('hashchange',()=>v(true));if(location.hash.length<2)return;let on=true;const solta=()=>{on=false};for(const t of ['wheel','touchstart','keydown','pointerdown'])addEventListener(t,solta,{once:true,passive:true});const r=new ResizeObserver(()=>{if(on)v()});addEventListener('load',()=>{if(on)v();r.observe(document.body);setTimeout(()=>{on=false;r.disconnect()},2500)})})()</script>"""

# livros com cabeçalho preso no topo da tela: enquanto a barra da biblioteca aparece, ele desce junto
AJUSTE = {'computacao': '<style>.topbar{top:var(--desce,0px)}#progress,#sidebar{top:calc(var(--top) + var(--desce,0px))}@media(min-width:1100px){bib-fim{margin-left:var(--side);width:auto!important}}</style><script>{const r=document.documentElement;let a;const f=()=>{const d=Math.max(49,93-scrollY);if(d!==a)r.style.setProperty("--desce",(a=d)+"px")};addEventListener("scroll",f,{passive:true});f()}</script>'}


def livro(k, x):
    p = (BIB / x['id'] / 'index.html').read_text(encoding='utf8'); e = E[x['estante']]
    p = fontes.troca(p); p = p.replace('https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js', '../fontes/highlight-11.9.0.min.js'); p = texto.ancoras(pecas.poe(p, x['id'], bloco)); tem_pecas = 'class="pc' in p or 'class="ex"><span class="rot"' in p
    irmaos = [y for y in L if y['estante'] == x['estante']]; i = irmaos.index(x); perto = (irmaos[i + 1:] + irmaos[:i])[:3]; u = f"{SITE}/biblioteca/{x['id']}/"
    if '<html' in p[:400] and 'lang=' not in p[:400]: p = p.replace('<html', '<html lang="pt-BR"', 1)
    letras = ''.join(REGRA[c] for c in dict.fromkeys(['l-bib', *(LETRA[y['id']] for y in perto)])).replace('/biblioteca/fontes/', '../fontes/')
    tem = lambda pad: re.search(pad, re.sub(r'<!--cabeca-->.*?<!--/cabeca-->', '', p, flags=re.S), re.I)
    cab = ''.join([
        '' if tem(r'<meta[^>]+name=["\']robots') else '<meta name="robots" content="noindex">',
        '' if tem(r'<meta[^>]+name=["\']description') else f'<meta name="description" content="{x_(x["txt"])}">',
        f'<link rel="canonical" href="{u}"><meta property="og:type" content="article"><meta property="og:locale" content="pt_BR"><meta property="og:url" content="{u}"><meta property="og:title" content="{x_(x["nome"])}"><meta property="og:description" content="{x_(x["txt"])}"><meta property="og:image" content="{SITE}/biblioteca/capas/{x["id"]}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">',
        '' if tem(r'<link[^>]+rel=["\'](?:shortcut )?icon') else '<link rel="icon" type="image/svg+xml" href="../icone.svg"><link rel="apple-touch-icon" href="../icone-180.png">',
        f'<style>{letras}:where(h2[id],h3[id]){{scroll-margin-top:84px}}</style>', AJUSTE.get(x['id'], ''), CSSLEITOR.replace('/*LIVRO*/', LEITURA.get(x['id'], '')) if x.get('leitor', True) else '', f'<link rel="stylesheet" href="../pecas.css?v={PECAS["pecas.css"]}">' if tem_pecas else ''])
    p = bloco(p, 'cabeca', cab, lambda p: re.search(r'</head>', p, re.I).start())
    topo = f'<bib-topo style="display:block"><template shadowrootmode="open"><style>{CSSTOPO}</style><nav aria-label="Biblioteca" style="--c:{e["cor"]}"><a class="b" href="/biblioteca/">{SETA}Biblioteca</a><a class="e" href="/biblioteca/#{e["id"]}">{e["curto"]}</a><a class="q" href="/biblioteca/?buscar" aria-label="Procurar na biblioteca">{LUPA}</a></nav></template></bib-topo>' + ('<bib-leitor></bib-leitor>' if x.get('leitor', True) else '')
    p = bloco(p, 'topo', topo, lambda p: re.search(r'<body[^>]*>', p, re.I).end())
    fim = f'<bib-fim style="display:block"><template shadowrootmode="open"><style>{CSSFIM}</style><section style="--c:{e["cor"]}" aria-label="Mais livros"><div><h2>Na mesma estante</h2>' + ''.join(f'<a class="l" href="/biblioteca/{y["id"]}/" style="{cores(y)}"><b style="font-family:{LETRA[y["id"]]}">{x_(y["nome"])}</b><span>{x_(y["txt"])}</span>{desenhos.svg(y["id"], "")}</a>' for y in perto) + f'<p><a href="/biblioteca/#{e["id"]}">{e["nome"]}</a><a href="/biblioteca/">Todas as estantes</a><a href="/#contato">Achou um erro? Avise</a></p></div></section></template></bib-fim>{ANCORA}' + (f'<script type="module" src="../leitor.js?v={LEITOR}"></script>' if x.get('leitor', True) else '') + (f'<script type="module" src="../pecas.js?v={PECAS["pecas.js"]}"></script>' if tem_pecas else '')
    p = bloco(p, 'fim', fim, lambda p: [m.start() for m in re.finditer(r'</body>', p, re.I)][-1]); (BIB / x['id'] / 'index.html').write_text(p, encoding='utf8'); return p


hl = fontes.NM / '@highlightjs/cdn-assets/highlight.min.js'; fontes.DESTINO.mkdir(exist_ok=True)
if hl.exists(): shutil.copy(hl, fontes.DESTINO / 'highlight-11.9.0.min.js')
PAG = {x['id']: livro(k, x) for k, x in enumerate(L)}; fontes.limpa()

# ---------------------------------------------------------------- 2. busca
IND, PED, NS = texto.indexa(L, PAG); B = BIB / 'busca'; shutil.rmtree(B, ignore_errors=True); B.mkdir(); j = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
(B / 'indice.json').write_text(j(IND), encoding='utf8')
for c, o in PED.items(): (B / f'{c}.json').write_text(j(o), encoding='utf8')
MIN = {i['id']: i['min'] for i in IND}; soma = hashlib.sha256((BIB / 'estante.js').read_bytes())
for a in sorted(B.glob('*.json')): soma.update(a.read_bytes())
VER = soma.hexdigest()[:8]

# ---------------------------------------------------------------- 3. estantes
grosso = lambda m: min(9, round(m ** .5 / 1.7, 1))      # a raiz do tempo de leitura vira grossura
item = lambda x: f'<li><a data-l="{x["id"]}" data-b="{x_(x["busca"])}" href="/biblioteca/{x["id"]}/" style="{cores(x)};--h:{grosso(MIN[x["id"]])}"><b class="{LETRA[x["id"]]}">{x_(x["nome"])}</b><span>{x_(x["txt"])}</span>{desenhos.svg(x["id"])}<small>{tempo(MIN[x["id"]])}</small></a></li>'
busca = lambda i: f'<form class="bib-busca" role="search">{LUPA}<input id="{i}" type="search" placeholder="Procurar um assunto" aria-label="Procurar um assunto na biblioteca" autocomplete="off" enterkeyhint="search"><button type="button" hidden aria-label="Limpar a busca"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></form><p class="bib-conta" role="status"></p><ul class="bib-achados"></ul>'
n = len(L); ch = lambda e: [x for x in L if x['estante'] == e['id']]
lista = f'''<details class="bib" id="livros" data-ver="{VER}">
      <summary><b class="l-bib">Biblioteca</b><span>{n} livros para ler e consultar, em oito estantes, com busca por assunto.</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 8 8 8 8-8"/></svg></summary>
      <div class="bib-sala">{busca("bib-q")}
      <div class="bib-temas" data-modo="abas" role="tablist" aria-label="Estantes">{"".join(f'<button type="button" role="tab" id="aba-{e["id"]}" aria-controls="est-{e["id"]}" data-e="{e["id"]}" style="{cores(e)}"><span>{e["curto"]}</span></button>' for e in AC["estantes"])}</div>
      {"".join(f'<section class="bib-painel" id="est-{e["id"]}" role="tabpanel" aria-labelledby="aba-{e["id"]}" data-e="{e["id"]}"><h3>{e["nome"]}</h3><ul class="bib-pilha">{"".join(map(item, ch(e)))}</ul></section>' for e in AC["estantes"])}
      <a class="bib-tudo" href="/biblioteca/">Abrir a biblioteca</a></div>
    </details>'''
(BIB / 'lista.html').write_text(lista, encoding='utf8'); CSS = CSSLETRA + (AQUI / 'estante.css').read_text(encoding='utf8'); (BIB / 'estante.css').write_text(re.sub(r'\n+', '\n', re.sub(r'/\*.*?\*/', '', CSS)), encoding='utf8')
capa = lambda x: item(x)
pag = (AQUI / 'pagina.html').read_text(encoding='utf8')
for a, b in {'/*ESTANTE*/': CSSLETRA + (AQUI / 'estante.css').read_text(encoding='utf8'), '<!--BUSCA-->': busca('q'), '/*N*/': str(n), '/*VER*/': VER,
             '<!--TEMAS-->': f'<nav class="bib-temas" data-modo="links" aria-label="Estantes">{"".join(f"""<a data-e="{e["id"]}" href="#{e["id"]}" style="{cores(e)}"><span>{e["curto"]}</span></a>""" for e in AC["estantes"])}</nav>',
             '<!--ESTANTES-->': '\n'.join(f'<section class="bib-painel estante" id="{e["id"]}" data-e="{e["id"]}" style="{cores(e)};--n:{len(ch(e))}"><h2>{e["nome"]}</h2><ul class="capas">{"".join(map(capa, ch(e)))}</ul></section>' for e in AC['estantes'])}.items(): assert a in pag, a; pag = pag.replace(a, b)
(BIB / 'index.html').write_text(pag, encoding='utf8')

# ---------------------------------------------------------------- 4. licenças das fontes
lic = AQUI / 'licencas.txt'
if fontes.NM.exists(): (BIB / 'LICENCAS.txt').write_text(lic.read_text(encoding='utf8').replace('<<fontes>>', '\n'.join(f'{a}: {b}' for a, b in dict(fontes.licencas(titulos.PACOTES)).items())), encoding='utf8')
print(f'{n} livros, {NS} capítulos, busca {sum(a.stat().st_size for a in B.glob("*")) // 1024} KB, fontes {sum(a.stat().st_size for a in fontes.DESTINO.rglob("*") if a.is_file()) // 1024} KB, lista {len(lista) // 1024} KB, página {len(pag) // 1024} KB, versão {VER}')
